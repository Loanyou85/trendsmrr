import type { Idee } from "./idees";
import type { Reponses } from "./projet";
import { promptCreation } from "./prompt-creation.ts";

/** La construction, étape par étape. « fait » dit à Claude quoi faire, « fini » quand passer à la suite. Côté serveur : c'est le contenu payant. */
export type EtapeChantier = { id: string; titre: string; fait: string[]; fini: string };
export const CHANTIER: EtapeChantier[] = [
  { id: "chantier-1", titre: "Préparer les outils", fait: [
    "Regarde quels connecteurs sont actifs dans cette conversation : GitHub, Vercel, Supabase, Stripe. Dis à la personne, en une ligne chacun, ceux qui manquent et à quoi ils servent.",
    "Il faut au moins GitHub, pour garder le code, et un endroit où le mettre en ligne (Vercel). Supabase et Stripe peuvent attendre les étapes 2 et 6.",
    "Crée un dépôt GitHub privé et vide pour ce projet, avec un nom court. Si tu n'en as pas le droit, guide la personne clic par clic.",
    "Si cette conversation ne te permet pas d'écrire des fichiers et de lancer des commandes, dis à la personne d'ouvrir une session dans l'onglet Code de Claude et d'y écrire « continue mon SaaS ». Tu reprendras ici.",
  ], fini: "Un dépôt existe et tu peux y envoyer du code." },
  { id: "chantier-2", titre: "Poser la base", fait: [
    "Crée le projet, la base de données et la connexion par e-mail.",
    "Applique dans la base la règle « un compte ne voit que ses propres lignes », et écris un test qui le prouve.",
  ], fini: "On peut créer un compte, se connecter et se déconnecter, et le test passe." },
  { id: "chantier-3", titre: "Construire la première fonction", fait: [
    "Prends la première fonction de la liste et fais-la marcher de bout en bout, sur téléphone d'abord.",
    "Montre-la à la personne avant d'aller plus loin, avec une capture ou un lien.",
  ], fini: "La première fonction rend un vrai service, et la personne l'a vue." },
  { id: "chantier-4", titre: "Mettre en ligne une première version", fait: [
    "Relie le dépôt à Vercel, puis mets en ligne. Vérifie toi-même que la page s'ouvre.",
    "Donne le lien à la personne. C'est le premier moment fort : elle a une adresse à montrer.",
  ], fini: "Le site s'ouvre à une adresse publique." },
  { id: "chantier-5", titre: "Finir les fonctions et le premier pas", fait: [
    "Ajoute les autres fonctions de la liste, une par une, en vérifiant chacune.",
    "Ajoute le premier pas : trois écrans au maximum pour qu'un nouveau client obtienne un résultat.",
  ], fini: "Un inconnu obtient un résultat en moins de trois minutes sur son téléphone." },
  { id: "chantier-6", titre: "Ouvrir le paiement", fait: [
    "Branche Stripe en mode test, avec le prix mensuel et le prix annuel, le webhook et le portail client.",
    "Teste un paiement réussi, un paiement refusé et une résiliation.",
    "Ne passe en paiement réel que si la personne le demande clairement. Rappelle-lui qu'il faut un statut pour encaisser, et un compte Stripe à son nom.",
  ], fini: "Un paiement de test ouvre l'accès, et une résiliation le ferme." },
  { id: "chantier-7", titre: "Écrire la page de vente", fait: [
    "Construis la page de vente décrite dans le cahier, avec ses pages légales à compléter.",
    "N'invente ni avis, ni chiffre, ni logo de client.",
  ], fini: "La page explique l'offre en cinq secondes et le bouton mène à l'essai." },
  { id: "chantier-8", titre: "Vérifier et ouvrir au public", fait: [
    "Relis la partie « C'est terminé quand » du cahier et vérifie chaque point.",
    "Ajoute la mesure : visites, inscriptions, première réussite, paiements.",
    "Dis à la personne ce qui reste à faire de son côté : nom de domaine, mentions légales, passage de Stripe en réel.",
  ], fini: "Tout est vérifié, et la personne sait qui contacter en premier." },
];
export const etapeChantier = (faites: string[]) => CHANTIER.find((e) => !faites.includes(e.id));
/** Le cahier complet, sans la dernière phrase du prompt : ici, c'est l'étape en cours qui donne le départ. */
export const cahier = (i: Idee, r?: Partial<Reponses> | null) => promptCreation(i, { ...r, outil: "claude" }).replace(/\n\nCommence maintenant\.$/, "")
  .replace("- Fais tout, dans l'ordre donné plus bas, sans me demander d'accord entre les étapes.", "- Avance étape par étape avec TrendsMRR. Dans une étape, enchaîne sans demander d'accord.");
