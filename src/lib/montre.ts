import type { Montre } from "@/composants/Exemple";
import { prixAffiche } from "./calculs";
import { extrait, IDEE_EXEMPLE, premierePhrase } from "./exemple";
import { PALIERS } from "./paliers";
import { promptCreation } from "./prompt-creation";
import { STRATEGIES } from "./strategies";

const TACHES = PALIERS.flatMap((p) => p.taches).length;
const { nom, pitch, cible, prix, fonctions } = IDEE_EXEMPLE;
/** Ce que contient l'accès, le même sur l'accueil et sur l'écran des prix. */
export const contenu = (coachOuvert: boolean) => [
  "3 idées de SaaS choisies avec tes réponses, ou la tienne", "Un seul prompt qui crée tout : l'app, la page de vente, le paiement", `${STRATEGIES.length} stratégies marketing avec le message à copier`,
  `${PALIERS.length} paliers, ${TACHES} tâches, un labo de prix`, ...(coachOuvert ? ["Kylian, ton coach IA : 250 messages par mois"] : []),
];
/** L'exemple de plan, préparé côté serveur : seul l'extrait du prompt part vers le navigateur. */
export const MONTRE: Montre = {
  nom, pitch, cible, prix: prixAffiche(prix), fonctions: fonctions.slice(0, 2), prompt: extrait(promptCreation({ ...IDEE_EXEMPLE, passion: "autre" }), 4),
  message: premierePhrase(STRATEGIES.find((s) => s.slug === "vingt-conversations")!.modele), strategies: STRATEGIES.length, taches: TACHES,
};
