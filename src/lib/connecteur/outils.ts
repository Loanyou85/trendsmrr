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

const texte = (t: string, isError = false) => ({ content: [{ type: "text" as const, text: t }], isError });
const LIT = { readOnlyHint: true, openWorldHint: false }, ECRIT = { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false };
const valeurs = (l: { v: string }[]) => l.map((x) => x.v) as [string, ...string[]];
const style = z.enum(valeurs(STYLES)).describe("Le style de l'app"), heures = z.number().int().min(1).max(80).describe("Heures disponibles par semaine"), objectif = z.number().min(100).max(1_000_000).describe("Revenu visé par mois, en euros");

/** Un serveur par requête, avec le jeton et l'état du membre déjà vérifiés par la route. */
export function serveur(jeton: string, e: dire.Etat) {
  const s = new McpServer({ name: "trendsmrr", title: "TrendsMRR", version: "1.0.0", websiteUrl: "https://www.trendsmrr.com", icons: [{ src: "https://www.trendsmrr.com/icon.svg", mimeType: "image/svg+xml" }] }, { instructions: dire.CONSIGNES });
  const projet: Projet | null = e.projet ? { ...e.projet, prix: Number(e.projet.prix) } : null, faites = e.faites ?? [];
  /** Rien ne sort sans abonnement actif. */
  const ouvert = <A,>(f: (a: A) => Promise<ReturnType<typeof texte>> | ReturnType<typeof texte>) => async (a: A) => {
    if (!e.abonne) return texte(dire.FERME, true);
    try { return await f(a); } catch (x) { console.error("connecteur", x); return texte("TrendsMRR n'a pas répondu. Réessaie dans une minute.", true); }
  };
  const ecrire = async (p: Projet, neuf: boolean) => { if (!await appeler<boolean>("connecteur_projet", { p_jeton: jeton, p, p_neuf: neuf })) throw new Error("projet refusé"); };
  const cocher = async (tache: string, fait = true) => { if (!await appeler<boolean>("connecteur_cocher", { p_jeton: jeton, p_tache: tache, p_fait: fait })) throw new Error("tâche refusée"); };
  /** Une idée différente repart d'un chantier vide. La même garde son avancement. */
  const retenir = async (p: Projet) => {
    const neuf = !dire.choisie(projet, faites) || projet!.idee !== p.idee;
    await ecrire(p, neuf); await cocher("creer-1");
    return texte(`C'est noté.\n${dire.chemin(p, ideeRetenue(p)!)}\n\n${dire.etapeEnCours(p, neuf ? faites.filter((t) => !t.startsWith("chantier-")) : faites)}`);
  };
  const SANS_PLAN = () => texte(dire.questions());

  s.registerTool("commencer", { title: "Commencer ou reprendre mon SaaS", description: "À appeler en premier quand la personne veut lancer un SaaS, trouver une idée de business en ligne, ou reprendre son projet. Donne les questions à lui poser, ou l'endroit où elle s'est arrêtée.", annotations: LIT },
    ouvert(() => !projet?.profil ? SANS_PLAN() : dire.choisie(projet, faites) ? texte(dire.reprise(projet, faites)) : texte(dire.ideesProposees(projet))));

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
    ouvert(() => projet?.profil ? texte(dire.choisie(projet, faites) ? dire.etapeEnCours(projet, faites) : dire.ideesProposees(projet)) : SANS_PLAN()));

  s.registerTool("valider_etape", { title: "Valider une étape", description: "Marque une étape de construction (chantier-1 à chantier-8) ou une tâche comme faite, puis donne la suite. Seulement après avoir vérifié qu'elle est vraiment finie.", annotations: ECRIT,
    inputSchema: z.object({ id: z.string().max(40), fait: z.boolean().default(true).describe("false pour décocher") }) },
    ouvert(async ({ id, fait }: { id: string; fait: boolean }) => {
      if (!projet?.profil) return SANS_PLAN();
      const chantier = CHANTIER.some((x) => x.id === id), cours = etapeChantier(faites);
      if (!chantier && !dire.TACHES.some((t) => t.id === id)) return texte("Cet identifiant n'existe pas. Utilise celui donné avec l'étape ou la tâche.", true);
      if (chantier && fait && cours && id !== cours.id && !faites.includes(id)) return texte(`Les étapes se font dans l'ordre. En cours : ${cours.titre} (${cours.id}).`, true);
      await cocher(id, fait);
      // La mise en ligne vaut pour les deux tâches du premier palier qui en parlent.
      const aussi = id === "chantier-4" && fait ? ["creer-3", "creer-4"] : [];
      for (const t of aussi) await cocher(t);
      const apres = fait ? [...faites, id, ...aussi] : faites.filter((t) => t !== id);
      return texte(`${fait ? "Validé. Félicite la personne en une phrase et montre-lui le résultat." : "C'est décoché."}\n\n${chantier ? dire.etapeEnCours(projet, apres) : dire.aujourdhui(projet, apres)}`);
    }));

  s.registerTool("quoi_faire_aujourdhui", { title: "Quoi faire aujourd'hui", description: "Donne la prochaine action pour trouver des clients, avec la méthode et le message à adapter. À appeler quand la personne demande quoi faire, comment vendre ou où trouver des clients.", annotations: LIT },
    ouvert(() => projet?.profil ? texte(dire.choisie(projet, faites) ? dire.aujourdhui(projet, faites) : dire.ideesProposees(projet)) : SANS_PLAN()));

  s.registerTool("voir_strategie", { title: "Voir une stratégie", description: "Sans nom : la liste des stratégies pour trouver, convertir, fixer son prix et garder ses clients. Avec un nom : les actions, le message et l'erreur à éviter.", annotations: LIT,
    inputSchema: z.object({ nom: z.string().max(60).optional().describe("Le nom court de la stratégie, par exemple vingt-conversations") }) },
    ouvert(({ nom }: { nom?: string }) => { const x = STRATEGIES.find((y) => y.slug === nom); return texte(x ? dire.uneStrategie(x) : dire.listeStrategies()); }));

  s.registerTool("calculer_prix", { title: "Calculer un changement de prix", description: "Dit combien de clients la personne peut perdre en augmentant son prix sans gagner moins.", annotations: LIT,
    inputSchema: z.object({ prix_actuel: z.number().positive().max(100000), nouveau_prix: z.number().positive().max(100000), clients: z.number().int().min(0).max(10000000).default(0) }) },
    ouvert((a: { prix_actuel: number; nouveau_prix: number; clients: number }) => texte(dire.prixCalcule(a.prix_actuel, a.nouveau_prix, a.clients))));

  s.registerTool("noter_mes_chiffres", { title: "Noter mes chiffres du mois", description: "Enregistre le revenu et le nombre de clients d'un mois, puis montre l'évolution.", annotations: ECRIT,
    inputSchema: z.object({ mois: z.string().regex(/^20\d{2}-(0[1-9]|1[0-2])$/).describe("AAAA-MM"), revenu: z.number().min(0).max(1e9).describe("Revenu mensuel récurrent, en euros"), clients: z.number().int().min(0).max(1e9) }) },
    ouvert(async (a: { mois: string; revenu: number; clients: number }) => {
      if (!await appeler<boolean>("connecteur_releve", { p_jeton: jeton, p_mois: `${a.mois}-01`, p_mrr: a.revenu, p_clients: a.clients })) throw new Error("relevé refusé");
      const l = [...(e.releves ?? []).filter((x) => !x.mois.startsWith(a.mois)), { mois: a.mois, mrr: a.revenu, clients: a.clients }].sort((x, y) => x.mois.localeCompare(y.mois));
      return texte(`Noté.\n${l.map((x) => `- ${x.mois.slice(0, 7)} : ${x.mrr} € par mois, ${x.clients} clients`).join("\n")}\nCompare avec le mois d'avant en une phrase, puis propose « quoi_faire_aujourdhui ».`);
    }));
  return s;
}
