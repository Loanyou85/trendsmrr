import Link from "next/link";
import { Fil, Monte } from "@/composants/Anime";
import { ACTION, Page } from "@/composants/Cadre";
import { ECRANS_ACCUEIL } from "@/composants/Ecrans";
import { Coche, Envoyer, Fleche } from "@/composants/Icones";
import { Symbole } from "@/composants/Symbole";
import { contenu } from "@/lib/acces";
import { prixAffiche } from "@/lib/calculs";
import { CHANTIER } from "@/lib/chantier";
import { coach } from "@/lib/coach";
import { phrase } from "@/lib/depart";
import { STRATEGIES } from "@/lib/strategies";
import { economie, MENTION_TVA, OFFRES, parJour, prixDe } from "@/lib/tarifs";

const PRIX = [...OFFRES].reverse();
const PHRASE = phrase({ depart: "zero", objectif: 100000 });
const QUESTIONS = [
  ["Il faut savoir coder ?", "Non. Tu parles à Claude avec tes mots, et c'est lui qui écrit le code. TrendsMRR lui dit quoi faire, dans quel ordre, et quand vérifier."],
  ["Et si je n'ai aucune idée ?", "C'est le point de départ. Claude te pose cinq questions, puis te propose trois SaaS avec le client, le problème et un prix de départ."],
  ["Il me faut un abonnement Claude ?", "Pour trouver ton idée, un compte Claude sans abonnement suffit : il accepte un connecteur ajouté à la main. Pour que Claude construise et mette en ligne, il faut un abonnement Claude. Il se paie à part, directement chez Anthropic."],
  ["Il y a d'autres frais ?", "GitHub, Vercel et Supabase te laissent démarrer sans payer, avec des limites. Un nom de domaine se paie à l'année, et Stripe prend une commission sur tes ventes."],
  ["Je vais vraiment gagner de l'argent ?", "Personne ne peut le garantir. TrendsMRR te donne une méthode et fait travailler Claude dessus. Le résultat dépend de ton produit, de ton marché et du temps que tu y mets."],
  ["TrendsMRR voit mes conversations ?", "Non. Claude envoie à TrendsMRR seulement ce qui sert à ton projet : tes réponses, ton idée, tes étapes et les chiffres que tu lui demandes de noter. Tu peux couper l'accès quand tu veux."],
  ["Comment j'arrête ?", "Depuis ton compte, en ligne. Tu gardes l'accès jusqu'à la fin de la période déjà payée, et ton SaaS reste à toi."],
];
const POURQUOI = [
  ["Tu n'as pas d'idée", "Claude te pose cinq questions, puis te propose trois SaaS. Pour chacun, tu as le client, le problème à régler et un prix de départ."],
  ["Tu ne sais pas coder", "Tu parles avec tes mots. Claude écrit le code, vérifie que ça marche et met en ligne. Tu as une adresse à partager."],
  ["Tu ne sais pas vendre", "Chaque jour, une seule action pour trouver des clients, avec le message déjà préparé. Tu n'as plus qu'à l'envoyer."],
];
const OUTILS = [
  ["TrendsMRR", "Le cerveau du projet", "Les questions, l'idée, les étapes et la méthode pour vendre."],
  ["GitHub", "Là où ton code est gardé", "Claude y range chaque version de ton SaaS."],
  ["Vercel", "Là où ton site vit", "Claude met en ligne, et tu as une adresse à montrer."],
  ["Supabase", "La mémoire de ton app", "Les comptes et les données de tes clients."],
  ["Stripe", "Là où tu encaisses", "L'abonnement par carte, d'abord en mode test."],
];
const ETAPES: [string, string[]][] = [
  ["Il te pose les bonnes questions", ["Ton univers, ton client, ton temps, ton style", "Cinq questions, une par une", "Ton objectif devient un nombre de clients"]],
  ["Il trouve ton idée", ["Trois SaaS choisis avec tes réponses", "Pour chacun : le client, le problème, le prix", "Tu as déjà la tienne ? Il part d'elle"]],
  ["Il construit ton SaaS", [`${CHANTIER.length} étapes, dans l'ordre`, "Rien à copier, rien à coller", "Il vérifie chaque étape avant de passer à la suite"]],
  ["Il le met en ligne", ["Une vraie adresse à partager", "La page de vente, les comptes, le paiement", "Le code et le site sont à toi"]],
  ["Il t'amène à tes premiers clients", [`${STRATEGIES.length} stratégies, avec quoi faire et quoi écrire`, "Une seule action par jour", "Claude prépare le message, tu l'envoies"]],
  ["Il t'aide à monter ton prix", ["Tu sais combien de clients tu peux perdre", "Tu augmentes d'abord pour les nouveaux", "Tes chiffres du mois restent au même endroit"]],
];
const Bouton = ({ t = "Lancer mon SaaS avec Claude" }: { t?: string }) => <Link className="bouton gros" href="/demarrer">{t} <Fleche /></Link>;

export default async function Accueil() {
  const { ouvert } = await coach();
  return <Page>
    <section className="ouverture"><div className="cadre">
      <h1>Zéro idée.<br />Un message à Claude.<br />Ton SaaS <mark>se lance.</mark></h1>
      <p className="accroche">TrendsMRR se branche à Claude. Il te pose les questions, trouve ton idée, puis construit et met en ligne ton SaaS avec toi.</p>
      <Bouton />
      <ul className="pourquoi">{POURQUOI.map(([t, x]) => <li key={t}><h3>{t}</h3><p>{x}</p></li>)}</ul>
    </div></section>

    <section className="cadre section" id="comment">
      <Fil>
        <div className="titre-centre noeud"><h2>Tu écris une phrase</h2></div>
        <div className="invite noeud"><p>{PHRASE}</p><div aria-hidden="true"><i>+</i><span>Claude</span><b><Envoyer /></b></div></div>
        <div className="titre-centre noeud"><span className="sceau" aria-hidden="true"><Symbole taille={30} /></span><h2>TrendsMRR guide Claude <mark>jusqu&apos;au bout</mark></h2></div>
        <ol className="etapes">{ETAPES.map(([t, l], i) => <li key={t} className="noeud"><b className="numero">{i + 1}</b><div className="texte-e"><h3>{t}</h3><ul>{l.map((x) => <li key={x}><Coche />{x}</li>)}</ul></div>{ECRANS_ACCUEIL[i]}</li>)}</ol>
        <div className="titre-centre noeud arrivee"><h2>À toi de jouer</h2><p>Trois questions ici, et ta première phrase est prête.</p><Bouton /></div>
      </Fil>
    </section>

    <section className="bande"><div className="cadre section">
      <Monte className="branche"><div className="pile"><h2>Tu branches une fois. Après, tu parles.</h2><p className="accroche">Un guide te montre chaque clic. Ensuite, Claude se sert de ces outils à ta place.</p></div>
        <div className="ecran-f"><div className="chrome"><strong>Connecteurs</strong><em>5 connectés</em></div><ul className="prises">{OUTILS.map(([n, r, d]) => <li key={n}><b aria-hidden="true">{n[0]}</b><div><h3>{n}</h3><p>{r}. {d}</p></div><em>Connecté</em></li>)}</ul></div></Monte>
    </div></section>

    <section className="cadre section" id="prix">
      <Monte className="titre-centre"><h2>Un accès complet, trois durées</h2><p>Chaque durée ouvre la même chose. Seul le prix par jour change.</p></Monte>
      <Monte><ul className="grille-prix">{PRIX.map((o) => <li key={o.id} className={o.id === "annuel" ? "phare" : ""}>
        <h3>{o.nom}{economie(o) > 0 && <mark>−{economie(o)} %</mark>}</h3>
        <p className="nombre">{prixAffiche(prixDe(o)!)}</p>
        <small>débités en une fois, soit {prixAffiche(parJour(o))} par jour</small>
        <small>Renouvelé {o.mois === 1 ? "chaque mois" : `tous les ${o.mois} mois`}</small>
      </li>)}</ul>
      <ul className="inclus">{contenu(ouvert).map((t) => <li key={t}><Coche />{t}</li>)}</ul></Monte>
      <div className="titre-centre"><p className="petit">Le paiement passe par Stripe. Le renouvellement se fait au même prix, jusqu&apos;à ce que tu l&apos;arrêtes en ligne. Tu gardes l&apos;accès jusqu&apos;à la fin de la période payée. Réductions calculées par rapport au prix mensuel. {MENTION_TVA}.</p><Bouton /></div>
    </section>

    <section className="cadre section questions">
      <Monte className="titre-centre"><h2>Tes questions</h2></Monte>
      <div>{QUESTIONS.map(([q, r], i) => <details key={q} open={i === 0}><summary>{q}</summary><p>{r}</p></details>)}</div>
    </section>

    <section className="final"><div className="cadre"><h2>Ton SaaS commence par <mark>une phrase</mark></h2><Bouton t={ACTION} /></div></section>
  </Page>;
}
