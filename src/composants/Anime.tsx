"use client";
import { useEffect, useRef, useState } from "react";

export const calme = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Écrit un titre lettre par lettre, chaque lettre sortant du flou. Le texte entier reste lisible par les lecteurs d'écran. */
export function Lettres({ children }: { children: string }) {
  const mots = children.split(" ");
  let n = 0;
  return <><span className="saut">{children}</span><span aria-hidden="true">{mots.map((m, i) => {
    const debut = n; n += m.length + 1;
    return <span key={i}><span className="mot">{[...m].map((l, j) => <span key={j} className="lettre" style={{ "--i": debut + j } as React.CSSProperties}>{l}</span>)}</span>{" "}</span>;
  })}</span></>;
}

/** Va de 0 à 1, une seule fois. */
export function useTrace(duree: number, attente = 0) {
  const [k, setK] = useState(0);
  useEffect(() => {
    const debut = performance.now() + (calme() ? 0 : attente), d = calme() ? 0 : duree;
    let id = requestAnimationFrame(function pas(t) {
      const x = d ? Math.min(1, Math.max(0, (t - debut) / d)) : 1;
      setK(x);
      if (x < 1) id = requestAnimationFrame(pas);
    });
    return () => cancelAnimationFrame(id);
  }, [duree, attente]);
  return k;
}

/** Compte de 0 à la valeur. Les lecteurs d'écran ne reçoivent que le résultat. */
export function Compteur({ valeur, duree = 1100 }: { valeur: number; duree?: number }) {
  const v = Math.round(valeur * (1 - (1 - useTrace(duree)) ** 3));
  return <><span className="saut">{valeur.toLocaleString("fr-FR")}</span><span aria-hidden="true" className="nombre">{v.toLocaleString("fr-FR")}</span></>;
}

/** Avance de 0 à 100 et s'arrête à chaque pause, le temps d'une question. */
export function useAvance(duree: number, pauses: number[], fini: () => void) {
  const [p, setP] = useState(0);
  const [segment, setSegment] = useState(0);
  const [pause, setPause] = useState(false);
  const etat = useRef({ fini, bornes: [0, ...pauses, 100] });
  useEffect(() => { etat.current.fini = fini; });
  useEffect(() => {
    if (pause) return;
    const [de, a] = etat.current.bornes.slice(segment, segment + 2);
    const d = calme() ? 0 : (duree * (a - de)) / 100, debut = performance.now();
    let sortie: ReturnType<typeof setTimeout> | undefined;
    let id = requestAnimationFrame(function pas(t) {
      const k = d ? Math.min(1, Math.max(0, (t - debut) / d)) : 1;
      setP(de + (a - de) * k);
      if (k < 1) id = requestAnimationFrame(pas);
      else if (a < 100) setPause(true);
      else sortie = setTimeout(() => etat.current.fini(), calme() ? 0 : 600);
    });
    return () => { cancelAnimationFrame(id); clearTimeout(sortie); };
  }, [segment, pause, duree]);
  return { p, question: pause ? segment : null, reprendre: () => { setPause(false); setSegment((s) => s + 1); } };
}
