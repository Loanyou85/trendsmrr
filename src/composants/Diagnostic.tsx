"use client";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { clientsPour, euros, nbClients } from "@/lib/calculs";
import { PARCOURS, type Pas } from "@/lib/mesures";
import { noter } from "@/lib/noter";
import { CLE_PROJET, clientsDe, HEURES, OUTILS, PASSIONS, STYLES, type Choix } from "@/lib/projet";
import { supabaseNavigateur } from "@/lib/supabase/navigateur";
import { calme, Lettres } from "./Anime";
import { Connexion } from "./Connexion";
import { Construction, type Bloc } from "./Construction";
import { Fleche, Retour } from "./Icones";
import { montant, Objectif } from "./Objectif";

type R = Record<"passion" | "client" | "heures" | "outil" | "style" | "visee", string>;
const DEPART: R = { passion: "", client: "", heures: "", outil: "", style: "", visee: "50" };
const SORTIE = 190, PRIX = 19;
const de = (c: Choix, v: string) => c.find((x) => x.v === v)?.t ?? "";

function Options({ nom, liste, valeur, change }: { nom: string; liste: Choix; valeur: string; change: (v: string) => void }) {
  return (
    <fieldset className="choix">
      <legend className="saut">Une seule réponse</legend>
      {liste.map((c) => <div key={c.v}>
        <label><input type="radio" name={nom} checked={valeur === c.v} onChange={() => change(c.v)} />{c.t}</label>
        {c.v === valeur && <p role="status" className="replique"><span>{c.r}</span></p>}
      </div>)}
    </fieldset>
  );
}

/** Six questions, et chacune sert : trois choisissent l'idée, deux entrent dans le prompt, la dernière trace le chemin. */
export function Diagnostic() {
  const router = useRouter();
  const [n, setN] = useState(0);
  const [r, setR] = useState(DEPART);
  const [sort, setSort] = useState(false);
  const [connecte, setConnecte] = useState(false);
  const titre = useRef<HTMLHeadingElement>(null);
  const premier = useRef(true);
  const pas: Pas = PARCOURS[n], objectif = montant(Number(r.visee));
  // Un autre univers a d'autres clients : la réponse suivante repart de zéro.
  const change = (k: keyof R, v: string) => setR((x) => ({ ...x, [k]: v, ...(k === "passion" && v !== x.passion ? { client: "" } : {}) }));
  useEffect(() => { void supabaseNavigateur().auth.getSession().then(({ data }) => { if (data.session) setConnecte(true); }).catch(() => {}); }, []);
  useEffect(() => {
    if (premier.current) { premier.current = false; return; }
    window.scrollTo(0, 0);
    titre.current?.focus({ preventScroll: true });
  }, [n]);
  useEffect(() => { noter(`ecran:${pas}`); }, [pas]);

  /** L'écran entier part dans le flou, puis le suivant se met en place. */
  function aller(vers: number) {
    if (sort) return;
    if (calme()) return setN(vers);
    setSort(true);
    setTimeout(() => { setN(vers); setSort(false); }, SORTIE);
  }
  const suivant = () => aller(n + 1);
  function construit() {
    const { visee: _, ...reponses } = r;
    try { localStorage.setItem(CLE_PROJET, JSON.stringify({ ...reponses, objectif })); } catch { /* navigation privée */ }
    if (connecte) router.push("/tarifs"); else suivant();
  }

  const passion = PASSIONS.find((p) => p.v === r.passion), clients = clientsDe(r.passion), vise = Number(r.client) ? de(clients, r.client).toLowerCase() : "à choisir parmi trois";
  const total = clientsPour(objectif, PRIX)!;
  const blocs: Bloc[] = [
    { pense: "Je relis tes réponses…", encours: "Je choisis tes 3 idées", fait: "Tes 3 idées sont choisies", lignes: [["univers :", (passion?.t ?? "").toLowerCase()], ["clients :", vise], ["temps :", `${de(HEURES, r.heures).toLowerCase()} par semaine`]] },
    { pense: "Je prépare le prompt de ton SaaS…", encours: "Je règle le prompt", fait: "Le prompt de ton SaaS est réglé", lignes: [["outil :", r.outil === "aucun" || r.outil === "autre" ? "tous les outils d'IA" : de(OUTILS, r.outil)], ["style :", de(STYLES, r.style).toLowerCase()], ["paiement :", "abonnement par carte"]] },
    { pense: "Je trace le chemin jusqu'à ton objectif…", encours: "Je trace ton chemin", fait: "Ton chemin est tracé", lignes: [["où les trouver :", passion?.lieux ?? ""], ["arrivée :", `${euros(objectif)} par mois`], ["soit :", `${nbClients(total)} à ${PRIX} €`]] },
  ];
  const qcm = (t: string, k: keyof R, liste: Choix) => ({ t, corps: <Options key={k} nom={k} liste={liste} valeur={r[k]} change={(v) => change(k, v)} />, pret: Boolean(r[k]) });
  const ecrans: Record<Pas, () => { t: string; sous?: string; corps: React.ReactNode; pret?: boolean; nu?: boolean }> = {
    passion: () => qcm("Ton SaaS, dans quel univers ?", "passion", PASSIONS),
    client: () => qcm("Tu veux le vendre à qui ?", "client", clients),
    heures: () => qcm("Tu peux y passer combien de temps par semaine ?", "heures", HEURES),
    outil: () => qcm("Quelle IA va le construire ?", "outil", OUTILS),
    style: () => qcm("Ton app, tu la vois comment ?", "style", STYLES),
    objectif: () => ({ t: "Tu veux gagner combien par mois ?", corps: <Objectif p={Number(r.visee)} change={(v) => change("visee", String(v))} /> }),
    construction: () => ({ t: "Ton plan s'écrit.", nu: true, corps: <Construction blocs={blocs} fini={construit} etapes={[["Ton idée", Number(r.client) ? `3 SaaS, dont un pour ${vise}` : "3 SaaS choisis avec tes réponses"], ["Ton SaaS", "Le prompt qui le crée de zéro"], ["Tes premiers clients", "Où les trouver et quoi leur écrire"], [`${euros(objectif)} par mois`, "Le chemin, étape par étape"]]} /> }),
    compte: () => ({ t: "Où est-ce qu'on garde ton plan ?", sous: "Un code par e-mail, pas de mot de passe.", nu: true, corps: <Connexion suite="/tarifs" origine="diagnostic" fini={() => window.location.assign("/tarifs")} /> }),
  };
  const e = ecrans[pas]();
  const contenu = <>
    <div className="avancee">
      <button type="button" aria-label="Écran précédent" onClick={() => aller(n - 1)} disabled={n === 0 || pas === "construction" || pas === "compte"}><Retour /></button>
      <div role="progressbar" aria-label="Avancement" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(((n + 1) / PARCOURS.length) * 100)}><i style={{ width: `${((n + 1) / PARCOURS.length) * 100}%` }} /></div>
    </div>
    <div className="ecran" key={pas} data-pas={pas}>
      <h1 ref={titre} tabIndex={-1}><Lettres>{e.t}</Lettres></h1>
      {e.sous && <p className="doux sous">{e.sous}</p>}
      <div className="corps">{e.corps}</div>
    </div>
    {!e.nu && <div className="bas-etape"><button className="bouton blanc large" disabled={e.pret === false}>Continuer <Fleche /></button></div>}
    {pas === "compte" && <div className="bas-etape"><button type="button" className="lien-nu" onClick={() => router.push("/tarifs")}>Plus tard</button></div>}
  </>;
  const classe = `etape${sort ? " sort" : ""}`;
  // La connexion a son propre formulaire : on n'en imbrique pas deux.
  return pas === "compte" ? <div className={classe}>{contenu}</div> : <form className={classe} onSubmit={(x) => { x.preventDefault(); if (!e.nu && e.pret !== false) suivant(); }}>{contenu}</form>;
}
