"use client";
import { useEffect, useRef, useState } from "react";
import { clientsPour, euros, nbClients } from "@/lib/calculs";
import { ACTIVITES, BLOCAGES, CLE_PROJET, DANS_UN_AN, DELAIS, ENERVE, HEURES, LANCE, MANQUE, PASSIONS, REVES, type Choix } from "@/lib/projet";
import { supabaseNavigateur } from "@/lib/supabase/navigateur";
import { Analyse } from "./Analyse";
import { calme, Lettres } from "./Anime";
import { Connexion } from "./Connexion";
import { Construction, type Bloc } from "./Construction";
import { Curseur } from "./Curseur";
import { Fleche, Retour } from "./Icones";
import { montant, Objectif } from "./Objectif";
import { Plan } from "./Plan";
import { Roue } from "./Roue";
import { Atouts, Chemins, CourbeVive, Discussion, Fondateurs, Icone, Methode, Points, Profil, Promesse, Telephone } from "./Scenes";

export type R = Record<string, string>;
const DEPART: R = { age: "20", activite: "", enerve: "", lance: "", manque: "", delai: "", passion: "", prenom: "", satisfait: "", clair: "", reves: "", envie: "70", blocage: "", visee: "100", heures: "", horizon: "", action: "", miser: "" };
const SORTIE = 190, PRIX = 19;
const AGES = Array.from({ length: 58 }, (_, i) => 18 + i);
const ENVIES = [[25, "Par curiosité", "Tu regardes, et c'est déjà un début."], [55, "Envie réelle", "Tu as envie que ça marche."], [85, "Grosse envie", "Tu veux y passer du temps, pour de vrai."], [101, "Rien ne m'arrête", "Avec cette énergie, il ne manque qu'une direction."]] as const;

const PARCOURS = ["age", "activite", "enerve", "lance", "manque", "delai", "passion", "prenom", "analyse", "profil", "atouts", "methode", "compte", "saas1", "saas2", "saas3", "saas4", "annonce", "reves", "envie", "blocage", "objectif", "heures", "horizon", "courbe", "bienvenue1", "bienvenue2", "bienvenue3", "bienvenue4", "telephone", "fondateurs", "chemins", "constat", "promesse", "discussion", "construction"] as const;
type Pas = (typeof PARCOURS)[number];
const de = (c: Choix, v: string) => c.find((x) => x.v === v);

function Options({ nom, liste, r, change, plusieurs }: { nom: string; liste: Choix; r: R; change: (k: string, v: string) => void; plusieurs?: boolean }) {
  const pris = r[nom].split(",").filter(Boolean), dernier = pris[pris.length - 1];
  const basculer = (v: string) => change(nom, !plusieurs ? v : (pris.includes(v) ? pris.filter((x) => x !== v) : [...pris, v]).join(","));
  return (
    <fieldset className="choix">
      <legend className={plusieurs ? "doux petit" : "saut"}>{plusieurs ? "Plusieurs réponses possibles" : "Une seule réponse"}</legend>
      {liste.map((c) => <div key={c.v}>
        <label><input type={plusieurs ? "checkbox" : "radio"} name={nom} checked={pris.includes(c.v)} onChange={() => basculer(c.v)} />{c.t}</label>
        {c.v === dernier && c.r && <p role="status" className="replique"><span>{c.r}</span></p>}
      </div>)}
    </fieldset>
  );
}

export function Diagnostic() {
  const [n, setN] = useState(0);
  const [r, setR] = useState(DEPART);
  const [plan, setPlan] = useState(false);
  const [sort, setSort] = useState(false);
  const [libre, setLibre] = useState(false);
  const [connecte, setConnecte] = useState(false);
  const titre = useRef<HTMLHeadingElement>(null);
  const premier = useRef(true);
  const change = (k: string, v: string) => setR((x) => ({ ...x, [k]: v }));
  const liste: readonly Pas[] = connecte ? PARCOURS.filter((p) => p !== "compte") : PARCOURS, pas = liste[n];
  useEffect(() => { void supabaseNavigateur().auth.getSession().then(({ data }) => { if (data.session) setConnecte(true); }).catch(() => {}); }, []);
  useEffect(() => {
    if (premier.current) { premier.current = false; return; }
    window.scrollTo(0, 0);
    titre.current?.focus({ preventScroll: true });
  }, [n, plan]);
  useEffect(() => {
    if (pas !== "constat") return;
    const t = setTimeout(() => setLibre(true), calme() ? 0 : 2400);
    return () => clearTimeout(t);
  }, [pas]);

  /** L'écran entier part dans le flou, puis le suivant se met en place. */
  function changer(action: () => void) {
    if (sort) return;
    const faire = () => { action(); setLibre(false); };
    if (calme()) return faire();
    setSort(true);
    setTimeout(() => { faire(); setSort(false); }, SORTIE);
  }
  const objectif = montant(Number(r.visee)), nom = r.prenom.trim();
  function terminer() {
    try { localStorage.setItem(CLE_PROJET, JSON.stringify({ ...r, prenom: nom, objectif })); } catch { /* navigation privée */ }
    changer(() => setPlan(true));
  }
  const suivant = () => changer(() => setN(n + 1));
  if (plan) return <Plan nom={nom} objectif={objectif} heures={de(HEURES, r.heures)?.t ?? ""} titre={titre} recommencer={() => { setPlan(false); setN(0); }} />;

  const avec = (t: string) => (nom ? `${nom}, ${t}` : t[0].toUpperCase() + t.slice(1));
  const passion = PASSIONS.find((p) => p.v === r.passion), reves = r.reves.split(",").filter(Boolean).map((v) => de(REVES, v)!).filter((x) => x.v !== "autre");
  const enerve = de(ENERVE, r.enerve.split(",")[0]), manque = de(MANQUE, r.manque.split(",")[0]);
  const atouts = [
    { t: "Un univers", ok: r.passion !== "autre" && r.passion !== "", oui: passion?.t ?? "", non: "À préciser" },
    { t: "De l'expérience", ok: r.lance !== "jamais", oui: "Déjà tenté", non: "Première fois" },
    { t: "Une échéance", ok: r.delai !== "mois", oui: de(DELAIS, r.delai)?.t ?? "", non: "Plus tard" },
    { t: "Une raison de bouger", ok: r.satisfait !== "oui", oui: "Présente", non: "Pas urgente" },
    { t: "Une méthode", ok: false, oui: "", non: "À construire" },
  ];
  const nAtouts = atouts.filter((a) => a.ok).length;
  const envie = ENVIES.find(([m]) => Number(r.envie) < m)!;
  const total = clientsPour(objectif, PRIX)!;

  const blocs: Bloc[] = [
    { pense: "Je relis tes réponses…", encours: "J'écris ton point de départ", fait: "Tes réponses sont relues", lignes: [["objectif :", `${euros(objectif)} par mois`], ["temps :", `${(de(HEURES, r.heures)?.t ?? "").toLowerCase()} par semaine`], ["univers :", (passion?.t ?? "").toLowerCase()]] },
    { pense: "Je cherche les idées qui te vont…", encours: "Je choisis tes 3 idées", fait: "Tes 3 idées sont choisies", lignes: [["idées :", "3 SaaS à créer"], ["ordre :", Number(r.heures) < 20 ? "la plus simple d'abord" : "la plus demandée d'abord"]] },
    { pense: "J'écris le prompt de ton SaaS…", encours: "J'écris le prompt", fait: "Le prompt de ton SaaS est écrit", lignes: [["pages :", "accueil, connexion, app, compte"], ["paiement :", "abonnement par carte"], ["données :", "chaque compte est séparé"]] },
    { pense: "Je cherche où trouver tes premiers clients…", encours: "Je note les bons endroits", fait: "Tes clients sont localisés", lignes: [["où :", passion?.lieux ?? ""]] },
    { pense: "Je découpe ton objectif en étapes…", encours: "Je trace ton chemin", fait: "Ton chemin est tracé", lignes: [["départ :", "0 client"], ["arrivée :", `${nbClients(total)} à ${PRIX} €`]] },
  ];
  const messages = [{ t: "Je te trouve 3 idées, j'écris le prompt qui crée ton SaaS, et je te montre où sont tes clients." }, { t: `Ensuite, je découpe le chemin jusqu'à ${euros(objectif)} par mois.` }, { moi: true, t: "Et moi, je fais quoi ?" }, { t: "Tu choisis une idée. Tu colles le prompt. On avance une étape à la fois." }];

  type Ecran = { t: string; sous?: string; centre?: boolean; corps?: React.ReactNode; bouton?: string | null; pret?: boolean; court?: boolean; passer?: string };
  const qcm = (t: string, k: string, l: Choix, plusieurs = false): Ecran => ({ t, corps: <Options key={k} nom={k} liste={l} r={r} change={change} plusieurs={plusieurs} />, pret: Boolean(r[k]) });
  const diapo = (t: string, icone: React.ComponentProps<typeof Icone>["nom"], texte: React.ReactNode, points?: number): Ecran => ({ t, centre: true, court: !points, bouton: "Suivant", corps: <div className="diapo"><Icone nom={icone} />{texte}{points && <Points n={points} sur={4} />}</div> });
  const ecrans: Record<Pas, () => Ecran> = {
    age: () => ({ t: "Quel âge as-tu ?", corps: <Roue nom="Âge" valeurs={AGES} valeur={Number(r.age)} unite="ans" change={(v) => change("age", String(v))} />, bouton: "Valider" }),
    activite: () => qcm("Tu fais quoi dans la vie, en ce moment ?", "activite", ACTIVITES),
    enerve: () => qcm("Qu'est-ce qui te pèse le plus aujourd'hui ?", "enerve", ENERVE, true),
    lance: () => qcm("Tu as déjà tenté de vendre en ligne ?", "lance", LANCE),
    manque: () => qcm("Il te manque quoi pour te lancer ?", "manque", MANQUE, true),
    delai: () => qcm("Tu veux que ça démarre quand ?", "delai", DELAIS),
    passion: () => qcm("Tu pourrais parler de quoi pendant des heures ?", "passion", PASSIONS),
    prenom: () => ({ t: "Au fait, je t'appelle comment ?", pret: Boolean(nom), passer: "Passer", corps: <label className="champ"><span className="saut">Prénom</span><input autoComplete="given-name" maxLength={40} value={r.prenom} onChange={(e) => change("prenom", e.target.value)} placeholder="Ton prénom" /></label> }),
    analyse: () => ({ t: "Je regarde ta situation", sous: avec("tes réponses passent une par une."), centre: true, bouton: null, corps: <Analyse change={change} fini={suivant} /> }),
    profil: () => ({ t: avec("voilà ton profil."), sous: [`${r.age} ans`, de(ACTIVITES, r.activite)?.t.replace(/^Je suis |^J'ai /, "")].filter(Boolean).join(" · "), bouton: "Voir mes atouts", corps: <Profil
      atouts={[[passion?.v === "autre" ? "Tu gardes l'esprit ouvert" : `Tu connais ton univers : ${passion?.t.toLowerCase()}`, passion?.r ?? ""], [r.lance === "jamais" ? "Tu pars d'une page blanche" : "Tu as déjà essayé", de(LANCE, r.lance)?.r ?? ""], ["Tu as fixé un départ", de(DELAIS, r.delai)?.r ?? ""]]}
      freins={[[enerve?.v === "autre" ? "Ta situation actuelle" : enerve?.t ?? "", enerve?.r ?? ""], [`Il te manque : ${manque?.t.toLowerCase()}`, manque?.r ?? ""]]} /> }),
    atouts: () => ({ t: nAtouts > 2 ? "Tu pars avec plus que tu ne crois." : "Tu as de quoi commencer.", sous: "Compté sur tes réponses.", centre: true, bouton: "Trouver ce qui manque", corps: <Atouts liste={atouts} /> }),
    methode: () => ({ t: "Il ne te manque pas du talent.", sous: "Il te manque l'ordre dans lequel faire les choses.", centre: true, corps: <Methode haut={`${nAtouts} sur 5`} legende="tes atouts aujourd'hui" pastille="Il manque la méthode" bas="Ton premier SaaS" fin="puis tes premiers clients" /> }),
    compte: () => ({ t: "Garde ta progression", sous: "Un code par e-mail, pas de mot de passe.", bouton: null, passer: "Plus tard", corps: <Connexion suite="/tarifs" fini={() => { setConnecte(true); changer(() => setN(n)); }} /> }),
    saas1: () => diapo("Un SaaS, en une phrase ?", "ecran", <p>Un site ou une app que les gens paient chaque mois pour s&apos;en servir. Comme <b>Canva, Notion ou Netflix</b>.</p>),
    saas2: () => diapo("100 clients à 19 €, c'est 1 900 € par mois.", "barres", <p>Et tant qu&apos;ils restent, <b>ça recommence le mois suivant</b> sans tout revendre.</p>),
    saas3: () => diapo("Tu le crées une fois. Tu le vends chaque mois.", "infini", <ul><li><b>Un abonnement</b>, pas une vente unique.</li><li><b>Rien à stocker</b>, rien à expédier.</li><li>Ton ordinateur suffit.</li><li>Tu peux le <b>revendre</b> un jour.</li></ul>),
    saas4: () => diapo("Pourquoi c'est possible maintenant ?", "fusee", <p>Avant, il fallait une équipe et des mois. Aujourd&apos;hui, tu décris ton app à une IA et <b>elle écrit le code</b>. Encore faut-il savoir quoi lui demander.</p>),
    annonce: () => ({ t: "Maintenant, parle-moi de ce que tu veux.", centre: true, court: true, bouton: "Allons-y" }),
    reves: () => qcm("Au fond, tu fais ça pour quoi ?", "reves", REVES, true),
    envie: () => ({ t: "À quel point tu en as envie ?", corps: <div className="curseur"><div key={envie[1]} className="niveau"><strong className="grand">{envie[1]}</strong><p>{envie[2]}</p></div><Curseur muet nom="Ton envie" min={0} max={100} valeur={Number(r.envie)} texte={envie[1]} change={(v) => change("envie", String(v))} bornes={["Par curiosité", "Rien ne m'arrête"]} /></div> }),
    blocage: () => qcm("Qu'est-ce qui te freine ?", "blocage", BLOCAGES),
    objectif: () => ({ t: "Tu veux gagner combien par mois ?", corps: <Objectif p={Number(r.visee)} change={(v) => change("visee", String(v))} /> }),
    heures: () => qcm("Tu peux y passer combien d'heures par semaine ?", "heures", HEURES),
    horizon: () => qcm("Dans un an, tu te vois où ?", "horizon", DANS_UN_AN),
    courbe: () => ({ t: "Un petit prix, des clients qui restent.", corps: <><CourbeVive prix={PRIX} nouveaux={10} /><p className="doux petit">Simulation : {PRIX} € par mois au départ, 10 nouveaux clients et 6 % de départs par mois, hausses de 25 % pour les nouveaux. C&apos;est un calcul, pas une promesse.</p></> }),
    bienvenue1: () => diapo("Bienvenue dans TrendsMRR", "eclat", <p>On vise <b>{euros(objectif)} par mois</b>, une étape à la fois. Kylian, ton coach IA, t&apos;accompagne.</p>, 1),
    bienvenue2: () => diapo("Tout est déjà rangé pour toi", "grille", <p>Ton idée, ton prompt, tes stratégies et tes chiffres. <b>Au même endroit.</b></p>, 2),
    bienvenue3: () => diapo("L'IA construit. Toi, tu décides.", "baguette", <p>Tu colles <b>un prompt</b> dans Lovable, Cursor ou Claude Code. Il crée ton SaaS de zéro.</p>, 3),
    bienvenue4: () => diapo("Et tu sais pourquoi tu le fais", "marches", <p>{reves.length ? <>Ta raison : <b>{reves.map((x) => x.t.toLowerCase().replace(/\bmes\b/g, "tes").replace(/\bma\b/g, "ta").replace("j'en suis", "tu en es")).join(", ")}</b>.</> : <>Ta raison t&apos;appartient. <b>Garde-la près de toi.</b></>}</p>, 4),
    telephone: () => ({ t: "Imagine un lundi comme celui-là.", corps: <><Telephone objectif={objectif} /><p className="doux petit centre-texte">Illustration avec ton objectif. Ce n&apos;est pas une prévision.</p></> }),
    fondateurs: () => ({ t: "Eux aussi sont partis de zéro.", corps: <Fondateurs /> }),
    chemins: () => ({ t: "Avec un plan, tu arrêtes de tourner en rond.", corps: <Chemins /> }),
    constat: () => ({ t: "", centre: true, pret: libre, corps: <><h1 ref={titre} tabIndex={-1} className="constat"><small>Ce qu&apos;il te faut,</small><span>ce n&apos;est pas plus d&apos;idées,</span><span>c&apos;est <em>le bon ordre.</em></span></h1>{reves.length > 0 && <p className="raisons"><small>pour enfin</small>{reves.map((x) => <b key={x.v}>« {x.t} »</b>)}</p>}</> }),
    promesse: () => ({ t: "Une promesse, juste pour toi.", bouton: null, corps: <Promesse nom={nom} phrase="Je vais au bout de la première version." fini={suivant} /> }),
    discussion: () => ({ t: nom ? `Je prends le relais, ${nom}.` : "Je prends le relais.", bouton: "Créer mon plan", pret: libre, corps: <Discussion messages={messages} fini={() => setLibre(true)} /> }),
    construction: () => ({ t: avec("ton plan s'écrit."), bouton: null, corps: <Construction nom={nom} blocs={blocs} change={change} fini={terminer} etapes={[["Ton idée", "3 SaaS choisis pour toi"], ["Ton SaaS", "Le prompt qui le crée de zéro"], ["Tes premiers clients", "Où les trouver et quoi leur écrire"], [`${euros(objectif)} par mois`, "Le chemin, étape par étape"]]} /> }),
  };
  const e = ecrans[pas]();
  const libelle = e.bouton === undefined ? "Continuer" : e.bouton;
  const reculer = () => changer(() => setN(liste[n - 1] === "analyse" ? n - 2 : n - 1));
  const contenu = <>
    <div className="avancee">
      <button type="button" aria-label="Écran précédent" onClick={reculer} disabled={n === 0 || pas === "analyse" || pas === "construction"}><Retour /></button>
      <div role="progressbar" aria-label="Avancement" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(((n + 1) / liste.length) * 100)}><i style={{ width: `${((n + 1) / liste.length) * 100}%` }} /></div>
    </div>
    <div className="ecran" key={pas} data-pas={pas}>
      {e.t && <h1 ref={titre} tabIndex={-1}><Lettres>{e.t}</Lettres></h1>}
      {e.sous && <p className="doux sous">{e.sous}</p>}
      {e.corps && <div className="corps">{e.corps}</div>}
    </div>
    {(libelle || e.passer) && <div className="bas-etape">{libelle && <button className="bouton blanc large" disabled={e.pret === false}>{libelle} <Fleche /></button>}{e.passer && <button type="button" className="lien-nu" onClick={suivant}>{e.passer}</button>}</div>}
  </>;
  const classe = `etape${sort ? " sort" : ""}${e.centre ? " centree" : ""}${e.court ? " courte" : ""}`;
  // La connexion a son propre formulaire : on n'en imbrique pas deux.
  return pas === "compte" ? <div className={classe}>{contenu}</div> : <form className={classe} onSubmit={(x) => { x.preventDefault(); if (libelle && e.pret !== false) suivant(); }}>{contenu}</form>;
}
