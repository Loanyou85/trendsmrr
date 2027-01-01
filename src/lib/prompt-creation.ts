import type { Idee } from "./idees";
import type { Reponses } from "./projet";

const OUTIL: Record<string, string> = {
  lovable: "- Tu travailles dans Lovable : utilise ses solutions intégrées pour les données, la connexion et la mise en ligne, et ne me demande jamais de lancer une commande.",
  cursor: "- Tu travailles dans Cursor : lance les commandes toi-même quand tu le peux. Sinon, donne-les une par une, prêtes à copier, en disant à quoi elles servent.",
  claude: "- Tu travailles dans Claude Code : enchaîne les étapes, lance les tests après chacune et enregistre ton travail avec Git à chaque étape réussie.",
};
const STYLE: Record<string, string> = {
  sombre: "- Style sombre et tech : fond presque noir, textes clairs, une seule couleur vive pour les boutons et les chiffres importants.",
  clair: "- Style clair et épuré : fond blanc, textes foncés, traits fins, une seule couleur pour les boutons.",
  colore: "- Style coloré et joyeux : fond clair, deux couleurs franches, coins très arrondis, petites animations quand une action réussit.",
  chic: "- Style chic et sobre : tons crème et foncés, titres avec empattements, beaucoup d'espace, aucune couleur criarde.",
};
/** Peu de temps : on met en ligne une fonction, puis on ajoute. */
const RYTHME = "- J'ai moins de dix heures par semaine : rends la première fonction utilisable et présentable avant de commencer les autres.";

const plus = (x: string | false | undefined) => (x ? `\n${x}` : "");
const liste = (l: string[]) => l.map((x) => `- ${x}`).join("\n");
/** Le seul prompt du site : il crée le SaaS en entier, du projet vide à la vente. Payant, côté serveur uniquement. */
export const promptCreation = (i: Idee, r?: Partial<Reponses> | null) =>
`Crée de zéro un SaaS complet, prêt à être mis en ligne et à vendre des abonnements : l'app, la page de vente, le premier pas, le paiement et la mesure. Le projet est vide : tu pars de rien.

# Le produit
- Nom de travail : ${i.nom}
- En une phrase : ${i.pitch}
- Client : ${i.cible}
- Problème à régler : ${i.probleme}
- Prix : ${i.prix} € par mois ou ${i.prix * 10} € par an, avec 7 jours d'essai

# Comment tu travailles
- Fais tout, dans l'ordre donné plus bas, sans me demander d'accord entre les étapes.
- Après chaque étape, vérifie toi-même qu'elle marche et corrige avant de continuer.
- Si tu atteins ta limite, dis où tu en es. Quand j'écris « continue », reprends exactement là.
- Interromps-toi seulement s'il te faut une clé ou une décision que tu ne peux pas prendre à ma place. En attendant, avance sur le reste.
- Quand un détail manque, choisis la solution la plus simple et note-la dans « choix.md ».${plus(OUTIL[r?.outil ?? ""])}${plus((r?.heures ?? 40) < 10 && RYTHME)}

# Première version : ces fonctions, et rien d'autre
${liste(i.fonctions)}
Note les autres idées dans « plus-tard.md » au lieu de les coder.

# Écrans
1. Page de vente publique.
2. Inscription et connexion par e-mail, avec mot de passe oublié.
3. Premier pas.
4. Écran principal : il répond à la question « qu'est-ce que je dois faire maintenant ? ».
5. Un écran par fonction ci-dessus.
6. Compte : informations, abonnement, export des données, suppression du compte.
7. Tableau de mesure, réservé à l'administrateur.
8. Mentions légales, conditions de vente et confidentialité, avec les informations à compléter clairement signalées.

# Données
${i.donnees.length ? `Tables à prévoir : ${i.donnees.join(", ")}.` : "Déduis les tables des fonctions ci-dessus, et garde-en le moins possible."} Ajoute les utilisateurs et les abonnements.
Chaque ligne appartient à un compte. Un compte ne lit et ne modifie que ses propres lignes : applique cette règle dans la base de données, pas seulement à l'écran.

# Page de vente
Dans cet ordre :
1. Le titre « ${i.accroche} », puis une phrase qui précise pour qui et sans quelle contrainte.
2. Un seul bouton, « Essayer 7 jours », répété en bas de page avec le même libellé.
3. Le produit montré en situation, avec un exemple indiqué comme exemple.
4. Les trois hésitations probables de ce client, chacune avec une réponse directe.
5. Le prix, ce qu'il comprend et la façon d'arrêter.

# Premier pas
- Choisis l'action qui prouve au client que le produit lui sert, et mène-le à cette action en trois écrans au maximum.
- Une seule question par écran. Chaque question doit changer quelque chose dans la suite.
- Enregistre la progression pour pouvoir reprendre plus tard.
- Si le compte est vide, montre un exemple marqué comme exemple et supprimable en un clic.

# Paiement
- Stripe Checkout, avec un choix entre mensuel et annuel. Affiche le montant réellement débité, sans faux compte à rebours ni prix barré inventé.
- La session de paiement est créée côté serveur. Le prix ne vient jamais du navigateur.
- L'accès s'ouvre et se ferme uniquement depuis le webhook Stripe. Vérifie sa signature et supporte les événements reçus deux fois ou dans le désordre.
- Portail client pour changer de carte, télécharger ses factures et résilier.
- Range les prix à un seul endroit. Si je les augmente plus tard, seuls les nouveaux clients paient le nouveau prix et les abonnés gardent le leur.
- Reste en mode test jusqu'à ce que je te demande de passer en réel.

# Mesure
- Enregistre quatre moments : visite, inscription, première réussite, paiement. Garde la provenance de la première visite.
- Affiche un tableau par semaine, avec le taux de passage d'un moment au suivant.
- Signale le passage le plus faible seulement à partir de 100 personnes. En dessous, écris « pas encore assez de données ».
- Ne collecte aucune donnée personnelle inutile et demande l'accord quand la loi l'exige.

# Technique
- Utilise la solution que tu maîtrises le mieux parmi celles proposées par cet outil. Par défaut : Next.js, TypeScript et Supabase.
- Place toutes les clés secrètes dans les variables d'environnement, jamais dans le code ni dans le navigateur.
- Vérifie chaque saisie côté serveur.
- Prévois les états vides, le chargement et les erreurs, avec un message clair à chaque fois.

# Design
- Pensé d'abord pour un téléphone de 390 px de large, puis pour un ordinateur.${plus(STYLE[r?.style ?? ""])}
- ${STYLE[r?.style ?? ""] ? "Deux polices au maximum," : "Une seule police, une couleur d'accent,"} beaucoup d'espace, des boutons d'au moins 44 px de haut.
- Textes en français simple, avec les mots du métier du client.
- Contrastes lisibles et navigation complète au clavier.
- N'invente ni avis, ni chiffre, ni logo de client.

# Ordre de travail
1. Données et connexion.
2. La première fonction, de bout en bout, puis les autres une par une.
3. Premier pas.
4. Page de vente et pages légales.
5. Paiement en mode test.
6. Mesure.
7. Vérification finale, puis préparation de la mise en ligne.

# C'est terminé quand
- Une personne qui ne connaît pas le produit obtient un premier résultat en moins de trois minutes sur son téléphone.
- Deux comptes différents ne voient jamais les données l'un de l'autre, et un test le prouve.
- Des tests couvrent un paiement réussi, un paiement refusé, une résiliation et un événement reçu deux fois.
- Tu m'as donné la liste exacte des clés à renseigner, où les trouver, et les étapes pour mettre en ligne.

Commence maintenant.`;
