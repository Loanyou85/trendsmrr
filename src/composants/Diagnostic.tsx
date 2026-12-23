"use client";
import { useEffect, useRef, useState } from "react";
import { clientsPour, nbClients, euros, prixAffiche, recommander, seuilDePerte, type Projet } from "@/lib/calculs";
import { CANAUX, CLE_PROJET, DEJA_TENTE, ESSAIS, ETAPES, FREINS, validerProjet, type Choix } from "@/lib/projet";
import type { Fiche } from "@/lib/strategies";
import { Analyse } from "./Analyse";
import { calme, Lettres } from "./Anime";
import { Construction, type Bloc } from "./Construction";
import { Curseur } from "./Curseur";
import { Fleche, Retour } from "./Icones";
import { Plan } from "./Plan";
import { Roue } from "./Roue";
import { Carrousel, CourbeVive, Discussion, Icone, Methode, Profil, Promesse, Telephone } from "./Scenes";

export type Repere = { nom: string; but: string; repere: string };
export type R = Record<string, string>;
const PALIER = { idee: 0, produit: 1, premiers: 2, croissance: 3 };
const DEPART: R = { etape: "", offre: "", cible: "", frein: "", essais: "", prix: "", clients: "", canal: "", clair: "", moment: "", encaisse: "", semaine: "", heures: "6", objectif: "1500", prenom: "" };
const SORTIE = 190;

const PRIX = [0, 3, 5, 7, 9, 12, 15, 19, 24, 29, 35, 39, 45, 49, 59, 69, 79, 99, 129, 149, 199, 249, 299, 399, 499, 799, 999];
const CLIENTS = { premiers: Array.from({ length: 30 }, (_, i) => i + 1), croissance: [...Array.from({ length: 27 }, (_, i) => 30 + i * 10), 350, 400, 500, 750, 1000, 1500, 2000, 5000] };
const RYTHMES = [[4, "Tranquille", "Une seule action par semaine, bien choisie."], [12, "Régulier", "De quoi lancer une stratégie par semaine."], [25, "Soutenu", "De quoi mener une stratégie et préparer la suivante."], [41, "À fond", "C'est un vrai temps plein. Ton plan suit."]] as const;
const NIVEAUX = [[1000, "Premier palier"], [3000, "Un vrai revenu"], [7000, "Ambitieux"], [Infinity, "Très ambitieux"]] as const;
const A_L_AISE: Record<string, string> = { ecrit: "Tu es à l'aise pour écrire", video: "Tu es à l'aise pour filmer", direct: "Tu es à l'aise pour discuter", produit: "Tu sais construire" };

type Pas = "etape" | "offre" | "frein" | "essais" | "prix" | "clients" | "canal" | "prenom" | "analyse" | "profil" | "methode" | "idee1" | "idee2" | "idee3" | "annonce" | "heures" | "objectif" | "courbe" | "telephone" | "etapes" | "constat" | "promesse" | "discussion" | "construction";
const parcours = (r: R): Pas[] => ["etape", "offre", "frein", "essais", ...(r.etape === "idee" ? [] : ["prix" as const]), ...(r.etape === "premiers" || r.etape === "croissance" ? ["clients" as const] : []),
  "canal", "prenom", "analyse", "profil", "methode", "idee1", "idee2", "idee3", "annonce", "heures", "objectif", "courbe", "telephone", "etapes", "constat", "promesse", "discussion", "construction"];

function Options({ nom, liste, r, change, plusieurs }: { nom: string; liste: Choix; r: R; change: (k: string, v: string) => void; plusieurs?: boolean }) {
  const pris = r[nom].split(",").filter(Boolean);
  const basculer = (v: string) => {
    if (!plusieurs) return change(nom, v);
    const sans = pris.filter((x) => x !== v && x !== "rien");
    change(nom, v === "rien" ? "rien" : (pris.includes(v) ? sans : [...sans, v]).join(","));
  };
  return (
    <fieldset className="choix">
      <legend className="saut">{plusieurs ? "Plusieurs réponses possibles" : "Une seule réponse"}</legend>
      {liste.map((c) => {
        const actif = pris.includes(c.v);
        return <div key={c.v}>
          <label><input type={plusieurs ? "checkbox" : "radio"} name={nom} checked={actif} onChange={() => basculer(c.v)} />{c.t}</label>
          {actif && c.r && <p role="status" className="replique"><span>{c.r}</span></p>}
        </div>;
      })}
    </fieldset>
  );
}

export function Diagnostic({ catalogue, paliers }: { catalogue: Fiche[]; paliers: Repere[] }) {
  const [n, setN] = useState(0);
  const [r, setR] = useState(DEPART);
  const [plan, setPlan] = useState<Projet | null>(null);
  const [sort, setSort] = useState(false);
  const [libre, setLibre] = useState(false);
  const titre = useRef<HTMLHeadingElement>(null);
  const premier = useRef(true);
  const change = (k: string, v: string) => setR((x) => ({ ...x, [k]: v }));
  const liste = parcours(r), pas = liste[n];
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
  function terminer() {
    const p = validerProjet(r);
    if (!p) return setN(0);
    try { localStorage.setItem(CLE_PROJET, JSON.stringify({ ...p, prenom: r.prenom.trim() })); } catch { /* navigation privée */ }
    changer(() => setPlan(p));
  }
  const suivant = () => changer(() => setN(n + 1));

  const nom = r.prenom.trim();
  if (plan) return <Plan catalogue={catalogue} palier={paliers[PALIER[plan.etape]]} p={plan} r={r} titre={titre} recommencer={() => { setPlan(null); setN(0); }} />;

  const prix = Number(r.prix) || 19, clients = Number(r.clients) || 0, objectif = Number(r.objectif), heures = Number(r.heures);
  const frein = FREINS.find((f) => f.v === r.frein), canal = CANAUX.find((c) => c.v === r.canal);
  const essais = r.essais.split(",").filter((e) => e && e !== "rien");
  const faites = essais.map((e) => DEJA_TENTE[e]).filter(Boolean);
  const palier = paliers[PALIER[(r.etape || "idee") as keyof typeof PALIER]];
  const projet = validerProjet(r);
  const choisies = projet ? recommander(projet, catalogue, faites) : [];
  const total = clientsPour(objectif, prix)!;
  const rythme = RYTHMES.find(([m]) => heures < m)!, niveau = NIVEAUX.find(([m]) => objectif <= m)!;
  const test = Math.round(prix * 1.3);

  const blocs: Bloc[] = [
    { pense: "Je relis tes réponses…", encours: "J'écris ton point de départ", fait: "Tes réponses sont relues", lignes: [["produit :", r.offre], ["client :", r.cible], ["objectif :", `${euros(objectif)} par mois`]] },
    { pense: `Je compare les ${catalogue.length} stratégies…`, encours: "Je choisis tes stratégies", fait: "Tes trois stratégies sont choisies", lignes: choisies.map((s, i) => [`${i + 1} :`, s.titre]) },
    { pense: "Je prépare ta page de vente…", encours: "J'écris ton prompt", fait: "Ton prompt est écrit", lignes: [["page :", "une promesse, une preuve, un bouton"], ["prix :", Number(r.prix) ? `${prixAffiche(prix)} par mois` : "à confirmer avec toi"]] },
    { pense: "Je teste un prix plus haut…", encours: "Je calcule ton prochain prix", fait: "Ton prochain prix est calculé", lignes: [["aujourd'hui :", prixAffiche(prix)], ["à tester :", prixAffiche(test)], ["ventes que tu peux perdre :", `${Math.floor(seuilDePerte(prix, test) * 100)}\u00a0% au plus`]] },
    { pense: "Je découpe ton objectif…", encours: "Je trace ton chemin", fait: "Ton chemin est tracé", lignes: [["départ :", nbClients(clients)], ["arrivée :", `${nbClients(total)} à ${prixAffiche(prix)}`]] },
  ];

  const messages = [{ t: `Ton point de départ : ${palier.nom.toLowerCase()}.` }, { t: `Je te trouve la stratégie à lancer d'abord, puis le chemin jusqu'à ${euros(objectif)} par mois.` }, { moi: true, t: "Et moi, je fais quoi ?" }, { t: "Tu lances la première action. Une seule." }];

  type Ecran = { t: string; sous?: string; centre?: boolean; corps?: React.ReactNode; bouton?: string | null; pret?: boolean; court?: boolean };
  const ecrans: Record<Pas, () => Ecran> = {
    etape: () => ({ t: "Tu pars d'où ?", corps: <Options nom="etape" liste={ETAPES} r={r} change={(k, v) => setR((x) => ({ ...x, [k]: v, clients: v === "premiers" ? "5" : v === "croissance" ? "50" : "", prix: v === "idee" ? "" : x.prix || "19" }))} />, pret: Boolean(r.etape) }),
    offre: () => ({ t: "Tu vends quoi, et à qui ?", pret: Boolean(r.offre.trim() && r.cible.trim()), corps: <div className="pile">
      <label className="champ"><span>Je vends</span><input maxLength={300} value={r.offre} onChange={(e) => change("offre", e.target.value)} placeholder="Un outil de devis" /></label>
      <label className="champ"><span>À</span><input maxLength={300} value={r.cible} onChange={(e) => change("cible", e.target.value)} placeholder="Des électriciens indépendants" /></label>
      <p className="doux petit">Pas d&apos;idée ? Écris un problème que tu connais bien et le métier qui le vit.</p></div> }),
    frein: () => ({ t: "Où est-ce que tu perds tes clients ?", corps: <Options nom="frein" liste={FREINS} r={r} change={change} />, pret: Boolean(r.frein) }),
    essais: () => ({ t: "Tu as déjà essayé quoi pour vendre ?", corps: <Options nom="essais" liste={ESSAIS} r={r} change={change} plusieurs />, pret: Boolean(r.essais) }),
    prix: () => ({ t: "Tu vends à combien par mois ?", corps: <Roue nom="Prix par mois" valeurs={PRIX} valeur={Number(r.prix)} unite="€" change={(v) => change("prix", String(v))} />, bouton: "Valider" }),
    clients: () => ({ t: "Tu as combien de clients qui paient ?", corps: <Roue nom="Clients payants" valeurs={r.etape === "croissance" ? CLIENTS.croissance : CLIENTS.premiers} valeur={clients} unite={clients > 1 ? "clients" : "client"} change={(v) => change("clients", String(v))} />, bouton: "Valider" }),
    canal: () => ({ t: "Tu es plus à l'aise pour faire quoi ?", corps: <Options nom="canal" liste={CANAUX} r={r} change={change} />, pret: Boolean(r.canal) }),
    prenom: () => ({ t: "Au fait, ton prénom ?", pret: Boolean(nom), corps: <label className="champ"><span className="saut">Prénom</span><input autoComplete="given-name" maxLength={40} value={r.prenom} onChange={(e) => change("prenom", e.target.value)} placeholder="Ton prénom" /></label> }),
    analyse: () => ({ t: "On regarde où ça coince", sous: `${nom}, tes réponses passent une par une.`, centre: true, bouton: null, corps: <Analyse change={change} fini={suivant} /> }),
    profil: () => ({ t: `${nom}, voilà ton profil`, bouton: "Voir ce qui bloque", corps: <Profil
      atouts={[[A_L_AISE[r.canal], canal?.r ?? ""], ["Tu sais à qui tu vends", r.cible], essais.length ? ["Tu as déjà essayé", "On ne te repropose pas ce que tu as déjà tenté."] : ["Tu pars d'une page blanche", "Aucune mauvaise piste à défaire."]]}
      freins={[[frein?.t ?? "", frein?.r ?? ""], ...(r.clair === "oui" ? [] : [["Pas d'action claire pour demain", "Ton plan t'en donnera une seule à la fois."] as [string, string]]), Number(r.prix) ? [`Ton prix : ${prixAffiche(prix)} par mois`, `Il faut ${nbClients(clientsPour(1000, prix)!)} pour chaque tranche de 1 000 €.`] : ["Ton prix n'est pas encore fixé", "On part sur 19 € par mois pour les calculs."]]} /> }),
    methode: () => ({ t: "Tu n'as pas besoin de travailler plus.", sous: "Il faut débloquer une seule chose à la fois.", centre: true, corps: <Methode haut={euros(Number(r.prix) * clients)} legende="par mois aujourd'hui" pastille={frein?.t ?? ""} bas="Tes prochaines ventes" fin="de l'autre côté de ce blocage" /> }),
    idee1: () => ({ t: "Tes clients parlent déjà. Va les lire.", centre: true, court: true, bouton: "Suivant", corps: <><Icone nom="parole" /><p>Leurs questions sont en ligne : forums, avis, commentaires. <b>Tes meilleures phrases de vente y sont déjà écrites.</b></p></> }),
    idee2: () => ({ t: "Ton prix travaille même quand tu dors.", centre: true, court: true, bouton: "Suivant", corps: <><Icone nom="prix" /><p>Passer de 19 € à 25 €, avec autant de clients, <b>c&apos;est 31 % de revenu en plus</b> sans une seule visite de plus.</p></> }),
    idee3: () => ({ t: "Un client qui reste, c'est une vente chaque mois.", centre: true, court: true, bouton: "Suivant", corps: <><Icone nom="boucle" /><p>Le premier mois paie ton effort. <b>Les suivants s&apos;ajoutent tout seuls.</b></p></> }),
    annonce: () => ({ t: "Pour finir, parlons de ce que tu veux.", centre: true, court: true, bouton: "Allons-y" }),
    heures: () => ({ t: "Tu y mets combien de temps par semaine ?", corps: <div className="curseur"><div key={rythme[1]} className="niveau"><strong className="grand">{rythme[1]}</strong><p>{rythme[2]}</p></div>
      <Curseur nom="Heures par semaine" min={1} max={40} valeur={heures} texte={`${heures} h`} change={(v) => change("heures", String(v))} bornes={["1 h", "40 h"]} /></div> }),
    objectif: () => ({ t: "Tu veux gagner combien par mois avec ?", corps: <div className="curseur"><div className="niveau"><strong className="grand nombre">{euros(objectif)}</strong><span key={niveau[1]} className="insigne">{niveau[1]}</span></div>
      <Curseur muet nom="Revenu mensuel visé" min={100} max={10000} pas={100} valeur={objectif} texte={euros(objectif)} change={(v) => change("objectif", String(v))} bornes={["100 €", "10 000 €"]} />
      <p>À {prixAffiche(prix)} par mois, ça fait <span className="cle">{nbClients(total)}</span>.</p></div> }),
    courbe: () => ({ t: "Même effort, meilleur prix. Regarde l'écart.", corps: <><CourbeVive prix={prix} nouveaux={5} /><p className="doux petit">Simulation à {prixAffiche(prix)} de départ, 5 nouveaux clients et 6 % de départs par mois, hausses de 25 % pour les nouveaux clients. C&apos;est un calcul, pas une promesse.</p></> }),
    telephone: () => ({ t: "Fini le « je fais quoi aujourd'hui ? »", corps: <Telephone moment={r.moment} objectif={euros(objectif)} taches={choisies.slice(0, 2).map((s) => [s.titre, `${s.heures} h, message prêt à copier`])} /> }),
    etapes: () => ({ t: "Cinq étapes. Une seule à la fois.", corps: <Carrousel cartes={paliers} /> }),
    constat: () => ({ t: "", centre: true, pret: libre, corps: <h1 ref={titre} tabIndex={-1} className="constat"><small>Ce qu&apos;il te manque,</small><span>ce n&apos;est pas du courage,</span><span>c&apos;est <em>le bon ordre.</em></span></h1> }),
    promesse: () => ({ t: "Prends-toi au mot.", bouton: null, corps: <Promesse nom={nom} phrase="Je lance une action avant d'ajouter une fonctionnalité." fini={suivant} /> }),
    discussion: () => ({ t: `À nous deux, ${nom}.`, bouton: "Construire mon plan", pret: libre, corps: <Discussion messages={messages} fini={() => setLibre(true)} /> }),
    construction: () => ({ t: `${nom}, ton plan s'écrit.`, bouton: null, corps: <Construction blocs={blocs} change={change} fini={terminer} etapes={[["Ta première action", choisies[0]?.titre ?? ""], ["Ta page de vente", "Le prompt est prêt à coller"], ["Ton prochain prix", `${prixAffiche(test)} à tester`], [`${euros(objectif)} par mois`, `${nbClients(total)}, étape par étape`]]} /> }),
  };
  const e = ecrans[pas]();
  const libelle = e.bouton === undefined ? "Continuer" : e.bouton;
  return (
    <form className={`etape${sort ? " sort" : ""}${e.centre ? " centree" : ""}${e.court ? " courte" : ""}`} onSubmit={(x) => { x.preventDefault(); if (libelle && e.pret !== false) suivant(); }}>
      <div className="avancee">
        <button type="button" aria-label="Écran précédent" onClick={() => changer(() => setN(liste[n - 1] === "analyse" ? n - 2 : n - 1))} disabled={n === 0 || pas === "analyse" || pas === "construction"}><Retour /></button>
        <div role="progressbar" aria-label="Avancement" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(((n + 1) / liste.length) * 100)}><i style={{ width: `${((n + 1) / liste.length) * 100}%` }} /></div>
      </div>
      <div className="ecran" key={pas} data-pas={pas}>
        {e.t && <h1 ref={titre} tabIndex={-1}><Lettres>{e.t}</Lettres></h1>}
        {e.sous && <p className="doux sous">{e.sous}</p>}
        {e.corps && <div className="corps">{e.corps}</div>}
      </div>
      {libelle && <button className="bouton blanc large" disabled={e.pret === false}>{libelle} <Fleche /></button>}
    </form>
  );
}
