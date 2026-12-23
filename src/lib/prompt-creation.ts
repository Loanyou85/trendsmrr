import type { Idee } from "./idees";
import type { Prompt } from "./prompt-libre";

const liste = (l: string[]) => l.map((x) => `- ${x}`).join("\n");
/** Le prompt principal : il crée le SaaS de zéro. Payant, côté serveur uniquement. */
export function promptCreation(i: Idee): Prompt {
  return { id: "creation", titre: "Crée ton SaaS", usage: "Le prompt principal. Colle-le en entier dans un projet vide : il construit l'app de zéro, étape par étape.", libre: false, texte:
`Crée de zéro un SaaS complet, prêt à être mis en ligne et à vendre des abonnements. Le projet est vide : tu pars de rien.

# Le produit
- Nom de travail : ${i.nom}
- En une phrase : ${i.pitch}
- Client : ${i.cible}
- Problème à régler : ${i.probleme}
- Prix : ${i.prix} € par mois, avec 7 jours d'essai

# Première version : ces fonctions, et rien d'autre
${liste(i.fonctions)}
Note les autres idées dans un fichier « plus-tard.md » au lieu de les coder.

# Écrans
1. Page d'accueil publique, qui présente le produit et mène à l'essai.
2. Inscription et connexion par e-mail, avec mot de passe oublié.
3. Premier pas : trois écrans au maximum, qui mènent au premier résultat utile.
4. Écran principal : il répond à la question « qu'est-ce que je dois faire maintenant ? ».
5. Un écran par fonction ci-dessus.
6. Compte : informations, abonnement, export des données, suppression du compte.

# Données
Tables à prévoir : ${i.donnees.join(", ")}. Ajoute les utilisateurs et les abonnements.
Chaque ligne appartient à un compte. Un compte ne lit et ne modifie que ses propres lignes : applique cette règle dans la base de données, pas seulement à l'écran.

# Technique
- Utilise la solution que tu maîtrises le mieux parmi celles proposées par cet outil. Par défaut : Next.js, TypeScript et Supabase.
- Place toutes les clés secrètes dans les variables d'environnement, jamais dans le code ni dans le navigateur.
- Vérifie chaque saisie côté serveur.
- Prévois les états vides, le chargement et les erreurs, avec un message clair à chaque fois.

# Paiement
- Stripe Checkout pour l'abonnement à ${i.prix} € par mois, portail client pour changer de carte et résilier.
- L'accès s'ouvre et se ferme uniquement depuis le webhook Stripe, dont tu vérifies la signature. Il doit supporter un événement reçu deux fois.
- Reste en mode test jusqu'à ce que je te demande de passer en réel.

# Page d'accueil
- Titre à tester en premier : « ${i.accroche} »
- Le produit montré en situation juste en dessous, avec un exemple indiqué comme exemple.
- Trois hésitations probables de ce client, avec une réponse directe.
- Le prix, ce qu'il comprend et la façon d'arrêter. Un seul bouton : « Essayer 7 jours ».

# Design
- Pensé d'abord pour un téléphone de 390 px de large, puis pour un ordinateur.
- Une seule police, une couleur d'accent, beaucoup d'espace, des boutons d'au moins 44 px de haut.
- Textes en français simple, avec les mots du métier : ${i.cible}.
- Contrastes lisibles et navigation complète au clavier.

# Règles
- N'invente ni avis, ni chiffre, ni logo de client.
- Ne collecte que les données utiles et explique pourquoi.
- S'il manque une information importante, pose la question avant de coder.

# Ordre de travail
Arrête-toi à la fin de chaque étape, dis-moi quoi tester et attends mon accord.
1. Reformule le produit en cinq lignes et liste ce qui te semble flou.
2. Données et connexion.
3. La première fonction, de bout en bout.
4. Les autres fonctions, une par une.
5. Page d'accueil et premier pas.
6. Paiement en mode test.
7. Mise en ligne, avec la liste exacte de ce que je dois renseigner.

# C'est terminé quand
- Une personne qui ne connaît pas le produit obtient un premier résultat en moins de trois minutes sur son téléphone.
- Deux comptes différents ne voient jamais les données l'un de l'autre, et un test le prouve.
- Un paiement test ouvre l'accès, une résiliation le ferme à la fin de la période.

Commence par l'étape 1.` };
}
