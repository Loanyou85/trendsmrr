/** Les écrans du questionnaire, dans l'ordre, avec le nom affiché dans l'admin. */
export const ECRANS = {
  age: "Âge", activite: "Activité", enerve: "Ce qui pèse", lance: "Déjà tenté", manque: "Ce qui manque", delai: "Quand démarrer", passion: "Passion", prenom: "Prénom",
  analyse: "Analyse des réponses", profil: "Profil", atouts: "Atouts", methode: "La méthode", compte: "Créer son compte",
  saas1: "C'est quoi un SaaS", saas2: "100 clients à 19 €", saas3: "Créer une fois", saas4: "Pourquoi maintenant", annonce: "Parle-moi de toi", reves: "Pour quoi", envie: "Envie", blocage: "Ce qui freine",
  objectif: "Objectif par mois", heures: "Heures par semaine", horizon: "Dans un an", courbe: "Courbe", bienvenue1: "Bienvenue 1", bienvenue2: "Bienvenue 2", bienvenue3: "Bienvenue 3", bienvenue4: "Bienvenue 4",
  telephone: "Téléphone", fondateurs: "Fondateurs", chemins: "Les deux chemins", constat: "Le constat", promesse: "La promesse", discussion: "Message de Kylian", construction: "Création du plan",
} as const;
export type Pas = keyof typeof ECRANS;
export const PARCOURS = Object.keys(ECRANS) as Pas[];

/** Tout le chemin, de l'arrivée au paiement. L'ordre décide où une visite s'est arrêtée. */
export const TUNNEL: { groupe: string; etapes: [string, string][] }[] = [
  { groupe: "Arrivée", etapes: [["page:/", "Page d'accueil"]] },
  { groupe: "Questionnaire", etapes: PARCOURS.map((p) => [`ecran:${p}`, ECRANS[p]]) },
  { groupe: "Paiement", etapes: [["plan", "Plan gratuit affiché"], ["offres", "Écran des prix, sans compte"], ["email:offres", "E-mail demandé avant de payer"], ["offres:compte", "Écran des prix, connecté"], ["payer", "Page de carte Stripe ouverte"], ["paye", "Paiement réussi"]] },
];
export const ORDRE = TUNNEL.flatMap((g) => g.etapes.map(([e]) => e));

/** D'où vient une inscription. */
export const ORIGINES = { diagnostic: "Pendant le questionnaire", offres: "Depuis l'écran des prix", connexion: "Page de connexion" } as const;
export type Origine = keyof typeof ORIGINES;

export const ETAPE_VALIDE = /^[a-z]+(:[a-z0-9/_-]{1,80})?$/;
/** « utm_source » si le lien en porte un, sinon le site d'où vient la visite. */
export function sourceDe(recherche: string, referent: string, ici: string) {
  const q = new URLSearchParams(recherche);
  let s = q.get("utm_source") ?? (q.has("ttclid") ? "tiktok" : q.has("gclid") ? "google-ads" : "");
  if (!s) try { const h = new URL(referent).hostname.replace(/^(www|m|l|lm)\./, ""); if (h !== ici.replace(/^www\./, "")) s = h; } catch { /* pas de référent */ }
  return s.toLowerCase().replace(/[^a-z0-9._-]/g, "").slice(0, 60) || "direct";
}
