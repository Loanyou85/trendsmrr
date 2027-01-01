"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { prixAffiche } from "@/lib/calculs";
import { CLE_DEPART, lireDepart, phrase, type Depart } from "@/lib/depart";
import { noter } from "@/lib/noter";
import { supabaseNavigateur } from "@/lib/supabase/navigateur";
import { economie, enVente, lienPaiement, MENTION_TVA, OFFRES, parJour, prixDe } from "@/lib/tarifs";
import { Connexion } from "./Connexion";
import { Coche, Fleche, Retour } from "./Icones";

export type Moi = { id: string; email: string; abonne: boolean } | null;
const LISTE = [...OFFRES].reverse();

/** Le prix, puis l'e-mail, puis Stripe : la personne ne choisit sa durée qu'une fois. */
export function Offres({ moi, inclus }: { moi: Moi; inclus: string[] }) {
  const [id, setId] = useState<string>("annuel"), [depart, setDepart] = useState<Depart | null>(null), [compte, setCompte] = useState(false);
  const titre = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    // La phrase du visiteur n'existe que dans son navigateur.
    try { const d = lireDepart(JSON.parse(localStorage.getItem(CLE_DEPART) ?? "null")); queueMicrotask(() => setDepart(d)); } catch { /* rien à reprendre */ }
  }, []);
  useEffect(() => { if (compte) { scrollTo(0, 0); titre.current?.focus({ preventScroll: true }); } }, [compte]);
  const etape = moi?.abonne ? null : moi ? "offres:compte" : "offres";
  useEffect(() => { if (etape) noter(etape); }, [etape]);
  const o = OFFRES.find((x) => x.id === id)!, prix = prixDe(o)!;
  async function payer() {
    const { data: { user } } = await supabaseNavigateur().auth.getUser();
    if (!user) return location.assign("/tarifs");
    const { data: abonne } = await supabaseNavigateur().rpc("est_abonne");
    if (abonne) return location.assign("/app");
    noter(`payer:${o.id}`);
    location.assign(lienPaiement(o.lien!, user.id, user.email ?? ""));
  }
  if (moi?.abonne) return <div className="colonne centre"><h1>Tout est déjà ouvert</h1><p className="accroche">Ton accès complet est actif.</p><Link className="bouton large" href="/app">Aller dans mon espace <Fleche /></Link></div>;
  if (compte) return <div className="colonne">
    <button type="button" className="lien-nu retour" onClick={() => setCompte(false)}><Retour /> Changer de durée</button>
    <div className="pile"><h1 ref={titre} tabIndex={-1}>Ton e-mail, puis le paiement</h1><p>On t&apos;envoie un code pour créer ton compte. Pas de mot de passe. Juste après, la page de paiement Stripe s&apos;ouvre.</p></div>
    <p className="recap"><span>TrendsMRR, {o.nom}</span><strong>{prixAffiche(prix)}</strong></p>
    <Connexion suite="/tarifs" origine="offres" fini={() => void payer()} />
  </div>;
  return <div className="colonne offres">
    <h1>Branche TrendsMRR à ton Claude</h1>
    {depart && <div className="ta-phrase"><small>Ta première phrase est prête</small><p className="toi">{phrase(depart)}</p></div>}
    <fieldset className="durees"><legend className="saut">Choisis la durée</legend>
      {LISTE.map((x) => { const e = economie(x); return <label key={x.id}>
        <input type="radio" name="duree" checked={x.id === id} onChange={() => setId(x.id)} />
        <span><strong>{x.nom}{e > 0 && <mark>−{e} %</mark>}</strong><small>{prixAffiche(prixDe(x)!)} {x.mois === 1 ? "par mois" : `pour ${x.nom}`}</small></span>
        <span className="jour"><strong className="nombre">{prixAffiche(parJour(x))}</strong><small>par jour</small></span>
      </label>; })}
    </fieldset>
    <ul className="inclus">{inclus.map((t) => <li key={t}><Coche />{t}</li>)}</ul>
    <p className="petit doux">{prixAffiche(prix)} débités en une fois. {MENTION_TVA}. L&apos;abonnement se renouvelle au même prix {o.mois === 1 ? "chaque mois" : `tous les ${o.mois} mois`}, jusqu&apos;à ce que tu l&apos;arrêtes. Ça se fait en ligne, et tu gardes l&apos;accès jusqu&apos;à la fin de la période payée. L&apos;abonnement Claude se paie à part. Réductions calculées par rapport au prix mensuel. <Link href="/conditions">Conditions de vente</Link></p>
    <p className="centre-texte">{moi ? <Link className="lien-nu" href="/app/compte">Mon compte</Link> : <Link className="lien-nu" href="/connexion">J&apos;ai déjà un accès</Link>}</p>
    <div className="action">
      {!enVente(o) ? <button className="bouton large" disabled>Paiement bientôt ouvert</button>
        : moi ? <a className="bouton large" href={lienPaiement(o.lien!, moi.id, moi.email)} onClick={() => noter(`payer:${o.id}`)}>Débloquer pour {prixAffiche(prix)} <Fleche /></a>
        : <button type="button" className="bouton large" onClick={() => setCompte(true)}>Débloquer pour {prixAffiche(prix)} <Fleche /></button>}
      <small>{o.mois === 1 ? "Renouvelé chaque mois" : `Renouvelé tous les ${o.mois} mois`}, arrêt en ligne</small>
    </div>
  </div>;
}
