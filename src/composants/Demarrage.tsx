"use client";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { COMPTES, CLE_DEPART, DEPARTS, phrase } from "@/lib/depart";
import { PARCOURS, type Pas } from "@/lib/mesures";
import { noter } from "@/lib/noter";
import type { Choix } from "@/lib/projet";
import { Conversation, type Scene } from "./Conversation";
import { Fleche, Retour } from "./Icones";
import { montant, Objectif } from "./Objectif";

function Options({ nom, liste, valeur, change }: { nom: string; liste: Choix; valeur: string; change: (v: string) => void }) {
  return <fieldset className="choix"><legend className="saut">Une seule réponse</legend>
    {liste.map((c) => <div key={c.v}>
      <label><input type="radio" name={nom} checked={valeur === c.v} onChange={() => change(c.v)} />{c.t}</label>
      {c.v === valeur && <p role="status" className="replique">{c.r}</p>}
    </div>)}
  </fieldset>;
}

/** Trois questions, puis on montre à la personne ce qui se passera avec sa phrase à elle. */
export function Demarrage({ s }: { s: Scene }) {
  const router = useRouter();
  const [n, setN] = useState(0), [depart, setDepart] = useState(""), [compte, setCompte] = useState(""), [visee, setVisee] = useState(100);
  const titre = useRef<HTMLHeadingElement>(null), premier = useRef(true);
  const pas: Pas = PARCOURS[n], d = { depart, objectif: montant(visee) };
  useEffect(() => {
    if (premier.current) { premier.current = false; return; }
    window.scrollTo(0, 0); titre.current?.focus({ preventScroll: true });
  }, [n]);
  useEffect(() => { noter(`ecran:${pas}`); }, [pas]);
  function suivant() {
    if (pas === "objectif") try { localStorage.setItem(CLE_DEPART, JSON.stringify(d)); } catch { /* navigation privée */ }
    if (n + 1 < PARCOURS.length) setN(n + 1); else router.push("/tarifs");
  }
  const e = {
    depart: { t: "Tu pars d'où ?", pret: Boolean(depart), corps: <Options nom="depart" liste={DEPARTS} valeur={depart} change={setDepart} /> },
    claude: { t: "Tu as déjà Claude ?", pret: Boolean(compte), corps: <Options nom="claude" liste={COMPTES} valeur={compte} change={setCompte} /> },
    objectif: { t: "Tu veux viser combien par mois ?", pret: true, corps: <Objectif p={visee} change={setVisee} /> },
    demo: { t: "Voilà ce qui se passe quand tu écris ta phrase", pret: true, corps: <><Conversation phrase={phrase(d)} s={s} /><p className="petit doux centre-texte">Exemple. Chez toi, Claude part de tes réponses.</p></> },
  }[pas];
  return <form className="etape" onSubmit={(x) => { x.preventDefault(); if (e.pret) suivant(); }}>
    <div className="avancee">
      <button type="button" aria-label="Écran précédent" onClick={() => setN(n - 1)} disabled={n === 0}><Retour /></button>
      <div role="progressbar" aria-label="Avancement" aria-valuemin={0} aria-valuemax={PARCOURS.length} aria-valuenow={n + 1}><i style={{ width: `${((n + 1) / PARCOURS.length) * 100}%` }} /></div>
    </div>
    <div className="ecran" key={pas}><h1 ref={titre} tabIndex={-1}>{e.t}</h1>{e.corps}</div>
    <div className="bas-etape"><button className="bouton large" disabled={!e.pret}>{pas === "demo" ? "Débloquer TrendsMRR" : "Continuer"} <Fleche /></button></div>
  </form>;
}
