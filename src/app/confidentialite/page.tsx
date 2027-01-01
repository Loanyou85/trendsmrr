import type { Metadata } from "next";
import { Page } from "@/composants/Cadre";
import { Contact } from "@/composants/Contact";
import { Refus } from "@/composants/Mesure";
import { vendeur } from "@/lib/editeur";
export const metadata: Metadata = { title: "Confidentialité" };
export default async function P() {
  const v = await vendeur();
  return <Page><article className="cadre section article"><h1 className="moyen">Confidentialité</h1>
    <section><h2>Ce que l&apos;on garde</h2><ul className="liste"><li>Ton e-mail, pour te connecter</li><li>Tes réponses, ton idée, tes étapes et les chiffres que Claude note à ta demande</li><li>Avec l&apos;offre Max : les SaaS analysés par Claude et ton plan de vidéos</li><li>La date et le nom de chaque connexion de Claude. Ses clés sont gardées sous une forme illisible</li><li>Tes échanges avec le coach</li><li>L&apos;état de ton abonnement. Ta carte est traitée par Stripe, on ne la voit jamais</li><li>Ton adresse IP pendant un à deux jours environ, pour bloquer les envois abusifs de codes</li></ul><p>Avant la création du compte, tes réponses restent dans ton navigateur. TrendsMRR ne reçoit pas tes conversations avec Claude : seulement ce que Claude envoie pour ton projet. Tu coupes l&apos;accès depuis ton espace, à tout moment.</p></section>
    <section><h2>Pourquoi</h2><p>Pour fournir le service que tu demandes, le protéger des abus et respecter les obligations comptables. Responsable : {v.nom}. Contact : <Contact /></p></section>
    <section><h2>Qui y a accès</h2><p>L&apos;éditeur du site et ses prestataires : Supabase (base de données, Irlande), Vercel (hébergement), Resend (e-mails), Stripe (paiement) et Anthropic (réponses du coach). Certains sont aux États-Unis. Rien n&apos;est vendu.</p></section>
    <section><h2>Cookies</h2><p>Un seul usage : te garder connecté. Aucun cookie publicitaire ni de mesure d&apos;audience.</p></section>
    <section><h2>Mesure des visites</h2><p>On compte les pages et les écrans ouverts pour savoir où le site bloque. Chaque onglet reçoit un numéro au hasard, effacé à sa fermeture. On garde l&apos;écran vu, l&apos;heure, le type d&apos;appareil et le site d&apos;où tu viens, pendant 13 mois environ. Ton e-mail et ton adresse IP ne sont pas enregistrés avec ces chiffres, et rien n&apos;est partagé avec un service de publicité. L&apos;éditeur reçoit une notification quand une visite commence, sans savoir qui tu es.</p><Refus /></section>
    <section><h2>Tes droits</h2><p>Tu peux supprimer ton compte et ses données depuis ton espace. Tu peux aussi demander une copie, une correction ou une limitation en écrivant à l&apos;adresse ci-dessus. Les factures sont conservées dix ans par obligation légale. En cas de problème, tu peux saisir la CNIL.</p></section>
  </article></Page>;
}
