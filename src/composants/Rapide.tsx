"use client";
import { useEffect, useRef } from "react";

/** Question courte posée par-dessus l'écran en cours. Deux réponses : côte à côte. Échap passe la question. */
export function Rapide({ titre, texte, choix, repondre }: { titre: string; texte?: string; choix: { v: string; t: string }[]; repondre: (v: string) => void }) {
  const boite = useRef<HTMLDialogElement>(null);
  useEffect(() => { const b = boite.current; b?.showModal(); return () => b?.close(); }, []);
  return (
    <dialog ref={boite} aria-labelledby="rapide" onCancel={(e) => { e.preventDefault(); repondre(""); }}>
      <small className="etiquette">Question rapide</small>
      <h2 id="rapide">{titre}</h2>
      {texte && <p>{texte}</p>}
      <div className={choix.length === 2 ? "duo" : undefined}>{choix.map((c) => <button key={c.v} type="button" onClick={() => repondre(c.v)}>{c.t}</button>)}</div>
    </dialog>
  );
}
