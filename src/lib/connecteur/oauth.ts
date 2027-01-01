/** Règles de connexion du connecteur. L'adresse de retour est limitée à Claude et à l'ordinateur de la personne : c'est elle qui protège le code. */
export const CHEMIN_MCP = "/mcp";
export const PORTEE = "trendsmrr";
const CLAUDE = ["https://claude.ai/api/mcp/auth_callback", "https://claude.com/api/mcp/auth_callback"];

export function retourAdmis(x: unknown): x is string {
  if (typeof x !== "string" || x.length > 500) return false;
  if (CLAUDE.includes(x)) return true;
  try {
    const u = new URL(x);
    return u.protocol === "http:" && ["localhost", "127.0.0.1", "[::1]"].includes(u.hostname) && !u.username && !u.password && !u.hash;
  } catch { return false; }
}
/** Le nom montré à la personne vient de l'adresse de retour, jamais de ce que le client déclare. */
export const nomDuRetour = (retour: string) => (CLAUDE.includes(retour) ? "Claude" : "Claude Code sur ton ordinateur");

export type Demande = { client: string; retour: string; defi: string; etat: string };
/** Lit la demande d'autorisation. « retour » absent : on n'a le droit de renvoyer la personne nulle part. */
export function lireDemande(q: Record<string, string | string[] | undefined>): { ok: true; d: Demande } | { ok: false; retour?: string; etat: string; erreur: string } {
  const un = (k: string) => (typeof q[k] === "string" ? (q[k] as string) : "");
  const client = un("client_id"), retour = un("redirect_uri"), defi = un("code_challenge"), etat = un("state");
  if (!client || client.length > 200 || !retourAdmis(retour)) return { ok: false, etat, erreur: "invalid_request" };
  if (un("response_type") !== "code") return { ok: false, retour, etat, erreur: "unsupported_response_type" };
  if (un("code_challenge_method") !== "S256" || !/^[A-Za-z0-9_-]{43}$/.test(defi)) return { ok: false, retour, etat, erreur: "invalid_request" };
  return { ok: true, d: { client, retour, defi, etat } };
}
export function adresseRetour(retour: string, champs: Record<string, string>) {
  const u = new URL(retour);
  for (const [k, v] of Object.entries(champs)) if (v) u.searchParams.set(k, v);
  return u.toString();
}
export const metadonnees = (site: string) => ({
  issuer: site, authorization_endpoint: `${site}/oauth/autoriser`, token_endpoint: `${site}/oauth/jeton`, registration_endpoint: `${site}/oauth/enregistrer`,
  response_types_supported: ["code"], grant_types_supported: ["authorization_code", "refresh_token"], code_challenge_methods_supported: ["S256"],
  token_endpoint_auth_methods_supported: ["none"], client_id_metadata_document_supported: true, authorization_response_iss_parameter_supported: true, scopes_supported: [PORTEE],
});
export const ressource = (site: string) => ({ resource: `${site}${CHEMIN_MCP}`, authorization_servers: [site], scopes_supported: [PORTEE], bearer_methods_supported: ["header"], resource_name: "TrendsMRR" });
/** La suite après connexion : un écran du site, ou l'autorisation en cours. Jamais une autre adresse. */
export const suiteAdmise = (s: string | undefined, ecrans: string[]) => (s && (ecrans.includes(s) || /^\/oauth\/autoriser\?[^\\\s]*$/.test(s)) ? s : null);
