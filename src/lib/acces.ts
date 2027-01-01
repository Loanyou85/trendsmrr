import { CHANTIER } from "./chantier";
import { forfait, nbSaas, type Niveau } from "./offres";
import { STRATEGIES } from "./strategies";
/** Ce que chaque offre ajoute à la précédente. Côté serveur : les chiffres viennent du vrai contenu. */
export const contenu = (): Record<Niveau, { base?: string; points: string[] }> => ({
  starter: { points: [nbSaas(forfait("starter")), "3 idées choisies avec tes réponses, ou la tienne", `La construction guidée en ${CHANTIER.length} étapes`, "La mise en ligne et le paiement compris", "Le connecteur TrendsMRR pour Claude"] },
  pro: { base: "Tout Starter, plus :", points: [nbSaas(forfait("pro")), "Chaque jour, l'action pour trouver des clients, message prêt", `${STRATEGIES.length} stratégies marketing complètes`, "Le calcul du bon prix et le suivi de tes chiffres", "Le radar des lancements de la semaine"] },
  max: { base: "Tout Pro, plus :", points: [nbSaas(forfait("max")), "Les SaaS qui ressemblent au tien, cherchés dans le monde entier", "Leurs comptes TikTok, leurs accroches et ce qui marche chez eux", "30 jours de TikTok à tourner, fonction par fonction", "Toutes tes pages revues une par une pour vendre", "Le contrôle complet avant lancement", "Tes pubs, tes relances et tes messages aux clients qui partent", "Le bilan de la semaine, avec quoi changer en premier"] },
});
