// Envoie un code de connexion à 6 chiffres par e-mail (via Resend).
import { createClient } from "npm:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const rep = (status: number, corps: unknown) =>
  new Response(JSON.stringify(corps), { status, headers: { ...cors, "Content-Type": "application/json" } });

const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
  auth: { persistSession: false },
});

async function secret(nom: string): Promise<string> {
  const { data, error } = await admin.rpc("lire_secret", { p_nom: nom });
  if (error || !data) throw new Error(`Secret absent : ${nom}`);
  return data;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return rep(405, { erreur: "Méthode refusée" });

  let email = "";
  try {
    email = String((await req.json()).email ?? "").trim().toLowerCase();
  } catch { /* traité ci-dessous */ }
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return rep(400, { erreur: "Cette adresse e-mail n'est pas valide." });
  }

  try {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? null;
    const { data: autorise, error: e1 } = await admin.rpc("autoriser_connexion", { p_email: email, p_ip: ip });
    if (e1) throw e1;
    if (!autorise) return rep(429, { erreur: "Un code vient d'être envoyé. Attends une minute avant d'en demander un autre." });

    // Crée le compte s'il n'existe pas encore.
    const { data, error: e2 } = await admin.auth.admin.generateLink({ type: "magiclink", email });
    if (e2) throw e2;
    const code = data.properties.email_otp;

    const envoi = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${await secret("trendsmrr_resend")}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: await secret("trendsmrr_expediteur"),
        to: [email],
        subject: `${code} : ton code TrendsMRR`,
        text: `Ton code de connexion TrendsMRR : ${code}\n\nIl est valable une heure. Si tu n'as rien demandé, ignore cet e-mail.`,
        html: `<div style="font-family:Arial,sans-serif;color:#030509;max-width:440px;margin:0 auto;padding:32px 20px">
<p style="font-size:18px;font-weight:bold;margin:0 0 24px">TrendsMRR</p>
<p style="font-size:16px;line-height:1.5;margin:0 0 16px">Voici ton code de connexion :</p>
<p style="font-size:34px;font-weight:bold;letter-spacing:6px;background:#1F66FF;color:#ffffff;border-radius:10px;padding:16px 20px;margin:0 0 20px">${code}</p>
<p style="font-size:14px;line-height:1.5;margin:0">Il est valable une heure. Si tu n'as rien demandé, ignore cet e-mail.</p></div>`,
      }),
    });
    if (!envoi.ok) throw new Error(`Resend ${envoi.status} ${await envoi.text()}`);
    return rep(200, { ok: true });
  } catch (e) {
    console.error("connexion", e);
    return rep(500, { erreur: "Le code n'a pas pu partir. Réessaie dans une minute." });
  }
});
