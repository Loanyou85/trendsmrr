"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { CLE_DEPART, lireDepart, phrase, type Depart } from "@/lib/depart";
import { Copier } from "./Copier";

export function MaPhrase({ reprise }: { reprise?: boolean }) {
  const [d, setD] = useState<Depart | null>(null);
  useEffect(() => { try { const x = lireDepart(JSON.parse(localStorage.getItem(CLE_DEPART) ?? "null")); queueMicrotask(() => setD(x)); } catch { /* rien à reprendre */ } }, []);
  const t = reprise ? "On continue mon SaaS avec TrendsMRR." : phrase(d);
  return <div className="ma-phrase"><p className="toi">{t}</p><div className="rang"><Copier texte={t} libelle="Copier la phrase" /><a className="bouton" href="https://claude.ai/new" target="_blank" rel="noopener noreferrer">Ouvrir Claude</a></div></div>;
}
/** Tant que Claude n'est pas branché, la page regarde toute seule si c'est fait. */
export function Veille() {
  const router = useRouter();
  const [n, setN] = useState(0);
  useEffect(() => {
    if (n >= 120) return;
    const t = setTimeout(() => { if (!document.hidden) router.refresh(); setN(n + 1); }, 5000);
    return () => clearTimeout(t);
  }, [n, router]);
  return <p className="attente" role="status"><i aria-hidden="true" />On attend la connexion de ton Claude. Cette page change toute seule.</p>;
}
