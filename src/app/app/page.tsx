import Link from "next/link";
import { redirect } from "next/navigation";
import { MaPhrase, Veille } from "@/composants/Branchement";
import { Verrou } from "@/composants/Cadenas";
import { Confirmation } from "@/composants/Confirmation";
import { Guide } from "@/composants/Guide";
import { Coche } from "@/composants/Icones";
import { MesSaas } from "@/composants/MesSaas";
import { Noter } from "@/composants/Mesure";
import { Tache } from "@/composants/Tache";
import { clientsPour, euros, prixAffiche } from "@/lib/calculs";
import { CHANTIER, etapeChantier } from "@/lib/chantier";
import { choisie, tachesDuMoment } from "@/lib/connecteur/dire";
import { EDITEUR } from "@/lib/editeur";
import { ideeRetenue } from "@/lib/idees";
import { espace, exigerMembre } from "@/lib/membre";
import { ouvre } from "@/lib/offres";

export default async function MonSaas({ searchParams }: { searchParams: Promise<{ paiement?: string; erreur?: string }> }) {
  const [moi, { projet, faites, releves, connexions, autres }, { paiement, erreur }] = await Promise.all([exigerMembre(), espace(), searchParams]);
  if (!moi.offre) {
    if (paiement !== "ok") redirect(connexions.length ? "/tarifs" : "/brancher");
    return <Confirmation email={EDITEUR.email} />;
  }
  const paye = paiement === "ok" && <Noter etape="paye" />;
  if (!connexions.length) return <>{paye}
    <div className="pile"><h1>Branche ton Claude</h1><p>Quatre étapes, une seule fois. Après, tu lui parles et il s&apos;occupe du reste.</p></div><Veille /><Guide />
  </>;
  const branche = <Noter etape="branche" />;
  const idee = ideeRetenue(projet), choisi = choisie(projet, faites) ? idee : undefined;
  const mesSaas = <MesSaas ouvert={choisi?.nom ?? null} autres={autres} offre={moi.offre} erreur={erreur === "accord"} />;
  if (!projet || !idee || !choisi) return <>{paye}{branche}
    <div className="pile"><h1>C&apos;est branché. Parle-lui.</h1><p>Écris cette phrase dans une nouvelle conversation Claude. Il te pose ses questions, et ton SaaS s&apos;affiche ici.</p></div><MaPhrase />
    <section className="bloc"><h2>Pour que Claude construise et mette en ligne</h2><p>Branche aussi GitHub et Vercel. Tu peux le faire maintenant ou quand Claude te le demande.</p><div><Link className="bouton clair" href="/app/connecteur">Voir comment faire</Link></div></section>
    {mesSaas}
  </>;
  const e = etapeChantier(faites), n = CHANTIER.filter((x) => faites.includes(x.id)).length, { palier, taches } = tachesDuMoment(faites), dernier = releves[releves.length - 1];
  return <>{paye}{branche}
    <div className="pile"><h1>{idee.nom}</h1><p>{idee.pitch}</p></div>
    <MaPhrase reprise />
    <div className="colonnes">
      <section className="bloc"><h2>{e ? `Étape ${n + 1} sur ${CHANTIER.length}` : "Construction terminée"}</h2>
        <div className="jauge" role="progressbar" aria-label="Construction" aria-valuemin={0} aria-valuemax={CHANTIER.length} aria-valuenow={n}><i style={{ width: `${(n / CHANTIER.length) * 100}%` }} /></div>
        <ul className="etapes-c">{CHANTIER.map((x) => { const ok = faites.includes(x.id); return <li key={x.id} className={ok ? "ok" : x === e ? "encours" : ""}><i>{ok && <Coche />}</i>{x.titre}{ok && <span className="saut"> (fait)</span>}</li>; })}</ul></section>
      {!ouvre(moi.offre, "pro") ? <Verrou niveau="pro" titre="Trouver tes clients">Chaque jour, une action et le message déjà prêt. Cette partie est dans l&apos;offre Pro.</Verrou> : <section className="bloc"><h2>Tes clients</h2><p>{palier.nom} : {palier.but}</p><ul>{(taches.length ? taches : palier.taches).slice(0, 3).map((t) => <Tache key={t.id} t={t} faite={faites.includes(t.id)} />)}</ul></section>}
    </div>
    <section className="bloc"><h2>Ton objectif</h2><dl className="faits"><div><dt>Par mois</dt><dd>{euros(projet.objectif ?? 1000)}</dd></div><div><dt>Ton prix</dt><dd>{prixAffiche(idee.prix)}</dd></div><div><dt>Ça représente</dt><dd>{clientsPour(projet.objectif ?? 1000, idee.prix)!.toLocaleString("fr-FR")} clients</dd></div>{dernier && <div><dt>Aujourd&apos;hui</dt><dd>{euros(dernier.mrr)}, {dernier.clients.toLocaleString("fr-FR")} clients</dd></div>}</dl>
      {!dernier && ouvre(moi.offre, "pro") && <p className="petit doux">Dis à Claude « note mes chiffres du mois », et ils s&apos;affichent ici.</p>}</section>
    {mesSaas}
  </>;
}
