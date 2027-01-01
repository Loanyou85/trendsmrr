"use client";
import { useEffect, useRef, useState } from "react";
import { calme } from "./Anime";
import { Coche } from "./Icones";
import { Symbole } from "./Symbole";

/** Avance d'un cran à intervalle régulier, seulement quand la scène est à l'écran. `depart` : cran affiché avant que ça bouge. */
function useBoucle(crans: number, ms: number, depart = 0) {
  const ref = useRef<HTMLDivElement>(null);
  const [n, setN] = useState(depart);
  useEffect(() => {
    if (calme()) { const t = setTimeout(() => setN(crans - 1)); return () => clearTimeout(t); }
    let id: ReturnType<typeof setInterval> | undefined;
    const o = new IntersectionObserver(([e]) => { clearInterval(id); if (e.isIntersecting) id = setInterval(() => setN((x) => (x + 1) % crans), ms); });
    if (ref.current) o.observe(ref.current);
    return () => { o.disconnect(); clearInterval(id); };
  }, [crans, ms]);
  return [ref, n] as const;
}

const QUESTIONS = [["Je lance quoi ", "comme SaaS"], ["Je fais comment ", "sans coder"], ["Je trouve où mes ", "premiers clients"], ["Je fais quoi ", "aujourd'hui"]];
const TAILLES = QUESTIONS.map(([a, b]) => a.length + b.length + 2);
const PAUSE = 26, TOTAL = TAILLES.reduce((a, b) => a + b + PAUSE, 0);

/** Les questions que tout le monde se pose, tapées en direct. */
export function Saisie() {
  const [ref, n] = useBoucle(TOTAL, 48, TAILLES[0]);
  let q = 0, reste = n;
  while (reste >= TAILLES[q] + PAUSE) { reste -= TAILLES[q] + PAUSE; q++; }
  return <div className="ecran-saisie" ref={ref} role="img" aria-label={QUESTIONS.map((x) => `${x[0]}${x[1]} ?`).join(" ")}>
    <div className="pilee" aria-hidden="true">{[2, 1, 0].map((d) => {
      const i = (q - d + QUESTIONS.length) % QUESTIONS.length;
      const [a, b] = QUESTIONS[i], k = d ? 99 : reste;
      return <p key={i} className={`rang${d}`}><Symbole taille={18} /><span>{a.slice(0, k)}<b>{b.slice(0, Math.max(0, k - a.length))}</b>{k > a.length + b.length && " ?"}{!d && <i />}</span></p>;
    })}</div></div>;
}

export function SceneReponse() {
  const [ref, n] = useBoucle(6, 850, 5);
  return <div className="apercu bulles" ref={ref} aria-hidden="true">{n < 1 ? <p className="points"><i /><i /><i /></p> : <p>Tu aimes le sport et tu as dix heures par semaine ? J&apos;ai trois idées pour toi.</p>}{n > 2 && <p className="moi">Montre-moi</p>}</div>;
}
const TACHES = ["Page d'accueil", "Connexion", "Première fonction", "Paiement par carte"];
export function SceneTaches() {
  const [ref, n] = useBoucle(6, 800, 5);
  return <div className="apercu" ref={ref} aria-hidden="true">{TACHES.map((t, i) => <span key={t} className={`case${i < n ? " on" : ""}`}><i>{i < n && <Coche />}</i>{t}</span>)}</div>;
}
const VISITES = [40, 74, 96, 132, 171, 214, 268, 305], VENTES = [0, 0, 1, 1, 2, 3, 4, 6];
export function SceneChiffres() {
  const [ref, n] = useBoucle(11, 420, 10);
  const k = Math.min(7, n), y = (v: number) => 62 - (v / 305) * 54;
  return <div className="apercu" ref={ref} aria-hidden="true"><div className="compteurs"><span>Visites<b className="nombre">{VISITES[k]}</b></span><span>Ventes<b className="nombre">{VENTES[k]}</b></span><span>Revenu<b className="nombre">{VENTES[k] * 19} €</b></span></div>
    <svg viewBox="0 0 224 70"><polyline points={VISITES.slice(0, k + 1).map((v, i) => `${i * 31 + 3},${y(v)}`).join(" ")} fill="none" stroke="#4b8dff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /><circle cx={k * 31 + 3} cy={y(VISITES[k])} r="5" fill="#fff" stroke="#2b74ff" strokeWidth="3" /></svg><small>Chiffres fictifs, pour illustrer</small></div>;
}

export function Nuage({ taches }: { taches: string[] }) {
  const [ref, n] = useBoucle(taches.length, 1500);
  const ici = (n * 7) % taches.length;
  return <div className="nuage" ref={ref}><ul>{taches.map((t, i) => <li key={t} className={i === ici ? "ici" : ""}>{t}</li>)}</ul></div>;
}
