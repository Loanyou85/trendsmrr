import type { Frein, Projet } from "./calculs";
import type { Canal, Etape } from "./strategies";

export const CLE_PROJET = "trendsmrr-projet";
/** v : valeur, t : libellé, r : ce que l'on répond quand la personne choisit. */
export type Choix<T extends string = string> = { v: T; t: string; r: string }[];

export const ETAPES: Choix<Etape> = [
  { v: "idee", t: "Je n'ai rien à vendre pour l'instant", r: "Bon moment pour vérifier qu'on paierait, avant de construire." },
  { v: "produit", t: "J'ai un produit, mais aucun client", r: "On va chercher les dix premiers à la main." },
  { v: "premiers", t: "J'ai entre 1 et 30 clients", r: "Tu sais vendre. Il faut maintenant un canal qui se répète." },
  { v: "croissance", t: "J'ai plus de 30 clients", r: "À ce stade, ton prix est souvent le levier le plus rapide." },
];
export const FREINS: Choix<Frein> = [
  { v: "monde", t: "Presque personne ne me découvre", r: "On commence par aller là où tes clients parlent déjà." },
  { v: "ventes", t: "On visite, mais on n'achète pas", r: "Le problème est souvent la première phrase de la page." },
  { v: "prix", t: "Je vends, mais pas assez cher", r: "On calcule combien tu peux augmenter sans y perdre." },
  { v: "departs", t: "Mes clients repartent vite", r: "Garder un client coûte moins cher que d'en trouver un autre." },
];
export const CANAUX: Choix<Canal> = [
  { v: "ecrit", t: "Écrire", r: "Réponses, pages et e-mails : ton plan sera surtout écrit." },
  { v: "video", t: "Filmer", r: "Ton écran suffit, tu n'as pas besoin de te montrer." },
  { v: "direct", t: "Discuter avec des gens", r: "C'est le chemin le plus court vers une première vente." },
  { v: "produit", t: "Construire le produit", r: "On choisira des actions qui passent par le produit lui-même." },
];
export const ESSAIS: Choix = [
  { v: "contenu", t: "Publier des articles", r: "" },
  { v: "video", t: "Poster des vidéos", r: "" },
  { v: "messages", t: "Contacter des gens un par un", r: "" },
  { v: "lancement", t: "Faire un lancement", r: "" },
  { v: "rien", t: "Rien de tout ça", r: "" },
];
/** Une stratégie déjà tentée n'est pas proposée en premier. */
export const DEJA_TENTE: Record<string, string> = {
  contenu: "page-alternative", video: "demo-en-public", messages: "vingt-conversations", lancement: "lancement-par-vagues",
};
export const MOMENTS: Choix = [
  { v: "le matin", t: "Le matin", r: "Avant que la journée ne prenne toute la place." },
  { v: "le midi", t: "Le midi", r: "Des actions courtes, faciles à finir." },
  { v: "le soir", t: "Le soir", r: "On évitera les tâches qui demandent un appel." },
  { v: "le week-end", t: "Le week-end", r: "Deux vrais blocs de travail valent mieux que dix miettes." },
];

/** Nettoie des réponses venues du navigateur. null si elles sont inutilisables. */
export function validerProjet(x: unknown): Projet | null {
  if (!x || typeof x !== "object") return null;
  const o = x as Record<string, unknown>;
  const texte = (k: string) => String(o[k] ?? "").trim().slice(0, 300);
  const nb = (k: string, min: number, max: number, defaut: number) => {
    const n = Number(o[k]);
    return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : defaut;
  };
  const parmi = <T extends string>(k: string, c: Choix<T>) => c.find((y) => y.v === o[k])?.v;
  const etape = parmi("etape", ETAPES), canal = parmi("canal", CANAUX), frein = parmi("frein", FREINS);
  if (!texte("offre") || !texte("cible") || !etape || !canal || !frein) return null;
  return {
    offre: texte("offre"), cible: texte("cible"), etape, canal, frein,
    prix: nb("prix", 0, 99999, 0), clients: Math.round(nb("clients", 0, 1e6, 0)),
    heures: Math.round(nb("heures", 1, 80, 5)), objectif: Math.round(nb("objectif", 1, 1e6, 1000)),
  };
}
