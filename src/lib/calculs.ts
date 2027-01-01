import type { Mienne, Reponses } from "./projet";
import type { Canal, Etape, Famille, Fiche } from "./strategies";

export type ParamsSimulation = { prix: number; nouveaux: number; depart: number; hausse: number };
export type MoisSimule = { mois: number; prix: number; stable: number; avecHausses: number; hausse: boolean };

/** Projection sur 12 mois. Une hausse tous les 4 mois, appliquée aux nouveaux clients seulement. */
export function simuler({ prix, nouveaux, depart, hausse }: ParamsSimulation): MoisSimule[] {
  const reste = 1 - depart / 100;
  let stable = 0, avec = 0, courant = prix;
  return Array.from({ length: 12 }, (_, i) => {
    const monte = i > 0 && i % 4 === 0;
    if (monte) courant *= 1 + hausse / 100;
    stable = stable * reste + nouveaux * prix;
    avec = avec * reste + nouveaux * courant;
    return { mois: i + 1, prix: courant, stable, avecHausses: avec, hausse: monte };
  });
}

/** Part des clients que l'on peut perdre en passant d'un prix à l'autre sans gagner moins (0 à 1). */
export function seuilDePerte(ancien: number, nouveau: number): number {
  return nouveau > ancien && ancien >= 0 ? 1 - ancien / nouveau : 0;
}

export type Projet = {
  offre: string; cible: string; etape: Etape; prix: number; clients: number; heures: number; canal: Canal;
  frein?: Frein; objectif?: number; idee?: string | null; profil?: (Reponses & { mienne?: Mienne }) | null; etude?: unknown;
};
export type Frein = "monde" | "ventes" | "prix" | "departs";
const FAMILLE_DU_FREIN: Record<Frein, Famille> = { monde: "Trouver", ventes: "Convertir", prix: "Tarifer", departs: "Garder" };

/** Nombre de clients à ce prix pour atteindre l'objectif mensuel. */
export const clientsPour = (objectif: number, prix: number) => (prix > 0 ? Math.ceil(objectif / prix) : null);

/** Les trois stratégies à lancer d'abord : étape obligatoire, puis canal préféré et temps disponible. */
export function recommander<T extends Fiche>(p: Projet, toutes: T[], faites: string[] = []): T[] {
  return toutes
    .filter((s) => s.etapes.includes(p.etape) && !faites.includes(s.slug))
    .map((s, i) => ({
      s, i,
      score: (p.frein && s.famille === FAMILLE_DU_FREIN[p.frein] ? 6 : 0) + (s.canaux.includes(p.canal) ? 3 : 0) + (s.heures <= p.heures ? 2 : 0)
        + (s.famille === "Tarifer" && p.clients >= 10 ? 2 : 0),
    }))
    .sort((a, b) => b.score - a.score || a.i - b.i)
    .slice(0, 3)
    .map(({ s }) => s);
}

export const euros = (n: number, decimales = 0) =>
  new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR", minimumFractionDigits: decimales, maximumFractionDigits: decimales }).format(n);
export const nbClients = (n: number) => `${n.toLocaleString("fr-FR")} client${n > 1 ? "s" : ""}`;
export const prixAffiche = (n: number) => euros(n, Number.isInteger(n) ? 0 : 2);
