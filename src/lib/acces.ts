import { CHANTIER } from "./chantier";
import { PALIERS } from "./paliers";
import { STRATEGIES } from "./strategies";
/** Ce que contient l'accès, le même sur l'accueil et sur l'écran des prix. Côté serveur : les chiffres viennent du vrai contenu. */
export const contenu = (coachOuvert: boolean) => [
  "Le connecteur TrendsMRR pour Claude", "3 idées de SaaS choisies avec tes réponses, ou la tienne", `La construction guidée en ${CHANTIER.length} étapes, jusqu'à la mise en ligne`,
  `${STRATEGIES.length} stratégies pour trouver des clients, avec le message à envoyer`, `${PALIERS.flatMap((p) => p.taches).length} tâches dans l'ordre, et Claude te dit laquelle faire aujourd'hui`,
  ...(coachOuvert ? ["Kylian, le coach IA de ton espace : 250 messages par mois"] : []),
];
