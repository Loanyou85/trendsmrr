import { appeler } from "@/lib/connecteur/base";
import { PORTEE } from "@/lib/connecteur/oauth";

const H = { "Cache-Control": "no-store", Pragma: "no-cache" };
const refus = (error: string, status = 400) => Response.json({ error }, { status, headers: H });
export async function POST(req: Request) {
  const f = await req.formData().catch(() => null);
  if (!f) return refus("invalid_request");
  const v = (k: string) => { const x = f.get(k); return typeof x === "string" && x.length <= 2000 ? x : ""; };
  const genre = v("grant_type"), client = v("client_id");
  if (genre !== "authorization_code" && genre !== "refresh_token") return refus("unsupported_grant_type");
  try {
    const r = genre === "authorization_code"
      ? v("code") && /^[A-Za-z0-9._~-]{43,128}$/.test(v("code_verifier"))
        ? await appeler<{ jeton: string; relance: string } | null>("connecteur_echanger", { p_code: v("code"), p_client: client, p_retour: v("redirect_uri"), p_preuve: v("code_verifier") }) : null
      : v("refresh_token") ? await appeler<{ jeton: string; relance: string } | null>("connecteur_relancer", { p_relance: v("refresh_token"), p_client: client }) : null;
    if (!r) return refus("invalid_grant");
    return Response.json({ access_token: r.jeton, token_type: "Bearer", expires_in: 3600, refresh_token: r.relance, scope: PORTEE }, { headers: H });
  } catch { return refus("server_error", 503); }
}
