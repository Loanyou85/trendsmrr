import Link from "next/link";
import type { Fiche } from "@/lib/strategies";

export function Registre({ liste, abonne = false }: { liste: Fiche[]; abonne?: boolean }) {
  return (
    <ul className="registre">
      {liste.map((s) => (
        <li key={s.slug}>
          <Link href={`/strategies/${s.slug}`}>
            <h3>{s.titre}</h3>
            <p className="doux">{s.resume}</p>
            <p className="meta"><span>{s.famille}</span><span>{s.heures} h</span>{!abonne && <span className={`etat${s.libre ? " libre" : ""}`}>{s.libre ? "Libre" : "Pro"}</span>}</p>
          </Link>
        </li>
      ))}
    </ul>
  );
}
