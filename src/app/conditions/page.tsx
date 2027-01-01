import type { Metadata } from "next";
import { coach } from "@/lib/coach";
import { Page } from "@/composants/Cadre";
import { Contact } from "@/composants/Contact";
import { prixAffiche } from "@/lib/calculs";
import { vendeur } from "@/lib/editeur";
import { FORFAITS, nbSaas } from "@/lib/offres";
import { MENTION_TVA } from "@/lib/tarifs";
export const metadata: Metadata = { title: "Conditions de vente" };
export default async function P() {
  const [v, { ouvert }] = await Promise.all([vendeur(), coach()]);
  return <Page><article className="cadre section article"><h1 className="moyen">Conditions de vente</h1>
    <section><h2>Le vendeur</h2><p>{v.nom}, {v.adresse}. Contact : <Contact /></p></section>
    <section><h2>Le service</h2><p>TrendsMRR donne accès à un connecteur pour Claude, à des idées de SaaS, à une construction guidée, à des stratégies marketing, à un parcours et, avec l&apos;offre Max, à des méthodes d&apos;analyse et de contenu. C&apos;est Claude qui cherche les informations sur le web : certaines peuvent manquer ou être inexactes. Claude est édité par Anthropic : son compte et son abonnement ne sont pas compris, tout comme GitHub, Vercel, Supabase et Stripe. C&apos;est Claude, dans ton compte, qui écrit le code et agit sur tes outils avec ton accord. Le SaaS créé est à toi. Le service ne promet aucun revenu. Les réponses de l&apos;assistant peuvent contenir des erreurs : vérifie-les avant de décider.</p></section>
    <section><h2>Les prix</h2><ul className="liste">{FORFAITS.map((o) => <li key={o.id}>{o.nom} ({nbSaas(o)}) : {prixAffiche(o.mois)} par mois, ou {prixAffiche(o.an)} par an débités en une fois</li>)}</ul><p>Le contenu de chaque offre est affiché sur la page des offres. Brancher le connecteur à Claude ne déclenche aucun paiement ; s&apos;en servir demande une offre active. Tu peux changer d&apos;offre en ligne : le montant exact s&apos;affiche avant de valider.</p><p>{MENTION_TVA}. L&apos;abonnement se renouvelle pour la même durée jusqu&apos;à résiliation. {ouvert && <>L&apos;abonnement comprend 250 messages au coach par mois. Les messages inclus non utilisés ne se reportent pas.</>}</p></section>
    <section><h2>Résilier</h2><p>Tu résilies en ligne depuis ton compte, sans motif et sans frais. L&apos;accès reste ouvert jusqu&apos;à la fin de la période payée. Pour un abonnement à l&apos;année, un e-mail te prévient avant le renouvellement.</p></section>
    <section><h2>Changer d&apos;avis sous 14 jours</h2><p>Si tu achètes en tant que consommateur, tu peux te rétracter dans les 14 jours qui suivent l&apos;achat, sans donner de raison. Écris à <Contact /> avec l&apos;adresse e-mail de ton compte. Le remboursement arrive sur le moyen de paiement utilisé, sous 14 jours.</p></section>
    <section><h2>En cas de désaccord</h2><p>Écris-nous d&apos;abord. Sans solution, un consommateur peut saisir gratuitement un médiateur de la consommation. Ses coordonnées seront ajoutées ici. Le droit français s&apos;applique.</p></section>
  </article></Page>;
}
