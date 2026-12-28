"use client";
import { useEffect, useRef, useState } from "react";
import { useAvance } from "./Anime";
import { Coche, Fleche } from "./Icones";

export type Bloc = { pense: string; encours: string; fait: string; lignes: [string, string][] };

/** Écrit le plan sous les yeux de la personne : chaque ligne est une vraie réponse ou un vrai calcul. */
export function Construction({ blocs, etapes, fini }: { blocs: Bloc[]; etapes: [string, string][]; fini: () => void }) {
  const [pret, setPret] = useState(false);
  const p = useAvance(6500, () => setPret(true));
  const fil = useRef<HTMLDivElement>(null), feuille = useRef<HTMLDialogElement>(null);
  const part = 100 / blocs.length;
  const ici = Math.min(blocs.length - 1, Math.floor(p / part));
  const local = p === 100 ? 1 : (p - ici * part) / part;
  const vues = (i: number) => (i < ici ? blocs[i].lignes.length : Math.max(0, Math.ceil(((local - 0.34) / 0.6) * blocs[i].lignes.length)));
  const visibles = Math.min(vues(ici), blocs[ici].lignes.length);
  useEffect(() => { fil.current?.scrollTo({ top: fil.current.scrollHeight, behavior: "smooth" }); }, [ici, visibles]);
  useEffect(() => { if (pret) feuille.current?.showModal(); }, [pret]);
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
      <dialog ref={feuille} className="feuille-plan" aria-labelledby="pret" onCancel={(e) => { e.preventDefault(); fini(); }}>
        <span className="sceau"><Coche /></span>
        <h2 id="pret">Ton plan est prêt.</h2><p>Il part de tes six réponses.</p>
        <ol>{etapes.map(([t, d]) => <li key={t}><strong>{t}</strong><small>{d}</small></li>)}</ol>
        <button type="button" className="bouton blanc large" onClick={fini}>Débloquer mon plan <Fleche /></button>
      </dialog>
    </div>
  );
}
