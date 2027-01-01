import type { Metadata } from "next";
import { coach } from "@/lib/coach";
import { Tunnel } from "@/composants/Cadre";
import { Offres } from "@/composants/Offres";
import { membre } from "@/lib/membre";
import { contenu, MONTRE } from "@/lib/montre";
export const metadata: Metadata = { title: "Débloquer mon plan", description: "Un accès complet pour 1, 3 ou 12 mois." };

export default async function Tarifs() {
  const [moi, { ouvert }] = await Promise.all([membre(), coach()]);
  return <Tunnel><Offres exemple={MONTRE} moi={moi && { id: moi.id, email: moi.email, abonne: moi.abonne }} inclus={contenu(ouvert)} /></Tunnel>;
}
