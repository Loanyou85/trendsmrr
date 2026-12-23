import Link from "next/link";
import { Registre } from "@/composants/Registre";
import { ReprendrePlan } from "@/composants/ReprendrePlan";
import { Tache } from "@/composants/Tache";
import { clientsPour, euros, prixAffiche, recommander } from "@/lib/calculs";
import { espace, exigerMembre } from "@/lib/membre";
import { PALIERS } from "@/lib/paliers";
import { STRATEGIES } from "@/lib/strategies";
const DEPART = { idee: 0, produit: 1, premiers: 2, croissance: 3 };

export default async function Semaine() {
  const [moi, { projet, faites }] = await Promise.all([exigerMembre(), espace()]);
  if (!projet) return <><h1 className="moyen">Bienvenue</h1><ReprendrePlan vide /></>;
  // Le palier en cours est le premier non terminé à partir du point de départ déclaré.
  const i = Math.max(DEPART[projet.etape], 0);
  const palier = PALIERS.slice(i).find((p) => p.taches.some((t) => !faites.includes(t.id))) ?? PALIERS[PALIERS.length - 1];
  const ouvert = moi.abonne || palier === PALIERS[0];
  const n = palier.taches.filter((t) => faites.includes(t.id)).length;
  const prix = projet.prix || 19;
  return <>
    <ReprendrePlan vide={false} />
    <div className="pile"><h1 className="moyen">{palier.nom}</h1><p>{palier.but}</p></div>
    <div className="colonnes">
      <section className="bloc"><h2>À faire maintenant</h2><div className="jauge" role="progressbar" aria-label="Avancement du palier" aria-valuemin={0} aria-valuemax={palier.taches.length} aria-valuenow={n}><i style={{ width: `${(n / palier.taches.length) * 100}%` }} /></div>
        {ouvert ? <ul>{palier.taches.map((t) => <Tache key={t.id} t={t} faite={faites.includes(t.id)} />)}</ul>
          : <><p>Ce palier contient {palier.taches.length} tâches guidées. Il s&apos;ouvre avec l&apos;abonnement.</p><div className="rang"><Link className="bouton" href="/tarifs">Débloquer le plan complet</Link><Link className="bouton clair" href="/app/paliers">Voir le palier gratuit</Link></div></>}
      </section>
      <section className="bloc"><h2>Ton objectif</h2><p>{euros(projet.objectif ?? 1000)} par mois, soit <span className="cle">{clientsPour(projet.objectif ?? 1000, prix)!.toLocaleString("fr-FR")} clients</span> à {prixAffiche(prix)}.</p><p className="petit doux">{projet.offre}, pour {projet.cible}</p><p><Link href="/diagnostic">Refaire mon plan</Link></p></section>
    </div>
    <section className="ecart"><h2>Tes trois stratégies</h2><Registre liste={recommander(projet, STRATEGIES)} abonne={moi.abonne} /></section>
  </>;
}
