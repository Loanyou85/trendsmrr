import type { Metadata } from "next";
import { coach } from "@/lib/coach";
import { Tunnel } from "@/composants/Cadre";
import { Offres } from "@/composants/Offres";
import { membre } from "@/lib/membre";
import { MONTRE, TACHES } from "@/lib/montre";
import { PALIERS } from "@/lib/paliers";
import { STRATEGIES } from "@/lib/strategies";
export const metadata: Metadata = { title: "Débloquer mon plan", description: "Un accès complet pour 1, 3 ou 12 mois." };

export default async function Tarifs() {
  const [moi, { ouvert }] = await Promise.all([membre(), coach()]);
  return <Tunnel><Offres exemple={MONTRE} moi={moi && { id: moi.id, email: moi.email, abonne: moi.abonne }} inclus={[
    "3 idées de SaaS choisies avec tes réponses", "Un seul prompt qui crée tout : l'app, la page de vente, le paiement", `${STRATEGIES.length} stratégies marketing avec le message à copier`,
    `${PALIERS.length} paliers, ${TACHES} tâches, un labo de prix`, ...(ouvert ? ["Kylian, ton coach IA : 250 messages par mois"] : []),
  ]} /></Tunnel>;
}
