import { coach } from "@/lib/coach";
import Image from "next/image";
import Link from "next/link";
import { Page } from "@/composants/Cadre";
import { Exemple } from "@/composants/Exemple";
import { Coche, Fleche } from "@/composants/Icones";
import { Nuage, Saisie, SceneChiffres, SceneReponse, SceneTaches } from "@/composants/Vitrine";
import { prixAffiche } from "@/lib/calculs";
import { contenu, MONTRE } from "@/lib/montre";
import { PALIERS } from "@/lib/paliers";
import { STRATEGIES } from "@/lib/strategies";
import { economie, MENTION_TVA, OFFRES, parJour, prixDe } from "@/lib/tarifs";

const TARIF = `Oui. Tu réponds d'abord à six questions, puis tu débloques ton plan : tes idées, ton prompt, les stratégies et la suite. L'accès coûte ${OFFRES.map((o) => `${prixAffiche(prixDe(o)!)} pour ${o.nom}`).join(", ")}.`;
const QUESTIONS = [
  ["Il faut savoir coder ?", "Non. Tu colles un prompt dans un outil comme Lovable, Cursor ou Claude Code, et l'IA écrit le code. Si elle s'arrête en route, tu écris « continue »."],
  ["Et si je n'ai aucune idée ?", "C'est le point de départ. Tes réponses servent à choisir trois idées de SaaS : à qui elles servent, à quel prix et où trouver les premiers clients."],
  ["Et si j'ai déjà mon idée ?", "Tu l'écris dans ton espace : pour qui, quel problème, quelles fonctions. Ton prompt est refait avec elle. Les six questions servent quand même à régler l'outil, le style et ton objectif."],
  ["C'est payant ?", TARIF],
  ["Il y a d'autres frais ?", "Oui, à part de TrendsMRR. L'outil d'IA qui construit ton SaaS a son propre tarif, un nom de domaine se paie à l'année, et Stripe prend une commission sur tes ventes."],
  ["Est-ce que je vais gagner de l'argent ?", "Personne ne peut le garantir. TrendsMRR te donne une méthode et des outils. Le résultat dépend de ton produit, de ton marché et du temps que tu y mets."],
  ["Comment j'arrête ?", "Depuis ton compte, en ligne. Tu gardes l'accès jusqu'à la fin de la période déjà payée."],
];

const PRIX = [...OFFRES].reverse();
const MOIS = PRIX.find((o) => o.mois === 1)!;
const ECRANS = [
  ["plan", "Ton SaaS et son prompt", "Espace membre : le SaaS retenu, avec le bouton pour copier son prompt"],
  ["taches", "Quoi faire cette semaine", "Espace membre : l'étape en cours et ses quatre tâches, dont une cochée"],
  ["prix", "Ton prix, calculé", "Labo de prix : le calcul montre combien de ventes on peut perdre en passant de 15 à 20 euros"],
] as const;
const OUTILS = ["Lovable", "Cursor", "Claude Code", "Bolt", "v0", "Replit", "Framer", "Webflow"];

export default async function Accueil() {
  const { ouvert } = await coach();
  return (
    <Page>
      <section className="cadre ouverture">
        <h1><span>Idée ou pas. Zéro code.</span><em>Lance ton SaaS quand même.</em></h1>
        <p className="accroche">On te trouve l&apos;idée, ou tu apportes la tienne. On écrit le prompt qui crée ton app avec l&apos;IA. Et on te montre où sont tes premiers clients.</p>
        <Link className="bouton gros" href="/diagnostic">Créer mon plan <Fleche /></Link>
        <p className="petit doux">Tu commences par 6 questions, sans carte bancaire. Ton plan se débloque ensuite, à partir de {prixAffiche(prixDe(MOIS)!)} pour 1&nbsp;mois, renouvelé chaque mois. Tu arrêtes en ligne quand tu veux. <a href="#prix">Voir les 3 prix</a></p>
        <Saisie />
      </section>

      <section className="defilant" aria-label="Outils compatibles">
        <p className="doux petit">Ton prompt se colle dans l&apos;outil que tu utilises déjà</p>
        <div><ul>{OUTILS.map((o) => <li key={o}>{o}</li>)}</ul><ul aria-hidden="true">{OUTILS.map((o) => <li key={o}>{o}</li>)}</ul></div>
      </section>

      <section className="cadre section ecart">
        <div className="titre-centre"><h2>Regarde ce que tu reçois</h2><p>Voici un exemple. Le tien est fait avec tes réponses, et il s&apos;ouvre après le paiement.</p></div>
        <div className="etroit"><Exemple e={MONTRE} /></div>
      </section>

      <section className="cadre section ecart" id="prix">
        <div className="titre-centre"><h2>Un accès complet, trois durées</h2><p>Chaque durée ouvre exactement la même chose. Seul le prix par jour change.</p></div>
        <ul className="inclus">{contenu(ouvert).map((t) => <li key={t}><Coche />{t}</li>)}</ul>
        <ul className="grille-prix">{PRIX.map((o) => <li key={o.id} className={o.id === "annuel" ? "phare" : ""}>
          <h3>{o.nom}{economie(o) > 0 && <mark>−{economie(o)} %</mark>}</h3>
          <p className="nombre">{prixAffiche(prixDe(o)!)}</p>
          {o.id === "annuel" && <strong className="conseil">Le prix par jour le plus bas</strong>}
          <small>débités en une fois, soit {prixAffiche(parJour(o))} par jour</small>
          <small>Renouvelé {o.mois === 1 ? "chaque mois" : `tous les ${o.mois} mois`}</small>
        </li>)}</ul>
        <p className="petit doux centre-texte">Le paiement passe par Stripe. Le renouvellement se fait au même prix, jusqu&apos;à ce que tu l&apos;arrêtes en ligne. Tu gardes l&apos;accès jusqu&apos;à la fin de la période payée. Réductions calculées par rapport au prix mensuel. {MENTION_TVA}.</p>
        <p className="centre-texte"><Link className="bouton gros" href="/diagnostic">Créer mon plan <Fleche /></Link></p>
      </section>

      <section className="cadre section ecart">
        <div className="titre-centre"><h2>L&apos;outil, tel que tu l&apos;ouvres</h2><p>De vraies captures de l&apos;espace membre, remplies avec une idée d&apos;exemple.</p></div>
        <ul className="ecrans" tabIndex={0} aria-label="Captures de l'espace membre">{ECRANS.map(([f, t, alt]) => <li key={f}><Image src={`/ecrans/${f}.webp`} alt={alt} width={780} height={1380} sizes="(max-width: 760px) 86vw, 320px" /><h3>{t}</h3></li>)}</ul>
      </section>

      <section className="cadre section ecart">
        <div className="titre-centre"><h2>De « je ne sais pas quoi lancer » à ton app en ligne</h2></div>
        <ol className="trajet">
          <li><SceneReponse /><h3>On trouve ton idée</h3><p>Six questions, rien à écrire. Trois SaaS sortent de tes réponses.</p></li>
          <li><SceneTaches /><h3>L&apos;IA le construit</h3><p>Un seul prompt à coller. Tout est dedans : l&apos;app, la page de vente, le paiement.</p></li>
          <li><SceneChiffres /><h3>Tu trouves tes clients</h3><p>{STRATEGIES.length} stratégies prêtes{ouvert ? ", et Kylian, ton coach IA, pour savoir quoi faire ensuite" : ", avec le message à copier et quoi faire ensuite"}.</p></li>
        </ol>
      </section>

      <section className="cadre section ecart">
        <div className="titre-centre"><h2>De 0 € à un revenu qui tient</h2><p>Six étapes, une seule à la fois. Tu pars de la première.</p></div>
        <ol className="chemin">{PALIERS.map((p, i) => <li key={p.id}><b>{i + 1}</b><h3>{p.nom}</h3><small>{p.repere}</small><p>{p.but}</p></li>)}</ol>
      </section>

      <section className="cadre section ecart">
        <div className="titre-centre"><h2>Plus jamais « je poste quoi aujourd&apos;hui ? »</h2><p>{STRATEGIES.length} stratégies prêtes. Ton plan en choisit une, les autres attendent.</p></div>
        <Nuage taches={STRATEGIES.map((s) => s.titre)} />
        <p className="centre-texte"><Link href="/strategies">Voir les {STRATEGIES.length} stratégies</Link></p>
      </section>

      <section className="cadre section ecart questions">
        <div className="titre-centre"><h2>Tu hésites encore ?</h2></div>
        <div>{QUESTIONS.map(([q, r], i) => <details key={q} open={i === 0}><summary>{q}</summary><p>{r}</p></details>)}</div>
      </section>

      <section className="cadre final"><div><h2>Ton plan est à six questions d&apos;ici</h2><Link className="bouton gros" href="/diagnostic">Créer mon plan <Fleche /></Link></div></section>
    </Page>
  );
}
