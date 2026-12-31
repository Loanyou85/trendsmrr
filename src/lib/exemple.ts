import type { Idee } from "./idees";

/** L'exemple montré sur l'écran des prix. Il n'est pas dans IDEES : les idées du catalogue restent réservées à l'accès payant. */
export const IDEE_EXEMPLE: Omit<Idee, "passion"> = {
  id: "exemple", nom: "Le carnet des profs de musique", pitch: "L'élève sait quoi travailler jusqu'au prochain cours.",
  cible: "professeurs de musique", probleme: "Leurs élèves oublient les exercices, et chaque cours recommence au même point.",
  prix: 15, canal: "direct", effort: 1,
  fonctions: ["Noter les exercices de la semaine en moins d'une minute, à la fin du cours", "Envoyer le programme à l'élève par un lien, sans mot de passe", "L'élève coche ce qu'il a travaillé", "Le professeur voit qui a travaillé avant d'arriver au cours"],
  donnees: ["professeur", "élève", "cours", "exercice"], accroche: "Vos élèves travaillent. Même sans vous.",
};
export type Extrait = { debut: string; montrees: number; total: number };
/** Le début d'un texte payant, avec le compte réel de ses lignes. Seul ce début part vers le navigateur. */
export function extrait(texte: string, montrees: number): Extrait {
  const l = texte.split("\n").filter((x) => x.trim());
  return { debut: l.slice(0, montrees).join("\n"), montrees: Math.min(montrees, l.length), total: l.length };
}
/** La première phrase d'un message type, remplie avec l'exemple. */
export const premierePhrase = (modele: string) => modele.slice(0, modele.indexOf(". ") + 1)
  .replace("[métier]", "les professeurs de musique").replace("[problème]", "le suivi entre deux cours");
