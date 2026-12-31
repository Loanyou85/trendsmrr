"use client";
import { useState } from "react";
import type { Extrait } from "@/lib/exemple";
import { Coche } from "./Icones";

export type Montre = { nom: string; pitch: string; cible: string; prix: string; fonctions: string[]; prompt: Extrait; message: string; strategies: number; taches: number };
const VUES = [["idee", "Ton idée"], ["prompt", "Ton prompt"], ["clients", "Tes clients"]] as const;

/** Ce que l'on achète, montré sur un exemple inventé et signalé comme tel. */
export function Exemple({ e }: { e: Montre }) {
  const [vue, setVue] = useState<(typeof VUES)[number][0]>("idee");
  return (
    <section className="exemple" aria-label="Exemple de plan">
      <fieldset><legend className="saut">Voir une partie de l&apos;exemple</legend>
        {VUES.map(([v, t], i) => <label key={v}><input type="radio" name="exemple" checked={v === vue} onChange={() => setVue(v)} /><b aria-hidden="true">{i + 1}</b>{t}</label>)}
      </fieldset>
      <div className="vues" aria-live="polite">
        <div hidden={vue !== "idee"}>
          <p className="etiquette">Exemple d&apos;idée</p>
          <h2>{e.nom}</h2><p>{e.pitch}</p>
          <dl><div><dt>À qui tu le vends</dt><dd>{e.cible}</dd></div><div><dt>Ton prix</dt><dd>{e.prix} par mois</dd></div></dl>
          <ul>{e.fonctions.map((f) => <li key={f}><Coche />{f}</li>)}</ul>
        </div>
        <div hidden={vue !== "prompt"}>
          <p className="etiquette">Exemple de prompt</p>
          <p className="extrait">{e.prompt.debut}</p>
          <p className="reste">{e.prompt.montrees} lignes sur {e.prompt.total}. Tu colles tout dans ton outil d&apos;IA, et il construit ton app.</p>
        </div>
        <div hidden={vue !== "clients"}>
          <p className="etiquette">Exemple de premier message</p>
          <p className="message">{e.message} <span aria-hidden="true">…</span></p>
          <ul><li><Coche />{e.strategies} stratégies, avec quoi faire et quoi écrire</li><li><Coche />{e.taches} tâches dans l&apos;ordre, de la première version aux clients qui restent</li></ul>
        </div>
      </div>
    </section>
  );
}
