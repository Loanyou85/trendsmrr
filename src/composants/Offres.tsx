"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { euros, prixAffiche } from "@/lib/calculs";
import { noter } from "@/lib/noter";
import { CLE_PROJET, clientsDe, PASSIONS } from "@/lib/projet";
import { economie, enVente, lienPaiement, MENTION_TVA, OFFRES, parJour, prixDe } from "@/lib/tarifs";
import { Coche, Fleche, Verrou } from "./Icones";

export type Moi = { id: string; email: string; abonne: boolean } | null;
const LISTE = [...OFFRES].reverse();

export function Offres({ moi, inclus }: { moi: Moi; inclus: string[] }) {
  const [id, setId] = useState<string>("annuel");
  const [plan, setPlan] = useState<{ objectif?: number; pour?: string }>({});
  useEffect(() => {
    // Le plan du visiteur n'existe que dans son navigateur.
    try { const p = JSON.parse(localStorage.getItem(CLE_PROJET) ?? "{}"); queueMicrotask(() => setPlan({ objectif: Number(p?.objectif) || undefined, pour: PASSIONS.some((x) => x.v === p?.passion) && Number(p?.client) ? clientsDe(p.passion).find((x) => x.v === p.client)?.t.toLowerCase() : undefined })); } catch { /* rien à reprendre */ }
  }, []);
  const etape = moi?.abonne ? null : moi ? "offres:compte" : "offres";
  useEffect(() => { if (etape) noter(etape); }, [etape]);
  const o = OFFRES.find((x) => x.id === id)!, prix = prixDe(o)!;
  if (moi?.abonne) return <div className="colonne centre"><h1>Tout est déjà ouvert</h1><p className="accroche">Ton accès complet est actif.</p><Link className="bouton large" href="/app">Aller dans mon espace <Fleche /></Link></div>;
  return (
    <div className="colonne offres">
      <h1>Ton SaaS n&apos;attend plus que toi.</h1>
      <section className="carte-plan" aria-label="Ton plan">
        <header><span className="pastille" aria-hidden="true">T</span><div><strong>Ton plan</strong><small>{plan.objectif ? `Objectif : ${euros(plan.objectif)} par mois` : "Prêt en six questions"}</small></div></header>
        <ol><li><strong>Ton idée</strong><small>{plan.pour ? `3 SaaS, dont un pour ${plan.pour}` : "3 SaaS choisis avec tes réponses"}</small></li>
          <li className="flou" aria-hidden="true"><strong>Ton SaaS</strong><small>Le prompt qui le crée de zéro</small></li><li className="flou" aria-hidden="true"><strong>Tes clients</strong><small>Où ils sont, quoi leur écrire</small></li><li className="flou" aria-hidden="true"><strong>Ton chemin</strong><small>Une étape après l&apos;autre</small></li></ol>
        <a className="verrou" href="#durees"><Verrou /> Touche pour débloquer ton plan</a>
      </section>
      <fieldset className="durees" id="durees"><legend className="saut">Choisis la durée</legend>
        {LISTE.map((x) => { const e = economie(x); return <label key={x.id}>
          <input type="radio" name="duree" checked={x.id === id} onChange={() => setId(x.id)} />
          <span><strong>{x.nom}{e > 0 && <mark>−{e} %</mark>}</strong><small>{prixAffiche(prixDe(x)!)} {x.mois === 1 ? "par mois" : `pour ${x.nom}`}</small></span>
          <span className="jour"><strong className="nombre">{prixAffiche(parJour(x))}</strong><small>par jour</small></span>
          {x.id === "annuel" && <b className="ruban">Le moins cher par jour</b>}
        </label>; })}
      </fieldset>
      <ul className="inclus">{inclus.map((t) => <li key={t}><Coche />{t}</li>)}</ul>
      <p className="doux petit">{prixAffiche(prix)} débités en une fois. {MENTION_TVA}. L&apos;abonnement se renouvelle au même prix {o.mois === 1 ? "chaque mois" : `tous les ${o.mois} mois`}, jusqu&apos;à ce que tu l&apos;arrêtes. Ça se fait en ligne, et tu gardes l&apos;accès jusqu&apos;à la fin de la période payée. Réductions calculées par rapport au prix mensuel. <Link href="/conditions">Conditions de vente</Link></p>
      <div className="action">
        {!enVente(o) ? <button className="bouton blanc large" disabled>Paiement bientôt ouvert</button>
          : moi ? <a className="bouton blanc large" href={lienPaiement(o.lien!, moi.id, moi.email)} onClick={() => noter(`payer:${o.id}`)}>Débloquer pour {prixAffiche(prix)} <Fleche /></a>
          : <Link className="bouton blanc large" href="/connexion?suite=/tarifs">Débloquer mon plan <Fleche /></Link>}
        {moi ? <Link className="lien-nu" href="/app/compte">Mon compte</Link> : <Link className="lien-nu" href="/connexion">J&apos;ai déjà un accès</Link>}
      </div>
    </div>
  );
}
