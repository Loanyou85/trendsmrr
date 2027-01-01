import Link from "next/link";
import { forfait, type Niveau } from "@/lib/offres";
export const Cadenas = ({ titre, children }: { titre: string; children: React.ReactNode }) =>
  <section className="bloc fort"><h2>{titre}</h2><p>{children}</p><div><Link className="bouton" href="/brancher">Brancher TrendsMRR à Claude</Link></div></section>;
/** Pour un abonné dont l'offre ne comprend pas cette partie. */
export const Verrou = ({ niveau, titre, children }: { niveau: Niveau; titre: string; children: React.ReactNode }) =>
  <section className="bloc fort"><h2>{titre}</h2><p>{children}</p><div><Link className="bouton" href="/app/compte">Passer à {forfait(niveau).nom}</Link></div></section>;
