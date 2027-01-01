"use client";
import { useEffect, useRef, type ReactNode } from "react";

export const calme = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Le fil se dessine avec le défilement. Chaque élément « .noeud » s'allume quand le fil l'atteint. Sans JavaScript, tout est visible. */
export function Fil({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || calme()) return;
    const noeuds = [...el.querySelectorAll<HTMLElement>(".noeud")];
    let id = 0;
    const tracer = () => {
      id = 0;
      const r = el.getBoundingClientRect(), y = Math.min(r.height, Math.max(0, innerHeight * .68 - r.top));
      el.style.setProperty("--fil", `${y}px`);
      for (const n of noeuds) if (!n.classList.contains("vu") && n.getBoundingClientRect().top - r.top <= y) n.classList.add("vu");
    };
    const suivre = () => { id ||= requestAnimationFrame(tracer); };
    el.classList.add("anime"); tracer();
    addEventListener("scroll", suivre, { passive: true }); addEventListener("resize", suivre);
    return () => { cancelAnimationFrame(id); removeEventListener("scroll", suivre); removeEventListener("resize", suivre); };
  }, []);
  return <div className="fil" ref={ref}>{children}</div>;
}
/** Fait monter un bloc quand il arrive à l'écran, une seule fois. */
export function Monte({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || calme() || el.getBoundingClientRect().top < innerHeight) return;
    el.classList.add("attend");
    const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.add("la"); o.disconnect(); } }, { threshold: .12 });
    o.observe(el);
    return () => o.disconnect();
  }, []);
  return <div ref={ref} className={`monte ${className}`}>{children}</div>;
}
