import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Page } from "@/composants/Cadre";
import { Copier } from "@/composants/Copier";
import { membre } from "@/lib/membre";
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
        {s.libre || moi?.abonne ? <>
          <section><h2>Les cinq actions</h2><ol className="numeros">{s.actions.map((a) => <li key={a}><span>{a}</span></li>)}</ol></section>
          <section><h2>Le message à adapter</h2><p className="modele">{s.modele}</p><Copier texte={s.modele} /></section>
          <section><h2>L&apos;erreur à éviter</h2><p>{s.piege}</p></section>
        </> : <section className="bloc fort"><h2>La suite est dans l&apos;abonnement</h2><p>Les cinq actions, le message à copier et l&apos;erreur à éviter.</p><div className="rang"><Link className="bouton" href="/tarifs">Voir les durées</Link><Link className="bouton clair" href="/strategies">Lire une stratégie libre</Link></div></section>}
      </article>
    </Page>
  );
}
