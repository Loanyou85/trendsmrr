export type Famille = "Trouver" | "Convertir" | "Tarifer" | "Garder";
export type Canal = "ecrit" | "video" | "direct" | "produit";
export type Etape = "idee" | "produit" | "premiers" | "croissance";

export type Strategie = {
  slug: string;
  titre: string;
  famille: Famille;
  resume: string;
  heures: number;
  budget: string;
  signal: string;
  canaux: Canal[];
  etapes: Etape[];
  libre: boolean;
  actions: string[];
  modele: string;
  piege: string;
};

/** Ce que tout le monde peut voir d'une stratégie. */
export type Fiche = Omit<Strategie, "actions" | "modele" | "piege">;
export const enFiche = ({ actions: _a, modele: _m, piege: _p, ...f }: Strategie): Fiche => f;

export const STRATEGIES: Strategie[] = [
  {
    slug: "vingt-conversations", titre: "Vingt conversations avant une ligne de pub", famille: "Trouver", libre: true,
    resume: "Parler à vingt personnes qui ont déjà le problème, pour récupérer leurs mots et tes premiers acheteurs.",
    heures: 8, budget: "0 €", signal: "Au moins 5 personnes décrivent le problème sans que tu l'aies nommé",
    canaux: ["direct"], etapes: ["idee", "produit"],
    actions: [
      "Liste 40 personnes qui vivent le problème : anciens collègues, membres de groupes, auteurs d'avis négatifs sur les outils existants.",
      "Écris à 10 personnes par jour. Demande 15 minutes, sans parler de ton produit.",
      "Pose trois questions : la dernière fois que c'est arrivé, ce que ça a coûté, ce qui a déjà été essayé.",
      "Note les phrases exactes. Celles qui reviennent deviennent le titre de ta page.",
      "Rappelle ceux qui avaient un vrai coût et propose un accès payant à tarif de lancement.",
    ],
    modele: "Bonjour [prénom], je prépare un outil pour [métier] et j'essaie de comprendre comment vous gérez [problème] aujourd'hui. Auriez-vous 15 minutes cette semaine ? Je n'ai rien à vendre à ce stade, je veux surtout éviter de construire la mauvaise chose.",
    piege: "Demander « est-ce que tu l'achèterais ? ». Tout le monde répond oui. Demande ce que la personne a déjà payé.",
  },
  {
    slug: "reponses-utiles", titre: "Répondre là où la question est déjà posée", famille: "Trouver", libre: true,
    resume: "Repérer les fils où des gens cherchent une solution, et donner la réponse complète avant de citer ton outil.",
    heures: 4, budget: "0 €", signal: "Une visite sur dix venue de ces réponses crée un compte",
    canaux: ["ecrit", "direct"], etapes: ["produit", "premiers"],
    actions: [
      "Choisis trois lieux : un forum, un groupe et un réseau où ton client pose ses questions.",
      "Cherche « alternative à », « comment faire pour » et « quelqu'un connaît » avec le nom du problème.",
      "Réponds à trois questions par jour. La réponse doit suffire même sans ton produit.",
      "Signale clairement que l'outil est le tien quand tu le mentionnes.",
      "Garde les cinq réponses les mieux reçues : ce sont tes prochains articles.",
    ],
    modele: "J'ai eu le même souci. Ce qui a marché : [étape 1], puis [étape 2]. Attention à [erreur fréquente]. Pour info, j'ai fini par en faire un outil ([nom], c'est le mien), mais la méthode ci-dessus fonctionne aussi à la main.",
    piege: "Copier la même réponse partout. Les modérateurs la suppriment et ton nom reste associé au spam.",
  },
  {
    slug: "page-une-promesse", titre: "Une page, une promesse, un bouton", famille: "Convertir", libre: true,
    resume: "Réécrire ta page d'accueil pour qu'un inconnu sache en cinq secondes ce qu'il obtient et quoi faire.",
    heures: 5, budget: "0 €", signal: "3 personnes sur 5 redisent ta promesse avec leurs mots après cinq secondes",
    canaux: ["ecrit", "produit"], etapes: ["produit", "premiers"],
    actions: [
      "Écris la promesse ainsi : résultat + pour qui + sans quelle contrainte.",
      "Montre le produit en action juste en dessous. Une vraie capture, pas une illustration.",
      "Réponds aux trois objections entendues le plus souvent, dans l'ordre où elles arrivent.",
      "Garde un seul bouton principal, avec le même libellé partout.",
      "Fais le test des cinq secondes avec cinq personnes qui ne connaissent pas le projet.",
    ],
    modele: "[Résultat concret] pour [métier précis], sans [corvée qu'il déteste].\nExemple : Tes devis envoyés avant de quitter le chantier, sans ressortir l'ordinateur le soir.",
    piege: "Lister dix fonctionnalités. Le visiteur cherche si sa situation est comprise, pas ce que contient le menu.",
  },
  {
    slug: "prix-de-lancement", titre: "Un prix de lancement qui a une fin", famille: "Tarifer", libre: true,
    resume: "Vendre tôt à tarif réduit, avec un nombre de places réel et une hausse annoncée dès le départ.",
    heures: 3, budget: "0 €", signal: "Les 10 premières places partent sans remise supplémentaire",
    canaux: ["direct", "ecrit"], etapes: ["idee", "produit"],
    actions: [
      "Fixe d'abord le prix normal. Le tarif de lancement se calcule ensuite, entre 30 et 50 % en dessous.",
      "Limite à un nombre de clients que tu peux vraiment accompagner, par exemple 10.",
      "Affiche les deux prix et la règle : au 11e client, le prix normal s'applique.",
      "Garantis aux premiers qu'ils gardent leur tarif tant qu'ils restent abonnés.",
      "Applique la hausse le jour prévu, même si une vente hésite.",
    ],
    modele: "J'ouvre 10 places à [prix lancement] par mois. À la onzième, ce sera [prix normal]. Si tu prends une des dix, ton tarif ne bouge pas tant que tu restes. En échange, je te demande 20 minutes de retour par mois.",
    piege: "Prolonger l'offre « exceptionnellement ». Tes clients apprennent à attendre la prochaine.",
  },
  {
    slug: "demo-en-public", titre: "La démonstration en 40 secondes", famille: "Trouver", libre: true,
    resume: "Filmer un problème réel résolu à l'écran, sans intro ni visage, et le publier en série.",
    heures: 6, budget: "0 €", signal: "Une vidéo sur huit dépasse trois fois ta médiane de vues",
    canaux: ["video"], etapes: ["produit", "premiers", "croissance"],
    actions: [
      "Liste huit situations où ton produit fait gagner du temps. Une vidéo par situation.",
      "Commence par le résultat, puis montre comment on y arrive.",
      "Écris le contexte à l'écran : la plupart des gens regardent sans le son.",
      "Publie les huit sur deux semaines, au même format, pour pouvoir comparer.",
      "Refais trois variantes de la meilleure : autre première phrase, même démonstration.",
    ],
    modele: "Seconde 0-3 : le résultat fini + « Ça m'a pris 12 secondes ».\nSeconde 3-10 : la méthode habituelle, pénible.\nSeconde 10-35 : la même chose avec ton outil, sans coupe.\nFin : une phrase, un lien.",
    piege: "Changer de format à chaque vidéo. Tu ne sauras jamais ce qui a fait la différence.",
  },
  {
    slug: "bilan-avant-hausse", titre: "Le bilan avant la hausse", famille: "Tarifer", libre: true,
    resume: "Vérifier en une heure si ton prix est trop bas, avec quatre signes observables.",
    heures: 1, budget: "0 €", signal: "Trois signes sur quatre sont présents : tu peux augmenter",
    canaux: ["produit", "direct"], etapes: ["premiers", "croissance"],
    actions: [
      "Compte les prospects qui ont refusé à cause du prix sur les 20 derniers. Moins de 4 : premier signe.",
      "Regarde si des clients utilisent le produit chaque semaine : deuxième signe.",
      "Chiffre ce que le client gagne ou économise. Dix fois ton prix ou plus : troisième signe.",
      "Relis les messages reçus. « C'est tout ? » ou « pas cher » : quatrième signe.",
      "Avec trois signes, passe à la stratégie « Augmenter pour les nouveaux d'abord ».",
    ],
    modele: "Question à poser à cinq clients : « Si l'outil disparaissait demain, par quoi le remplaceriez-vous, et combien ça vous coûterait en temps ou en argent ? »",
    piege: "Comparer ton prix à celui du concurrent le moins cher. Compare-le à ce que le problème coûte.",
  },
  {
    slug: "nouveaux-dabord", titre: "Augmenter pour les nouveaux d'abord", famille: "Tarifer", libre: false,
    resume: "Passer au prix supérieur sans toucher aux clients en place, et mesurer l'effet sur les ventes.",
    heures: 2, budget: "0 €", signal: "Le revenu par visiteur monte, même si le nombre de ventes baisse un peu",
    canaux: ["produit"], etapes: ["premiers", "croissance"],
    actions: [
      "Note sur 30 jours : visiteurs, ventes, revenu par visiteur.",
      "Augmente de 20 à 40 %. Une hausse de 5 % ne t'apprend rien.",
      "Change le prix pour les nouveaux clients seulement, le même jour partout.",
      "Attends au moins 20 ventes, ou 30 jours, avant de conclure.",
      "Compare le revenu par visiteur, pas le taux de conversion seul.",
    ],
    modele: "Seuil à calculer avant : pour une hausse de H %, tu peux perdre jusqu'à H ÷ (100 + H) de tes ventes sans gagner moins. Pour +30 %, c'est 23 %.",
    piege: "Revenir en arrière après trois jours calmes. Trois jours ne disent rien.",
  },
  {
    slug: "hausse-clients-existants", titre: "Annoncer une hausse à tes clients", famille: "Tarifer", libre: false,
    resume: "Augmenter les abonnés en place avec un préavis, une raison et une porte de sortie honnête.",
    heures: 4, budget: "0 €", signal: "Moins de clients perdus que ton seuil de rentabilité",
    canaux: ["direct", "ecrit"], etapes: ["croissance"],
    actions: [
      "Liste ce qui a changé dans le produit depuis leur inscription.",
      "Commence par le groupe le plus récent, puis attends un mois avant les autres.",
      "Préviens au moins 30 jours avant, et vérifie ce que prévoient tes conditions de vente.",
      "Propose de bloquer l'ancien tarif un an en passant à l'annuel.",
      "Réponds toi-même à chaque message pendant deux semaines.",
    ],
    modele: "Bonjour [prénom], le 1er [mois], votre abonnement passera de [ancien] à [nouveau] par mois. Depuis votre arrivée, nous avons ajouté [A], [B] et [C]. Vous préférez garder votre tarif ? Passez à l'annuel avant le [date] et il reste à [ancien] pendant douze mois. Et si ça ne vous convient pas, vous pouvez arrêter en deux clics depuis votre compte.",
    piege: "Annoncer la hausse au milieu d'une newsletter. Un client qui la découvre sur son relevé part fâché.",
  },
  {
    slug: "annuel-dix-mois", titre: "L'annuel au prix de dix mois", famille: "Tarifer", libre: false,
    resume: "Encaisser une année d'avance et réduire les départs, avec une remise simple à comprendre.",
    heures: 3, budget: "0 €", signal: "Un nouveau client sur cinq choisit l'annuel",
    canaux: ["produit", "ecrit"], etapes: ["premiers", "croissance"],
    actions: [
      "Fixe l'annuel à dix fois le mensuel. « Deux mois offerts » se comprend sans calcul.",
      "Montre le total réellement débité, et l'équivalent mensuel en plus petit.",
      "Propose l'annuel aux abonnés qui ont entre deux et quatre mois d'ancienneté.",
      "Préviens avant le renouvellement : c'est une obligation envers les particuliers en France.",
      "Divise l'encaissement par douze dans ton MRR, sinon ton suivi devient faux.",
    ],
    modele: "Vous utilisez [produit] depuis trois mois. En passant à l'année, vous payez [10 × prix] en une fois au lieu de [12 × prix] : deux mois offerts. Le changement se fait ici : [lien].",
    piege: "Dépenser la trésorerie de l'annuel comme un revenu du mois. Tu dois encore onze mois de service.",
  },
  {
    slug: "trois-offres", titre: "Trois offres, une évidente", famille: "Tarifer", libre: false,
    resume: "Construire une grille où l'offre du milieu correspond à ton client type, et où celle du haut a une vraie raison d'exister.",
    heures: 5, budget: "0 €", signal: "Plus de la moitié des ventes vont à l'offre du milieu",
    canaux: ["produit"], etapes: ["croissance"],
    actions: [
      "Choisis une seule unité qui grandit avec le client : projets, membres, envois.",
      "Dessine l'offre du milieu pour ton client type actuel.",
      "Mets dans l'offre haute ce que tes meilleurs clients demandent déjà : accompagnement, volume, priorité.",
      "Retire de l'offre basse ce qui coûte du support, pas ce qui rend le produit utile.",
      "Limite chaque colonne à cinq lignes, écrites en résultats.",
    ],
    modele: "Seul : [1 unité], pour démarrer.\nÉquipe : [5 unités] + [le besoin n°1 de ton client type].\nAccompagné : [20 unités] + une séance par mois avec toi.",
    piege: "Créer une offre basse décorative. Des clients l'achèteront, et ils méritent un produit complet.",
  },
  {
    slug: "page-alternative", titre: "La page « alternative à »", famille: "Trouver", libre: false,
    resume: "Capter les personnes qui comparent déjà, avec un comparatif juste, y compris là où l'autre est meilleur.",
    heures: 6, budget: "0 €", signal: "Premières visites depuis les moteurs en 4 à 8 semaines",
    canaux: ["ecrit"], etapes: ["premiers", "croissance"],
    actions: [
      "Choisis le concurrent que tes prospects citent le plus.",
      "Utilise vraiment son produit pendant une heure et prends des notes datées.",
      "Écris pour qui il est le meilleur choix, puis pour qui c'est toi.",
      "Compare cinq critères vérifiables, prix compris, avec la date du relevé.",
      "Revois la page tous les trois mois : un prix périmé te décrédibilise.",
    ],
    modele: "Choisis [concurrent] si [situation où il est meilleur].\nChoisis [ton produit] si [situation où tu es meilleur].\nRelevé fait le [date] sur leurs pages publiques.",
    piege: "Un tableau où tu gagnes partout. Personne n'y croit, et le dénigrement est interdit.",
  },
  {
    slug: "outil-gratuit", titre: "Le petit outil gratuit", famille: "Trouver", libre: false,
    resume: "Offrir un calculateur ou un générateur utile seul, qui amène naturellement à ton produit.",
    heures: 12, budget: "0 à 20 €", signal: "Un utilisateur de l'outil sur vingt laisse son e-mail",
    canaux: ["produit", "ecrit"], etapes: ["premiers", "croissance"],
    actions: [
      "Prends le calcul que ton client fait dans un tableur juste avant d'avoir besoin de toi.",
      "Fais-en une page qui répond en moins de 30 secondes, sans compte.",
      "Donne le résultat complet, puis propose de le garder ou de l'automatiser.",
      "Présente l'outil dans les trois lieux où la question revient.",
      "Ajoute un lien pour partager le résultat.",
    ],
    modele: "Titre : Calcule [résultat] en 30 secondes.\nSous le résultat : « Tu fais ce calcul chaque semaine ? [Produit] le tient à jour tout seul. »",
    piege: "Bloquer le résultat derrière un e-mail. L'outil n'est alors plus partagé.",
  },
  {
    slug: "partenaire-meme-client", titre: "Le partenaire qui a déjà ton client", famille: "Trouver", libre: false,
    resume: "Faire recommander ton produit par quelqu'un qui sert la même personne pour un autre besoin.",
    heures: 6, budget: "Commission", signal: "Un partenaire sur dix contactés envoie un premier client",
    canaux: ["direct"], etapes: ["premiers", "croissance"],
    actions: [
      "Liste ce que ton client achète juste avant et juste après toi.",
      "Trouve dix indépendants ou petites sociétés sur ces créneaux.",
      "Commence par leur envoyer un client ou un retour utile.",
      "Propose un test simple : un e-mail à leurs clients, une commission claire.",
      "Fais le point après 30 jours et garde les deux meilleurs.",
    ],
    modele: "Bonjour [prénom], nous avons les mêmes clients : vous pour [besoin A], moi pour [besoin B]. J'aimerais proposer à trois de vos clients un accès offert d'un mois. Si ça leur sert, on parle d'une commission de [X] %. Partant pour un essai ?",
    piege: "Signer un contrat complexe avant la première vente. Un accord d'une page suffit pour tester.",
  },
  {
    slug: "lancement-par-vagues", titre: "Lancer en trois vagues", famille: "Trouver", libre: false,
    resume: "Étaler ton lancement sur trois publics au lieu de tout jouer sur une seule journée.",
    heures: 10, budget: "0 €", signal: "La deuxième vague convertit mieux que la première",
    canaux: ["ecrit", "video", "direct"], etapes: ["produit", "premiers"],
    actions: [
      "Vague 1 : les gens que tu connais. But : trouver les bugs et les phrases qui bloquent.",
      "Corrige pendant une semaine, sans rien annoncer.",
      "Vague 2 : une communauté précise, avec l'histoire du problème et tes premiers résultats.",
      "Vague 3 : les annuaires et sites de lancement, avec des avis réels déjà en place.",
      "Après chaque vague, note d'où viennent les ventes, pas les visites.",
    ],
    modele: "Il y a [durée], je perdais [temps ou argent] à cause de [problème]. J'ai construit [produit]. [Nombre] personnes l'utilisent déjà. Voici ce qui marche, ce qui manque encore, et ce que je cherche : [demande précise].",
    piege: "Attendre d'être prêt pour la vague 1. Elle sert justement à découvrir ce qui ne l'est pas.",
  },
  {
    slug: "premiere-reussite", titre: "La première réussite en cinq minutes", famille: "Convertir", libre: false,
    resume: "Raccourcir le chemin entre l'inscription et le moment où le client comprend l'intérêt.",
    heures: 8, budget: "0 €", signal: "La part d'inscrits qui atteignent ce moment augmente de moitié",
    canaux: ["produit"], etapes: ["premiers", "croissance"],
    actions: [
      "Nomme l'action que font tous tes clients fidèles le premier jour.",
      "Compte les écrans entre l'inscription et cette action.",
      "Supprime ou reporte tout ce qui n'y mène pas.",
      "Remplis le compte avec un exemple réaliste, clairement marqué comme exemple.",
      "Regarde trois personnes faire le parcours sans les aider.",
    ],
    modele: "Premier écran après inscription : « On commence par [action]. Ça prend deux minutes et tu verras [résultat]. »",
    piege: "Ajouter une visite guidée de douze bulles. Si le parcours a besoin d'un guide, raccourcis le parcours.",
  },
  {
    slug: "relance-humaine", titre: "La relance écrite à la main", famille: "Convertir", libre: false,
    resume: "Récupérer les inscrits silencieux avec un message court, envoyé par une vraie personne.",
    heures: 2, budget: "0 €", signal: "Une réponse sur cinq messages",
    canaux: ["direct", "ecrit"], etapes: ["premiers", "croissance"],
    actions: [
      "Chaque lundi, sors la liste des inscrits qui n'ont pas atteint la première réussite.",
      "Écris-leur une question, sans lien ni image.",
      "Propose de faire la première étape à leur place.",
      "Classe les réponses par raison. La plus fréquente devient ta tâche de la semaine.",
      "Arrête après deux messages sans réponse.",
    ],
    modele: "Bonjour [prénom], tu as créé un compte [jour] et je vois que [étape] n'est pas faite. Quelque chose t'a bloqué, ou ce n'était pas le bon moment ? Si tu veux, je le fais pour toi, envoie-moi juste [élément].",
    piege: "Automatiser trop tôt. Tu perds les réponses qui expliquent pourquoi les gens partent.",
  },
  {
    slug: "preuve-chiffree", titre: "L'étude de cas d'un seul client", famille: "Convertir", libre: false,
    resume: "Raconter un avant/après vérifiable, avec l'accord du client et ses propres chiffres.",
    heures: 5, budget: "0 €", signal: "La page est citée ou envoyée dans tes échanges de vente",
    canaux: ["ecrit", "video"], etapes: ["premiers", "croissance"],
    actions: [
      "Choisis un client qui ressemble à ceux que tu veux, pas le plus connu.",
      "Demande-lui un chiffre avant et un chiffre après, et comment il les mesure.",
      "Écris l'histoire en quatre parties : situation, blocage, changement, résultat.",
      "Fais-la relire et garde son accord écrit.",
      "Place la phrase la plus forte à côté de ton bouton d'achat.",
    ],
    modele: "Avant : [client] passait [X heures] par semaine à [tâche].\nAprès [durée] : [Y heures].\nCe qui a changé : [une phrase].\n« [citation validée] »",
    piege: "Inventer ou arrondir. Un faux témoignage est une pratique commerciale interdite, et ça finit par se voir.",
  },
  {
    slug: "raison-du-depart", titre: "La question du départ", famille: "Garder", libre: false,
    resume: "Comprendre pourquoi un client s'en va, et proposer la bonne réponse sans l'empêcher de partir.",
    heures: 3, budget: "0 €", signal: "Une raison dépasse 40 % des départs : tu sais quoi corriger",
    canaux: ["produit", "direct"], etapes: ["premiers", "croissance"],
    actions: [
      "Ajoute une seule question à la résiliation, avec quatre réponses et un champ libre.",
      "Laisse la résiliation aboutir quoi que la personne réponde.",
      "Propose une pause à ceux qui n'ont plus le besoin en ce moment.",
      "Écris aux départs des trois derniers mois quand tu as corrigé leur raison.",
      "Regarde les chiffres une fois par mois, pas à chaque départ.",
    ],
    modele: "Avant de partir, qu'est-ce qui a compté ?\n· Je n'en ai plus besoin en ce moment\n· Il manque quelque chose : [champ]\n· Trop cher pour l'usage que j'en ai\n· J'ai choisi un autre outil",
    piege: "Cacher le bouton. En France, un abonnement souscrit en ligne doit pouvoir se résilier en ligne.",
  },
  {
    slug: "paiements-echoues", titre: "Récupérer les paiements échoués", famille: "Garder", libre: false,
    resume: "Éviter de perdre des clients qui voulaient rester, à cause d'une carte expirée.",
    heures: 2, budget: "0 €", signal: "La moitié des paiements échoués sont récupérés",
    canaux: ["produit"], etapes: ["premiers", "croissance"],
    actions: [
      "Active les nouvelles tentatives automatiques dans ton outil de paiement.",
      "Active l'e-mail de carte bientôt expirée.",
      "Envoie un message personnel au deuxième échec, avec le lien pour changer de carte.",
      "Laisse l'accès ouvert quelques jours pendant les tentatives.",
      "Suis séparément les départs voulus et les départs involontaires.",
    ],
    modele: "Bonjour [prénom], ta banque a refusé le paiement de [produit] ce matin. C'est souvent une carte renouvelée. Tu peux la changer ici : [lien]. Ton accès reste ouvert jusqu'au [date].",
    piege: "Couper l'accès dès le premier échec. Tu transformes un problème de carte en départ.",
  },
  {
    slug: "rendez-vous-mensuel", titre: "Le bilan mensuel envoyé au client", famille: "Garder", libre: false,
    resume: "Rappeler chaque mois au client ce que ton produit a fait pour lui, avec ses propres chiffres.",
    heures: 6, budget: "0 €", signal: "Plus d'un destinataire sur trois ouvre son compte ensuite",
    canaux: ["produit", "ecrit"], etapes: ["croissance"],
    actions: [
      "Choisis un chiffre que le client a intérêt à voir monter.",
      "Envoie-le le premier jour ouvré du mois, comparé au mois précédent.",
      "Ajoute une seule suggestion liée à son usage.",
      "Si le chiffre est à zéro, propose ton aide au lieu d'envoyer un bilan vide.",
      "Glisse l'offre supérieure uniquement quand il approche d'une limite.",
    ],
    modele: "En [mois], [produit] t'a permis de [chiffre + résultat], contre [chiffre] le mois d'avant. Une idée pour [mois suivant] : [suggestion]. Ça prend [durée].",
    piege: "Envoyer des chiffres qui flattent ton produit mais n'aident pas le client.",
  },
];

export const strategie = (slug: string) => STRATEGIES.find((s) => s.slug === slug);
