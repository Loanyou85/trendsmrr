"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ouvre, type Niveau } from "@/lib/offres";
/** Les onglets suivent l'offre. « Contenu » reste visible pour tous : il présente ce qu'ouvre l'offre Max. */
export function Onglets({ admin, offre, coach }: { admin: boolean; offre: Niveau; coach: boolean }) {
  const ici = usePathname(), pro = ouvre(offre, "pro");
  const liens = [["/app", "Mon SaaS"], ["/app/connecteur", "Connecteur"], ["/app/contenu", "Contenu"], ...(pro ? [["/strategies", "Stratégies"], ["/radar", "Radar"]] : []), ...(coach ? [["/app/coach", "Kylian"]] : []), ["/app/compte", "Compte"], ...(admin ? [["/admin", "Admin"]] : [])];
  return <nav className="onglets" aria-label="Mon espace">{liens.map(([h, t]) => <Link key={h} href={h} aria-current={ici === h ? "page" : undefined}>{t}</Link>)}</nav>;
}
