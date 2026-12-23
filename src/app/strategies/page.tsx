import type { Metadata } from "next";
import Link from "next/link";
import { Page } from "@/composants/Cadre";
import { Registre } from "@/composants/Registre";
import { membre } from "@/lib/membre";
import { STRATEGIES, type Famille } from "@/lib/strategies";

export const metadata: Metadata = { title: "Stratégies marketing", description: "Vingt stratégies marketing en cinq actions, avec le temps à prévoir et un message à copier." };
const FAMILLES: Famille[] = ["Trouver", "Convertir", "Tarifer", "Garder"];

export default async function Strategies({ searchParams }: { searchParams: Promise<{ famille?: string }> }) {
  const [{ famille }, moi] = await Promise.all([searchParams, membre()]);
  const active = FAMILLES.find((f) => f === famille);
  return (
    <Page connecte={Boolean(moi)}>
      <div className="cadre section ecart">
        <div className="pile"><h1>Les stratégies</h1><p>{moi?.abonne ? "Tout est ouvert avec ton accès." : `${STRATEGIES.filter((s) => s.libre).length} sont libres. Les autres s'ouvrent avec l'abonnement.`}</p></div>
        <nav className="filtres" aria-label="Filtrer par objectif">
          <Link href="/strategies" aria-current={active ? undefined : "true"}>Toutes</Link>
          {FAMILLES.map((f) => <Link key={f} href={`/strategies?famille=${f}`} aria-current={active === f ? "true" : undefined}>{f}</Link>)}
        </nav>
        <Registre liste={active ? STRATEGIES.filter((s) => s.famille === active) : STRATEGIES} abonne={moi?.abonne} />
      </div>
    </Page>
  );
}
