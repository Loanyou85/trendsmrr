export const CLE_PROJET = "trendsmrr-reponses";
/** v : valeur, t : libellé, r : ce que l'on répond quand la personne choisit. */
export type Choix<T extends string = string> = { v: T; t: string; r: string }[];
export type Passion = "sport" | "jeux" | "mode" | "business" | "cuisine" | "creation" | "autre";

export const ACTIVITES: Choix = [
  { v: "etudes", t: "Je suis en études", r: "Tu apprends vite et tu as peu à perdre. Bon moment pour lancer." },
  { v: "emploi", t: "J'ai un emploi", r: "Ton salaire paie le début. Tu construis à côté, sans pression." },
  { v: "compte", t: "Je suis à mon compte", r: "Tu sais déjà facturer. Un abonnement lisse tes mois creux." },
  { v: "autre", t: "Autre chose", r: "Aucun souci. On part de ton temps et de tes envies." },
];
export const ENERVE: Choix = [
  { v: "argent", t: "L'argent ne suit pas", r: "Un abonnement, c'est un revenu qui revient chaque mois." },
  { v: "clients", t: "Trouver des clients m'épuise", r: "Une app se vend aussi pendant que tu fais autre chose." },
  { v: "seul", t: "Je dois tout porter sans aide", r: "Kylian te dit quoi faire, une chose à la fois." },
  { v: "temps", t: "Je passe ma vie à travailler", r: "Une app ne se facture pas à l'heure." },
  { v: "autre", t: "Autre chose", r: "Bien noté. On va regarder ce qui peut changer." },
];
export const LANCE: Choix = [
  { v: "jamais", t: "Non, ce serait la première fois", r: "Parfait, aucune mauvaise habitude à défaire." },
  { v: "arrete", t: "Oui, mais j'ai lâché en route", r: "C'est souvent un problème de méthode, pas de volonté." },
  { v: "clients", t: "Oui, et on m'a déjà payé", r: "Le plus dur est fait : tu sais qu'on peut te payer." },
  { v: "actif", t: "Oui, et ça tourne encore", r: "Tu as une base. On ajoute un revenu qui se répète." },
];
export const MANQUE: Choix = [
  { v: "idee", t: "La bonne idée", r: "Tu en auras trois, choisies selon tes réponses." },
  { v: "technique", t: "Savoir coder", r: "Tu colleras un prompt. C'est l'IA qui écrit le code." },
  { v: "clients", t: "Des clients réguliers", r: "On te montre où ils sont et quoi leur écrire." },
  { v: "systeme", t: "Un plan clair", r: "Chaque semaine, tu sauras quoi faire et dans quel ordre." },
  { v: "temps", t: "Du temps", r: "On choisit une idée qui tient dans ton emploi du temps." },
];
export const DELAIS: Choix = [
  { v: "jour", t: "Dès aujourd'hui", r: "Alors on ne garde que l'essentiel." },
  { v: "semaine", t: "D'ici une semaine", r: "C'est assez pour une première version simple." },
  { v: "quinzaine", t: "D'ici deux semaines", r: "Le temps de construire, puis de montrer à de vraies personnes." },
  { v: "mois", t: "D'ici un mois", r: "Un bon rythme pour lancer sans bâcler." },
];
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
export const REVES: Choix = [
  { v: "libre", t: "Ne plus compter mes dépenses", r: "Imagine : dire oui sans regarder ton compte d'abord." },
  { v: "famille", t: "Rendre ma famille fière", r: "Imagine : leur montrer ce que tu as construit." },
  { v: "quitter", t: "Choisir mes horaires", r: "Imagine : décider de ta journée le matin même." },
  { v: "prouver", t: "Prouver que j'en suis capable", r: "Imagine : ouvrir ton app, en ligne, avec ton nom dessus." },
  { v: "autre", t: "Autre chose", r: "Garde-le en tête. C'est ce qui fait tenir les jours sans." },
];
export const BLOCAGES: Choix = [
  { v: "methode", t: "Je ne sais pas par où commencer", r: "Ton plan commence par une seule action." },
  { v: "attention", t: "Je me disperse", r: "Une étape ouverte à la fois. Le reste attend." },
  { v: "resultat", t: "J'essaie, mais rien ne prend", r: "On vérifie que des gens paieraient avant de construire." },
  { v: "peur", t: "J'ai peur de me tromper", r: "Une petite version coûte peu. On corrige ensuite." },
  { v: "debut", t: "Rien, je commence tout juste", r: "Alors autant prendre le bon ordre dès le départ." },
];
export const HEURES: Choix = [
  { v: "8", t: "Moins de 10 h", r: "C'est court, donc on choisit une idée simple." },
  { v: "15", t: "De 10 à 20 h", r: "De quoi construire et trouver des clients la même semaine." },
  { v: "30", t: "De 20 à 40 h", r: "Un vrai rythme. Tu avances sur deux fronts." },
  { v: "45", t: "Plus de 40 h", r: "Un temps plein. On garde quand même une étape à la fois." },
];
export const DANS_UN_AN: Choix = [
  { v: "premier", t: "Avec mes premiers clients qui paient", r: "C'est l'étape qui change tout." },
  { v: "complement", t: "Avec un vrai complément de revenu", r: "Un petit prix, des clients qui restent, et ça s'additionne." },
  { v: "vivre", t: "Je vis de mon SaaS", r: "On découpe ce but en étapes que tu peux cocher." },
  { v: "vendre", t: "Prêt à le revendre", r: "On garde des chiffres propres dès le premier mois." },
];
export const FREINS = ["monde", "ventes", "prix", "departs"] as const;

export type Reponses = { prenom: string; age: number; activite: string; lance: string; manque: string[]; passion: Passion; reves: string[]; blocage: string; heures: number; objectif: number; horizon: string };

/** Nettoie des réponses venues du navigateur. null si elles sont inutilisables. */
export function validerReponses(x: unknown): Reponses | null {
  if (!x || typeof x !== "object") return null;
  const o = x as Record<string, unknown>;
  const un = <T extends string>(k: string, c: Choix<T>) => c.find((y) => y.v === o[k])?.v ?? "";
  const des = (k: string, c: Choix) => { const l = (Array.isArray(o[k]) ? o[k] : String(o[k] ?? "").split(",")) as unknown[]; return c.filter((y) => l.includes(y.v)).map((y) => y.v); };
  const nb = (k: string, min: number, max: number, d: number) => { const n = Math.round(Number(o[k])); return Number.isFinite(n) && n ? Math.min(max, Math.max(min, n)) : d; };
  const passion = PASSIONS.find((p) => p.v === o.passion)?.v;
  if (!passion) return null;
  return {
    prenom: String(o.prenom ?? "").trim().slice(0, 40), age: nb("age", 18, 99, 18), activite: un("activite", ACTIVITES), lance: un("lance", LANCE), manque: des("manque", MANQUE), passion,
    reves: des("reves", REVES), blocage: un("blocage", BLOCAGES), heures: nb("heures", 1, 80, 8), objectif: nb("objectif", 100, 1000000, 1000), horizon: un("horizon", DANS_UN_AN),
  };
}
