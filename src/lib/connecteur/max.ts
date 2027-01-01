import type { Projet } from "../calculs.ts";
import { ideeRetenue, type Idee } from "../idees.ts";

/** Ce que Claude trouve et range pour un SaaS. Tout vient de Claude : on ne s'en sert que pour l'affichage et la suite du travail. */
export type Concurrent = { nom: string; site: string; pays?: string; ressemble: string; prix?: string; comptes: { reseau: string; lien: string; abonnes?: number }[]; videos: { lien: string; accroche: string; format: string; fonction?: string; vues?: number }[]; marche: string; manque: string };
export type Video = { fonction: string; format: string; accroche: string; titre: string; plans: string[]; texte: string; appel: string; legende: string; inspiration?: string; faite?: boolean; vues?: number; clics?: number };
export type Etude = { concurrents?: Concurrent[]; constats?: string[]; videos?: Video[] };
export const etudeDe = (p: Projet | null | undefined): Etude => (p?.etude as Etude | null | undefined) ?? {};
const SITE = "https://www.trendsmrr.com", n = (x: number) => x.toLocaleString("fr-FR");

const projet = (i: Idee) => `SaaS : « ${i.nom} ». ${i.pitch}
Client : ${i.cible}. Problème : ${i.probleme}
Fonctions :
${i.fonctions.map((f, k) => `${k + 1}. ${f}`).join("\n")}`;
const HONNETE = `Règles à tenir :
- N'écris un nombre de vues, d'abonnés ou un prix que si tu l'as lu sur une page. Garde le lien. Sinon, laisse vide et dis « non visible ».
- N'invente ni un SaaS, ni un compte, ni une vidéo. Ouvre chaque lien avant de le garder.`;

export const etudier = (p: Projet) => { const i = ideeRetenue(p)!, deja = etudeDe(p).concurrents ?? []; return `# Trouver les SaaS qui ressemblent à celui-ci, et comprendre ce qu'ils publient
${projet(i)}
${deja.length ? `\nDéjà enregistrés, ne les refais pas : ${deja.map((c) => c.nom).join(", ")}. Cherches-en d'autres, ou complète-les.\n` : ""}
Préviens la personne que la recherche prend plusieurs minutes, puis fais tout toi-même avec ta recherche web.

1. Cherche dans le monde entier, pas seulement en français. Traduis le problème et le type d'outil en anglais, espagnol, portugais, allemand et dans la langue du client, puis cherche dans chaque langue :
   - « logiciel pour [client] », « [problème] app », « best [type d'outil] for [client] », « alternative to [nom trouvé] »
   - les annuaires et les avis : Product Hunt, G2, Capterra, AlternativeTo, App Store, Google Play
   Vise 10 à 20 SaaS encore actifs : d'abord ceux qui règlent le même problème, puis ceux qui visent le même client.
2. Pour chacun, trouve ses comptes : liens en bas de son site, puis recherche « [nom] TikTok », « [nom] Instagram », « [nom] YouTube Shorts ». Cherche aussi les créateurs qui parlent de lui.
3. Sur chaque compte TikTok trouvé, regarde les vidéos qui ont le mieux marché. Pour chacune : la première phrase, le titre à l'écran, le format, la fonction montrée, la durée, ce que la vidéo demande de faire, et les vues si elles sont visibles.
4. TikTok bloque souvent la lecture automatique. Dans ce cas, ne devine pas : donne à la personne les trois liens de comptes les plus utiles, demande-lui de les ouvrir, d'aller dans l'onglet « Populaires » et de t'envoyer des captures. Analyse-les avec elle.
5. Compare tout : quelles accroches reviennent, quels formats, quelle fonction est montrée le plus souvent, et surtout ce que personne ne montre.

${HONNETE}

Quand tu as fini, appelle « enregistrer_analyse » avec les SaaS trouvés et 3 à 6 constats. Présente ensuite à la personne un résumé court : les trois comptes à suivre, les deux formats qui reviennent, la place libre. Puis propose « strategie_contenu ».`; };

/** Les formats à répartir sur le mois. */
const FORMATS = [
  ["Le problème en direct", "La personne fait la tâche pénible à la main, puis la même chose avec l'outil."],
  ["La démo en une prise", "Une seule fonction, du premier clic au résultat, sans coupure."],
  ["L'erreur qui coûte", "Une erreur que le client fait vraiment, puis comment l'éviter."],
  ["Avant / après", "L'écran d'avant et l'écran d'après, côte à côte ou à la suite."],
  ["La réponse à une question", "Une vraie question de client ou de commentaire affichée à l'écran, et la réponse filmée."],
  ["Je le construis devant toi", "Ce qui a été ajouté aujourd'hui et pourquoi."],
  ["Le calcul", "Un calcul simple, refait devant la caméra : le temps ou l'argent perdu."],
  ["La méthode en trois points", "Trois conseils utiles même sans l'outil, l'outil au troisième."],
];
const uneVideo = (v: Video, k: number) => `## Vidéo ${k + 1}${v.faite ? " (tournée)" : ""}
- Fonction montrée : ${v.fonction}
- Format : ${v.format}
- Première phrase : ${v.accroche}
- Titre à l'écran : ${v.titre}
- À filmer : ${v.plans.map((x, j) => `${j + 1}) ${x}`).join(" ")}
- À dire : ${v.texte}
- À la fin : ${v.appel}
- Légende : ${v.legende}${v.inspiration ? `\n- Format repéré ici : ${v.inspiration}` : ""}${v.vues !== undefined ? `\n- Résultat : ${n(v.vues)} vues${v.clics !== undefined ? `, ${n(v.clics)} visites du site` : ""}` : ""}`;
const meilleures = (l: Video[]) => l.filter((v) => v.vues !== undefined).sort((a, b) => (b.clics ?? 0) - (a.clics ?? 0) || b.vues! - a.vues!).slice(0, 3);

export function contenus(p: Projet, refaire: boolean) {
  const i = ideeRetenue(p)!, e = etudeDe(p), l = e.videos ?? [], concurrents = e.concurrents ?? [];
  if (!concurrents.length) return `Il faut d'abord savoir ce qui marche chez les autres.\n\n${etudier(p)}`;
  const top = meilleures(l), bilan = top.length ? `\nCe qui a le mieux marché pour cette personne jusqu'ici :\n${top.map((v) => `- « ${v.accroche} » (${v.format}) : ${n(v.vues!)} vues${v.clics !== undefined ? `, ${n(v.clics)} visites` : ""}`).join("\n")}\n` : "";
  const reste = l.map((v, k) => ({ v, k })).filter((x) => !x.v.faite);
  if (l.length && reste.length && !refaire) return `# La suite du plan de contenu : ${l.length - reste.length} vidéos tournées sur ${l.length}
${bilan}
Donne la prochaine à la personne, prête à tourner. Propose aussi les deux suivantes si elle veut en filmer plusieurs à la fois.

${reste.slice(0, 3).map((x) => uneVideo(x.v, x.k)).join("\n\n")}

Quand une vidéo est publiée, appelle « noter_video » avec son numéro. Deux jours après, demande-lui les vues et les visites, et note-les aussi.
Plan complet : ${SITE}/app/contenu`;
  return `# Écrire 30 jours de TikTok pour ce SaaS
${projet(i)}

Ce que l'analyse a trouvé :
${(e.constats ?? []).map((c) => `- ${c}`).join("\n")}
${concurrents.slice(0, 12).map((c) => `- ${c.nom} : ${c.marche} Ce qui manque : ${c.manque}${c.videos.slice(0, 2).map((v) => `\n  - « ${v.accroche} » (${v.format}) ${v.lien}`).join("")}`).join("\n")}
${bilan}
Écris 30 vidéos, une par jour :
- Chaque fonction du SaaS a plusieurs vidéos, chacune avec un format différent. Une vidéo = une seule fonction.
- Répartis ces formats, en donnant plus de place à ceux qui marchent chez les concurrents :
${FORMATS.map(([a, b]) => `  - ${a} : ${b}`).join("\n")}
- La première phrase tient en deux secondes et parle du problème du client, pas de l'outil. Écris-la comme on parle.
- Le titre à l'écran fait huit mots au plus. Il dit autre chose que la voix.
- On voit l'outil avant la troisième seconde, et l'adresse du site est lisible à l'écran au moins une fois.
- 15 à 25 secondes, filmé au téléphone, sans effet. De deux à cinq plans, décrits assez précisément pour filmer sans réfléchir.
- Une seule demande à la fin.
- Semaine 1 : teste des accroches très différentes. Semaines 2 à 4 : décline ce qui devrait marcher, et prévois des places pour répondre aux commentaires.

Ce qu'il ne faut pas faire :
- Reprends un format ou une structure, jamais la vidéo, le texte, la voix ou la musique d'un autre.
- Pas de faux client, de faux avis, ni de chiffre inventé. La personne parle de son propre outil : elle le dit, et elle active l'option « contenu commercial » de TikTok au moment de publier.
- Ne promets pas un nombre de vues.

Puis appelle « enregistrer_plan_contenu » avec les 30 vidéos. Montre à la personne la première, prête à tourner aujourd'hui.`;
}

const PAGES: [string, string[]][] = [
  ["L'accueil", ["En cinq secondes, on comprend ce que ça fait, pour qui, et ce que ça change", "Un seul bouton principal, visible sans défiler sur un téléphone", "Le produit est montré tout de suite, avec un vrai écran", "Les objections du client ont une réponse : temps, prix, difficulté, confiance", "Aucun avis, logo ou chiffre qui ne soit pas vrai"]],
  ["Les prix", ["On sait quelle offre prendre en dix secondes", "Ce que chaque offre ajoute est dit avec les mots du client", "Le montant débité, le renouvellement et la façon d'arrêter sont clairs avant de payer"]],
  ["L'inscription", ["Le moins de champs possible", "Chaque erreur dit quoi faire", "On ne redemande rien de ce qui est déjà connu"]],
  ["Le paiement", ["Entre le bouton et la carte, aucune page inutile", "Le nom du produit et le prix sont les mêmes partout", "Un paiement refusé ou abandonné ramène au bon endroit"]],
  ["La première utilisation", ["Un résultat utile en moins de deux minutes", "L'écran vide dit quoi faire en premier", "La page après paiement montre la prochaine action"]],
  ["Les e-mails", ["Ils arrivent, hors des indésirables", "Un seul message et un seul bouton par e-mail"]],
  ["Les pages qu'on oublie", ["Page introuvable, mentions légales, conditions, confidentialité, compte et résiliation existent et sont à jour", "Chaque page a son titre et sa description pour Google et pour le partage"]],
];
export const pages = (p: Projet, page?: string) => { const i = ideeRetenue(p)!, l = PAGES.filter(([t]) => !page || t === page); return `# Revoir ${page ? `la page « ${page} »` : "toutes les pages"} pour vendre
${projet(i)}

Ouvre le site pour de vrai, sur une largeur de téléphone (390 px) puis d'ordinateur. ${page ? "" : "Fais d'abord la liste de toutes les pages qui existent, et commence par celles qui sont le plus près du paiement."}
${l.map(([t, c]) => `\n## ${t}\n${c.map((x) => `- ${x}`).join("\n")}`).join("\n")}

Pour chaque page :
1. Note chaque point : bon, à revoir ou absent. Dis en une phrase ce qui fait perdre des clients.
2. Corrige toi-même dans le code, en commençant par ce qui fait perdre le plus. Garde le style du site, et les vrais textes de la personne.
3. Rouvre la page sur les deux largeurs et vérifie : rien ne dépasse, tous les liens marchent, aucune erreur.
Termine par un tableau court : la page, ce qui bloquait, ce qui est corrigé, ce qui dépend d'elle (photo, avis, décision). Demande son accord avant de changer un prix.`; };
export const NOMS_PAGES = PAGES.map(([t]) => t) as [string, ...string[]];

export const controle = (p: Projet) => `# Contrôle complet avant lancement
${projet(ideeRetenue(p)!)}

Fais chaque essai pour de vrai. Un point que tu n'as pas pu essayer n'est pas validé : dis-le. Reste en mode test pour tout paiement, et n'affiche jamais une clé secrète.

## Le paiement
- Un achat en mode test ouvre l'accès tout de suite. Une carte refusée ne l'ouvre pas.
- La notification de Stripe est vérifiée par sa signature. Reçue deux fois, elle ne compte qu'une fois.
- Résilier garde l'accès jusqu'à la fin de la période, puis le ferme.
- Sans payer, aucune page et aucune adresse de l'application ne donne ce qui est payant.

## La sécurité
- Avec deux comptes, aucun ne peut lire ou changer les données de l'autre, même en changeant un numéro dans l'adresse.
- Les règles d'accès sont actives sur chaque table de la base.
- Aucune clé secrète dans le code, dans l'historique de GitHub ou dans le navigateur.
- Tout ce que l'utilisateur écrit est vérifié par le serveur. Les actions coûteuses ont une limite par personne.

## L'usage
- Le parcours entier marche sur un téléphone : inscription, première action, paiement, compte.
- Les e-mails arrivent. Une panne affiche un message clair.
- Les pages s'ouvrent vite, même avec une mauvaise connexion.

## Le légal
- Mentions légales, conditions de vente, confidentialité et résiliation en ligne sont là et disent la vérité. Conseille à la personne de les faire relire si elle a un doute.

Corrige toi-même ce qui peut l'être, puis refais l'essai. Termine par : prêt à lancer, ou pas encore, avec la liste exacte de ce qui manque.`;

const VENDRE = {
  pubs: ["Les pubs", `- Prépare trois angles : le problème, la démonstration, l'objection. Pour chacun, deux accroches et une vidéo de 15 secondes décrite plan par plan.
- Appuie-toi sur les vidéos qui marchent déjà sans pub, s'il y en a. Une pub sert à montrer plus une vidéo qui marche, pas à sauver une vidéo ignorée.
- Écris la page où la pub arrive : elle reprend la même phrase que la vidéo. Ajoute « ?utm_source=tiktok » au lien pour suivre les visites.
- Calcule avec la personne ce qu'elle peut payer pour un client : prix par mois × nombre de mois qu'un client reste, moins les frais. Sans ce chiffre, conseille-lui d'attendre.
- Propose un petit budget de test, une durée, et la règle d'arrêt écrite avant de commencer. C'est elle qui décide du montant et qui lance.`],
  relances: ["Les relances", `- Écris trois e-mails pour ceux qui se sont inscrits sans payer : le jour même (finir en un clic), deux jours après (la réponse à l'objection la plus fréquente), six jours après (un exemple concret, puis on arrête).
- Écris deux e-mails pour ceux qui ont payé sans utiliser l'outil : la première action à faire, puis une proposition d'aide.
- Installe l'envoi automatique avec l'outil d'e-mail du projet. Chaque message a un lien pour se désinscrire, et s'arrête dès que la personne paie.
- N'écris qu'à des personnes qui ont donné leur adresse au SaaS. Pas de fausse urgence ni de faux compte à rebours.`],
  departs: ["Les clients qui partent", `- Ajoute une question au moment de résilier, avec cinq réponses possibles et un champ libre. Elle ne bloque jamais le départ.
- Prépare une réponse par raison : trop cher (une pause ou une offre plus petite), pas utilisé (une aide pour démarrer), il manque une fonction (noter, puis prévenir quand elle existe).
- Écris l'e-mail envoyé quand une carte est refusée, avec le lien pour la changer.
- Écris un message pour les anciens clients, à envoyer une seule fois, quand ce qui leur manquait existe vraiment.
- Regarde les raisons notées et donne la première à corriger.`],
  lancement: ["Le jour du lancement", `- Prépare la liste des endroits où ce client se trouve vraiment, avec les règles de chacun.
- Écris un message différent pour chaque endroit : l'histoire, le problème, l'outil, une question à la fin.
- Fais un programme heure par heure : publier, répondre, corriger, remercier.
- Prépare les réponses aux dix questions les plus probables.
- Rien ne part sans l'accord de la personne.`],
} as const;
export type Objet = keyof typeof VENDRE;
export const OBJETS = Object.keys(VENDRE) as [Objet, ...Objet[]];
export const vendre = (p: Projet, o: Objet) => `# ${VENDRE[o][0]}\n${projet(ideeRetenue(p)!)}\n\n${VENDRE[o][1]}\n\nÉcris des textes finis, prêts à partir, avec les mots du client. Montre-les à la personne avant d'envoyer, de publier ou de dépenser.`;

export function bilan(p: Projet, releves: { mois: string; mrr: number; clients: number }[]) {
  const l = etudeDe(p).videos ?? [], top = meilleures(l), [a, b] = releves.slice(-2);
  return `# Bilan de la semaine
${projet(ideeRetenue(p)!)}

Ce que TrendsMRR sait déjà :
${releves.length ? releves.slice(-6).map((x) => `- ${x.mois.slice(0, 7)} : ${n(x.mrr)} € par mois, ${n(x.clients)} clients`).join("\n") : "- Aucun chiffre noté pour l'instant."}${a && b ? `\n- D'un relevé à l'autre : ${b.mrr - a.mrr >= 0 ? "+" : ""}${n(b.mrr - a.mrr)} € et ${b.clients - a.clients >= 0 ? "+" : ""}${n(b.clients - a.clients)} clients` : ""}
- Vidéos tournées : ${l.filter((v) => v.faite).length} sur ${l.length}
${top.map((v) => `- « ${v.accroche} » : ${n(v.vues!)} vues${v.clics !== undefined ? `, ${n(v.clics)} visites` : ""}`).join("\n")}

1. Récupère ce qui manque avec les connecteurs de la personne (Stripe pour les ventes, Vercel pour les visites), sinon demande-le-lui : visites, inscriptions, paiements, départs, vues.
2. Calcule chaque passage : visites → inscriptions → paiements → clients encore là. Trouve celui qui perd le plus.
3. Avec moins de 100 visites, dis-le : c'est trop peu pour conclure. La priorité est alors d'amener du monde.
4. Donne UNE chose à changer cette semaine, pourquoi, et comment on saura que ça a marché. Si c'est une page, utilise « optimiser_mes_pages ». Si c'est le contenu, « strategie_contenu ». Si des clients partent, « machine_a_vendre ».
5. Note les chiffres du mois avec « noter_mes_chiffres ».
N'invente aucun chiffre, et ne promets pas de résultat.`;
}
export const analyseRangee = (e: Etude) => `C'est enregistré : ${e.concurrents?.length ?? 0} SaaS analysés. La personne les retrouve ici : ${SITE}/app/contenu. Fais-lui un résumé court, puis propose « strategie_contenu » pour écrire ses 30 vidéos.`;
/** Ajoute les nouveaux SaaS, et remplace ceux déjà connus, reconnus à leur nom : plusieurs peuvent n'avoir qu'une page TikTok pour adresse. */
export function fusionner(avant: Concurrent[], apres: Concurrent[]) {
  const cle = (c: Concurrent) => c.nom.normalize("NFD").toLowerCase().replace(/[^\p{L}\p{N}]/gu, "") || c.site, m = new Map(avant.map((c) => [cle(c), c]));
  for (const c of apres) m.set(cle(c), c);
  return [...m.values()].slice(-40);
}
