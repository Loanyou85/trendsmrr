"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { prixAffiche } from "@/lib/calculs";
import { noter } from "@/lib/noter";
import { forfait, FORFAITS, type Niveau, type Rythme } from "@/lib/offres";
import { supabaseNavigateur } from "@/lib/supabase/navigateur";
import { lienPaiement, MENTION_TVA } from "@/lib/tarifs";
import { Connexion } from "./Connexion";
import { Coche, Fleche, Retour } from "./Icones";

export type Moi = { id: string; email: string; offre: Niveau | null; branche: boolean } | null;
type Contenu = Record<Niveau, { base?: string; points: string[] }>;
const BADGE: Partial<Record<Niveau, string>> = { max: "La plus complète" };

/** L'offre, puis l'e-mail, puis Stripe. Une personne déjà connectée va droit au paiement. */
export function Offres({ moi, contenu, depart }: { moi: Moi; contenu: Contenu; depart: Niveau }) {
  const [id, setId] = useState<Niveau>(depart), [r, setR] = useState<Rythme>("mois"), [compte, setCompte] = useState(false);
  const titre = useRef<HTMLHeadingElement>(null);
  useEffect(() => { if (compte) { scrollTo(0, 0); titre.current?.focus({ preventScroll: true }); } }, [compte]);
  const etape = moi?.offre ? null : moi ? "offres:compte" : "offres";
  useEffect(() => { if (etape) noter(etape); }, [etape]);
  const o = forfait(id), prix = `${prixAffiche(o[r])} par ${r}`, lien = o.liens[r], cle = `payer:${id}${r === "an" ? "-an" : ""}`;
  async function payer() {
    const { data: { user } } = await supabaseNavigateur().auth.getUser();
    if (!user) return location.assign("/tarifs");
    const { data: offre } = await supabaseNavigateur().rpc("mon_offre");
    if (offre) return location.assign("/app");
    noter(cle);
    location.assign(lienPaiement(lien!, user.id, user.email ?? ""));
  }
  if (moi?.offre) return <div className="colonne centre etroite"><h1>Ton offre {forfait(moi.offre).nom} est active</h1><p className="accroche">Tu peux changer d&apos;offre ou l&apos;arrêter depuis ton compte.</p><Link className="bouton large" href="/app">Aller dans mon espace <Fleche /></Link><Link className="lien-nu" href="/app/compte">Changer d&apos;offre</Link></div>;
  if (compte) return <div className="colonne etroite">
    <button type="button" className="lien-nu retour" onClick={() => setCompte(false)}><Retour /> Changer d&apos;offre</button>
    <div className="pile"><h1 ref={titre} tabIndex={-1}>Ton e-mail, puis le paiement</h1><p>On t&apos;envoie un code pour créer ton compte. Pas de mot de passe. Juste après, la page de paiement Stripe s&apos;ouvre.</p></div>
    <p className="recap"><span>TrendsMRR {o.nom}</span><strong>{prix}</strong></p>
    <Connexion suite="/tarifs" origine="offres" fini={() => void payer()} />
  </div>;
  return <div className="colonne offres">
    <div className="pile centre-texte"><h1>{moi?.branche ? "C'est branché. Choisis ton offre" : "Choisis ton offre"}</h1><p>{moi?.branche ? "Claude commence à travailler dès que ton offre est active. Rien à rebrancher." : "La même méthode dans ton Claude. Tu choisis jusqu'où elle t'emmène."}</p></div>
    <fieldset className="rythme"><legend className="saut">Payer au mois ou à l&apos;année</legend>{(["mois", "an"] as const).map((x) => <label key={x}><input type="radio" name="rythme" className="saut" checked={x === r} onChange={() => setR(x)} />{x === "mois" ? "Par mois" : <>Par an <small>2 mois offerts</small></>}</label>)}</fieldset>
    <fieldset className="forfaits"><legend className="saut">Choisis ton offre</legend>
      {FORFAITS.map((f) => <label key={f.id} className={f.id}>
        <span className="tete-f"><input type="radio" name="offre" checked={f.id === id} onChange={() => setId(f.id)} /><strong>{f.nom}</strong>{BADGE[f.id] && <em>{BADGE[f.id]}</em>}</span>
        <span className="pour">{f.pour}</span>
        <span className="prix-f"><strong className="nombre">{prixAffiche(f[r])}</strong> <small>par {r}</small></span>
        <small className="soit">{r === "an" ? `soit ${prixAffiche(Math.ceil((f.an / 12) * 100) / 100)} par mois` : "Tu arrêtes quand tu veux"}</small>
        <span className="points">{contenu[f.id].base && <b>{contenu[f.id].base}</b>}{contenu[f.id].points.map((t) => <span key={t}><Coche />{t}</span>)}</span>
      </label>)}
    </fieldset>
    <p className="petit doux centre-texte">{prixAffiche(o[r])} débités aujourd&apos;hui, puis le même montant chaque {r === "an" ? "année" : "mois"}, jusqu&apos;à ce que tu arrêtes. Ça se fait en ligne, et tu gardes l&apos;accès jusqu&apos;à la fin de la période payée. {MENTION_TVA}. Pour que Claude construise et mette en ligne, il te faut aussi un abonnement Claude, payé à part. <Link href="/conditions">Conditions de vente</Link></p>
    <p className="centre-texte">{moi ? <Link className="lien-nu" href="/app/compte">Mon compte</Link> : <Link className="lien-nu" href="/connexion">J&apos;ai déjà un accès</Link>}</p>
    <div className="action">
      {!lien ? <button className="bouton large" disabled>Paiement bientôt ouvert</button>
        : moi ? <a className="bouton large" href={lienPaiement(lien, moi.id, moi.email)} onClick={() => noter(cle)}>Prendre {o.nom}, {prix} <Fleche /></a>
        : <button type="button" className="bouton large" onClick={() => setCompte(true)}>Prendre {o.nom}, {prix} <Fleche /></button>}
    </div>
  </div>;
}
