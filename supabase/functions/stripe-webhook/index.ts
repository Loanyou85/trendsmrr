// Reçoit les événements Stripe. Le compte Stripe sert à plusieurs produits :
// seuls les objets marqués app=trendsmrr sont traités.
import Stripe from "npm:stripe@22";
import { createClient } from "npm:@supabase/supabase-js@2";

const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
  auth: { persistSession: false },
});
// Sert uniquement à vérifier les signatures : aucun appel à l'API Stripe.
const stripe = new Stripe("sk_non_utilisee", { httpClient: Stripe.createFetchHttpClient() });
const crypto = Stripe.createSubtleCryptoProvider();
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const PACKS = [200, 450, 1000], OFFRES = ["starter", "pro", "max"];

async function appeler(fn: string, args: Record<string, unknown>) {
  const { error } = await admin.rpc(fn, args);
  if (error) throw new Error(`${fn} : ${error.message}`);
}
const idDe = (x: unknown) => (typeof x === "string" ? x : (x as { id?: string } | null)?.id ?? null);

Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response("Méthode refusée", { status: 405 });
  const { data: cle } = await admin.rpc("lire_secret", { p_nom: "trendsmrr_stripe_webhook" });
  if (!cle) return new Response("Webhook non configuré", { status: 503 });

  let evt: Stripe.Event;
  try {
    evt = await stripe.webhooks.constructEventAsync(
      await req.text(), req.headers.get("stripe-signature") ?? "", cle, undefined, crypto);
  } catch {
    return new Response("Signature invalide", { status: 400 });
  }

  // deno-lint-ignore no-explicit-any
  const o = evt.data.object as any;
  if (o.metadata?.app !== "trendsmrr") return new Response("Ignoré");

  try {
    if (evt.type.startsWith("customer.subscription.")) {
      const ligne = o.items?.data?.[0];
      // Le prix dit quelle offre est payée, même après un changement d'offre sur la page Stripe.
      const offre = ligne?.price?.metadata?.offre;
      const fin = ligne?.current_period_end ?? o.current_period_end ?? null;
      await appeler("stripe_abonnement", {
        p_id: o.id,
        p_client: idDe(o.customer),
        p_statut: o.status,
        p_intervalle: ligne?.price?.recurring?.interval ?? null,
        p_nb: ligne?.price?.recurring?.interval_count ?? null,
        p_fin: fin ? new Date(fin * 1000).toISOString() : null,
        p_resiliation: Boolean(o.cancel_at_period_end || o.cancel_at),
        p_evenement: new Date(evt.created * 1000).toISOString(),
        p_offre: OFFRES.includes(offre) ? offre : null,
      });
    } else if (evt.type === "checkout.session.completed" || evt.type === "checkout.session.async_payment_succeeded") {
      const user = UUID.test(o.client_reference_id ?? "") ? o.client_reference_id : null;
      const email = o.customer_details?.email ?? null;
      if (o.mode === "subscription") {
        await appeler("stripe_rattacher", { p_id: idDe(o.subscription), p_client: idDe(o.customer), p_user: user, p_email: email });
      } else if (o.mode === "payment" && o.payment_status === "paid") {
        const n = Number(o.metadata.credits);
        if (!PACKS.includes(n)) throw new Error(`Pack inconnu : ${o.metadata.credits}`);
        await appeler("stripe_crediter", { p_session: o.id, p_user: user, p_email: email, p_credits: n });
      }
    }
    return new Response("ok");
  } catch (e) {
    console.error(evt.type, evt.id, e);
    return new Response("Erreur, Stripe réessaiera", { status: 500 });
  }
});
