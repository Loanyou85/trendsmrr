import type { Projet } from "./calculs";
import { ideeDe } from "./idees.ts";
import { promptCreation } from "./prompt-creation.ts";
import { cadrePrompt, promptLibre, type Prompt } from "./prompt-libre.ts";

/** Prompts à coller dans un outil de création, écrits à partir du projet. À n'importer que côté serveur : les suivants sont payants. */
export function promptsPour(p: Projet): Prompt[] {
  const { contexte, regles } = cadrePrompt(p);
  const idee = ideeDe(p.idee);
  return [
    ...(idee ? [promptCreation(idee)] : []),
    promptLibre(p),
    { id: "accueil", titre: "Les cinq premières minutes", usage: "Du compte créé au premier résultat utile.", libre: false, texte:
`Construis le parcours entre l'inscription et le premier résultat utile.

${contexte}

- Commence par me dire quelle action, d'après toi, prouve au client que le produit lui sert. Attends ma validation.
- Mène à cette action en trois écrans au maximum, avec une seule question par écran.
- Chaque question doit changer quelque chose dans la suite. Supprime les autres.
- Enregistre la progression pour pouvoir reprendre plus tard.
- Si le compte est vide, montre un exemple clairement marqué comme exemple et supprimable en un clic.

${regles}` },
    { id: "paiement", titre: "Le paiement", usage: "Abonnement mensuel et annuel avec Stripe.", libre: false, texte:
`Ajoute l'abonnement avec Stripe Checkout.

${contexte}
- Annuel : dix fois le prix mensuel, présenté avec le montant réellement débité.

À faire :
1. Un écran de choix entre mensuel et annuel, sans faux compte à rebours ni prix barré inventé.
2. La création de la session de paiement côté serveur. Le prix ne vient jamais du navigateur.
3. Un webhook qui vérifie la signature Stripe, supporte les événements reçus deux fois ou dans le désordre, et ouvre ou ferme l'accès.
4. Un lien vers le portail client pour changer de carte, télécharger ses factures et résilier.
5. Des tests pour : paiement réussi, paiement refusé, résiliation, événement en double.

Donne-moi à la fin la liste des variables à renseigner, sans jamais écrire une clé dans le code.

${regles}` },
    { id: "mesure", titre: "La mesure", usage: "Savoir où les visiteurs s'arrêtent.", libre: false, texte:
`Mesure le parcours, de la visite au paiement.

${contexte}

- Enregistre quatre moments : visite, inscription, première réussite, paiement.
- Garde la provenance de la première visite (site d'origine et paramètres utm).
- Affiche un tableau par semaine : nombre à chaque moment et taux de passage au suivant.
- Mets en évidence le passage le plus faible, seulement à partir de 100 personnes à l'étape précédente. En dessous, écris « pas encore assez de données ».
- Ne collecte aucune donnée personnelle inutile et demande l'accord quand la loi l'exige.

${regles}` },
    { id: "hausse", titre: "Le changement de prix", usage: "Augmenter pour les nouveaux sans toucher aux anciens.", libre: false, texte:
`Change le prix pour les nouveaux clients uniquement.

${contexte}

1. Crée un nouveau prix dans Stripe. Ne modifie pas et n'archive pas l'ancien tant que des clients l'utilisent.
2. Affiche le nouveau prix partout au même moment : page de vente, écran de paiement, e-mails, conditions.
3. Les abonnés actuels gardent leur tarif. Ajoute un test qui le prouve.
4. Enregistre la date du changement pour comparer le revenu par visiteur avant et après.
5. Prépare le retour en arrière en une seule modification.

Montre-moi la liste des endroits où le prix apparaît avant de changer quoi que ce soit.

${regles}` },
  ];
}
