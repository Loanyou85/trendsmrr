import type { Metadata } from "next";
import { ajouterReleve } from "../actions";
import { euros } from "@/lib/calculs";
import { espace, exigerAbonne } from "@/lib/membre";
export const metadata: Metadata = { title: "Chiffres" };
const nom = (m: string) => new Date(`${m}T00:00:00Z`).toLocaleDateString("fr-FR", { month: "long", year: "numeric", timeZone: "UTC" });
export default async function Chiffres({ searchParams }: { searchParams: Promise<{ erreur?: string }> }) {
  await exigerAbonne();
  const [{ releves }, { erreur }] = await Promise.all([espace(), searchParams]);
  const max = Math.max(1, ...releves.map((r) => r.mrr));
  return <><div className="pile"><h1 className="moyen">Tes chiffres</h1><p>Une ligne par mois. Saisir un mois déjà présent le remplace.</p></div>
    {erreur && <p className="erreur" role="alert">Vérifie le mois, le revenu et le nombre de clients.</p>}
    <form action={ajouterReleve} className="bloc"><div className="grille-champs">
      <label className="champ"><span>Mois</span><input name="mois" type="month" required placeholder="2026-12" pattern="\d{4}-\d{2}" defaultValue={new Date().toISOString().slice(0, 7)} /></label>
      <label className="champ"><span>Revenu mensuel récurrent (€)</span><input name="mrr" type="number" min={0} step="0.01" inputMode="decimal" required /></label>
      <label className="champ"><span>Clients payants</span><input name="clients" type="number" min={0} step={1} inputMode="numeric" required /></label></div>
      <div><button className="bouton">Enregistrer le mois</button></div></form>
    {releves.length === 0 ? <p className="info">Ton premier mois apparaîtra ici. Zéro est un bon point de départ.</p> :
      <section className="bloc"><table><thead><tr><th scope="col">Mois</th><th scope="col">Revenu</th><th scope="col">Clients</th><th scope="col">Par client</th></tr></thead><tbody>
        {releves.map((r) => <tr key={r.mois}><th scope="row">{nom(r.mois)}</th><td className="nombre">{euros(r.mrr)}<div className="jauge" aria-hidden="true"><i style={{ width: `${(r.mrr / max) * 100}%` }} /></div></td><td className="nombre">{r.clients}</td><td className="nombre">{r.clients ? euros(r.mrr / r.clients, 2) : "0 €"}</td></tr>)}</tbody></table></section>}
  </>;
}
