import { after } from "next/server";
import { ETAPE_VALIDE } from "@/lib/mesures";
import { SUPABASE_CLE, SUPABASE_URL } from "@/lib/supabase/config";
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/, ROBOT = /bot|crawl|spider|slurp|headless|lighthouse|preview|facebookexternalhit/i;

export async function POST(req: Request) {
  const fait = new Response(null, { status: 204 }), ua = req.headers.get("user-agent") ?? "";
  if (!ua || ROBOT.test(ua)) return fait;
  const texte = await req.text();
  if (texte.length > 400) return new Response(null, { status: 413 });
  let p: { v?: unknown; s?: unknown; e?: unknown };
  try { p = JSON.parse(texte) ?? {}; } catch { return new Response(null, { status: 400 }); }
  const v = String(p.v), e = String(p.e), s = String(p.s ?? "").replace(/[^a-z0-9._-]/g, "").slice(0, 60) || "direct";
  if (!UUID.test(v) || !ETAPE_VALIDE.test(e)) return new Response(null, { status: 400 });
  try {
    const r = await fetch(`${SUPABASE_URL}/rest/v1/rpc/noter_passage`, {
      method: "POST", cache: "no-store", headers: { apikey: SUPABASE_CLE, "Content-Type": "application/json" },
      body: JSON.stringify({ p_visite: v, p_etape: e, p_appareil: /Mobi|Android|iPhone|iPad/i.test(ua) ? "telephone" : "ordinateur", p_source: s }),
    });
    if (!r.ok) console.error("mesure", r.status, await r.text());
    else if (e === "present") after(async () => {
      try {
        const a = await fetch(`${SUPABASE_URL}/functions/v1/alerte`, { method: "POST", cache: "no-store", headers: { apikey: SUPABASE_CLE, "Content-Type": "application/json" }, body: JSON.stringify({ visite: v }) });
        if (!a.ok) console.error("alerte", a.status);
      } catch (x) { console.error("alerte", x); }
    });
  } catch (x) { console.error("mesure", x); }
  return fait;
}
