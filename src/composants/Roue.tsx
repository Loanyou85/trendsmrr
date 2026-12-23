"use client";
import { useEffect, useRef } from "react";

const H = 52;
/** Roue à faire tourner : au doigt, à la molette, au clic ou avec les flèches du clavier. */
export function Roue({ nom, valeurs, valeur, unite, change }: { nom: string; valeurs: number[]; valeur: number; unite: string; change: (n: number) => void }) {
  const boite = useRef<HTMLDivElement>(null);
  const i = Math.max(0, valeurs.indexOf(valeur));
  const depart = useRef(i);
  useEffect(() => { if (boite.current) boite.current.scrollTop = depart.current * H; }, []);
  const aller = (j: number) => boite.current?.scrollTo({ top: Math.min(valeurs.length - 1, Math.max(0, j)) * H, behavior: "smooth" });
  return (
    <div className="roue"><div ref={boite} role="spinbutton" tabIndex={0} aria-label={nom} aria-valuenow={valeurs[i]} aria-valuemin={valeurs[0]} aria-valuemax={valeurs[valeurs.length - 1]} aria-valuetext={`${valeurs[i]} ${unite}`}
      onScroll={(e) => { const v = valeurs[Math.min(valeurs.length - 1, Math.max(0, Math.round(e.currentTarget.scrollTop / H)))]; if (v !== valeur) change(v); }}
      onKeyDown={(e) => { const d = { ArrowUp: -1, ArrowDown: 1, PageUp: -5, PageDown: 5 }[e.key]; if (d) { e.preventDefault(); aller(i + d); } }}>
      {valeurs.map((v, j) => <div key={v} aria-hidden="true" onClick={() => aller(j)} className={j === i ? "ici" : ""} style={{ "--e": Math.min(3, Math.abs(j - i)) } as React.CSSProperties}>{v.toLocaleString("fr-FR")}<small>{unite}</small></div>)}
    </div></div>
  );
}
