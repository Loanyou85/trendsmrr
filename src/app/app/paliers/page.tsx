import type { Metadata } from "next";
import { Cadenas } from "@/composants/Cadenas";
import { Tache } from "@/composants/Tache";
import { espace, exigerMembre } from "@/lib/membre";
import { PALIERS } from "@/lib/paliers";
export const metadata: Metadata = { title: "Paliers" };
export default async function Paliers() {
  const [moi, { faites }] = await Promise.all([exigerMembre(), espace()]);
  const visibles = moi.abonne ? PALIERS : PALIERS.slice(0, 1);
  return <><h1 className="moyen">Les cinq paliers</h1>
    {visibles.map((p) => <section className="bloc" key={p.id}><div className="pile"><h2>{p.nom}</h2><p>{p.but}</p><p className="petit doux">{p.repere}</p></div><ul>{p.taches.map((t) => <Tache key={t.id} t={t} faite={faites.includes(t.id)} />)}</ul></section>)}
    {!moi.abonne && <Cadenas titre="Quatre paliers de plus">{PALIERS.slice(1).map((p) => p.nom).join(", ")}. Seize tâches guidées, chacune reliée à sa méthode.</Cadenas>}
  </>;
}
