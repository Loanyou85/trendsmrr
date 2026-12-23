"use client";
import { clientsPour, euros, nbClients } from "@/lib/calculs";
import { Curseur } from "./Curseur";

/** Échelle en puissances de dix : 1 000 € à gauche, 10 000 € au milieu, 100 000 € à droite. */
export const montant = (p: number) => { const v = 1000 * 10 ** (p / 100), pas = v < 10000 ? 100 : 1000; return Math.round(v / pas) * pas; };
const NIVEAUX = [[3000, "Bon départ", "De quoi changer tes fins de mois."], [7000, "Vrai revenu", "Là, on parle d'un salaire."], [15000, "Ambitieux", "C'est de l'ambition. Ton plan part de ce chiffre."], [40000, "Très ambitieux", "Tu vises une entreprise, pas un petit plus."], [90000, "Énorme", "Peu de gens osent l'écrire. On découpe ce chiffre en paliers."], [Infinity, "Hors norme", "Tu vises tout en haut. Un palier après l'autre."]] as const;
export function Objectif({ p, change }: { p: number; change: (p: number) => void }) {
  const v = montant(p), i = NIVEAUX.findIndex(([m]) => v < m), [, nom, texte] = NIVEAUX[i];
  return <div className={`curseur objectif${p === 200 ? " sommet" : ""}`} style={{ "--k": p / 200 } as React.CSSProperties}>
    <div className="niveau"><span className="halo" aria-hidden="true"><i /><i /></span><strong className="grand nombre">{euros(v)}</strong><span key={nom} className="insigne etiquette">{nom}</span></div>
    <Curseur muet nom="Revenu mensuel visé" min={0} max={200} valeur={p} texte={euros(v)} change={change} bornes={["1 000 €", "100 000 €"]} />
    <p key={i} className="mot-niveau">{texte}<br />À 19 € par mois, ça fait <span className="cle">{nbClients(clientsPour(v, 19)!)}</span>.</p>
  </div>;
}
