"use client";
import { useState } from "react";
import { euros, simuler } from "@/lib/calculs";
import { Curseur } from "./Curseur";

const L = 1000, H = 300;
const REGLAGES = [
  ["prix", "Prix de départ", 5, 99, " €"], ["nouveaux", "Nouveaux clients par mois", 1, 40, ""],
  ["depart", "Départs par mois", 0, 20, " %"], ["hausse", "Hausse tous les 4 mois", 0, 50, " %"],
] as const;

/** Courbe lissée qui passe par tous les points. */
function trace(v: number[], max: number) {
  const p = v.map((y, i) => [(i / (v.length - 1)) * L, H - (y / max) * H]);
  return p.map(([x, y], i) => {
    if (!i) return `M${x},${y.toFixed(1)}`;
    const [a, b, c, d] = [p[Math.max(0, i - 2)], p[i - 1], p[i], p[Math.min(p.length - 1, i + 1)]];
    return `C${(b[0] + (c[0] - a[0]) / 6).toFixed(1)},${(b[1] + (c[1] - a[1]) / 6).toFixed(1)} ${(c[0] - (d[0] - b[0]) / 6).toFixed(1)},${(c[1] - (d[1] - b[1]) / 6).toFixed(1)} ${x.toFixed(1)},${y.toFixed(1)}`;
  }).join("");
}

export function Projection() {
  const [p, setP] = useState({ prix: 19, nouveaux: 8, depart: 6, hausse: 25 });
  const [vu, setVu] = useState(12);
  const mois = simuler(p);
  const stable = [0, ...mois.map((m) => m.stable)], avec = [0, ...mois.map((m) => m.avecHausses)];
  const max = Math.max(avec[12], 1) * 1.12;
  const ecart = avec[12] - stable[12];
  const y = (v: number) => `${100 - (v / max) * 100}%`;
  const haut = trace(avec, max);
  return (
    <section className="fenetre" aria-label="Simulateur de revenu mensuel">
      <div className="fenetre-tete">
        <h2 aria-live="polite">{ecart >= 1 ? <>Autant de clients. <em>{euros(ecart)} de plus</em> chaque mois.</> : "Règle une hausse de prix pour voir la différence."}</h2>
        <dl className="tuiles">
          <div><dt><i className="fixe" />À prix fixe, mois {vu}</dt><dd className="nombre">{euros(stable[vu])}</dd></div>
          <div className="vive"><dt><i />Avec les hausses, mois {vu}</dt><dd className="nombre">{euros(avec[vu])}</dd></div>
        </dl>
      </div>
      <div className="courbe" role="img" aria-label={`Au mois 12 : ${euros(stable[12])} à prix fixe, ${euros(avec[12])} avec les hausses.`}
        onPointerMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); setVu(Math.min(12, Math.max(0, Math.round(((e.clientX - r.left) / r.width) * 12)))); }} onPointerLeave={() => setVu(12)}>
        <svg viewBox={`0 0 ${L} ${H}`} preserveAspectRatio="none" aria-hidden="true">
          <defs><linearGradient id="sous" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#2b74ff" stopOpacity=".42" /><stop offset="1" stopColor="#2b74ff" stopOpacity="0" /></linearGradient></defs>
          {[0, 1, 2, 3].map((g) => <line key={g} x1="0" x2={L} y1={(g * H) / 3} y2={(g * H) / 3} className="grille" />)}
          <path d={`${haut}L${L},${H}L0,${H}Z`} fill="url(#sous)" className="aire" />
          <path d={trace(stable, max)} className="ligne fixe" /><path d={haut} className="ligne" pathLength={1} />
        </svg>
        <i className="reperage" style={{ left: `${(vu / 12) * 100}%` }} />
        <i className="point fixe" style={{ left: `${(vu / 12) * 100}%`, top: y(stable[vu]) }} /><i className="point" style={{ left: `${(vu / 12) * 100}%`, top: y(avec[vu]) }} />
      </div>
      <div className="axe" aria-hidden="true"><span>Aujourd&apos;hui</span><span>3 mois</span><span>6 mois</span><span>9 mois</span><span>12 mois</span></div>
      <div className="reglages">{REGLAGES.map(([cle, nom, min, m, u]) => <Curseur key={cle} nom={nom} min={min} max={m} valeur={p[cle]} texte={`${p[cle]}${u}`} change={(n) => setP({ ...p, [cle]: n })} />)}</div>
      <p className="doux petit">Calcul avec tes réglages, hausses appliquées aux nouveaux clients seulement. Il suppose que tes ventes ne baissent pas quand le prix monte.</p>
    </section>
  );
}
