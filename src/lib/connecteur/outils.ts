import "server-only";
import { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";
import type { Projet } from "../calculs";
import { CHANTIER, etapeChantier } from "../chantier";
import { ideeDe, ideePerso, ideeRetenue, ideesPour, projetDepuis } from "../idees";
import { clientsDe, LIMITES, PASSIONS, STYLES, validerMienne, validerReponses } from "../projet";
import { STRATEGIES } from "../strategies";
import { appeler } from "./base";
import * as dire from "./dire";
import * as max from "./max";
import { ouvre, type Niveau } from "../offres";

const texte = (t: string, isError = false) => ({ content: [{ type: "text" as const, text: t }], isError });
const LIT = { readOnlyHint: true, openWorldHint: false }, ECRIT = { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false };
const valeurs = (l: { v: string }[]) => l.map((x) => x.v) as [string, ...string[]];
const style = z.enum(valeurs(STYLES)).describe("Le style de l'app"), heures = z.number().int().min(1).max(80).describe("Heures disponibles par semaine"), objectif = z.number().min(100).max(1_000_000).describe("Revenu visé par mois, en euros");

/** Un serveur par requête, avec le jeton et l'état du membre déjà vérifiés par la route. */
export function serveur(jeton: string, e: dire.Etat) {
  const s = new McpServer({ name: "trendsmrr", title: "TrendsMRR", version: "2.0.0", websiteUrl: "https://www.trendsmrr.com", icons: [{ src: "https://www.trendsmrr.com/icon.svg", mimeType: "image/svg+xml" }] }, { instructions: dire.CONSIGNES });
  const projet: Projet | null = e.projet ? { ...e.projet, prix: Number(e.projet.prix) } : null, faites = e.faites ?? [];
  const offre = e.offre ?? "starter";
  /** Rien ne sort sans offre active, ni sans l'offre qui comprend l'outil. */
  const ouvert = <A,>(f: (a: A) => Promise<ReturnType<typeof texte>> | ReturnType<typeof texte>, niveau: Niveau = "starter") => async (a: A) => {
    if (!e.abonne) return texte(dire.FERME, true);
    if (!ouvre(offre, niveau)) return texte(dire.verrou(niveau), true);
    try { return await f(a); } catch (x) { console.error("connecteur", x); return texte("TrendsMRR n'a pas répondu. Réessaie dans une minute.", true); }
  };
  /** Les outils qui travaillent sur un SaaS déjà choisi. */
  const surSaas = <A,>(f: (p: Projet, a: A) => Promise<ReturnType<typeof texte>> | ReturnType<typeof texte>, niveau: Niveau) =>
    ouvert((a: A) => !projet?.profil ? SANS_PLAN() : dire.choisie(projet, faites) ? f(projet, a) : texte(dire.ideesProposees(projet)), niveau);
  const ranger = async (x: max.Etude) => { if (!await appeler<boolean>("connecteur_etude", { p_jeton: jeton, p: x })) throw new Error("étude refusée"); };
  const changer = async (id: string | null) => appeler<string>("connecteur_saas", { p_jeton: jeton, p_nom: projet ? ideeRetenue(projet)?.nom ?? projet.offre : "", p_id: id });
  const ecrire = async (p: Projet, neuf: boolean) => { if (!await appeler<boolean>("connecteur_projet", { p_jeton: jeton, p, p_neuf: neuf })) throw new Error("projet refusé"); };
  const cocher = async (tache: string, fait = true) => { if (!await appeler<boolean>("connecteur_cocher", { p_jeton: jeton, p_tache: tache, p_fait: fait })) throw new Error("tâche refusée"); };
  /** Une idée différente repart d'un chantier vide. La même garde son avancement. */
  const retenir = async (p: Projet) => {
    const neuf = !dire.choisie(projet, faites) || projet!.idee !== p.idee;
    await ecrire(p, neuf); await cocher("creer-1");
    return texte(`C'est noté.\n${dire.chemin(p, ideeRetenue(p)!)}\n\n${dire.etapeEnCours(p, neuf ? faites.filter((t) => !t.startsWith("chantier-")) : faites, offre)}`);
  };
  const SANS_PLAN = () => texte(dire.questions());

  s.registerTool("commencer", { title: "Commencer ou reprendre mon SaaS", description: "À appeler en premier quand la personne veut lancer un SaaS, trouver une idée de business en ligne, ou reprendre son projet. Donne les questions à lui poser, ou l'endroit où elle s'est arrêtée.", annotations: LIT },
    ouvert(() => !projet?.profil ? SANS_PLAN() : dire.choisie(projet, faites) ? texte(dire.reprise(projet, faites, offre)) : texte(dire.ideesProposees(projet))));

  s.registerTool("trouver_idees", { title: "Trouver mes idées de SaaS", description: "Choisit trois idées de SaaS avec les réponses de la personne. À appeler une fois les cinq questions posées.", annotations: ECRIT,
    inputSchema: z.object({ univers: z.enum(valeurs(PASSIONS)), client: z.enum(["0", "1", "2", "3"]).describe("Numéro du client visé dans cet univers. 0 : ne sait pas encore"), heures, style, objectif }) },
    ouvert(async (a: { univers: string; client: string; heures: number; style: string; objectif: number }) => {
      const r = validerReponses({ passion: a.univers, client: a.client, heures: a.heures, style: a.style, objectif: a.objectif, outil: "claude" });
      if (!r) return texte("Ces réponses ne sont pas utilisables. Repose les questions avec les choix de « commencer ».", true);
      const mienne = projet?.profil?.mienne, profil = mienne ? { ...r, mienne } : r;
      // Un projet déjà choisi reste en place tant que la personne n'en choisit pas un autre.
      const garde = dire.choisie(projet, faites) ? ideeRetenue(projet) : undefined;
      await ecrire({ ...projetDepuis(garde ?? ideesPour(r)[0], r), profil }, false);
      const vise = clientsDe(r.passion).find((c) => c.v === r.client && c.v !== "0");
      return texte(`${vise ? `La première idée vise : ${vise.t.toLowerCase()}.\n` : ""}${dire.ideesProposees({ ...projetDepuis(ideesPour(r)[0], r), profil })}`);
    }));

  s.registerTool("choisir_idee", { title: "Choisir une idée", description: "Retient l'idée que la personne a choisie, puis donne la première étape de construction. Changer d'idée remet la construction à zéro : demande-lui avant si un chantier est en cours.", annotations: { ...ECRIT, destructiveHint: true },
    inputSchema: z.object({ id: z.string().max(60).describe("L'id affiché à côté de l'idée") }) },
    ouvert(async ({ id }: { id: string }) => {
      const r = projet?.profil;
      if (!r) return SANS_PLAN();
      const i = id === dire.PERSO ? r.mienne && ideePerso(r.mienne, r.passion) : ideesPour(r).find((x) => x === ideeDe(id));
      return i ? retenir({ ...projetDepuis(i, r), profil: r }) : texte(`Cette idée n'est pas dans la liste.\n\n${dire.ideesProposees(projet)}`, true);
    }));

  s.registerTool("ecrire_mon_idee", { title: "Partir de ma propre idée", description: "Enregistre l'idée que la personne apporte, puis donne la première étape de construction. Aide-la d'abord à préciser chaque point.", annotations: { ...ECRIT, destructiveHint: true },
    inputSchema: z.object({
      nom: z.string().min(1).max(LIMITES.nom), en_une_phrase: z.string().min(1).max(LIMITES.pitch), pour_qui: z.string().min(1).max(LIMITES.cible), probleme: z.string().min(1).max(LIMITES.probleme),
      prix: z.number().min(1).max(999).describe("Prix par mois, en euros"), fonctions: z.array(z.string().min(1).max(LIMITES.fonction)).min(1).max(3).describe("Les fonctions de la première version, de la plus utile à la moins utile"),
      univers: z.enum(valeurs(PASSIONS)).default("autre"), heures, style, objectif }) },
    ouvert(async (a: { nom: string; en_une_phrase: string; pour_qui: string; probleme: string; prix: number; fonctions: string[]; univers: string; heures: number; style: string; objectif: number }) => {
      const champs: Record<string, unknown> = { nom: a.nom, pitch: a.en_une_phrase, cible: a.pour_qui, probleme: a.probleme, prix: a.prix, fonction1: a.fonctions[0], fonction2: a.fonctions[1], fonction3: a.fonctions[2] };
      const r = validerReponses({ passion: a.univers, client: "0", heures: a.heures, style: a.style, objectif: a.objectif, outil: "claude" }), mienne = validerMienne((c) => champs[c]);
      if (!r || !mienne) return texte("Il manque une information : le nom, la phrase, le client, le problème, le prix ou une fonction.", true);
      return retenir({ ...projetDepuis(ideePerso(mienne, r.passion), r), profil: { ...r, mienne } });
    }));

  s.registerTool("construire_mon_saas", { title: "Construire mon SaaS", description: "Donne l'étape de construction en cours et le cahier complet du projet. À appeler pour commencer à construire, et chaque fois que la personne dit de continuer.", annotations: LIT },
    ouvert(() => projet?.profil ? texte(dire.choisie(projet, faites) ? dire.etapeEnCours(projet, faites, offre) : dire.ideesProposees(projet)) : SANS_PLAN()));

  s.registerTool("valider_etape", { title: "Valider une étape", description: "Marque une étape de construction (chantier-1 à chantier-8) ou une tâche comme faite, puis donne la suite. Seulement après avoir vérifié qu'elle est vraiment finie.", annotations: ECRIT,
    inputSchema: z.object({ id: z.string().max(40), fait: z.boolean().default(true).describe("false pour décocher") }) },
    ouvert(async ({ id, fait }: { id: string; fait: boolean }) => {
      if (!projet?.profil) return SANS_PLAN();
      const chantier = CHANTIER.some((x) => x.id === id), cours = etapeChantier(faites);
      if (!chantier && !dire.TACHES.some((t) => t.id === id)) return texte("Cet identifiant n'existe pas. Utilise celui donné avec l'étape ou la tâche.", true);
      if (!chantier && !ouvre(offre, "pro")) return texte(dire.verrou("pro"), true);
      if (chantier && fait && cours && id !== cours.id && !faites.includes(id)) return texte(`Les étapes se font dans l'ordre. En cours : ${cours.titre} (${cours.id}).`, true);
      await cocher(id, fait);
      // La mise en ligne vaut pour les deux tâches du premier palier qui en parlent.
      const aussi = id === "chantier-4" && fait ? ["creer-3", "creer-4"] : [];
      for (const t of aussi) await cocher(t);
      const apres = fait ? [...faites, id, ...aussi] : faites.filter((t) => t !== id);
      return texte(`${fait ? "Validé. Félicite la personne en une phrase et montre-lui le résultat." : "C'est décoché."}\n\n${chantier ? dire.etapeEnCours(projet, apres, offre) : dire.aujourdhui(projet, apres)}`);
    }));

  s.registerTool("quoi_faire_aujourdhui", { title: "Quoi faire aujourd'hui", description: "Donne la prochaine action pour trouver des clients, avec la méthode et le message à adapter. À appeler quand la personne demande quoi faire, comment vendre ou où trouver des clients.", annotations: LIT },
    ouvert(() => projet?.profil ? texte(dire.choisie(projet, faites) ? dire.aujourdhui(projet, faites) : dire.ideesProposees(projet)) : SANS_PLAN(), "pro"));

  s.registerTool("voir_strategie", { title: "Voir une stratégie", description: "Sans nom : la liste des stratégies pour trouver, convertir, fixer son prix et garder ses clients. Avec un nom : les actions, le message et l'erreur à éviter.", annotations: LIT,
    inputSchema: z.object({ nom: z.string().max(60).optional().describe("Le nom court de la stratégie, par exemple vingt-conversations") }) },
    ouvert(({ nom }: { nom?: string }) => { const x = STRATEGIES.find((y) => y.slug === nom); return texte(x ? dire.uneStrategie(x) : dire.listeStrategies()); }, "pro"));

  s.registerTool("calculer_prix", { title: "Calculer un changement de prix", description: "Dit combien de clients la personne peut perdre en augmentant son prix sans gagner moins.", annotations: LIT,
    inputSchema: z.object({ prix_actuel: z.number().positive().max(100000), nouveau_prix: z.number().positive().max(100000), clients: z.number().int().min(0).max(10000000).default(0) }) },
    ouvert((a: { prix_actuel: number; nouveau_prix: number; clients: number }) => texte(dire.prixCalcule(a.prix_actuel, a.nouveau_prix, a.clients)), "pro"));

  s.registerTool("noter_mes_chiffres", { title: "Noter mes chiffres du mois", description: "Enregistre le revenu et le nombre de clients d'un mois, puis montre l'évolution.", annotations: ECRIT,
    inputSchema: z.object({ mois: z.string().regex(/^20\d{2}-(0[1-9]|1[0-2])$/).describe("AAAA-MM"), revenu: z.number().min(0).max(1e9).describe("Revenu mensuel récurrent, en euros"), clients: z.number().int().min(0).max(1e9) }) },
    ouvert(async (a: { mois: string; revenu: number; clients: number }) => {
      if (!await appeler<boolean>("connecteur_releve", { p_jeton: jeton, p_mois: `${a.mois}-01`, p_mrr: a.revenu, p_clients: a.clients })) throw new Error("relevé refusé");
      const l = [...(e.releves ?? []).filter((x) => !x.mois.startsWith(a.mois)), { mois: a.mois, mrr: a.revenu, clients: a.clients }].sort((x, y) => x.mois.localeCompare(y.mois));
      return texte(`Noté.\n${l.map((x) => `- ${x.mois.slice(0, 7)} : ${x.mrr} € par mois, ${x.clients} clients`).join("\n")}\nCompare avec le mois d'avant en une phrase, puis propose « quoi_faire_aujourdhui ».`);
    }, "pro"));

  s.registerTool("mes_saas", { title: "Voir mes SaaS", description: "Liste les SaaS de la personne : celui qui est ouvert et ceux mis de côté.", annotations: LIT }, ouvert(() => texte(dire.mesSaas(e))));

  s.registerTool("nouveau_saas", { title: "Commencer un autre SaaS", description: "Range le SaaS ouvert avec tout son avancement, puis repart de zéro pour un nouveau. Rien n'est perdu. Starter : 1 SaaS, Pro : 3, Max : sans limite.", annotations: { ...ECRIT, idempotentHint: false } },
    ouvert(async () => { const r = await changer(null); if (r === "limite") return texte(dire.LIMITE(offre), true); if (r !== "ok") throw new Error(r); return texte(`Le SaaS précédent est rangé, avec tout son avancement.\n\n${dire.questions()}`); }));

  s.registerTool("ouvrir_saas", { title: "Rouvrir un de mes SaaS", description: "Rouvre un SaaS mis de côté. Celui qui est ouvert est rangé avec son avancement.", annotations: { ...ECRIT, idempotentHint: false }, inputSchema: z.object({ id: z.uuid().describe("L'id donné par « mes_saas »") }) },
    ouvert(async ({ id }: { id: string }) => { const r = await changer(id); if (r === "absent") return texte(`Ce SaaS n'est pas dans la liste.\n\n${dire.mesSaas(e)}`, true); if (r !== "ok") throw new Error(r); return texte("C'est ouvert. Appelle « commencer » pour savoir où la personne s'était arrêtée."); }));

  s.registerTool("analyser_concurrents", { title: "Analyser les SaaS qui me ressemblent", description: "Offre Max. Donne la méthode pour trouver, dans le monde entier, les SaaS qui ressemblent à celui de la personne, leurs comptes TikTok, leurs accroches et ce qui marche chez eux. À appeler quand elle parle de concurrents, d'inspiration ou de ce que font les autres.", annotations: LIT },
    surSaas((p) => texte(max.etudier(p)), "max"));

  const lien = z.url({ protocol: /^https$/ }).max(400), court = (n: number) => z.string().min(1).max(n), nombre = z.number().int().min(0).max(1e11).optional();
  s.registerTool("enregistrer_analyse", { title: "Ranger l'analyse", description: "Offre Max. Enregistre les SaaS trouvés, leurs comptes et leurs vidéos. Seulement ce qui a été lu sur une page : les nombres non visibles restent vides. S'ajoute à ce qui est déjà rangé.", annotations: ECRIT,
    inputSchema: z.object({
      saas: z.array(z.object({
        nom: court(80), site: lien.describe("Son propre site, ou à défaut son compte. Pas un comparateur"), pays: z.string().max(60).optional(), ressemble: court(300).describe("En quoi il ressemble au SaaS de la personne"), prix: z.string().max(80).optional(),
        comptes: z.array(z.object({ reseau: z.enum(["TikTok", "Instagram", "YouTube", "LinkedIn", "X", "Autre"]), lien, abonnes: nombre })).max(6).default([]),
        videos: z.array(z.object({ lien, accroche: court(300), format: court(120), fonction: z.string().max(160).optional(), vues: nombre })).max(6).default([]),
        marche: court(500).describe("Ce qui marche dans son contenu"), manque: court(400).describe("Ce qu'il ne montre pas, ou fait mal"),
      })).min(1).max(20), constats: z.array(court(300)).min(1).max(8) }) },
    surSaas(async (p, a: { saas: max.Concurrent[]; constats: string[] }) => { const x = { concurrents: max.fusionner(max.etudeDe(p).concurrents ?? [], a.saas), constats: a.constats }; await ranger(x); return texte(max.analyseRangee(x)); }, "max"));

  s.registerTool("strategie_contenu", { title: "Mes TikTok à tourner", description: "Offre Max. Donne les prochaines vidéos à tourner, ou la méthode pour écrire 30 jours de TikTok fonction par fonction, à partir de l'analyse. À appeler quand la personne demande quoi poster ou quelle vidéo faire.", annotations: LIT,
    inputSchema: z.object({ refaire: z.boolean().default(false).describe("true pour écrire un nouveau plan à la place de l'actuel") }) },
    surSaas((p, a: { refaire: boolean }) => texte(max.contenus(p, a.refaire)), "max"));

  s.registerTool("enregistrer_plan_contenu", { title: "Ranger le plan de contenu", description: "Offre Max. Enregistre les vidéos à tourner, dans l'ordre. Remplace le plan précédent : demande à la personne avant s'il y en a déjà un.", annotations: { ...ECRIT, destructiveHint: true },
    inputSchema: z.object({ videos: z.array(z.object({ fonction: court(160), format: court(120), accroche: court(300), titre: court(120), plans: z.array(court(300)).min(1).max(6), texte: court(900), appel: court(200), legende: court(400), inspiration: lien.optional() })).min(1).max(31) }) },
    surSaas(async (_, a: { videos: max.Video[] }) => { await ranger({ videos: a.videos }); return texte(`C'est rangé : ${a.videos.length} vidéos, visibles ici : https://www.trendsmrr.com/app/contenu. Montre la première, prête à tourner aujourd'hui.`); }, "max"));

  s.registerTool("noter_video", { title: "Noter une vidéo publiée", description: "Offre Max. Marque une vidéo du plan comme tournée, et note ses résultats quand la personne les donne.", annotations: ECRIT,
    inputSchema: z.object({ numero: z.number().int().min(1).max(31), faite: z.boolean().default(true), vues: nombre, clics: nombre.describe("Visites du site venues de cette vidéo") }) },
    surSaas(async (p, a: { numero: number; faite: boolean; vues?: number; clics?: number }) => {
      const l = max.etudeDe(p).videos ?? [], v = l[a.numero - 1];
      if (!v) return texte("Ce numéro n'existe pas dans le plan. Appelle « strategie_contenu » pour le voir.", true);
      const videos = l.map((x, i) => i === a.numero - 1 ? { ...x, faite: a.faite, vues: a.vues ?? x.vues, clics: a.clics ?? x.clics } : x);
      await ranger({ videos });
      return texte(`C'est noté.\n\n${max.contenus({ ...p, etude: { ...max.etudeDe(p), videos } }, false)}`);
    }, "max"));

  s.registerTool("optimiser_mes_pages", { title: "Revoir mes pages pour vendre", description: "Offre Max. Donne la méthode pour revoir et corriger les pages du SaaS une par une : accueil, prix, inscription, paiement, première utilisation, e-mails. À appeler quand la personne veut plus d'inscriptions ou de ventes.", annotations: LIT,
    inputSchema: z.object({ page: z.enum(max.NOMS_PAGES).optional().describe("Une seule page. Vide : toutes") }) },
    surSaas((p, a: { page?: string }) => texte(max.pages(p, a.page)), "max"));

  s.registerTool("controle_avant_lancement", { title: "Contrôler avant de lancer", description: "Offre Max. Donne la liste complète des essais à faire avant de lancer : paiement, sécurité, téléphone, e-mails, pages légales.", annotations: LIT }, surSaas((p) => texte(max.controle(p)), "max"));

  s.registerTool("machine_a_vendre", { title: "Pubs, relances et départs", description: "Offre Max. Prépare les pubs, les e-mails de relance, les messages aux clients qui partent, ou le jour du lancement.", annotations: LIT, inputSchema: z.object({ objet: z.enum(max.OBJETS) }) },
    surSaas((p, a: { objet: max.Objet }) => texte(max.vendre(p, a.objet)), "max"));

  s.registerTool("bilan_semaine", { title: "Mon bilan de la semaine", description: "Offre Max. Lit les ventes, les visites et les vidéos, puis dit quoi changer en premier.", annotations: LIT }, surSaas((p) => texte(max.bilan(p, e.releves ?? [])), "max"));
  return s;
}
