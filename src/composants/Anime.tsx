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

/** Avance de 0 à 100, puis appelle fini. */
export function useAvance(duree: number, fini: () => void) {
  const [p, setP] = useState(0);
  const suite = useRef(fini);
  useEffect(() => { suite.current = fini; });
  useEffect(() => {
    const d = calme() ? 0 : duree, debut = performance.now();
    let sortie: ReturnType<typeof setTimeout> | undefined;
    let id = requestAnimationFrame(function pas(t) {
      const k = d ? Math.min(1, Math.max(0, (t - debut) / d)) : 1;
      setP(100 * k);
      if (k < 1) id = requestAnimationFrame(pas);
      else sortie = setTimeout(() => suite.current(), calme() ? 0 : 400);
    });
    return () => { cancelAnimationFrame(id); clearTimeout(sortie); };
  }, [duree]);
  return p;
}
