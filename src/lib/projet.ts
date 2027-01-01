export const CLE_PROJET = "trendsmrr-reponses";
/** v : valeur, t : libellé, r : ce que l'on répond quand la personne choisit. */
export type Choix<T extends string = string> = { v: T; t: string; r: string }[];
export type Passion = "sport" | "jeux" | "mode" | "business" | "cuisine" | "creation" | "autre";

/** lieux : là où se trouvent les clients de cet univers. */
export const PASSIONS: (Choix<Passion>[number] & { lieux: string })[] = [
  { v: "sport", t: "Le sport", r: "Coachs, clubs, salles : des gens qui paient déjà pour s'organiser.", lieux: "clubs, coachs, Instagram" },
  { v: "jeux", t: "Les jeux vidéo", r: "Des communautés actives, et déjà habituées aux abonnements.", lieux: "Discord, Twitch, TikTok" },
  { v: "mode", t: "Les vêtements et le style", r: "Revente, boutiques, créateurs : beaucoup de gestion à la main.", lieux: "Vinted, Instagram, TikTok" },
  { v: "business", t: "Le business et la tech", r: "Les entreprises paient quand on leur fait gagner du temps.", lieux: "LinkedIn, forums, e-mail" },
  { v: "cuisine", t: "La cuisine", r: "Restaurants et traiteurs jonglent encore avec des feuilles.", lieux: "commerces du quartier, Instagram" },
  { v: "creation", t: "La vidéo, la photo, la musique", r: "Les créateurs cherchent des outils simples, et ils en parlent.", lieux: "YouTube, TikTok, groupes de créateurs" },
  { v: "autre", t: "Autre chose", r: "On part sur des métiers de proximité, qui manquent d'outils.", lieux: "commerces du quartier, groupes locaux" },
];
/** À qui le SaaS se vend, dans l'ordre des idées de chaque univers : « 1 » désigne la première. Le nom des idées, lui, reste côté serveur. */
export const CLIENTS: Record<Passion, Choix> = {
  sport: [
    { v: "1", t: "Des coachs sportifs", r: "Ils suivent des élèves toute l'année : ils ont besoin d'un outil toute l'année." },
    { v: "2", t: "Des clubs et des associations", r: "Un club convaincu, et tous ses adhérents utilisent ton app." },
    { v: "3", t: "Des sportifs amateurs", r: "Beaucoup de monde, un petit prix, et ça se montre bien en vidéo." },
  ],
  jeux: [
    { v: "1", t: "Des équipes de joueurs", r: "Un joueur l'adopte, il amène toute son équipe." },
    { v: "2", t: "Des organisateurs de tournois", r: "Chaque tournoi fait connaître ton app à ses participants." },
    { v: "3", t: "Des streamers", r: "Ils cherchent à gagner du temps après chaque direct." },
  ],
  mode: [
    { v: "1", t: "Des personnes qui revendent", r: "Elles sont nombreuses et comptent encore à la main." },
    { v: "2", t: "Des ateliers de couture", r: "Peu d'outils pour eux, et un besoin tous les jours." },
    { v: "3", t: "Des petites marques", r: "Un seul lancement réussi peut payer ton outil." },
  ],
  business: [
    { v: "1", t: "Des artisans et indépendants", r: "Un seul chantier gagné paie l'abonnement." },
    { v: "2", t: "Des consultants et commerciaux", r: "Leur temps vaut cher : fais-leur en gagner." },
    { v: "3", t: "Des commerces de quartier", r: "Tu peux leur parler en face, dès demain." },
  ],
  cuisine: [
    { v: "1", t: "Des restaurants", r: "Une marge mieux suivie, et ton outil se paie tout seul." },
    { v: "2", t: "Des pâtissiers et traiteurs", r: "Ils vendent sur Instagram : tu sais où les trouver." },
    { v: "3", t: "Des familles", r: "Beaucoup de monde, un petit prix, une question tous les soirs." },
  ],
  creation: [
    { v: "1", t: "Des monteurs vidéo", r: "Chaque client qu'ils font travailler découvre ton outil." },
    { v: "2", t: "Des photographes", r: "Un besoin après chaque séance." },
    { v: "3", t: "Des créateurs de contenu", r: "Ils parlent de leurs outils à leur public." },
  ],
  autre: [
    { v: "1", t: "Des aides à domicile", r: "Un métier du quotidien, encore sur papier." },
    { v: "2", t: "Des garages et des artisans", r: "Un client qui revient paie l'abonnement." },
    { v: "3", t: "Des associations et des écoles", r: "Un vrai besoin, et peu d'outils simples." },
  ],
};
export const clientsDe = (p: string): Choix => [...(CLIENTS[p as Passion] ?? []), { v: "0", t: "Je ne sais pas encore", r: "On met en premier l'idée la plus adaptée à ton temps." }];
export const HEURES: Choix = [
  { v: "8", t: "Moins de 10 h", r: "C'est court : ton prompt construira une fonction à la fois." },
  { v: "15", t: "De 10 à 20 h", r: "De quoi construire et trouver des clients la même semaine." },
  { v: "30", t: "De 20 à 40 h", r: "Un vrai rythme. Tu avances sur deux fronts." },
  { v: "45", t: "Plus de 40 h", r: "Un temps plein. On garde quand même une étape à la fois." },
];
export const OUTILS: Choix = [
  { v: "lovable", t: "Lovable", r: "Tout se passe dans le navigateur. Tu colles ton prompt et tu regardes." },
  { v: "cursor", t: "Cursor", r: "Ton prompt demandera les commandes à lancer, une par une." },
  { v: "claude", t: "Claude Code", r: "Ton prompt lui dira de tout enchaîner et de vérifier son travail." },
  { v: "autre", t: "Un autre outil", r: "Ton prompt marche aussi dans Bolt, v0 ou Replit." },
  { v: "aucun", t: "Je ne sais pas encore", r: "Pas grave. Ton prompt marche dans tous, et tu choisiras au moment de le coller." },
];
export const STYLES: Choix = [
  { v: "sombre", t: "Sombre et tech", r: "Fond noir, une couleur vive. C'est écrit dans ton prompt." },
  { v: "clair", t: "Clair et épuré", r: "Du blanc, de l'espace, rien de trop. C'est écrit dans ton prompt." },
  { v: "colore", t: "Coloré et joyeux", r: "Des couleurs franches et des formes rondes. C'est écrit dans ton prompt." },
  { v: "chic", t: "Chic et sobre", r: "Des tons doux et une belle typographie. C'est écrit dans ton prompt." },
];
export const FREINS = ["monde", "ventes", "prix", "departs"] as const;

/** Chaque réponse sert : univers, client et temps choisissent l'idée, outil et style entrent dans le prompt, l'objectif trace le chemin. */
export type Reponses = { passion: Passion; client: string; heures: number; outil: string; style: string; objectif: number };

/** L'idée que le membre apporte lui-même. Elle est rangée dans son profil, à côté de ses réponses. */
export type Mienne = { nom: string; pitch: string; cible: string; probleme: string; prix: number; fonctions: string[] };
export const LIMITES = { nom: 60, pitch: 160, cible: 120, probleme: 240, fonction: 140 } as const;
/** Nettoie l'idée saisie. null s'il manque de quoi écrire le prompt. */
export function validerMienne(lire: (champ: string) => unknown): Mienne | null {
  const t = (champ: string, max: number) => String(lire(champ) ?? "").replace(/\s+/g, " ").trim().slice(0, max);
  const prix = Math.round(Number(lire("prix")));
  const m = { nom: t("nom", LIMITES.nom), pitch: t("pitch", LIMITES.pitch), cible: t("cible", LIMITES.cible), probleme: t("probleme", LIMITES.probleme), prix,
    fonctions: [1, 2, 3].map((n) => t(`fonction${n}`, LIMITES.fonction)).filter(Boolean) };
  return m.nom && m.pitch && m.cible && m.probleme && m.fonctions.length && prix >= 1 && prix <= 999 ? m : null;
}

/** Nettoie des réponses venues du navigateur. null si elles sont inutilisables. */
export function validerReponses(x: unknown): Reponses | null {
  if (!x || typeof x !== "object") return null;
  const o = x as Record<string, unknown>;
  const un = (k: string, c: Choix) => c.find((y) => y.v === o[k])?.v ?? "";
  const nb = (k: string, min: number, max: number, d: number) => { const n = Math.round(Number(o[k])); return Number.isFinite(n) && n ? Math.min(max, Math.max(min, n)) : d; };
  const passion = PASSIONS.find((p) => p.v === o.passion)?.v;
  if (!passion) return null;
  return { passion, client: un("client", clientsDe(passion)), heures: nb("heures", 1, 80, 8), outil: un("outil", OUTILS), style: un("style", STYLES), objectif: nb("objectif", 100, 1000000, 1000) };
}
