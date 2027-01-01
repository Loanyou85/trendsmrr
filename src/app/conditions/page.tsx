import type { Metadata } from "next";
import { coach } from "@/lib/coach";
import { Page } from "@/composants/Cadre";
import { Contact } from "@/composants/Contact";
import { prixAffiche } from "@/lib/calculs";
import { vendeur } from "@/lib/editeur";
import { MENTION_TVA, OFFRES, prixDe } from "@/lib/tarifs";
export const metadata: Metadata = { title: "Conditions de vente" };
export default async function P() {
  const [v, { ouvert }] = await Promise.all([vendeur(), coach()]);
  return <Page><article className="cadre section article"><h1 className="moyen">Conditions de vente</h1>
    <section><h2>Le vendeur</h2><p>{v.nom}, {v.adresse}. Contact : <Contact /></p></section>
    <section><h2>Le service</h2><p>TrendsMRR donne accès à un connecteur pour Claude, à des idées de SaaS, à une construction guidée, à des stratégies marketing, à un parcours et à un assistant qui utilise l&apos;intelligence artificielle. Claude est édité par Anthropic : son compte et son abonnement ne sont pas compris, tout comme GitHub, Vercel, Supabase et Stripe. C&apos;est Claude, dans ton compte, qui écrit le code et agit sur tes outils avec ton accord. Le SaaS créé est à toi. Le service ne promet aucun revenu. Les réponses de l&apos;assistant peuvent contenir des erreurs : vérifie-les avant de décider.</p></section>
    <section><h2>Les prix</h2><ul className="liste">{OFFRES.map((o) => <li key={o.id}>{o.nom} : {prixAffiche(prixDe(o)!)}, débités en une fois, {o.periode}</li>)}</ul><p>{MENTION_TVA}. L&apos;abonnement se renouvelle pour la même durée jusqu&apos;à résiliation. {ouvert && <>L&apos;abonnement comprend 250 messages au coach par mois. Les messages inclus non utilisés ne se reportent pas.</>}</p></section>
    <section><h2>Résilier</h2><p>Tu résilies en ligne depuis ton compte, sans motif et sans frais. L&apos;accès reste ouvert jusqu&apos;à la fin de la période payée. Pour l&apos;abonnement de 12 mois, un e-mail te prévient avant le renouvellement.</p></section>
    <section><h2>Changer d&apos;avis sous 14 jours</h2><p>Si tu achètes en tant que consommateur, tu peux te rétracter dans les 14 jours qui suivent l&apos;achat, sans donner de raison. Écris à <Contact /> avec l&apos;adresse e-mail de ton compte. Le remboursement arrive sur le moyen de paiement utilisé, sous 14 jours.</p></section>
    <section><h2>En cas de désaccord</h2><p>Écris-nous d&apos;abord. Sans solution, un consommateur peut saisir gratuitement un médiateur de la consommation. Ses coordonnées seront ajoutées ici. Le droit français s&apos;applique.</p></section>
  </article></Page>;
}
