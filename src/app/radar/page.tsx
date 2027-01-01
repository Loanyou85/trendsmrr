import type { Metadata } from "next";
import { Cadenas, Verrou } from "@/composants/Cadenas";
import { Page } from "@/composants/Cadre";
import { membre } from "@/lib/membre";
import { ouvre } from "@/lib/offres";
import { lancements } from "@/lib/radar";
export const metadata: Metadata = { title: "Radar des lancements", description: "Les produits lancés cette semaine qui attirent le plus vite l'attention." };

export default async function Radar() {
  const moi = await membre();
  const vus = ouvre(moi?.offre, "pro") ? (await lancements())?.slice(0, 40) : [];
  return (
    <Page connecte={Boolean(moi)}>
      <div className="cadre section article">
        <div className="pile"><h1>Le radar</h1><p>Les produits présentés sur Hacker News depuis sept jours, classés par points gagnés à l&apos;heure. Regarde la phrase qui les présente : c&apos;est elle qui a fait cliquer.</p></div>
        {moi?.offre === "starter" ? <Verrou niveau="pro" titre="Le radar est dans l'offre Pro">Les lancements de la semaine, classés par vitesse, avec la phrase qui les présente.</Verrou>
          : !moi?.offre ? <Cadenas titre="Le radar s'ouvre dans ton espace">Les lancements de la semaine, classés par vitesse, avec la phrase qui les présente.</Cadenas>
          : !vus ? <p className="info">La source ne répond pas en ce moment. Reviens dans quelques minutes.</p>
          : vus.length === 0 ? <p className="info">Aucun lancement ne ressort cette semaine.</p>
          : <ol className="radar">{vus.map((l) => <li key={l.id}><strong className="nombre">{l.vitesse.toLocaleString("fr-FR", { maximumFractionDigits: 1 })}<small className="petit doux"> /h</small></strong><div><a href={l.url} rel="noopener noreferrer" target="_blank" lang="en">{l.titre}</a><p className="petit doux">{l.points} points, {l.commentaires} commentaires</p></div></li>)}</ol>}
      </div>
    </Page>
  );
}
