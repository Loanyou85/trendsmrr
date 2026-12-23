"use client";
import { useEffect, useRef, useState } from "react";
import { useAvance } from "./Anime";
import { Coche, Fleche } from "./Icones";
import { Rapide } from "./Rapide";

export type Bloc = { pense: string; encours: string; fait: string; lignes: [string, string][] };
const OUI_NON = [{ v: "non", t: "Non" }, { v: "oui", t: "Oui" }];

/** Écrit le plan sous les yeux de la personne : chaque ligne est une vraie réponse ou un vrai calcul. */
export function Construction({ nom, blocs, etapes, change, fini }: { nom: string; blocs: Bloc[]; etapes: [string, string][]; change: (k: string, v: string) => void; fini: () => void }) {
  const [pret, setPret] = useState(false);
  const { p, question, reprendre } = useAvance(12500, [30, 62], () => setPret(true));
  const fil = useRef<HTMLDivElement>(null), feuille = useRef<HTMLDialogElement>(null);
  const part = 100 / blocs.length;
  const ici = Math.min(blocs.length - 1, Math.floor(p / part));
  const local = p === 100 ? 1 : (p - ici * part) / part;
  const vues = (i: number) => (i < ici ? blocs[i].lignes.length : Math.max(0, Math.ceil(((local - 0.34) / 0.6) * blocs[i].lignes.length)));
  const visibles = Math.min(vues(ici), blocs[ici].lignes.length);
  useEffect(() => { fil.current?.scrollTo({ top: fil.current.scrollHeight, behavior: "smooth" }); }, [ici, visibles]);
  useEffect(() => { if (pret) feuille.current?.showModal(); }, [pret]);
  const repondre = (k: string) => (v: string) => { change(k, v); reprendre(); };
  const etat = p === 100 ? "Ton plan est prêt" : local < 0.34 ? blocs[ici].pense : blocs[ici].encours;
  return (
    <div className="chantier">
      <span className="part nombre" aria-hidden="true">{Math.round(p)} %</span>
      <div className="atelier" ref={fil} aria-hidden="true">
        {blocs.slice(0, ici + 1).map((b, i) => {
          const n = Math.min(vues(i), b.lignes.length), fait = i < ici || local >= 0.96;
          return <div key={b.fait}>
            <p className={n ? "pense" : "pense vif"}>{n ? "Réflexion" : b.pense}</p>
            {n > 0 && <><p className={`fichier${fait ? " fait" : ""}`}><i>{fait && <Coche />}</i>{fait ? b.fait : b.encours}<b>+{n}</b></p>
              <div className="code">{b.lignes.slice(0, n).map(([c, v]) => <p key={c}><b>+</b> <span>{c}</span> {v}</p>)}</div></>}
          </div>;
        })}
      </div>
      <div className="jauge" role="progressbar" aria-label="Construction du plan" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(p / 25) * 25}><i style={{ width: `${p}%`, transition: "none" }} /></div>
      <p className={`etat-chantier${p === 100 ? " fait" : ""}`}><i>{p === 100 && <Coche />}</i>{etat}</p>
      {question === 0 && <Rapide titre="On passe vraiment à l'action ?" texte="Ton plan commence aujourd'hui, pas lundi prochain." choix={OUI_NON} repondre={repondre("action")} />}
      {question === 1 && <Rapide titre="Tu serais d'accord pour miser sur toi ?" texte="Tu verras ton plan d'abord. Tu décides après." choix={OUI_NON} repondre={repondre("miser")} />}
      <dialog ref={feuille} className="feuille-plan" aria-labelledby="pret" onCancel={(e) => { e.preventDefault(); fini(); }}>
        <span className="sceau"><Coche /></span>
        <h2 id="pret">Ton plan est prêt.</h2><p>{nom ? `À toi de jouer, ${nom}.` : "À toi de jouer."}</p>
        <ol>{etapes.map(([t, d]) => <li key={t}><strong>{t}</strong><small>{d}</small></li>)}</ol>
        <button type="button" className="bouton blanc large" onClick={fini}>Voir mon plan <Fleche /></button>
      </dialog>
    </div>
  );
}
