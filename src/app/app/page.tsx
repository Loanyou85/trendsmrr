import Link from "next/link";
import { redirect } from "next/navigation";
import { Confirmation } from "@/composants/Confirmation";
import { Copier } from "@/composants/Copier";
import { Noter } from "@/composants/Mesure";
import { Registre } from "@/composants/Registre";
import { ReprendrePlan } from "@/composants/ReprendrePlan";
import { Tache } from "@/composants/Tache";
import { clientsPour, euros, prixAffiche, recommander } from "@/lib/calculs";
import { espace, exigerMembre } from "@/lib/membre";
import { EDITEUR } from "@/lib/editeur";
import { ideeDe } from "@/lib/idees";
import { PALIERS } from "@/lib/paliers";
import { promptCreation } from "@/lib/prompt-creation";
import { STRATEGIES } from "@/lib/strategies";
const DEPART = { idee: 0, produit: 2, premiers: 3, croissance: 4 };

export default async function Semaine({ searchParams }: { searchParams: Promise<{ paiement?: string }> }) {
  const [moi, { projet, faites }, { paiement }] = await Promise.all([exigerMembre(), espace(), searchParams]);
  if (!moi.abonne) {
    if (paiement !== "ok") redirect("/tarifs");
    return <Confirmation email={EDITEUR.email} />;
  }
  const paye = paiement === "ok" && <Noter etape="paye" />;
  if (!projet) return <><h1 className="moyen">Bienvenue</h1>{paye}<ReprendrePlan vide /></>;
  // Le palier en cours est le premier non terminé à partir du point de départ déclaré.
  const i = Math.max(DEPART[projet.etape], 0);
  const palier = PALIERS.slice(i).find((p) => p.taches.some((t) => !faites.includes(t.id))) ?? PALIERS[PALIERS.length - 1];
  const n = palier.taches.filter((t) => faites.includes(t.id)).length;
  const prix = projet.prix || 19, idee = ideeDe(projet.idee), nom = projet.profil?.prenom;
  return <>
    {paye}
    <ReprendrePlan vide={false} />
    {idee && <section className="bloc vedette"><div className="pile"><small className="etiquette">{nom ? `Le SaaS de ${nom}` : "Ton SaaS"}</small><h1 className="moyen">{idee.nom}</h1><p>{idee.pitch}</p></div>
      <div className="rang"><Copier texte={promptCreation(idee)} libelle="Copier mon prompt" fort /><Link className="bouton clair" href="/app/prompt">Lire le prompt</Link><Link className="bouton clair" href="/app/idees">Voir mes idées</Link></div></section>}
    <div className="pile">{idee ? <h2>Étape en cours : {palier.nom}</h2> : <h1 className="moyen">{palier.nom}</h1>}<p>{palier.but}</p></div>
    <div className="colonnes">
      <section className="bloc"><h2>À faire maintenant</h2><div className="jauge" role="progressbar" aria-label="Avancement du palier" aria-valuemin={0} aria-valuemax={palier.taches.length} aria-valuenow={n}><i style={{ width: `${(n / palier.taches.length) * 100}%` }} /></div>
        <ul>{palier.taches.map((t) => <Tache key={t.id} t={t} faite={faites.includes(t.id)} />)}</ul>
      </section>
      <section className="bloc"><h2>Ton objectif</h2><p>{euros(projet.objectif ?? 1000)} par mois, soit <span className="cle">{clientsPour(projet.objectif ?? 1000, prix)!.toLocaleString("fr-FR")} clients</span> à {prixAffiche(prix)}.</p><p className="petit doux">{projet.offre}, pour {projet.cible}</p><p><Link href="/diagnostic">Refaire mon plan</Link></p></section>
    </div>
    <section className="ecart"><h2>Tes stratégies pour commencer</h2><Registre liste={recommander(projet, STRATEGIES)} /></section>
  </>;
}
