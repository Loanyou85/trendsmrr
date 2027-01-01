import type { Metadata } from "next";
import { Tunnel } from "@/composants/Cadre";
import { Offres } from "@/composants/Offres";
import { contenu } from "@/lib/acces";
import { estBranche, membre } from "@/lib/membre";
import { niveauDe } from "@/lib/offres";
export const metadata: Metadata = { title: "Les offres", description: "Starter pour créer ton SaaS, Pro pour trouver tes clients, Max pour vendre en grand avec ta stratégie TikTok.", robots: { index: false } };
export default async function Tarifs({ searchParams }: { searchParams: Promise<{ offre?: string }> }) {
  const [moi, { offre }] = await Promise.all([membre(), searchParams]);
  return <Tunnel large><Offres moi={moi && { id: moi.id, email: moi.email, offre: moi.offre, branche: !moi.offre && await estBranche() }} contenu={contenu()} depart={niveauDe(offre) ?? "max"} /></Tunnel>;
}
