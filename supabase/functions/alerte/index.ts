// Prévient les appareils de l'administrateur qu'une visite commence (notifications Web Push).
import webpush from "npm:web-push@3.6.7";
import { createClient } from "npm:@supabase/supabase-js@2";

const SITE = "https://www.trendsmrr.com";
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};
const rep = (status: number, corps: unknown) =>
  new Response(JSON.stringify(corps), { status, headers: { ...cors, "Content-Type": "application/json" } });
const URL_BASE = Deno.env.get("SUPABASE_URL")!;
const admin = createClient(URL_BASE, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

type Cles = { publicKey: string; privateKey: string };
let memo: Cles | null = null;
/** La clé privée naît ici et ne sort jamais du coffre. */
async function cles(): Promise<Cles> {
  if (memo) return memo;
  const lire = async () => (await admin.rpc("lire_secret", { p_nom: "trendsmrr_alertes" })).data as string | null;
  let brut = await lire();
  if (!brut) {
    const { error } = await admin.rpc("garder_cles_alerte", { p_cles: JSON.stringify(webpush.generateVAPIDKeys()) });
    if (error) throw error;
    brut = await lire();
  }
  if (!brut) throw new Error("Clés d'alerte absentes");
  return memo = JSON.parse(brut);
}

async function envoyer(titre: string, texte: string) {
  const { data, error } = await admin.from("alertes").select("endpoint, p256dh, auth");
  if (error) throw error;
  const k = await cles();
  const faits = await Promise.all((data ?? []).map(async (a) => {
    try {
      const d = webpush.generateRequestDetails(
        { endpoint: a.endpoint, keys: { p256dh: a.p256dh, auth: a.auth } },
        JSON.stringify({ titre, texte }),
        { vapidDetails: { subject: SITE, ...k }, TTL: 600, urgency: "high" },
      );
      const r = await fetch(d.endpoint, { method: d.method, headers: d.headers as Record<string, string>, body: d.body, signal: AbortSignal.timeout(8000) });
      if (r.ok) return true;
      // L'appareil a coupé les notifications : on l'oublie.
      if (r.status === 404 || r.status === 410) await admin.from("alertes").delete().eq("endpoint", a.endpoint);
      console.error("alerte", new URL(a.endpoint).host, r.status, (await r.text()).slice(0, 200));
    } catch (e) { console.error("alerte", e); }
    return false;
  }));
  return faits.filter(Boolean).length;
}

const NOMS: Record<string, string> = { tiktok: "TikTok", "tiktok.com": "TikTok", ig: "Instagram", "instagram.com": "Instagram", "facebook.com": "Facebook", fb: "Facebook", "google.com": "Google", "google.fr": "Google", "youtube.com": "YouTube" };

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    if (req.method === "GET") return rep(200, { cle: (await cles()).publicKey });
    if (req.method !== "POST") return rep(405, { erreur: "Méthode refusée" });
    let p: { visite?: unknown; essai?: unknown } = {};
    try { p = (await req.json()) ?? {}; } catch { /* traité ci-dessous */ }

    if (p.essai === true) {
      const moi = createClient(URL_BASE, Deno.env.get("SUPABASE_ANON_KEY")!, {
        auth: { persistSession: false }, global: { headers: { Authorization: req.headers.get("authorization") ?? "" } },
      });
      if ((await moi.rpc("est_admin")).data !== true) return rep(403, { erreur: "Accès refusé" });
      return rep(200, { envoyes: await envoyer("Les notifications marchent", "Tu seras prévenu dès que quelqu'un arrive sur TrendsMRR.") });
    }

    if (typeof p.visite !== "string" || !UUID.test(p.visite)) return rep(400, { erreur: "Demande invalide" });
    const { data: v, error } = await admin.rpc("reclamer_alerte", { p_visite: p.visite });
    if (error) throw error;
    if (v) {
      const n = Number(v.en_ligne);
      await envoyer(
        n > 1 ? `${n} personnes sur TrendsMRR` : "Quelqu'un est sur TrendsMRR",
        `${n > 1 ? "La dernière : sur" : "Sur"} ${v.appareil === "telephone" ? "téléphone" : "ordinateur"}, ${v.source === "direct" ? "en accès direct" : `depuis ${NOMS[v.source] ?? v.source}`}.`,
      );
    }
    return rep(200, { ok: true });
  } catch (e) {
    console.error("alerte", e);
    return rep(500, { erreur: "L'alerte n'est pas partie." });
  }
});
