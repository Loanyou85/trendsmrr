"use client";
import { useEffect, useRef, useState } from "react";
import { euros, simuler } from "@/lib/calculs";
import { calme, useTrace } from "./Anime";
import { Coche, Retour, Fleche } from "./Icones";
import { Jauge } from "./Jauge";
import { COACH, Portrait } from "./Kylian";
import { Symbole } from "./Symbole";

type Ligne = [string, string];
export function Profil({ atouts, freins }: { atouts: Ligne[]; freins: Ligne[] }) {
  return <div className="profil">{([["Ce qui joue pour toi", atouts, "plus"], ["Ce qui te ralentit", freins, "moins"]] as const).map(([t, l, c]) => <section key={c} className={`bloc ${c}`}><h2>{t}</h2>
    <ul>{l.map(([a, b]) => <li key={a}><i>{c === "plus" ? <Coche /> : <svg width="12" height="12" viewBox="0 0 12 12" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M2.5 2.5l7 7M9.5 2.5l-7 7" /></svg>}</i><div><strong>{a}</strong><p>{b}</p></div></li>)}</ul></section>)}</div>;
}

/** Schéma qui se déroule : le point de départ, ce qui bloque, la suite. */
export function Methode({ haut, legende, pastille, bas, fin }: { haut: string; legende: string; pastille: string; bas: string; fin: string }) {
  return <div className="methode"><div><strong className="nombre">{haut}</strong><small>{legende}</small></div><i /><span>{pastille}</span><i /><div className="bas"><strong>{bas}</strong><small>{fin}</small></div></div>;
}

const TRAITS = {
  ecran: "M14 6h20a8 8 0 0 1 8 8v20a8 8 0 0 1-8 8H14a8 8 0 0 1-8-8V14a8 8 0 0 1 8-8zM20 17v14l12-7z",
  barres: "M6 42h36M10 42V30h7v12M21 42V22h7v20M32 42V14h7v28M8 20l10-8 8 4L40 5M33 5h7v7",
  infini: "M24 24c-4-6-7-9-11-9a9 9 0 0 0 0 18c4 0 7-3 11-9s7-9 11-9a9 9 0 0 1 0 18c-4 0-7-3-11-9z",
  fusee: "M17 31c-1-12 2-21 7-26 5 5 8 14 7 26zM17 23l-6 7v7l7-4M31 23l6 7v7l-7-4M21 37v5M27 37v5M24 16a3 3 0 1 0 0 6 3 3 0 0 0 0-6",
  eclat: "M24 5v10M24 33v10M5 24h10M33 24h10M11 11l7 7M30 30l7 7M37 11l-7 7M18 30l-7 7M24 21v6M21 24h6",
  grille: "M9 6h7a3 3 0 0 1 3 3v7a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3V9a3 3 0 0 1 3-3zM32 6h7a3 3 0 0 1 3 3v7a3 3 0 0 1-3 3h-7a3 3 0 0 1-3-3V9a3 3 0 0 1 3-3zM9 29h7a3 3 0 0 1 3 3v7a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3v-7a3 3 0 0 1 3-3zM35.5 28v15M28 35.5h15",
  baguette: "M7 41 29 19M25 15l8 8M36 5v8M32 9h8M17 7v6M14 10h6M39 26v8M35 30h8",
  marches: "M5 42h38M7 42V30h11M18 42V21h12v21M30 32h11v10M24 5a4 4 0 1 0 0 8 4 4 0 0 0 0-8M24 13v8",
};
export function Icone({ nom }: { nom: keyof typeof TRAITS }) {
  return <svg className="icone" width="72" height="72" viewBox="0 0 48 48" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={TRAITS[nom]} pathLength={1} /></svg>;
}

const L = 480, H = 190;
/** La courbe se trace, le montant suit, puis la surface s'allume. */
export function CourbeVive({ prix, nouveaux }: { prix: number; nouveaux: number }) {
  const k = useTrace(2300, 650);
  const mois = simuler({ prix, nouveaux, depart: 6, hausse: 25 });
  const avec = [0, ...mois.map((m) => m.avecHausses)], fixe = [0, ...mois.map((m) => m.stable)];
  const max = avec[12] * 1.08;
  const pts = (v: number[]) => v.map((y, i) => `${((i / 12) * L).toFixed(1)},${(H - (y / max) * H).toFixed(1)}`);
  const e = 1 - (1 - k) ** 1.6, x = e * 12, a = Math.min(11, Math.floor(x));
  const valeur = avec[a] + (avec[a + 1] - avec[a]) * (x - a);
  const fini = k === 1;
  return (
    <div className="bloc courbe-vive">
      <div className="entre"><small>Revenu mensuel simulé</small><small>{Math.round(x)} mois</small></div>
      <strong className="nombre montant"><span className="saut">{euros(avec[12])}</span><span aria-hidden="true">{euros(valeur)}</span></strong>
      <svg viewBox={`-8 -14 ${L + 24} ${H + 22}`} role="img" aria-label={`${euros(fixe[12])} à prix fixe, ${euros(avec[12])} avec les hausses.`}>
        <defs><linearGradient id="v-l" x1="0" x2="1"><stop stopColor="#a9ccff" /><stop offset="1" stopColor="#2b74ff" /></linearGradient><linearGradient id="v-s" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#2b74ff" stopOpacity=".5" /><stop offset="1" stopColor="#2b74ff" stopOpacity="0" /></linearGradient>
          <clipPath id="v-c"><rect x="-8" y="-14" width={8 + e * L} height={H + 22} /></clipPath></defs>
        {[0, 1, 2, 3].map((g) => <line key={g} x1="0" x2={L} y1={(g * H) / 3} y2={(g * H) / 3} className="grille" />)}
        <path d={`M${pts(avec).join("L")}L${L},${H}L0,${H}Z`} fill="url(#v-s)" className={`surface${fini ? " la" : ""}`} />
        <g clipPath="url(#v-c)" fill="none" strokeLinejoin="round" strokeLinecap="round"><path d={`M${pts(fixe).join("L")}`} stroke="#8c8f98" strokeWidth="2" strokeDasharray="5 6" /><path d={`M${pts(avec).join("L")}`} stroke="url(#v-l)" strokeWidth="3.5" /></g>
        <circle cx="0" cy={H} r="5" fill="#fff" />
        {fini && <g transform={`translate(${L} ${H - (avec[12] / max) * H})`}><circle r="6" className="onde" /><circle r="6.5" fill="#fff" stroke="#2b74ff" strokeWidth="3.5" /></g>}
      </svg>
      <dl><div><dt>À prix fixe</dt><dd className="nombre">{euros(fixe[12])}</dd></div><div><dt>Avec une hausse tous les 4 mois</dt><dd className="nombre">{euros(avec[12])}</dd></div></dl>
    </div>
  );
}

/** Écran de téléphone, clairement présenté comme une illustration. */
export function Telephone({ objectif }: { objectif: number }) {
  const k = useTrace(1700, 900), e = 1 - (1 - k) ** 3;
  return <div className="telephone" role="img" aria-label={`Illustration : ton téléphone le jour où tu atteins ${euros(objectif)} par mois.`}><div aria-hidden="true"><i className="encoche" /><small>Lundi</small><strong className="nombre heure">8:00</strong>
    <div className="visee"><span>Ton SaaS, ce mois</span><b>Objectif {euros(objectif)}</b><strong className="nombre">{euros(objectif * e)}</strong><i><b style={{ transform: `scaleX(${e})` }} /></i></div>
    <div className="tuile" style={{ "--i": 0 } as React.CSSProperties}><Symbole taille={17} /><p><b>Nouveau client</b>Abonnement à 19 € par mois</p></div>
    <div className="tuile" style={{ "--i": 1 } as React.CSSProperties}><Portrait taille={34} /><p><b>{COACH}</b>Une seule chose aujourd&apos;hui : réponds à ce client.</p></div></div></div>;
}

const FONDATEURS = [
  { nom: "Cal AI", repere: "30 M$ par an", but: "Une app qui compte les calories en photo. Son cofondateur avait 17 ans au lancement. Rachetée depuis par MyFitnessPal.", source: "TechCrunch" },
  { nom: "Base44", repere: "80 M$ à la vente", but: "Une app pour créer des apps, lancée par un seul fondateur et revendue à Wix six mois plus tard.", source: "TechCrunch, juin 2025" },
  { nom: "Photo AI", repere: "105 000 $ par mois", but: "Un générateur de photos géré par une seule personne, sans salarié.", source: "chiffre déclaré par son fondateur, mars 2026" },
];
export const Fondateurs = () => <><Carrousel nom="Des exemples réels" cartes={FONDATEURS} /><p className="doux petit">Ce sont des réussites exceptionnelles. La plupart des projets gagnent beaucoup moins, ou rien.</p></>;

/** Deux façons d'avancer. Un schéma, sans aucune donnée. */
export function Chemins() {
  const k = useTrace(2300, 650), fini = k === 1;
  const x = Array.from({ length: 61 }, (_, i) => i / 60);
  const trait = (f: (t: number) => number) => `M${x.map((t) => `${(t * 420 + 14).toFixed(1)},${(200 - f(t) * 170).toFixed(1)}`).join("L")}`;
  return <div className="bloc courbe-vive"><svg viewBox="0 0 450 224" role="img" aria-label="Schéma : avec un plan, le chemin monte régulièrement. Au hasard, il monte et redescend.">
    <defs><linearGradient id="c-l" x1="0" x2="1"><stop stopColor="#a9ccff" /><stop offset="1" stopColor="#2b74ff" /></linearGradient><clipPath id="c-c"><rect width={8 + k * 446} height="224" /></clipPath></defs>
    {[30, 86, 143, 200].map((y) => <line key={y} x1="0" x2="450" y1={y} y2={y} className="grille" />)}
    <g clipPath="url(#c-c)" fill="none" strokeLinecap="round" strokeLinejoin="round"><path d={trait((t) => 0.16 + 0.13 * Math.sin(t * 15) * (0.5 + t * 0.6) - 0.05 * t)} stroke="#8c8f98" strokeWidth="2.5" /><path d={trait((t) => 0.12 + 0.82 * t ** 1.55)} stroke="url(#c-l)" strokeWidth="4" /></g>
    <circle cx="14" cy="179" r="5" fill="#fff" />{fini && <g transform="translate(434 40)"><circle r="6" className="onde" /><circle r="6.5" fill="#fff" stroke="#2b74ff" strokeWidth="3.5" /></g>}
  </svg><p className="legende"><span><i />Avec un plan</span><span><i />Au hasard</span><small>Schéma, sans données</small></p></div>;
}

export function Carrousel({ nom = "Les étapes", cartes }: { nom?: string; cartes: { nom: string; repere: string; but: string; source?: string }[] }) {
  const piste = useRef<HTMLOListElement>(null);
  const [i, setI] = useState(0);
  const aller = (j: number) => { const p = piste.current, c = p?.children[j] as HTMLElement | undefined; if (p && c) p.scrollTo({ left: c.offsetLeft - p.offsetLeft, behavior: "smooth" }); };
  return <div className="carrousel">
    <ol ref={piste} tabIndex={0} aria-label={nom} onScroll={(e) => { const p = e.currentTarget, fin = p.scrollLeft + p.clientWidth >= p.scrollWidth - 4; setI(fin ? cartes.length - 1 : Math.round(p.scrollLeft / (p.children[1] as HTMLElement).offsetWidth)); }}>
      {cartes.map((c, j) => <li key={c.nom} className={j === i ? "ici" : ""}><header><b>{c.source ? c.nom[0] : j + 1}</b><strong>{c.nom}</strong><span>{c.repere}</span></header><p>{c.but}</p>{c.source && <small>Source : {c.source}</small>}</li>)}</ol>
    <nav aria-label="Faire défiler"><button type="button" aria-label="Carte précédente" disabled={i === 0} onClick={() => aller(i - 1)}><Retour /></button><span aria-hidden="true">{cartes.map((c, j) => <i key={c.nom} className={j === i ? "ici" : ""} />)}</span><button type="button" aria-label="Carte suivante" disabled={i === cartes.length - 1} onClick={() => aller(i + 1)}><Fleche /></button></nav>
  </div>;
}

const Bulle = ({ children }: { children: React.ReactNode }) => <div className="dit"><Portrait /><div><small>{COACH}, ton coach IA</small><p>{children}</p></div></div>;

const TENUE = 1500, CRANS = 60;
/** Appui long pour s'engager. Un lecteur d'écran peut simplement activer le bouton. */
export function Promesse({ nom, phrase, fini }: { nom: string; phrase: string; fini: () => void }) {
  const [k, setK] = useState(0);
  const id = useRef(0), signe = k >= 1;
  const suite = useRef(fini);
  useEffect(() => { suite.current = fini; });
  useEffect(() => () => cancelAnimationFrame(id.current), []);
  useEffect(() => { if (!signe) return; const t = setTimeout(() => suite.current(), calme() ? 600 : 2300); return () => clearTimeout(t); }, [signe]);
  const tenir = () => { if (signe) return; cancelAnimationFrame(id.current); const debut = performance.now(); id.current = requestAnimationFrame(function pas(t) { const x = Math.min(1, Math.max(0, (t - debut) / TENUE)); setK(x); if (x < 1) id.current = requestAnimationFrame(pas); }); };
  const lacher = () => { cancelAnimationFrame(id.current); setK((x) => (x >= 1 ? 1 : 0)); };
  return <div className={`promesse${signe ? " signe" : ""}`}>
    <Bulle>{nom ? `${nom}, avant` : "Avant"} que j&apos;écrive ton plan, engage-toi auprès de toi.</Bulle>
    <blockquote>« {phrase} »</blockquote>
    <button type="button" aria-label={signe ? "Signé" : "Maintiens pour signer"} onPointerDown={tenir} onPointerUp={lacher} onPointerLeave={lacher} onPointerCancel={lacher} onContextMenu={(e) => e.preventDefault()}
      onKeyDown={(e) => { if ((e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); tenir(); } }} onKeyUp={lacher} onClick={(e) => { if (e.detail === 0 && !signe && k === 0) setK(1); }}>
      <svg viewBox="0 0 160 160" aria-hidden="true">{Array.from({ length: CRANS }, (_, i) => <line key={i} x1="80" x2="80" y1="4" y2="14" transform={`rotate(${(i * 360) / CRANS} 80 80)`} className={i / CRANS < k ? "allume" : ""} />)}
        <circle cx="80" cy="80" r="52" />
        {signe ? <path className="ok" d="m60 82 14 14 28-32" pathLength={1} /> : <g className="empreinte"><path d="M58 74a22 22 0 0 1 44 0v10M66 98c3-7 2-15 2-23a12 12 0 0 1 24 0c0 11 0 19-5 28M80 75c0 13 0 23-7 32M60 88c1-3 1-7 1-10M99 97c2-4 3-8 3-13" /></g>}</svg>
    </button>
    {nom && <strong>{nom}</strong>}<small role="status">{signe ? "Signé" : "Maintiens ton doigt pour signer"}</small>
    {signe && <div className="bandeau" role="status"><Portrait taille={44} /><p><strong>{COACH}</strong>{nom ? `C'est noté, ${nom}.` : "C'est noté."} Encore une étape et ton plan est prêt.</p></div>}
  </div>;
}

/** Discussion qui arrive message par message. */
export function Discussion({ messages, fini }: { messages: { moi?: boolean; t: string }[]; fini: () => void }) {
  const [n, setN] = useState(0);
  const [ecrit, setEcrit] = useState(false);
  const suite = useRef(fini), fil = useRef(messages);
  useEffect(() => { suite.current = fini; });
  useEffect(() => {
    const total = fil.current.length;
    if (n >= total) { suite.current(); return; }
    if (calme()) { const t = setTimeout(() => setN(total)); return () => clearTimeout(t); }
    const moi = fil.current[n].moi;
    const a = setTimeout(() => setEcrit(!moi), 350), b = setTimeout(() => { setEcrit(false); setN(n + 1); }, moi ? 800 : 1250);
    return () => { clearTimeout(a); clearTimeout(b); };
  }, [n]);
  return <div className="discussion" aria-live="polite"><small className="qui"><Portrait taille={30} />{COACH}, ton coach IA</small>
    {messages.slice(0, n).map((m) => <p key={m.t} className={m.moi ? "moi" : ""}>{m.t}</p>)}
    {ecrit && <p className="points" aria-hidden="true"><i /><i /><i /></p>}</div>;
}

export function Atouts({ liste }: { liste: { t: string; ok: boolean; oui: string; non: string }[] }) {
  const n = liste.filter((x) => x.ok).length, k = useTrace(1300, 350), e = 1 - (1 - k) ** 3;
  return <div className="bloc analyse"><Jauge part={(n / liste.length) * e}><strong className="nombre">{Math.round(n * e)}<small>sur {liste.length}</small></strong><small>atouts en main</small></Jauge>
    <ul className="releve bilan">{liste.map((x) => <li key={x.t} className={x.ok ? "su" : ""}>{x.t}<span>{x.ok ? x.oui : x.non}</span><i>{x.ok && <Coche />}</i></li>)}</ul></div>;
}
/** Diapositive : une icône, une idée, des points de repère. */
export const Points = ({ n, sur }: { n: number; sur: number }) => <span className="reperes" aria-label={`${n} sur ${sur}`} role="img">{Array.from({ length: sur }, (_, i) => <i key={i} className={i === n - 1 ? "ici" : ""} />)}</span>;
