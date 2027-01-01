import type { Metadata } from "next";
import { Tunnel } from "@/composants/Cadre";
import { Offres } from "@/composants/Offres";
import { contenu } from "@/lib/acces";
import { coach } from "@/lib/coach";
import { membre } from "@/lib/membre";
export const metadata: Metadata = { title: "Débloquer TrendsMRR", description: "Un accès complet pour 1, 3 ou 12 mois." };
export default async function Tarifs() {
  const [moi, { ouvert }] = await Promise.all([membre(), coach()]);
  return <Tunnel><Offres moi={moi && { id: moi.id, email: moi.email, abonne: moi.abonne }} inclus={contenu(ouvert)} /></Tunnel>;
}
