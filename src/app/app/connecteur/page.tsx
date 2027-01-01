import type { Metadata } from "next";
import { couperConnexion } from "../actions";
import { Guide, Outils } from "@/composants/Guide";
import { espace, exigerAbonne } from "@/lib/membre";
import { ouvre, type Niveau } from "@/lib/offres";
export const metadata: Metadata = { title: "Connecteur" };
const PHRASES: [Niveau, string][] = [["starter", "J'ai zéro idée, trouve-moi un SaaS."], ["starter", "Construis la suite de mon SaaS."], ["pro", "Je fais quoi aujourd'hui ?"], ["pro", "Écris-moi le message pour mes premiers clients."], ["pro", "Je passe de 15 à 20 €, je risque quoi ?"], ["pro", "Commence un autre SaaS."],
  ["max", "Analyse les SaaS qui ressemblent au mien et leurs TikTok."], ["max", "Quelle vidéo je tourne aujourd'hui ?"], ["max", "Revois toutes mes pages pour vendre."], ["max", "Contrôle tout avant que je lance."], ["max", "Prépare mes relances."], ["max", "Fais mon bilan de la semaine."]];
const date = (d: string) => new Date(d).toLocaleDateString("fr-FR", { dateStyle: "long", timeZone: "Europe/Paris" });
export default async function P() {
  const moi = await exigerAbonne();
  const { connexions } = await espace();
  return <>
    <div className="pile"><h1>Ton connecteur</h1><p>C&apos;est lui qui relie TrendsMRR à ton Claude.</p></div>
    {connexions.length > 0 && <section className="bloc"><h2>Connexions actives</h2><ul className="connexions">{connexions.map((c) => <li key={c.id}><div><strong>{c.nom}</strong><p className="petit doux">Branché le {date(c.cree_le)}{c.vu_le ? `, utilisé le ${date(c.vu_le)}` : ", pas encore utilisé"}</p></div><form action={couperConnexion.bind(null, c.id)}><button className="bouton clair petit-b">Couper</button></form></li>)}</ul></section>}
    <section className="bloc"><h2>Ce que tu peux lui dire</h2><ul className="phrases">{PHRASES.filter(([n]) => ouvre(moi.offre, n)).map(([, p]) => <li key={p}>{p}</li>)}</ul></section>
    <section className="bloc"><h2>Les outils pour construire et mettre en ligne</h2><Outils /></section>
    <section className="bloc"><h2>{connexions.length ? "Rebrancher TrendsMRR" : "Brancher TrendsMRR"}</h2><Guide /></section>
  </>;
}
