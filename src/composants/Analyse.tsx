"use client";
import { MOMENTS } from "@/lib/projet";
import { useAvance } from "./Anime";
import { Coche } from "./Icones";
import { Jauge } from "./Jauge";
import { Rapide } from "./Rapide";

const TACHES = ["Je relis tes réponses", "Je repère ce qui bloque", "Je trie les stratégies", "Je prépare ton profil"];
const CLAIR = [{ v: "oui", t: "Oui, précisément" }, { v: "pistes", t: "J'ai des pistes" }, { v: "non", t: "Non, pas vraiment" }];

export function Analyse({ change, fini }: { change: (k: string, v: string) => void; fini: () => void }) {
  const { p, question, reprendre } = useAvance(9000, [30, 64], fini);
  const ici = Math.min(TACHES.length - 1, Math.floor((p / 100) * TACHES.length));
  const repondre = (k: string) => (v: string) => { change(k, v); reprendre(); };
  return (
    <div className="bloc analyse" role="progressbar" aria-label="Analyse de tes réponses" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(p / 25) * 25}>
      <Jauge part={p / 100}><strong className="nombre">{Math.round(p)}<small>%</small></strong><small>{TACHES[ici]}</small></Jauge>
      <ul className="releve">{TACHES.map((t, i) => <li key={t} className={i < ici || p === 100 ? "su" : i === ici ? "ici" : ""}>{t}<i>{(i < ici || p === 100) && <Coche />}</i></li>)}</ul>
      {question === 0 && <Rapide titre="Tu sais quoi faire demain matin pour vendre ?" choix={CLAIR} repondre={repondre("clair")} />}
      {question === 1 && <Rapide titre="Tu avances mieux à quel moment ?" choix={MOMENTS} repondre={repondre("moment")} />}
    </div>
  );
}
