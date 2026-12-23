export type Tache = { id: string; titre: string; detail: string; strategie?: string };
export type Palier = { id: string; nom: string; repere: string; but: string; taches: Tache[] };

export const PALIERS: Palier[] = [
  { id: "creer", nom: "Créer", repere: "Première version", but: "Ton SaaS existe, une vraie personne peut l'ouvrir et s'en servir.", taches: [
    { id: "creer-1", titre: "Choisir une seule idée", detail: "Celle dont tu connais déjà au moins une personne concernée." },
    { id: "creer-2", titre: "En parler à cinq personnes du métier", detail: "Si personne ne reconnaît le problème, change d'idée avant de construire.", strategie: "vingt-conversations" },
    { id: "creer-3", titre: "Coller le prompt de création", detail: "Dans un projet vide. Teste chaque étape avant de passer à la suivante." },
    { id: "creer-4", titre: "Mettre en ligne la première version", detail: "Une fonction qui marche vaut mieux que cinq à moitié finies." },
  ] },
  { id: "prouver", nom: "Prouver", repere: "0 €", but: "Une personne que tu ne connais pas paie pour régler ce problème.", taches: [
    { id: "prouver-1", titre: "Écrire le problème en une phrase", detail: "Avec le métier de la personne et ce que ça lui coûte.", strategie: "vingt-conversations" },
    { id: "prouver-2", titre: "Parler à vingt personnes concernées", detail: "Quinze minutes chacune, sans présenter de solution.", strategie: "vingt-conversations" },
    { id: "prouver-3", titre: "Fixer un prix normal et un prix de lancement", detail: "Avec un nombre de places réel.", strategie: "prix-de-lancement" },
    { id: "prouver-4", titre: "Encaisser un premier paiement", detail: "Un lien de paiement suffit, même si tu livres encore à la main." },
  ] },
  { id: "vendre", nom: "Vendre à la main", repere: "1 à 10 clients", but: "Dix clients trouvés un par un, dont tu connais le prénom.", taches: [
    { id: "vendre-1", titre: "Mettre en ligne une page avec une seule promesse", detail: "Teste-la cinq secondes avec cinq inconnus.", strategie: "page-une-promesse" },
    { id: "vendre-2", titre: "Répondre à trois questions par jour", detail: "Dans les lieux où ton client les pose déjà.", strategie: "reponses-utiles" },
    { id: "vendre-3", titre: "Lancer ta première vague", detail: "Les gens que tu connais, pour trouver ce qui bloque.", strategie: "lancement-par-vagues" },
    { id: "vendre-4", titre: "Installer toi-même les cinq premiers clients", detail: "Note chaque endroit où ils hésitent.", strategie: "premiere-reussite" },
  ] },
  { id: "repeter", nom: "Répéter un canal", repere: "10 à 30 clients", but: "Un canal t'amène des clients chaque semaine sans que tu repartes de zéro.", taches: [
    { id: "repeter-1", titre: "Demander à chaque client d'où il vient", detail: "Un seul champ libre au moment de l'inscription." },
    { id: "repeter-2", titre: "Choisir un canal et arrêter les autres pendant un mois", detail: "Celui qui amène des ventes, pas des vues.", strategie: "demo-en-public" },
    { id: "repeter-3", titre: "Publier une étude de cas", detail: "Un client, un avant, un après, son accord.", strategie: "preuve-chiffree" },
    { id: "repeter-4", titre: "Relancer les inscrits silencieux chaque lundi", detail: "À la main, avec une question.", strategie: "relance-humaine" },
  ] },
  { id: "monter", nom: "Monter le prix", repere: "30 clients et plus", but: "Ton prix suit la valeur que tu apportes, sans perdre tes clients.", taches: [
    { id: "monter-1", titre: "Faire le bilan avant la hausse", detail: "Quatre signes à vérifier en une heure.", strategie: "bilan-avant-hausse" },
    { id: "monter-2", titre: "Augmenter pour les nouveaux clients", detail: "De 20 à 40 %, avec un seuil calculé avant.", strategie: "nouveaux-dabord" },
    { id: "monter-3", titre: "Ajouter une offre annuelle", detail: "Dix mois payés, douze mois servis.", strategie: "annuel-dix-mois" },
    { id: "monter-4", titre: "Annoncer la hausse aux clients en place", detail: "Un préavis, une raison, une sortie facile.", strategie: "hausse-clients-existants" },
  ] },
  { id: "garder", nom: "Garder", repere: "Chaque mois", but: "Les clients restent assez longtemps pour que chaque vente s'ajoute à la précédente.", taches: [
    { id: "garder-1", titre: "Récupérer les paiements échoués", detail: "Deux heures de réglages.", strategie: "paiements-echoues" },
    { id: "garder-2", titre: "Poser la question du départ", detail: "Une question, sans bloquer la résiliation.", strategie: "raison-du-depart" },
    { id: "garder-3", titre: "Envoyer un bilan mensuel", detail: "Les chiffres du client, pas les tiens.", strategie: "rendez-vous-mensuel" },
    { id: "garder-4", titre: "Construire trois offres", detail: "Quand tes clients ne se ressemblent plus.", strategie: "trois-offres" },
  ] },
];
