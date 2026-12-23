"use client";
import { useAvance } from "./Anime";
import { Coche } from "./Icones";
import { Jauge } from "./Jauge";
import { Rapide } from "./Rapide";

const TACHES = ["Je lis ta situation", "Je dessine ton profil", "Je compte tes atouts", "Je prépare la suite"];
const SATISFAIT = [{ v: "oui", t: "Oui, tout me va" }, { v: "bof", t: "Pas vraiment" }, { v: "non", t: "Non, il faut que ça change" }];
const CLAIR = [{ v: "non", t: "Aucune idée" }, { v: "pistes", t: "J'ai quelques pistes" }, { v: "oui", t: "Oui, c'est clair" }];

export function Analyse({ change, fini }: { change: (k: string, v: string) => void; fini: () => void }) {
  const { p, question, reprendre } = useAvance(9000, [26, 64], fini);
  const ici = Math.min(TACHES.length - 1, Math.floor((p / 100) * TACHES.length));
  const repondre = (k: string) => (v: string) => { change(k, v); reprendre(); };
  return (
    <div className="bloc analyse" role="progressbar" aria-label="Analyse de tes réponses" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(p / 25) * 25}>
      <Jauge part={p / 100}><strong className="nombre">{Math.round(p)}<small>%</small></strong><small>{TACHES[ici]}</small></Jauge>
      <ul className="releve">{TACHES.map((t, i) => <li key={t} className={i < ici || p === 100 ? "su" : i === ici ? "ici" : ""}>{t}<i>{(i < ici || p === 100) && <Coche />}</i></li>)}</ul>
      {question === 0 && <Rapide titre="Ta situation te plaît, aujourd'hui ?" choix={SATISFAIT} repondre={repondre("satisfait")} />}
      {question === 1 && <Rapide titre="Tu sais comment la changer ?" choix={CLAIR} repondre={repondre("clair")} />}
    </div>
  );
}
