import type { Metadata } from "next";
import { Tache } from "@/composants/Tache";
import { espace, exigerAbonne } from "@/lib/membre";
import { PALIERS } from "@/lib/paliers";
export const metadata: Metadata = { title: "Paliers" };
export default async function Paliers() {
  await exigerAbonne();
  const { faites } = await espace();
  return <><h1 className="moyen">Les six paliers</h1>
    {PALIERS.map((p) => <section className="bloc" key={p.id}><div className="pile"><h2>{p.nom}</h2><p>{p.but}</p><p className="petit doux">{p.repere}</p></div><ul>{p.taches.map((t) => <Tache key={t.id} t={t} faite={faites.includes(t.id)} />)}</ul></section>)}
  </>;
}
