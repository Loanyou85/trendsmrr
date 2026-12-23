import Link from "next/link";
export const Cadenas = ({ titre, children }: { titre: string; children: React.ReactNode }) =>
  <section className="bloc fort"><h2>{titre}</h2><p>{children}</p><div><Link className="bouton" href="/tarifs">Débloquer le plan complet</Link></div></section>;
