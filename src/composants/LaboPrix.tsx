"use client";
import { useState } from "react";
import { clientsPour, euros, prixAffiche, seuilDePerte } from "@/lib/calculs";
import { Copier } from "./Copier";
export function LaboPrix({ prix, clients, objectif, offre }: { prix: number; clients: number; objectif: number; offre: string }) {
  const [v, setV] = useState({ ancien: String(prix || 19), nouveau: String(Math.round((prix || 19) * 1.3)), clients: String(clients) });
  const [a, n, c] = [Number(v.ancien), Number(v.nouveau), Math.max(0, Math.floor(Number(v.clients) || 0))];
  const ok = a > 0 && n > a;
  const seuil = seuilDePerte(a, n);
  const perdables = Math.floor(c * seuil + 1e-9);
  const annonce = `Bonjour [prénom],\n\nLe ${"[date]"}, ${offre} passe de ${prixAffiche(a)} à ${prixAffiche(n)} par mois.\n\nLa raison : [ce que tu as ajouté ou amélioré depuis son inscription].\n\nTon tarif actuel reste le même jusqu'à cette date. Si le nouveau prix ne te convient pas, tu peux arrêter en ligne avant, sans frais. Et si tu as une question, réponds à cet e-mail : je lis tout.`;
  const champ = (k: keyof typeof v, nom: string, pas = "0.01") => <label className="champ"><span>{nom}</span><input type="number" min={0} step={pas} inputMode="decimal" value={v[k]} onChange={(e) => setV({ ...v, [k]: e.target.value })} /></label>;
  return <>
    <section className="bloc"><div className="grille-champs">{champ("ancien", "Prix actuel (€ par mois)")}{champ("nouveau", "Prix envisagé (€ par mois)")}{champ("clients", "Clients payants", "1")}</div></section>
    {!ok ? <p className="info">Entre un prix envisagé plus haut que ton prix actuel.</p> : <>
      <section className="bloc fort" aria-live="polite"><h2>Tu peux perdre {Math.floor(seuil * 100)}&nbsp;% de tes ventes</h2><p>En dessous de ce seuil, tu gagnes au moins autant qu&apos;avant.{c > 0 && ` Sur ${c} clients, ça fait ${perdables}.`}</p></section>
      <section className="bloc"><h2>Pour atteindre {euros(objectif)} par mois</h2><p>{clientsPour(objectif, a)!.toLocaleString("fr-FR")} clients à {prixAffiche(a)}, {clientsPour(objectif, n)!.toLocaleString("fr-FR")} à {prixAffiche(n)}.</p></section>
      <section className="bloc"><h2>L&apos;annonce à envoyer</h2><p>Commence par les nouveaux clients. Envoie ce message aux clients en place seulement quand le nouveau prix a fait ses preuves.</p><p className="modele petit">{annonce}</p><Copier texte={annonce} libelle="Copier l'annonce" /></section>
    </>}
  </>;
}
