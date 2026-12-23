import type { Metadata } from "next";
import Link from "next/link";
import { Page } from "@/composants/Cadre";
import { membre } from "@/lib/membre";
import { lancements } from "@/lib/radar";
export const metadata: Metadata = { title: "Radar des lancements", description: "Les produits lancés cette semaine qui attirent le plus vite l'attention." };

export default async function Radar() {
  const [moi, liste] = await Promise.all([membre(), lancements()]);
  const vus = liste?.slice(0, moi?.abonne ? 40 : 8);
  return (
    <Page connecte={Boolean(moi)}>
      <div className="cadre section article">
        <div className="pile"><h1>Le radar</h1><p>Les produits présentés sur Hacker News depuis sept jours, classés par points gagnés à l&apos;heure. Regarde la phrase qui les présente : c&apos;est elle qui a fait cliquer.</p></div>
        {!vus ? <p className="info">La source ne répond pas en ce moment. Reviens dans quelques minutes.</p>
          : vus.length === 0 ? <p className="info">Aucun lancement ne ressort cette semaine.</p>
          : <ol className="radar">{vus.map((l) => <li key={l.id}><strong className="nombre">{l.vitesse.toLocaleString("fr-FR", { maximumFractionDigits: 1 })}<small className="petit doux"> /h</small></strong><div><a href={l.url} rel="noopener noreferrer" target="_blank" lang="en">{l.titre}</a><p className="petit doux">{l.points} points, {l.commentaires} commentaires</p></div></li>)}</ol>}
        {!moi?.abonne && liste && liste.length > 8 && <p><Link href="/tarifs">Voir les {liste.length} lancements avec l&apos;abonnement</Link></p>}
      </div>
    </Page>
  );
}
