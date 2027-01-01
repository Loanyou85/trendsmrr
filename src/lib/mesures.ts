/** Les écrans du tunnel, dans l'ordre, avec le nom affiché dans l'admin. */
export const ECRANS = { depart: "1. Point de départ", claude: "2. Compte Claude", objectif: "3. Objectif par mois", demo: "4. Démonstration" } as const;
export type Pas = keyof typeof ECRANS;
export const PARCOURS = Object.keys(ECRANS) as Pas[];

/** Tout le chemin, de l'arrivée au paiement. L'ordre décide où une visite s'est arrêtée. */
export const TUNNEL: { groupe: string; etapes: [string, string][] }[] = [
  { groupe: "Arrivée", etapes: [["page:/", "Page d'accueil"]] },
  { groupe: "Tunnel", etapes: PARCOURS.map((p) => [`ecran:${p}`, ECRANS[p]]) },
  { groupe: "Paiement", etapes: [["offres", "Écran des prix, sans compte"], ["offres:compte", "Écran des prix, connecté"], ["email:offres", "E-mail demandé avant de payer"], ["payer", "Page de carte Stripe ouverte"], ["paye", "Paiement réussi"]] },
  { groupe: "Connecteur", etapes: [["branche", "Claude branché"]] },
];
export const ORDRE = TUNNEL.flatMap((g) => g.etapes.map(([e]) => e));

/** D'où vient une inscription. */
export const ORIGINES = { offres: "Au moment de payer", connexion: "Page de connexion" } as const;
export type Origine = keyof typeof ORIGINES;

export const ETAPE_VALIDE = /^[a-z]+(:[a-z0-9/_-]{1,80})?$/;
/** « utm_source » si le lien en porte un, sinon le site d'où vient la visite. */
export function sourceDe(recherche: string, referent: string, ici: string) {
  const q = new URLSearchParams(recherche);
  let s = q.get("utm_source") ?? (q.has("ttclid") ? "tiktok" : q.has("gclid") ? "google-ads" : "");
  if (!s) try { const h = new URL(referent).hostname.replace(/^(www|m|l|lm)\./, ""); if (h !== ici.replace(/^www\./, "")) s = h; } catch { /* pas de référent */ }
  return s.toLowerCase().replace(/[^a-z0-9._-]/g, "").slice(0, 60) || "direct";
}
