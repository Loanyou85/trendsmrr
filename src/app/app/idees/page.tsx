import type { Metadata } from "next";
import Link from "next/link";
import { Cadenas } from "@/composants/Cadenas";
import { ReprendrePlan } from "@/composants/ReprendrePlan";
import { prixAffiche } from "@/lib/calculs";
import { ideesPour } from "@/lib/idees";
import { espace, exigerMembre } from "@/lib/membre";
import { choisirIdee } from "../actions";
export const metadata: Metadata = { title: "Mes idées" };
export default async function Idees() {
  const [moi, { projet }] = await Promise.all([exigerMembre(), espace()]);
  const liste = projet?.profil ? ideesPour(projet.profil) : [];
  return <><div className="pile"><h1 className="moyen">Tes idées de SaaS</h1><p>Choisies avec tes réponses. Garde celle dont tu connais déjà quelqu&apos;un à qui en parler.</p></div>
    {liste.length === 0 && <ReprendrePlan vide />}
    {(moi.abonne ? liste : liste.slice(0, 1)).map((i) => { const ici = i.id === projet!.idee; return <section className={`bloc${ici ? " vedette" : ""}`} key={i.id}>
      <div className="pile"><small className="etiquette">{ici ? "Ton idée du moment" : ["", "Simple à construire", "Demande un peu plus de travail", "La plus longue à construire"][i.effort]}</small><h2>{i.nom}</h2><p>{i.pitch}</p></div>
      <dl className="fiche"><div><dt>Pour qui</dt><dd>{i.cible}</dd></div><div><dt>Le problème</dt><dd>{i.probleme}</dd></div><div><dt>Prix de départ</dt><dd>{prixAffiche(i.prix)} par mois, à tester</dd></div></dl>
      {moi.abonne && <><ul className="liste">{i.fonctions.map((f) => <li key={f}>{f}</li>)}</ul><div className="rang">{ici ? <Link className="bouton" href="/app/prompts">Copier son prompt</Link> : <form action={choisirIdee.bind(null, i.id)}><button className="bouton clair">Choisir cette idée</button></form>}</div></>}
    </section>; })}
    {!moi.abonne && liste.length > 0 && <Cadenas titre="Deux autres idées et le prompt complet">Les fonctions à construire, le prompt qui crée ton SaaS de zéro et les stratégies pour trouver tes premiers clients.</Cadenas>}
  </>;
}
