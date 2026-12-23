"use client";
import { useEffect, useRef, useState } from "react";
import { euros, simuler } from "@/lib/calculs";
import { calme, useTrace } from "./Anime";
import { Coche, Retour, Fleche } from "./Icones";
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
  parole: "M8 14a8 8 0 0 1 8-8h16a8 8 0 0 1 8 8v10a8 8 0 0 1-8 8H21l-9 8v-9a8 8 0 0 1-4-7zM17 16h14M17 23h8",
  prix: "M6 25V10a4 4 0 0 1 4-4h15l17 17a4 4 0 0 1 0 6L29 42a4 4 0 0 1-6 0zM16 13a3 3 0 1 0 0 6 3 3 0 0 0 0-6M24 29v-9m-4.5 4 4.5-4.5 4.5 4.5",
  boucle: "M40 18A17 17 0 0 0 10 15l-4 5M6 9v11h11M8 30a17 17 0 0 0 30 3l4-5M42 39V28H31",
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

const HEURES: Record<string, string> = { "le matin": "8:00", "le midi": "12:30", "le soir": "19:00", "le week-end": "10:00" };
export function Telephone({ moment, objectif, taches }: { moment: string; objectif: string; taches: Ligne[] }) {
  return <div className="telephone" aria-label="Aperçu de ton espace"><div><i className="encoche" /><small>{moment && moment !== "le week-end" ? `Lundi, ${moment}` : "Samedi"}</small><strong className="nombre heure">{HEURES[moment] ?? "9:00"}</strong>
    <div className="visee"><span>Objectif</span><b>{objectif} par mois</b><i /></div>
    {taches.map(([t, d], i) => <div key={t} className="tuile" style={{ "--i": i } as React.CSSProperties}><Symbole taille={17} /><p><b>{t}</b>{d}</p></div>)}</div></div>;
}

export function Carrousel({ cartes }: { cartes: { nom: string; repere: string; but: string }[] }) {
  const piste = useRef<HTMLOListElement>(null);
  const [i, setI] = useState(0);
  const aller = (j: number) => { const p = piste.current, c = p?.children[j] as HTMLElement | undefined; if (p && c) p.scrollTo({ left: c.offsetLeft - p.offsetLeft, behavior: "smooth" }); };
  return <div className="carrousel">
    <ol ref={piste} tabIndex={0} aria-label="Les étapes" onScroll={(e) => { const p = e.currentTarget, fin = p.scrollLeft + p.clientWidth >= p.scrollWidth - 4; setI(fin ? cartes.length - 1 : Math.round(p.scrollLeft / (p.children[1] as HTMLElement).offsetWidth)); }}>
      {cartes.map((c, j) => <li key={c.nom} className={j === i ? "ici" : ""}><header><b>{j + 1}</b><strong>{c.nom}</strong><span>{c.repere}</span></header><p>{c.but}</p></li>)}</ol>
    <nav aria-label="Faire défiler"><button type="button" aria-label="Étape précédente" disabled={i === 0} onClick={() => aller(i - 1)}><Retour /></button><span aria-hidden="true">{cartes.map((c, j) => <i key={c.nom} className={j === i ? "ici" : ""} />)}</span><button type="button" aria-label="Étape suivante" disabled={i === cartes.length - 1} onClick={() => aller(i + 1)}><Fleche /></button></nav>
  </div>;
}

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
    <blockquote>« {phrase} »</blockquote>
    <button type="button" aria-label={signe ? "Signé" : "Maintiens pour signer"} onPointerDown={tenir} onPointerUp={lacher} onPointerLeave={lacher} onPointerCancel={lacher} onContextMenu={(e) => e.preventDefault()}
      onKeyDown={(e) => { if ((e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); tenir(); } }} onKeyUp={lacher} onClick={(e) => { if (e.detail === 0 && !signe && k === 0) setK(1); }}>
      <svg viewBox="0 0 160 160" aria-hidden="true">{Array.from({ length: CRANS }, (_, i) => <line key={i} x1="80" x2="80" y1="4" y2="14" transform={`rotate(${(i * 360) / CRANS} 80 80)`} className={i / CRANS < k ? "allume" : ""} />)}
        <circle cx="80" cy="80" r="52" />
        {signe ? <path className="ok" d="m60 82 14 14 28-32" pathLength={1} /> : <g className="empreinte"><path d="M58 74a22 22 0 0 1 44 0v10M66 98c3-7 2-15 2-23a12 12 0 0 1 24 0c0 11 0 19-5 28M80 75c0 13 0 23-7 32M60 88c1-3 1-7 1-10M99 97c2-4 3-8 3-13" /></g>}</svg>
    </button>
    <strong>{nom}</strong><small role="status">{signe ? "Signé" : "Maintiens ton doigt pour signer"}</small>
    {signe && <div className="bandeau" role="status"><Symbole taille={20} /><p><strong>TrendsMRR</strong>C&apos;est noté, {nom}. Encore une étape et ton plan est prêt.</p></div>}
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
  return <div className="discussion" aria-live="polite"><small>Ton coach, une IA</small>
    {messages.slice(0, n).map((m) => <p key={m.t} className={m.moi ? "moi" : ""}>{m.t}</p>)}
    {ecrit && <p className="points" aria-hidden="true"><i /><i /><i /></p>}</div>;
}
