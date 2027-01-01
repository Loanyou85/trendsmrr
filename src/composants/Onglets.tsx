"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
const LIENS = [["/app", "Mon SaaS"], ["/app/connecteur", "Connecteur"], ["/strategies", "Stratégies"], ["/radar", "Radar"], ["/app/coach", "Kylian"], ["/app/compte", "Compte"]];
export function Onglets({ admin }: { admin: boolean }) {
  const ici = usePathname();
  return <nav className="onglets" aria-label="Mon espace">{[...LIENS, ...(admin ? [["/admin", "Admin"]] : [])].map(([h, t]) => <Link key={h} href={h} aria-current={ici === h ? "page" : undefined}>{t}</Link>)}</nav>;
}
