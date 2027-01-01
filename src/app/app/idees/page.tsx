import type { Metadata } from "next";
import Link from "next/link";
import { MonIdee } from "@/composants/MonIdee";
import { ReprendrePlan } from "@/composants/ReprendrePlan";
import { prixAffiche } from "@/lib/calculs";
import { ideePerso, ideesPour, PERSO } from "@/lib/idees";
import { espace, exigerAbonne } from "@/lib/membre";
import { choisirIdee } from "../actions";
export const metadata: Metadata = { title: "Mes idées" };
export default async function Idees({ searchParams }: { searchParams: Promise<{ erreur?: string }> }) {
  await exigerAbonne();
  const [{ projet }, { erreur }] = await Promise.all([espace(), searchParams]);
  const profil = projet?.profil, mienne = profil?.mienne;
  const liste = profil ? [...(mienne ? [ideePerso(mienne, profil.passion)] : []), ...ideesPour(profil)] : [];
  return <><div className="pile"><h1 className="moyen">Tes idées de SaaS</h1><p>Choisies avec tes réponses. Garde celle dont tu connais déjà quelqu&apos;un à qui en parler.</p></div>
    {liste.length === 0 && <ReprendrePlan vide />}
    {liste.map((i) => { const ici = i.id === projet!.idee; return <section className={`bloc${ici ? " vedette" : ""}`} key={i.id}>
      <div className="pile"><small className="etiquette">{ici ? "Ton idée du moment" : i.id === PERSO ? "Ton idée à toi" : ["", "Simple à construire", "Demande un peu plus de travail", "La plus longue à construire"][i.effort]}</small><h2>{i.nom}</h2><p>{i.pitch}</p></div>
      <dl className="fiche"><div><dt>Pour qui</dt><dd>{i.cible}</dd></div><div><dt>Le problème</dt><dd>{i.probleme}</dd></div><div><dt>Prix de départ</dt><dd>{prixAffiche(i.prix)} par mois, à tester</dd></div></dl>
      <ul className="liste">{i.fonctions.map((f) => <li key={f}>{f}</li>)}</ul><div className="rang">{ici ? <Link className="bouton" href="/app/prompt">Voir son prompt</Link> : <form action={choisirIdee.bind(null, i.id)}><button className="bouton clair">Choisir cette idée</button></form>}</div>
    </section>; })}
    {profil && <section className="bloc" id="mienne"><div className="pile"><h2>{mienne ? "Modifier mon idée à moi" : "Tu as déjà ton idée ?"}</h2><p>{mienne ? "Change ce que tu veux. Ton prompt est refait avec." : "Écris-la ici. Ton prompt est refait avec elle, et le reste de ton espace suit."}</p></div><MonIdee m={mienne} erreur={Boolean(erreur)} /></section>}
  </>;
}
