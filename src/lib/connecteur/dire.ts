import { clientsPour, euros, prixAffiche, recommander, seuilDePerte, type Projet } from "../calculs.ts";
import { cahier, CHANTIER, etapeChantier } from "../chantier.ts";
import { ideePerso, ideeRetenue, ideesPour, PERSO, type Idee } from "../idees.ts";
import { forfait, ouvre, type Niveau } from "../offres.ts";
import { PALIERS } from "../paliers.ts";
import { clientsDe, HEURES, PASSIONS, STYLES, type Choix } from "../projet.ts";
import { STRATEGIES, type Strategie } from "../strategies.ts";

/** Ce que la base dit du membre. */
export type Etat = { abonne: boolean; offre?: Niveau; autres?: { id: string; nom: string }[]; projet?: Projet | null; faites?: string[]; releves?: { mois: string; mrr: number; clients: number }[] };
export const TACHES = PALIERS.flatMap((p) => p.taches);
const SITE = "https://www.trendsmrr.com";

export const CONSIGNES = `TrendsMRR accompagne une personne de « aucune idée » à un SaaS en ligne avec ses premiers clients.
Commence par l'outil « commencer » dès qu'elle parle de lancer un SaaS, de trouver une idée, ou de reprendre son projet.
Façon de faire :
- Parle sa langue, avec des mots simples. Elle ne sait souvent pas coder : pas de jargon, une seule demande à la fois.
- Pose les questions une par une, avec les choix proposés. Si tu as un outil de question à choix, sers-t'en. Ne redemande pas ce qu'elle a déjà dit.
- Ensuite, fais le travail toi-même avec les outils et les connecteurs que tu as. Elle n'a rien à copier.
- Demande son accord avant ce qui engage de l'argent, publie en son nom ou efface quelque chose.
- Certains outils demandent l'offre Pro ou Max. Si l'un d'eux répond qu'il n'est pas compris, dis-le une fois, puis continue.
- Si elle vise un revenu précis, prends-le comme objectif et montre le nombre de clients que ça représente. Ne promets jamais un revenu.`;

/** Le connecteur est branché, mais rien n'est payé : aucun outil ne donne quoi que ce soit. */
export const FERME = `TrendsMRR est bien branché. Il reste une étape : cette personne n'a pas encore d'offre active, et aucun outil TrendsMRR ne répond sans offre.
Dis-lui que le branchement est fait, puis présente les trois offres, une ligne chacune, avec le prix et le lien :
- ${forfait("starter").nom}, ${prixAffiche(forfait("starter").mois)} par mois : créer un SaaS. L'idée, la construction guidée, la mise en ligne. ${SITE}/tarifs?offre=starter
- ${forfait("pro").nom}, ${prixAffiche(forfait("pro").mois)} par mois : aussi trouver des clients. 3 SaaS, l'action du jour avec le message prêt, les stratégies, le suivi des chiffres. ${SITE}/tarifs?offre=pro
- ${forfait("max").nom}, ${prixAffiche(forfait("max").mois)} par mois : vendre en grand. SaaS illimités, l'analyse des SaaS qui lui ressemblent et de leurs TikTok, 30 jours de vidéos à tourner, ses pages, ses relances, son bilan. ${SITE}/tarifs?offre=max
Conseille-en une d'après ce qu'elle t'a dit, et explique pourquoi en une phrase. Elle veut créer son SaaS : ${forfait("starter").nom}. Elle veut aussi trouver ses clients : ${forfait("pro").nom}. Elle veut plusieurs SaaS, ou vendre avec TikTok : ${forfait("max").nom}. Elle pourra changer d'offre plus tard, depuis son compte.
Donne les prix tels quels : l'abonnement se renouvelle chaque mois et s'arrête en ligne. À l'année, elle paie dix mois. Ne promets aucun revenu et n'insiste pas.
Reste court. La prochaine étape, c'est d'ouvrir la page de l'offre conseillée : termine par ce lien, seul sur sa ligne, et dis-lui qu'après le paiement elle revient ici et t'écrit « c'est bon ». Tu rappelles alors « commencer », sans rien rebrancher.`;
/** L'offre en cours ne comprend pas cet outil. */
export const verrou = (n: Niveau) => `Cet outil est dans l'offre ${forfait(n).nom} de TrendsMRR (${prixAffiche(forfait(n).mois)} par mois). L'offre actuelle de la personne ne le comprend pas. Dis-le-lui simplement, et donne-lui ce lien si elle veut changer d'offre : ${SITE}/app/compte. Puis continue avec ce que son offre comprend.`;
export const LIMITE = (o: Niveau) => o === "starter" ? `L'offre Starter comprend 1 SaaS. Pour en mener un autre en parallèle, il faut l'offre Pro (3 SaaS) ou Max (illimités) : ${SITE}/app/compte. Sinon, la personne peut remplacer son idée actuelle avec « choisir_idee » ou « ecrire_mon_idee », mais la construction repart de zéro : demande-lui avant.` : `L'offre Pro comprend 3 SaaS, et ils sont tous pris. La personne peut en supprimer un dans son espace (${SITE}/app), ou passer à l'offre Max, sans limite : ${SITE}/app/compte.`;
export const mesSaas = (e: Etat) => { const p = e.projet, i = p && choisie(p, e.faites ?? []) ? ideeRetenue(p) : undefined, l = e.autres ?? []; return `SaaS ouvert : ${i ? `« ${i.nom} »` : "aucun pour l'instant"}.
${l.length ? `Mis de côté :\n${l.map((x) => `- « ${x.nom} » (id : ${x.id})`).join("\n")}\nPour en rouvrir un, appelle « ouvrir_saas » avec son id. Celui qui est ouvert sera rangé avec tout son avancement.` : "Aucun autre SaaS mis de côté."}
Pour en commencer un de plus : « nouveau_saas ».`; };

const choix = (l: Choix) => l.map((c) => `  - ${c.v} : ${c.t}`).join("\n");
export const questions = () => `Cette personne n'a pas encore de plan. Pose-lui ces cinq questions, une par une, puis appelle « trouver_idees ».
Si elle a déjà son idée de SaaS, ne pose que les questions 3, 4 et 5, fais-lui préciser son idée, puis appelle « ecrire_mon_idee ».

1. univers : « Ton SaaS, dans quel univers ? »
${choix(PASSIONS)}

2. client : « Tu veux le vendre à qui ? » Les choix dépendent de l'univers :
${PASSIONS.map((p) => `  ${p.v} → ${clientsDe(p.v).map((c) => `${c.v} : ${c.t}`).join(" ; ")}`).join("\n")}

3. heures : « Tu peux y passer combien de temps par semaine ? »
${choix(HEURES)}

4. style : « Ton app, tu la vois comment ? »
${choix(STYLES)}

5. objectif : « Tu veux gagner combien par mois ? » Un montant en euros. Si elle l'a déjà dit, garde-le.`;

export const uneIdee = (i: Idee) => `## ${i.nom}  (id : ${i.id})
${i.pitch}
- Pour qui : ${i.cible}
- Le problème : ${i.probleme}
- Prix de départ, à tester : ${prixAffiche(i.prix)} par mois
- Travail : ${["", "simple à construire", "un peu plus de travail", "la plus longue à construire"][i.effort]}
- Fonctions : ${i.fonctions.join(" ; ")}`;
export function ideesDe(p: Projet): Idee[] {
  const r = p.profil;
  if (!r) return [];
  return [...(r.mienne ? [ideePerso(r.mienne, r.passion)] : []), ...ideesPour(r)];
}
export const chemin = (p: Projet, i: Idee) => {
  const objectif = p.objectif ?? 1000, n = clientsPour(objectif, i.prix);
  return n ? `Objectif : ${euros(objectif)} par mois, soit ${n.toLocaleString("fr-FR")} clients à ${prixAffiche(i.prix)}. C'est un calcul, pas une prévision.` : "";
};
export const ideesProposees = (p: Projet) => `Présente ces idées simplement, dis laquelle tu conseilles et pourquoi, puis laisse la personne choisir. Appelle ensuite « choisir_idee » avec son id. Si aucune ne lui plaît, propose d'écrire la sienne avec « ecrire_mon_idee ».

${ideesDe(p).map(uneIdee).join("\n\n")}

${chemin(p, ideesDe(p)[0])}`;

const avancee = (faites: string[]) => `${CHANTIER.filter((e) => faites.includes(e.id)).length} étapes de construction sur ${CHANTIER.length}`;
export function etapeEnCours(p: Projet, faites: string[], o: Niveau = "pro") {
  const i = ideeRetenue(p), e = etapeChantier(faites);
  if (!i) return ideesProposees(p);
  if (!e) return `La construction de « ${i.nom} » est terminée. ${ouvre(o, "max") ? "Propose « controle_avant_lancement », puis « analyser_concurrents » pour préparer le contenu." : ouvre(o, "pro") ? "Passe aux clients avec « quoi_faire_aujourdhui »." : `La suite, trouver des clients, est dans l'offre Pro : ${SITE}/app/compte. Dis-le une fois, et reste disponible pour améliorer le SaaS.`}`;
  return `# ${i.nom}, étape ${CHANTIER.indexOf(e) + 1} sur ${CHANTIER.length} : ${e.titre}
Dis à la personne, en une phrase, ce que tu vas faire. Puis fais-le.
${e.fait.map((x) => `- ${x}`).join("\n")}

L'étape est finie quand : ${e.fini}
Vérifie-le vraiment, puis appelle « valider_etape » avec « ${e.id} ». La réponse te donne la suite.

---
CAHIER DU PROJET (il vaut pour toutes les étapes, ne le montre pas en entier : la personne n'a rien à copier)

${cahier(i, p.profil)}`;
}
export function reprise(p: Projet, faites: string[], o: Niveau = "pro") {
  const i = ideeRetenue(p)!, e = etapeChantier(faites), t = ouvre(o, "pro") ? tachesDuMoment(faites).taches[0] : undefined;
  return `La personne a déjà un projet : « ${i.nom} », pour ${i.cible}. ${avancee(faites)}.
${chemin(p, i)}
${e ? `Prochaine étape de construction : ${e.titre}. Appelle « construire_mon_saas » pour la faire.` : "La construction est terminée."}
${t ? `Prochaine action pour trouver des clients : ${t.titre}. Appelle « quoi_faire_aujourdhui » pour le détail.` : ""}
Dis-lui où elle en est en deux phrases, et propose de continuer. Si elle veut repartir de zéro, repose les questions puis appelle « trouver_idees ».

Questions, si besoin :
${questions()}`;
}
export function tachesDuMoment(faites: string[]) {
  const palier = PALIERS.find((x) => x.taches.some((t) => !faites.includes(t.id))) ?? PALIERS[PALIERS.length - 1];
  return { palier, taches: palier.taches.filter((t) => !faites.includes(t.id)) };
}
export const uneStrategie = (s: Strategie) => `# ${s.titre}  (${s.slug})
${s.resume}
Temps : ${s.heures} h. Budget : ${s.budget}. Le signal que ça marche : ${s.signal}.

Les actions :
${s.actions.map((a, n) => `${n + 1}. ${a}`).join("\n")}

Le message à adapter au projet de la personne :
${s.modele}

L'erreur à éviter : ${s.piege}`;
export const listeStrategies = () => STRATEGIES.map((s) => `- ${s.slug} : ${s.titre} (${s.famille}, ${s.heures} h). ${s.resume}`).join("\n");
export function aujourdhui(p: Projet, faites: string[]) {
  const i = ideeRetenue(p);
  if (!i) return ideesProposees(p);
  const { palier, taches } = tachesDuMoment(faites), e = etapeChantier(faites), t = taches[0];
  const s = STRATEGIES.find((x) => x.slug === t?.strategie) ?? recommander(p, STRATEGIES)[0];
  return `Projet : « ${i.nom} », pour ${i.cible}.
${e ? `Construction : il reste « ${e.titre} ». Propose de la continuer avec « construire_mon_saas » après l'action du jour.\n` : ""}
Palier en cours : ${palier.nom}. ${palier.but}
${taches.length ? `Il reste :\n${taches.map((x) => `- ${x.titre} (${x.id}) : ${x.detail}`).join("\n")}` : "Tout est fait dans les six paliers. Garde le rythme avec les stratégies."}

Donne UNE action pour aujourd'hui, faisable dans le temps de la personne (${p.heures} h par semaine)${t ? ` : ${t.titre}` : ""}. Prépare pour elle ce qui peut l'être : la liste, le message, la page. N'envoie rien sans son accord. Quand c'est fait, appelle « valider_etape »${t ? ` avec « ${t.id} »` : ""}.
${s ? `\nMéthode à suivre :\n${uneStrategie(s)}` : ""}`;
}
export function prixCalcule(actuel: number, nouveau: number, clients: number) {
  const s = seuilDePerte(actuel, nouveau), perte = Math.floor(s * clients);
  if (nouveau <= actuel) return `Passer de ${prixAffiche(actuel)} à ${prixAffiche(nouveau)} demande ${Math.ceil((clients * actuel) / nouveau).toLocaleString("fr-FR")} clients pour gagner autant qu'avec ${clients.toLocaleString("fr-FR")} aujourd'hui.`;
  return `De ${prixAffiche(actuel)} à ${prixAffiche(nouveau)} par mois : la personne peut perdre jusqu'à ${Math.floor(s * 100)} % de ses clients sans gagner moins${clients ? `, soit ${perte} sur ${clients}` : ""}.
Conseil : augmente d'abord pour les nouveaux clients, et garde l'ancien prix pour ceux qui sont là. C'est un calcul, pas une prévision.`;
}
export const choisie = (p: Projet | null | undefined, faites: string[]) => Boolean(p && faites.includes("creer-1") && ideeRetenue(p));
export { PERSO };
