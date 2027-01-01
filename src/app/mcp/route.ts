import { createMcpHandler } from "@modelcontextprotocol/server";
import { appeler } from "@/lib/connecteur/base";
import type { Etat } from "@/lib/connecteur/dire";
import { CHEMIN_MCP, PORTEE } from "@/lib/connecteur/oauth";
import { origine } from "@/lib/connecteur/origine";
import { serveur } from "@/lib/connecteur/outils";

export const maxDuration = 30;
const mcp = createMcpHandler((c) => { const x = c.authInfo!.extra as { jeton: string; etat: Etat }; return serveur(x.jeton, x.etat); }, { responseMode: "json", maxRequestBodySize: 200_000, onerror: (e) => console.error("mcp", e.message) });

/** Sans jeton valable, on répond 401 avec l'adresse où Claude apprend à se connecter. */
const refuser = (erreur?: string) => Response.json({ error: erreur ?? "unauthorized" }, { status: 401, headers: {
  "WWW-Authenticate": `Bearer ${erreur ? `error="${erreur}", ` : ""}resource_metadata="${origine()}/.well-known/oauth-protected-resource${CHEMIN_MCP}", scope="${PORTEE}"`, "Cache-Control": "no-store" } });

async function repondre(req: Request) {
  const jeton = /^Bearer (tm_[0-9a-f]{64})$/i.exec(req.headers.get("authorization") ?? "")?.[1];
  if (!jeton) return refuser(req.headers.has("authorization") ? "invalid_token" : undefined);
  let etat: Etat | null;
  try { etat = await appeler<Etat | null>("connecteur_lire", { p_jeton: jeton }); } catch { return Response.json({ error: "indisponible" }, { status: 503 }); }
  if (!etat) return refuser("invalid_token");
  return mcp.fetch(req, { authInfo: { token: jeton, clientId: "claude", scopes: [PORTEE], extra: { jeton, etat } } });
}
export { repondre as GET, repondre as POST, repondre as DELETE };
