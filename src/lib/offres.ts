/** Les trois offres. Les prix et ce que chacune ouvre : le site, le connecteur et le paiement lisent tous ce fichier. */
export type Niveau = "starter" | "pro" | "max";
export type Rythme = "mois" | "an";
export type Forfait = { id: Niveau; nom: string; pour: string; mois: number; an: number; saas: number | null; liens: Record<Rythme, string | null> };
/** L'année coûte dix mois. `lien` : lien de paiement Stripe, public par nature. Sans lien, l'offre n'est pas en vente. */
export const FORFAITS: Forfait[] = [
  { id: "starter", nom: "Starter", pour: "Pour créer ton SaaS", mois: 16.99, an: 169.9, saas: 1, liens: { mois: "https://buy.stripe.com/5kQdR9fdJdXg9ju6CT53O03", an: "https://buy.stripe.com/9B63cv0iP5qKcvG5yP53O04" } },
  { id: "pro", nom: "Pro", pour: "Pour trouver tes clients", mois: 29.99, an: 299.9, saas: 3, liens: { mois: "https://buy.stripe.com/eVq28r1mT7yS53e5yP53O05", an: "https://buy.stripe.com/00w3cv2qX4mGcvG0ev53O06" } },
  { id: "max", nom: "Max", pour: "Pour vendre en grand", mois: 59.99, an: 599.9, saas: null, liens: { mois: "https://buy.stripe.com/5kQbJ17Lh5qKbrC6CT53O07", an: "https://buy.stripe.com/aFa9ATghNg5ofHS2mD53O08" } },
];
const RANG: Record<Niveau, number> = { starter: 1, pro: 2, max: 3 };
/** L'offre `a` ouvre-t-elle ce qui demande l'offre `b` ? */
export const ouvre = (a: Niveau | null | undefined, b: Niveau) => Boolean(a && RANG[a] >= RANG[b]);
export const forfait = (id: Niveau) => FORFAITS.find((f) => f.id === id)!;
export const niveauDe = (x: unknown): Niveau | null => FORFAITS.find((f) => f.id === x)?.id ?? null;
export const nbSaas = (f: Forfait) => f.saas === null ? "SaaS illimités" : f.saas === 1 ? "1 SaaS" : `${f.saas} SaaS`;
