"use client";
import { clientsPour, euros, nbClients } from "@/lib/calculs";
import { Curseur } from "./Curseur";

/** Échelle en puissances de dix : 1 000 € à gauche, 10 000 € au milieu, 100 000 € à droite. */
export const montant = (p: number) => { const v = 1000 * 10 ** (p / 100), pas = v < 10000 ? 100 : 1000; return Math.round(v / pas) * pas; };
const NIVEAUX = [[3000, "De quoi changer tes fins de mois."], [7000, "Là, on parle d'un salaire."], [15000, "C'est de l'ambition. Claude partira de ce chiffre."], [40000, "Tu vises une entreprise, pas un petit plus."], [90000, "Peu de gens osent l'écrire. On découpe ce chiffre en paliers."], [Infinity, "Tu vises tout en haut. Un palier après l'autre."]] as const;
export function Objectif({ p, change }: { p: number; change: (p: number) => void }) {
  const v = montant(p), i = NIVEAUX.findIndex(([m]) => v < m);
  return <div className="objectif">
    <strong className="grand nombre"><span>{euros(v)}</span></strong>
    <Curseur muet nom="Revenu mensuel visé" min={0} max={200} valeur={p} texte={euros(v)} change={change} bornes={["1 000 €", "100 000 €"]} />
    <p>{NIVEAUX[i][1]}</p><p className="petit doux">À 19 € par mois, ça fait {nbClients(clientsPour(v, 19)!)}. C&apos;est un objectif, pas une promesse.</p>
  </div>;
}
