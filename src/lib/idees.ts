import type { Projet } from "./calculs";
import type { Mienne, Passion, Reponses } from "./projet";
import type { Canal } from "./strategies";

/** Idées de SaaS. À n'importer que côté serveur : elles font partie de l'accès payant. */
export type Idee = { id: string; passion: Passion; nom: string; pitch: string; cible: string; probleme: string; prix: number; canal: Canal; effort: 1 | 2 | 3; fonctions: string[]; donnees: string[]; accroche: string };
type Court = [string, string, string, string, string, number, Canal, 1 | 2 | 3, string[], string[], string];
const faire = (passion: Passion, l: Court[]): Idee[] => l.map(([id, nom, pitch, cible, probleme, prix, canal, effort, fonctions, donnees, accroche]) => ({ id, passion, nom, pitch, cible, probleme, prix, canal, effort, fonctions, donnees, accroche }));

export const IDEES: Idee[] = [
  ...faire("sport", [
    ["seances-coach", "Le carnet de séances des coachs", "Le coach envoie la séance, l'élève coche ce qu'il a fait.", "coachs sportifs indépendants", "Ils envoient les programmes en PDF ou par message et ne savent jamais ce qui a été fait.", 19, "direct", 1,
      ["Créer une séance à partir d'exercices enregistrés, avec séries, répétitions et repos", "Envoyer la séance à un élève par un lien, sans qu'il crée de mot de passe", "L'élève coche chaque exercice et note sa difficulté de 1 à 5", "Le coach voit qui a fait sa séance cette semaine et qui a décroché"],
      ["coach", "élève", "exercice", "séance", "séance réalisée"], "Vos élèves font leur séance. Et vous le savez."],
    ["creneaux-club", "Les créneaux des petits clubs", "Les adhérents réservent leur place, le club voit qui vient.", "responsables de clubs et d'associations sportives", "Les inscriptions aux créneaux passent par des messages de groupe et des tableaux partagés.", 29, "direct", 2,
      ["Créer des créneaux qui se répètent chaque semaine, avec un nombre de places", "Réserver ou annuler depuis un lien, avec une liste d'attente automatique", "Prévenir par e-mail la première personne en attente quand une place se libère", "Afficher les présences du jour sur un téléphone"],
      ["club", "adhérent", "créneau", "réservation"], "Fini le tableau partagé que personne ne met à jour."],
    ["objectif-course", "Le plan de course qui s'adapte", "Un plan jusqu'au jour de la course, recalculé quand on rate une séance.", "personnes qui préparent leur première course à pied", "Les plans trouvés en ligne ne bougent pas quand on manque une semaine.", 9, "video", 2,
      ["Choisir une distance, une date et le nombre de sorties par semaine", "Générer un plan semaine par semaine avec des séances simples", "Marquer une séance faite, raccourcie ou manquée, et réajuster la suite sans la durcir", "Rappeler de consulter un professionnel de santé en cas de douleur"],
      ["coureur", "objectif", "séance prévue", "séance faite"], "Tu rates une séance ? Ton plan suit."],
  ]),
  ...faire("jeux", [
    ["equipe-jeu", "Le calendrier d'équipe pour joueurs", "Chacun donne ses soirs libres, l'outil trouve l'heure du match.", "capitaines d'équipes amateurs de jeux en ligne", "Réunir cinq personnes au même moment prend plus de temps que le match.", 7, "direct", 1,
      ["Créer une équipe et inviter les membres avec un lien", "Indiquer ses disponibilités de la semaine en quelques touches", "Proposer les trois meilleurs créneaux communs et lancer un vote", "Envoyer le créneau retenu dans un salon Discord"],
      ["équipe", "membre", "disponibilité", "match"], "Tout le monde est là à 21 h. Enfin."],
    ["tournoi-simple", "Le tournoi prêt en cinq minutes", "Inscriptions, tableau et scores sur une seule page à partager.", "organisateurs de petits tournois et associations de jeu", "Ils gèrent les inscriptions et le tableau à la main, en direct.", 15, "video", 2,
      ["Créer un tournoi avec une date, un jeu et un nombre d'équipes", "Ouvrir une page d'inscription publique", "Générer le tableau à élimination directe et faire avancer les gagnants", "Afficher une vue publique à projeter pendant une diffusion"],
      ["organisateur", "tournoi", "équipe", "match"], "Lance ton tournoi avant la fin de ta pause."],
    ["moments-direct", "Les meilleurs moments de tes directs", "Le public signale les bons passages, tu les retrouves après.", "personnes qui diffusent des parties en direct", "Retrouver un bon passage dans quatre heures de vidéo prend la soirée.", 12, "video", 3,
      ["Démarrer une session au début du direct", "Partager un lien où le public marque un moment en un clic", "Regrouper les signaux proches et classer les passages", "Exporter la liste des heures avec un titre proposé"],
      ["créateur", "session", "signal", "passage"], "Quatre heures de direct. Tes dix meilleures minutes."],
  ]),
  ...faire("mode", [
    ["stock-revente", "Le cahier de stock des revendeurs", "Prix d'achat, prix de vente, bénéfice réel par pièce.", "personnes qui revendent des vêtements en ligne", "Elles notent tout dans des photos et ignorent ce qu'elles gagnent vraiment.", 9, "video", 1,
      ["Ajouter une pièce avec photo, prix d'achat, frais et lieu de rangement", "La marquer en ligne, vendue ou expédiée", "Calculer le bénéfice réel après frais, par pièce et par mois", "Signaler les pièces qui dorment depuis plus de 60 jours"],
      ["revendeur", "pièce", "vente", "frais"], "Tu vends beaucoup. Mais tu gagnes combien ?"],
    ["retouches", "Le suivi des retouches", "Chaque vêtement a sa fiche, chaque client son message.", "ateliers de couture et de retouche", "Les tickets papier se perdent et les clients appellent pour savoir si c'est prêt.", 25, "direct", 1,
      ["Créer un dépôt avec client, vêtement, photo, travail demandé et date promise", "Imprimer ou afficher un numéro de ticket", "Passer le vêtement à « prêt » et prévenir le client par e-mail", "Voir les retouches du jour et celles en retard"],
      ["atelier", "client", "vêtement", "retouche"], "Le client sait que c'est prêt. Sans appeler."],
    ["precommande", "La précommande pour petites marques", "Vendre une série avant de la fabriquer, avec un seuil à atteindre.", "créateurs de petites marques de vêtements", "Ils avancent le stock sans savoir quelles tailles vont partir.", 29, "video", 3,
      ["Créer une série avec tailles, prix, date de fin et seuil de fabrication", "Ouvrir une page publique avec l'avancement réel", "Enregistrer les commandes et l'accord du client sur le délai", "Exporter les quantités par taille pour l'atelier"],
      ["marque", "série", "taille", "commande"], "Fabrique ce qui est déjà vendu."],
  ]),
  ...faire("business", [
    ["relance-devis", "La relance de devis automatique", "Chaque devis sans réponse reçoit le bon message au bon moment.", "artisans et indépendants qui envoient des devis", "Ils oublient de relancer et perdent des chantiers déjà presque signés.", 19, "direct", 1,
      ["Ajouter un devis avec client, montant et date d'envoi", "Préparer trois relances polies, modifiables, à J+3, J+7 et J+15", "Envoyer les relances par e-mail et les arrêter dès que le client répond", "Afficher le montant total des devis en attente"],
      ["entreprise", "client", "devis", "relance"], "Tes devis se relancent. Toi, tu travailles."],
    ["compte-rendu", "Le compte rendu de rendez-vous", "Quelques notes en vrac, un compte rendu propre à envoyer.", "consultants et commerciaux indépendants", "Ils passent leurs soirées à remettre leurs notes au propre.", 24, "ecrit", 2,
      ["Coller ou dicter des notes en désordre après un rendez-vous", "Produire un résumé, les décisions et les prochaines actions avec une IA", "Relire et corriger avant tout envoi", "Retrouver l'historique par client"],
      ["utilisateur", "client", "rendez-vous", "action"], "Ton rendez-vous est fini. Ton compte rendu aussi."],
    ["avis-clients", "La demande d'avis après chaque vente", "Un message simple envoyé au bon moment, et les réponses rangées.", "commerces et entreprises de services", "Ils pensent à demander un avis une fois sur dix.", 29, "direct", 1,
      ["Ajouter un client à la main ou depuis un fichier", "Envoyer une demande d'avis après un délai choisi, avec un lien de désinscription", "Demander la même chose à tous les clients, sans trier les mécontents", "Suivre les demandes envoyées et les avis reçus"],
      ["commerce", "client", "demande", "avis"], "Tes clients sont contents. Que ça se voie."],
  ]),
  ...faire("cuisine", [
    ["fiches-cout", "Le coût réel de chaque plat", "Le prix des ingrédients change, ta marge se recalcule.", "restaurants et traiteurs indépendants", "Ils fixent leurs prix à l'instinct et découvrent leur marge en fin d'année.", 29, "direct", 1,
      ["Enregistrer les ingrédients avec leur prix et leur unité", "Composer un plat avec les quantités et les pertes", "Calculer le coût, la marge et le prix conseillé", "Montrer les plats touchés quand un ingrédient augmente"],
      ["restaurant", "ingrédient", "plat", "composition"], "Ce plat te rapporte combien ? Vraiment ?"],
    ["commandes-traiteur", "Le carnet de commandes des pâtissiers", "Les commandes par date, avec acompte et détails au même endroit.", "pâtissiers et traiteurs à domicile", "Les commandes arrivent par messages et un détail finit toujours par se perdre.", 19, "video", 1,
      ["Partager un formulaire de commande avec date, parts, parfum et allergies", "Accepter ou refuser selon le nombre de commandes du jour", "Suivre l'acompte reçu et le reste à payer", "Sortir la liste de courses et le planning de la semaine"],
      ["pâtissier", "client", "commande", "jour bloqué"], "Plus aucune commande perdue dans tes messages."],
    ["menu-semaine", "Le menu de la semaine en famille", "Cinq repas choisis selon les goûts, et la liste de courses faite.", "parents qui cuisinent en semaine", "La question « on mange quoi ? » revient tous les soirs.", 6, "video", 2,
      ["Indiquer le nombre de personnes, les goûts et les allergies", "Proposer cinq dîners simples et permettre d'en changer un", "Produire une liste de courses regroupée par rayon", "Garder les repas qui ont plu"],
      ["foyer", "préférence", "recette", "semaine"], "« On mange quoi ? » Réglé jusqu'à vendredi."],
  ]),
  ...faire("creation", [
    ["retours-video", "Les retours client sur tes vidéos", "Le client commente à la seconde près, sans créer de compte.", "monteurs vidéo indépendants", "Les corrections arrivent en vrac, dans cinq messages différents.", 19, "video", 2,
      ["Ajouter un lien vers une vidéo déjà hébergée", "Partager une page où le client commente à un moment précis", "Cocher les corrections et présenter une nouvelle version", "Garder une trace de la validation finale"],
      ["monteur", "projet", "version", "commentaire"], "« Vers 0:42, un truc me gêne. » Tout est noté."],
    ["galerie-photo", "La sélection photo des clients", "Le client choisit ses photos, tu reçois la liste exacte.", "photographes de mariage et de portrait", "Les clients envoient des numéros de photos par message, avec des erreurs.", 25, "direct", 2,
      ["Créer une galerie privée avec un nombre de photos inclus", "Laisser le client marquer ses favorites depuis son téléphone", "Calculer le prix des photos en plus", "Exporter la liste des fichiers retenus"],
      ["photographe", "galerie", "photo", "sélection"], "Ton client choisit. Toi, tu retouches."],
    ["calendrier-idees", "Le calendrier d'idées de vidéos", "Une idée notée devient une vidéo planifiée.", "créateurs de contenu qui publient chaque semaine", "Leurs idées dorment dans dix notes et ils publient dans l'urgence.", 12, "video", 1,
      ["Noter une idée en moins de dix secondes depuis un téléphone", "La faire passer de l'idée au script, au tournage, puis à la publication", "Proposer trois accroches avec une IA, à modifier", "Afficher la semaine et les jours sans vidéo prévue"],
      ["créateur", "idée", "étape", "publication"], "Tu as déjà tes dix prochaines vidéos."],
  ]),
  ...faire("autre", [
    ["passages-menage", "Le carnet de passage", "Chaque intervention est datée, notée et visible par le client.", "personnes qui font du ménage ou de l'aide à domicile", "Les heures sont notées sur papier et discutées en fin de mois.", 12, "direct", 1,
      ["Pointer l'arrivée et le départ chez un client", "Cocher les tâches faites et ajouter une note", "Partager au client un récapitulatif du mois", "Calculer les heures et le montant à facturer"],
      ["intervenant", "client", "passage", "tâche"], "Les heures sont claires. Pour tout le monde."],
    ["rappel-entretien", "Le rappel d'entretien annuel", "L'outil prévient chaque client quand c'est le moment de revenir.", "garages, chauffagistes et toiletteurs", "Les clients oublient l'entretien, et l'entreprise oublie de les rappeler.", 25, "direct", 1,
      ["Importer une liste de clients avec la date du dernier passage", "Choisir le délai avant rappel par type de service", "Envoyer un e-mail avec un lien pour demander un rendez-vous", "Voir les clients à rappeler ce mois-ci"],
      ["entreprise", "client", "service", "rappel"], "Tes clients reviennent. Parce que tu y as pensé."],
    ["pret-materiel", "Le registre de prêt de matériel", "Qui a quoi, depuis quand, et quand ça revient.", "associations, écoles et ateliers partagés", "Le matériel part et personne ne sait chez qui il est.", 15, "ecrit", 2,
      ["Créer une fiche par objet avec photo et état", "Prêter en scannant un code imprimé", "Relancer par e-mail quand la date de retour est passée", "Voir l'historique d'un objet"],
      ["structure", "objet", "emprunteur", "prêt"], "La perceuse est chez Sam. Depuis mardi."],
  ]),
];

/** Trois idées de l'univers choisi : celle du client visé d'abord, puis les plus simples quand le temps est court. */
export function ideesPour(r: Pick<Reponses, "passion" | "heures"> & { client?: string }): Idee[] {
  const l = IDEES.filter((i) => i.passion === r.passion), visee = l[Number(r.client) - 1];
  const suite = r.heures < 20 ? [...l].sort((a, b) => a.effort - b.effort) : l;
  return visee ? [visee, ...suite.filter((i) => i !== visee)] : suite;
}
export const ideeDe = (id: string | null | undefined) => IDEES.find((i) => i.id === id);
/** L'identifiant réservé à l'idée apportée par le membre. */
export const PERSO = "perso";
export const ideePerso = (m: Mienne, passion: Passion): Idee => ({ ...m, id: PERSO, passion, canal: "direct", effort: 1, donnees: [], accroche: m.pitch });
/** L'idée retenue par le membre : la sienne, ou une du catalogue. */
export const ideeRetenue = (p: Pick<Projet, "idee" | "profil"> | null | undefined) =>
  p?.idee === PERSO ? (p.profil?.mienne && ideePerso(p.profil.mienne, p.profil.passion)) : ideeDe(p?.idee);
/** Ce que le reste de l'espace lit : offre, client et prix viennent de l'idée retenue. */
export const projetDepuis = (i: Idee, r: Reponses): Projet => ({
  offre: i.nom, cible: i.cible, etape: "idee", prix: i.prix, clients: 0, heures: r.heures, canal: i.canal,
  frein: "monde", objectif: r.objectif, idee: i.id, profil: r,
});
