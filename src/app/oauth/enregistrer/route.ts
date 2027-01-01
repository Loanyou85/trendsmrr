import { retourAdmis } from "@/lib/connecteur/oauth";

/** Enregistrement automatique d'un client. Rien n'est gardé : ce sont les adresses de retour admises qui font foi, à chaque demande. */
export async function POST(req: Request) {
  const o = await req.json().catch(() => null) as { redirect_uris?: unknown; client_name?: unknown } | null;
  const l = Array.isArray(o?.redirect_uris) ? o.redirect_uris.slice(0, 10) : [];
  if (!l.length || !l.every(retourAdmis)) return Response.json({ error: "invalid_redirect_uri", error_description: "TrendsMRR se branche à Claude uniquement." }, { status: 400 });
  return Response.json({
    client_id: `tm-${crypto.randomUUID()}`, client_id_issued_at: Math.floor(Date.now() / 1000), client_name: String(o?.client_name ?? "Claude").slice(0, 60),
    redirect_uris: l, grant_types: ["authorization_code", "refresh_token"], response_types: ["code"], token_endpoint_auth_method: "none",
  }, { status: 201, headers: { "Cache-Control": "no-store" } });
}
