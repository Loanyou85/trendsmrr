import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Cadenas, Verrou } from "@/composants/Cadenas";
import { Page } from "@/composants/Cadre";
import { Copier } from "@/composants/Copier";
import { membre } from "@/lib/membre";
import { ouvre } from "@/lib/offres";
import { strategie } from "@/lib/strategies";

type P = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const s = strategie((await params).slug);
  return s ? { title: s.titre, description: s.resume } : {};
}

export default async function FicheStrategie({ params }: P) {
  const s = strategie((await params).slug);
  if (!s) notFound();
  const moi = await membre();
  return (
    <Page connecte={Boolean(moi)}>
      <article className="cadre section article">
        <div className="pile"><p><Link href={`/strategies?famille=${s.famille}`}>{s.famille}</Link></p><h1>{s.titre}</h1><p className="accroche">{s.resume}</p></div>
        <dl className="faits"><div><dt>Temps</dt><dd>{s.heures} h</dd></div><div><dt>Budget</dt><dd>{s.budget}</dd></div><div><dt>Le signal que ça marche</dt><dd>{s.signal}</dd></div></dl>
        {ouvre(moi?.offre, "pro") ? <>
          <section><h2>Les cinq actions</h2><ol className="numeros">{s.actions.map((a) => <li key={a}><span>{a}</span></li>)}</ol></section>
          <section><h2>Le message à adapter</h2><p className="modele">{s.modele}</p><Copier texte={s.modele} /></section>
          <section><h2>L&apos;erreur à éviter</h2><p>{s.piege}</p></section>
        </> : moi?.offre ? <Verrou niveau="pro" titre="La suite est dans l'offre Pro">Les cinq actions, le message à copier et l&apos;erreur à éviter.</Verrou> : <Cadenas titre="La suite se passe dans Claude">Il te donne les cinq actions, adapte le message à ton SaaS et te dit quelle erreur éviter.</Cadenas>}
      </article>
    </Page>
  );
}
