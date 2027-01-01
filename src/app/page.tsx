import Link from "next/link";
import { Fil, Monte } from "@/composants/Anime";
import { ACTION, Page } from "@/composants/Cadre";
import { ECRANS_ACCUEIL } from "@/composants/Ecrans";
import { Coche, Envoyer, Plus } from "@/composants/Icones";
import { Symbole } from "@/composants/Symbole";
import { prixAffiche } from "@/lib/calculs";
import { CHANTIER } from "@/lib/chantier";
import { PHRASE } from "@/lib/site";
import { STRATEGIES } from "@/lib/strategies";
import { MENTION_TVA, OFFRES, prixDe } from "@/lib/tarifs";

const PRIX = [...OFFRES].reverse();
const QUESTIONS = [
  ["Il faut savoir coder ?", "Non. Tu parles à Claude avec tes mots, et c'est lui qui écrit le code. TrendsMRR lui dit quoi faire, dans quel ordre, et quand vérifier."],
  ["Et si je n'ai aucune idée ?", "C'est le point de départ. Claude te pose cinq questions, puis te propose trois SaaS avec le client, le problème et un prix de départ."],
  ["Il me faut un abonnement Claude ?", "Pour trouver ton idée, un compte Claude sans abonnement suffit : il accepte un connecteur ajouté à la main. Pour que Claude construise et mette en ligne, il faut un abonnement Claude. Il se paie à part, directement chez Anthropic."],
  ["Il y a d'autres frais ?", "GitHub, Vercel et Supabase te laissent démarrer sans payer, avec des limites. Un nom de domaine se paie à l'année, et Stripe prend une commission sur tes ventes."],
  ["Combien coûte TrendsMRR ?", `${PRIX.map((o) => `${prixAffiche(prixDe(o)!)} pour ${o.nom}`).join(", ")}. Les trois durées ouvrent exactement le même accès. Le paiement est débité en une fois, puis se renouvelle au même prix jusqu'à ce que tu l'arrêtes. ${MENTION_TVA}.`],
  ["Je vais vraiment gagner de l'argent ?", "Personne ne peut le garantir. TrendsMRR te donne une méthode et fait travailler Claude dessus. Le résultat dépend de ton produit, de ton marché et du temps que tu y mets."],
  ["TrendsMRR voit mes conversations ?", "Non. Claude envoie à TrendsMRR seulement ce qui sert à ton projet : tes réponses, ton idée, tes étapes et les chiffres que tu lui demandes de noter. Tu peux couper l'accès quand tu veux."],
  ["Comment j'arrête ?", "Depuis ton compte, en ligne. Tu gardes l'accès jusqu'à la fin de la période déjà payée, et ton SaaS reste à toi."],
];
const POURQUOI: [string, React.ReactNode][] = [
  ["Tu n'as pas d'idée", <>Claude te pose <strong>cinq questions</strong>, puis te propose <strong>trois SaaS</strong>. Pour chacun, tu as <strong>le client, le problème à régler et un prix de départ</strong>.</>],
  ["Tu ne sais pas coder", <>Tu parles <strong>avec tes mots</strong>. <strong>Claude écrit le code</strong>, vérifie que ça marche et <strong>met en ligne</strong>. Tu as une adresse à partager.</>],
  ["Tu ne sais pas vendre", <>Chaque jour, <strong>une seule action</strong> pour trouver des clients, avec <strong>le message déjà préparé</strong>. Tu n&apos;as plus qu&apos;à l&apos;envoyer.</>],
];
const ETAPES: [string, string, string[]][] = [
  ["questions", "Les bonnes questions", ["Ton univers, ton client, ton temps, ton style", "Cinq questions, une par une", "Ton objectif devient un nombre de clients"]],
  ["idee", "Ton idée de SaaS", ["Trois SaaS choisis avec tes réponses", "Pour chacun : le client, le problème, le prix", "Tu as déjà la tienne ? Il part d'elle"]],
  ["construction", "Construit étape par étape", [`${CHANTIER.length} étapes, dans l'ordre`, "Rien à copier, rien à coller", "Claude vérifie chaque étape avant de passer à la suite"]],
  ["en-ligne", "Mis en ligne", ["Une vraie adresse à partager", "La page de vente, les comptes, le paiement", "Le code et le site sont à toi"]],
  ["clients", "Tes premiers clients", [`${STRATEGIES.length} stratégies, avec quoi faire et quoi écrire`, "Une seule action par jour, le message déjà prêt", "Et le calcul pour savoir quand monter ton prix"]],
  ["outils", "Tes outils, branchés une fois", ["Un guide te montre chaque clic", "Ensuite, Claude se sert de ces outils à ta place", "Tu gardes tes comptes, à ton nom"]],
];

export default function Accueil() {
  return <Page>
    <section className="ouverture"><div className="cadre">
      <p className="avec"><span><Symbole taille={13} /> Connecteur MCP</span><i aria-hidden="true">·</i><span>Fonctionne avec <strong>Claude</strong>, <strong>GitHub</strong>, <strong>Vercel</strong> et <strong>Stripe</strong></span></p>
      <h1>Lance ton SaaS <mark>en parlant à Claude</mark></h1>
      <p className="sous-titre">Le connecteur qui trouve ton idée, puis construit et met en ligne ton SaaS directement dans <strong>ton Claude</strong></p>
      <div className="appel"><Link className="bouton gros" href="/tarifs">{ACTION}</Link><p>Même sans idée · Même sans savoir coder</p></div>
      <ul className="pourquoi">{POURQUOI.map(([t, x]) => <li key={t}><h3>{t}</h3><p>{x}</p></li>)}</ul>
    </div></section>

    <section className="cadre" id="comment" aria-labelledby="t-comment">
      <Fil>
        <div className="titre-centre noeud"><p className="surtitre">Comment ça marche</p><h2 id="t-comment">Demande à Claude</h2></div>
        <div className="invite noeud"><p>{PHRASE.replace(/(?<=\d) (?=[\d€])/g, "\u00a0")}</p><div aria-hidden="true"><Plus /><span>Claude</span><b><Envoyer /></b></div></div>
        <div className="titre-centre noeud"><span className="sceau" aria-hidden="true"><Symbole taille={28} /></span><h2>TrendsMRR fait <mark>le reste</mark></h2></div>
        <ol className="etapes">{ETAPES.map(([id, t, l], i) => <li key={id} id={id} className="noeud"><b className="numero">{i + 1}</b><div className="texte-e"><h3>{t}</h3><ul>{l.map((x) => <li key={x}><Coche />{x}</li>)}</ul></div>{ECRANS_ACCUEIL[i]}</li>)}</ol>
        <div className="titre-centre noeud arrivee"><h2>À toi de jouer</h2><p>Tu branches TrendsMRR <mark>une seule fois</mark>. Ensuite, tu parles à Claude, et c&apos;est lui qui te pose les questions.</p><Link className="bouton gros" href="/tarifs">Je branche TrendsMRR</Link></div>
      </Fil>
    </section>

    <section className="cadre section" aria-labelledby="t-questions">
      <Monte className="titre-centre"><h2 id="t-questions">Questions fréquentes</h2></Monte>
      <div className="questions">{QUESTIONS.map(([q, r]) => <details key={q}><summary>{q}<Plus /></summary><p>{r}</p></details>)}</div>
    </section>

    <section className="cadre final">
      <h2>Ton SaaS commence <mark>par une phrase</mark></h2>
      <p>TrendsMRR guide chaque étape, ton Claude fait le travail avec toi.</p>
      <Link className="bouton gros" href="/tarifs">{ACTION}</Link>
    </section>
  </Page>;
}
