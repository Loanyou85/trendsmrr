import type { Metadata } from "next";
import { couperConnexion } from "../actions";
import { Guide, Outils } from "@/composants/Guide";
import { espace, exigerAbonne } from "@/lib/membre";
export const metadata: Metadata = { title: "Connecteur" };
const PHRASES = ["J'ai zéro idée, trouve-moi un SaaS.", "Construis la suite de mon SaaS.", "Je fais quoi aujourd'hui ?", "Écris-moi le message pour mes premiers clients.", "Je passe de 15 à 20 €, je risque quoi ?", "Note mes chiffres du mois."];
const date = (d: string) => new Date(d).toLocaleDateString("fr-FR", { dateStyle: "long", timeZone: "Europe/Paris" });
export default async function P() {
  await exigerAbonne();
  const { connexions } = await espace();
  return <>
    <div className="pile"><h1>Ton connecteur</h1><p>C&apos;est lui qui relie TrendsMRR à ton Claude.</p></div>
    {connexions.length > 0 && <section className="bloc"><h2>Connexions actives</h2><ul className="connexions">{connexions.map((c) => <li key={c.id}><div><strong>{c.nom}</strong><p className="petit doux">Branché le {date(c.cree_le)}{c.vu_le ? `, utilisé le ${date(c.vu_le)}` : ", pas encore utilisé"}</p></div><form action={couperConnexion.bind(null, c.id)}><button className="bouton clair petit-b">Couper</button></form></li>)}</ul></section>}
    <section className="bloc"><h2>Ce que tu peux lui dire</h2><ul className="phrases">{PHRASES.map((p) => <li key={p}>{p}</li>)}</ul></section>
    <section className="bloc"><h2>Les outils pour construire et mettre en ligne</h2><Outils /></section>
    <section className="bloc"><h2>{connexions.length ? "Rebrancher TrendsMRR" : "Brancher TrendsMRR"}</h2><Guide /></section>
  </>;
}
