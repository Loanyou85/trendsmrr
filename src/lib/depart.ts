import { euros } from "./calculs.ts";
import type { Choix } from "./projet";

/** Les trois questions du site. Les autres, c'est Claude qui les pose. */
export const CLE_DEPART = "trendsmrr-depart";
export const DEPARTS: Choix = [
  { v: "zero", t: "Je n'ai aucune idée", r: "Parfait, c'est fait pour ça. Claude te pose cinq questions et te propose trois SaaS." },
  { v: "vague", t: "J'ai une vague idée", r: "Claude t'aide à la préciser, puis il la construit avec toi." },
  { v: "precise", t: "J'ai déjà mon idée", r: "On saute la recherche. Claude passe directement à la construction." },
];
export const COMPTES: Choix = [
  { v: "payant", t: "Oui, avec un abonnement", r: "Tu as tout. Tu branches TrendsMRR et tu écris ta première phrase." },
  { v: "gratuit", t: "Oui, sans abonnement", r: "Tu peux brancher TrendsMRR et trouver ton idée. Pour que Claude construise et mette en ligne, il te faudra un abonnement Claude, à part." },
  { v: "non", t: "Non, pas encore", r: "Le compte se crée en deux minutes. Pour que Claude construise et mette en ligne, il te faudra un abonnement Claude, à part." },
];
export type Depart = { depart: string; objectif: number };
export function lireDepart(x: unknown): Depart | null {
  const o = (x && typeof x === "object" ? x : {}) as Record<string, unknown>, objectif = Math.round(Number(o.objectif));
  return DEPARTS.some((d) => d.v === o.depart) && objectif >= 100 && objectif <= 1_000_000 ? { depart: String(o.depart), objectif } : null;
}
/** La première phrase à écrire à Claude. C'est elle qui lance tout. */
export function phrase(d: Depart | null) {
  const vise = `Je vise ${euros(d?.objectif ?? 100000)} par mois.`.replace(/\s/g, " ");
  if (d?.depart === "precise") return `J'ai déjà mon idée de SaaS. On le construit avec TrendsMRR. ${vise}`;
  if (d?.depart === "vague") return `J'ai une vague idée de SaaS. Aide-moi à la préciser avec TrendsMRR, puis on le lance. ${vise}`;
  return `J'ai zéro idée. Je veux lancer mon SaaS avec TrendsMRR. ${vise}`;
}
