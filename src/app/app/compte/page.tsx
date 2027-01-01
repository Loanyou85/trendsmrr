import type { Metadata } from "next";
import Link from "next/link";
import { supprimerCompte } from "../actions";
import { Coche } from "@/composants/Icones";
import { contenu } from "@/lib/acces";
import { prixAffiche } from "@/lib/calculs";
import { exigerMembre } from "@/lib/membre";
import { forfait, FORFAITS, ouvre } from "@/lib/offres";
import { enVente, lienPaiement, PORTAIL, prixDe, RECHARGES } from "@/lib/tarifs";
export const metadata: Metadata = { title: "Compte" };
export default async function Compte({ searchParams }: { searchParams: Promise<{ erreur?: string }> }) {
  const [moi, { erreur }] = await Promise.all([exigerMembre(), searchParams]);
  const a = moi.abonnement, inclus = contenu();
  const fin = a?.fin_periode && new Date(a.fin_periode).toLocaleDateString("fr-FR", { dateStyle: "long", timeZone: "Europe/Paris" });
  const recharges = RECHARGES.filter(enVente);
  return <><h1 className="moyen">Ton compte</h1><p>{moi.email}</p>
    <section className="bloc"><h2>{moi.offre && a ? `Offre ${forfait(moi.offre).nom}` : "Accès"}</h2>
      {a ? <><p>{a.statut === "past_due" ? "Ton dernier paiement a échoué. Mets ta carte à jour pour garder l'accès." : a.resiliation_prevue ? `Abonnement résilié. Accès ouvert jusqu'au ${fin}.` : `Ton offre est active. Prochain paiement le ${fin}.`}</p>{PORTAIL && <div><a className="bouton" href={`${PORTAIL}?prefilled_email=${encodeURIComponent(moi.email)}`}>Gérer, changer d&apos;offre ou résilier</a></div>}</>
        : moi.abonne ? <p>Accès complet offert, sans date de fin et sans paiement.</p>
        : <><p>Aucun abonnement actif.</p><div><Link className="bouton" href="/tarifs">Voir les offres</Link></div></>}</section>
    {a && moi.offre && !ouvre(moi.offre, "max") && <section className="bloc fort"><h2>Aller plus loin</h2>{FORFAITS.filter((f) => !ouvre(moi.offre, f.id)).map((f) => <div key={f.id} className="pile"><h3>{f.nom}, {prixAffiche(f.mois)} par mois</h3><ul className="inclus">{inclus[f.id].points.map((t) => <li key={t}><Coche />{t}</li>)}</ul></div>)}{PORTAIL && <div><a className="bouton" href={`${PORTAIL}?prefilled_email=${encodeURIComponent(moi.email)}`}>Changer d&apos;offre</a></div>}<p className="petit doux">Le changement se fait sur la page sécurisée de Stripe, qui t&apos;affiche le montant exact avant de valider.</p></section>}
    {moi.abonne && recharges.length > 0 && <section className="bloc"><h2>Messages supplémentaires</h2><div className="rang">{recharges.map((r) => <a key={r.credits} className="bouton clair" href={lienPaiement(r.lien!, moi.id, moi.email)}>{r.credits} messages, {prixAffiche(prixDe(r)!)}</a>)}</div></section>}
    <section className="bloc"><h2>Supprimer mon compte</h2><p>Ton projet, tes chiffres, tes connexions et tes échanges avec le coach sont effacés tout de suite, sans retour possible.</p>
      {erreur === "abonnement" && <p className="erreur" role="alert">Résilie d&apos;abord ton abonnement, sinon il continuerait d&apos;être débité.</p>}
      {erreur === "accord" && <p className="erreur" role="alert">Coche la case pour confirmer.</p>}
      <form action={supprimerCompte} className="pile"><label><input type="checkbox" name="accord" required /> Je veux tout effacer</label><div><button className="bouton clair">Supprimer mon compte</button></div></form></section>
  </>;
}
