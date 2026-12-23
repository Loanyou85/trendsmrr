import type { Metadata } from "next";
import { Tunnel } from "@/composants/Cadre";
import { Offres } from "@/composants/Offres";
import { membre } from "@/lib/membre";
import { STRATEGIES } from "@/lib/strategies";
export const metadata: Metadata = { title: "Débloquer mon plan", description: "Un accès complet pour 1, 3 ou 12 mois." };

export default async function Tarifs() {
  const moi = await membre();
  return <Tunnel><Offres moi={moi && { id: moi.id, email: moi.email, abonne: moi.abonne }} inclus={[
    `${STRATEGIES.length} stratégies avec le message à copier`, "5 prompts écrits pour ton produit", "5 paliers et leurs 20 tâches",
    "Le labo de prix", "Le coach, 250 messages par mois",
  ]} /></Tunnel>;
}
