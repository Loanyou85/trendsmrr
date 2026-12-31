import type { Metadata } from "next";
import { coach } from "@/lib/coach";
import { Tunnel } from "@/composants/Cadre";
import { Offres } from "@/composants/Offres";
import { prixAffiche } from "@/lib/calculs";
import { extrait, IDEE_EXEMPLE, premierePhrase } from "@/lib/exemple";
import { membre } from "@/lib/membre";
import { PALIERS } from "@/lib/paliers";
import { promptCreation } from "@/lib/prompt-creation";
import { STRATEGIES } from "@/lib/strategies";
export const metadata: Metadata = { title: "Débloquer mon plan", description: "Un accès complet pour 1, 3 ou 12 mois." };

const TACHES = PALIERS.flatMap((p) => p.taches).length;
const { nom, pitch, cible, prix, fonctions } = IDEE_EXEMPLE;
const EXEMPLE = {
  nom, pitch, cible, prix: prixAffiche(prix), fonctions: fonctions.slice(0, 2), prompt: extrait(promptCreation({ ...IDEE_EXEMPLE, passion: "autre" }), 4),
  message: premierePhrase(STRATEGIES.find((s) => s.slug === "vingt-conversations")!.modele), strategies: STRATEGIES.length, taches: TACHES,
};

export default async function Tarifs() {
  const [moi, { ouvert }] = await Promise.all([membre(), coach()]);
  return <Tunnel><Offres exemple={EXEMPLE} moi={moi && { id: moi.id, email: moi.email, abonne: moi.abonne }} inclus={[
    "3 idées de SaaS choisies avec tes réponses", "Un seul prompt qui crée tout : l'app, la page de vente, le paiement", `${STRATEGIES.length} stratégies marketing avec le message à copier`,
    `${PALIERS.length} paliers, ${TACHES} tâches, un labo de prix`, ...(ouvert ? ["Kylian, ton coach IA : 250 messages par mois"] : []),
  ]} /></Tunnel>;
}
