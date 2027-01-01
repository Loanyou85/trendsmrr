import type { ReactNode } from "react";
import { ADRESSE_MCP } from "@/lib/site";
import { PHRASE } from "@/lib/site";
import { MaPhrase } from "./Branchement";
import { Copier } from "./Copier";

const Lien = ({ href, children }: { href: string; children: ReactNode }) => <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>;
const CONNECTEURS = "https://claude.ai/customize/connectors";
/** Brancher TrendsMRR, clic par clic. Un visiteur crée son compte en chemin. */
export function Guide({ visiteur }: { visiteur?: boolean }) {
  return <ol className="guide">
    <li><h3>Ouvre les connecteurs de Claude</h3><p>C&apos;est plus simple depuis un ordinateur. Connecte-toi à ton compte Claude si on te le demande.</p><div><a className="bouton" href={CONNECTEURS} target="_blank" rel="noopener noreferrer">Ouvrir les connecteurs</a></div></li>
    <li><h3>Ajoute TrendsMRR</h3><p>Clique sur « Ajouter » (« + Add »), puis « Ajouter un connecteur personnalisé » (« Add custom connector »). Colle cette adresse, puis clique sur « Continuer » et « Ajouter ».</p><div className="adresse"><code>{ADRESSE_MCP}</code><Copier texte={ADRESSE_MCP} libelle="Copier l'adresse" /></div></li>
    <li><h3>Clique sur « Connecter »</h3><p>Une page TrendsMRR s&apos;ouvre. {visiteur && "Entre ton e-mail, recopie le code reçu : ton compte est créé. "}Clique sur « Autoriser », et c&apos;est branché.</p></li>
    <li><h3>Écris ta première phrase</h3><p>Dans une nouvelle conversation, vérifie que TrendsMRR est activé avec le bouton « + », puis « Connecteurs ».</p>{visiteur ? <><p className="modele">{PHRASE}</p><Copier texte={PHRASE} libelle="Copier la phrase" /><p>Claude te présente les offres, tu choisis la tienne, et il commence.</p></> : <MaPhrase />}</li>
  </ol>;
}
/** Les outils dont Claude se sert pour construire et mettre en ligne. */
export function Outils() {
  return <ul className="branchements">
    <li><h3>GitHub <small>pour garder le code</small></h3><p>Crée un compte sur <Lien href="https://github.com/signup">github.com</Lien>. Ouvre ensuite <Lien href="https://claude.ai/code">claude.ai/code</Lien>, et accepte quand Claude te propose de connecter GitHub. C&apos;est là que Claude construit, et il faut un abonnement Claude.</p></li>
    <li><h3>Vercel <small>pour mettre en ligne</small></h3><p>Crée un compte sur <Lien href="https://vercel.com/signup">vercel.com</Lien> en choisissant « Continuer avec GitHub ». Dans <Lien href={CONNECTEURS}>les connecteurs de Claude</Lien>, cherche « Vercel » et clique sur « Connecter ». Donne l&apos;accès à tous tes projets, sinon Claude ne verra pas le nouveau.</p></li>
    <li><h3>Supabase <small>pour les comptes et les données</small></h3><p>Crée un compte sur <Lien href="https://supabase.com/dashboard/sign-up">supabase.com</Lien>, puis connecte « Supabase » de la même façon.</p></li>
    <li><h3>Stripe <small>pour encaisser</small></h3><p>Tu peux attendre l&apos;étape du paiement. Crée un compte sur <Lien href="https://dashboard.stripe.com/register">stripe.com</Lien>, puis connecte « Stripe ». Claude commence toujours en mode test.</p></li>
  </ul>;
}
