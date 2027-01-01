"use client";
import { useEffect, useRef, useState } from "react";
import { calme } from "./Anime";
import { Coche, Envoyer } from "./Icones";
import { Symbole } from "./Symbole";

export type Scene = { nom: string; pitch: string; prix: string; etapes: string[] };
const CHOIX = ["Le sport", "Les jeux vidéo", "Les indépendants", "Autre chose"], DUREES = [1500, 900, 1900, 900, 2100, 2600];

/** Une conversation d'exemple avec Claude : la phrase part, puis tout s'enchaîne. Elle joue une fois, quand elle est à l'écran. */
export function Conversation({ phrase, s, fini }: { phrase: string; s: Scene; fini?: () => void }) {
  const ref = useRef<HTMLDivElement>(null), fil = useRef<HTMLDivElement>(null), suite = useRef(fini);
  const [n, setN] = useState(1), [vu, setVu] = useState(false);
  useEffect(() => { suite.current = fini; });
  useEffect(() => {
    const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setVu(true); o.disconnect(); } }, { threshold: .25 });
    if (ref.current) o.observe(ref.current);
    return () => o.disconnect();
  }, []);
  useEffect(() => {
    if (!vu) return;
    if (n >= DUREES.length) { suite.current?.(); return; }
    const t = setTimeout(() => setN(calme() ? DUREES.length : n + 1), calme() ? 0 : DUREES[n]);
    return () => clearTimeout(t);
  }, [vu, n]);
  useEffect(() => { fil.current?.scrollTo({ top: fil.current.scrollHeight, behavior: calme() ? "auto" : "smooth" }); }, [n]);
  return <div className="fenetre conversation" ref={ref} role="img" aria-label={`Exemple de conversation avec Claude. Tu écris : ${phrase} Claude te pose des questions, propose le SaaS « ${s.nom} », puis le construit étape par étape.`}>
    <div className="barre-f" aria-hidden="true"><i /><i /><i /><span>Claude <b><Symbole taille={11} /> TrendsMRR branché</b></span></div>
    <div className="fil-c" ref={fil} aria-hidden="true">
      <p className="toi">{phrase}</p>
      {n === 1 && <p className="ecrit"><i /><i /><i /></p>}
      {n > 1 && <div className="lui"><p>On part de zéro, ça me va. Première question : ton SaaS, dans quel univers ?</p><ul className="puces">{CHOIX.map((c) => <li key={c} className={n > 2 && c === "Les indépendants" ? "pris" : ""}>{c}</li>)}</ul></div>}
      {n > 2 && <p className="toi">Les indépendants</p>}
      {n === 3 && <p className="ecrit"><i /><i /><i /></p>}
      {n > 3 && <div className="lui"><p>J&apos;ai trois idées pour toi. Celle que je te conseille :</p><div className="idee"><strong>{s.nom}</strong><span>{s.pitch}</span><small>{s.prix} par mois</small></div></div>}
      {n > 4 && <div className="lui"><p>C&apos;est parti, je le construis.</p><ul className="etapes-c">{s.etapes.slice(0, 4).map((e, i) => <li key={e} className={i < 2 ? "ok" : i === 2 ? "encours" : ""}><i>{i < 2 && <Coche />}</i>{e}</li>)}</ul></div>}
    </div>
    <div className="saisie-c" aria-hidden="true"><span>Écris à Claude<u /></span><b><Envoyer /></b></div>
  </div>;
}
