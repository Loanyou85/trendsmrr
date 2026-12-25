import { coach } from "@/lib/coach";
import Link from "next/link";
import { Page } from "@/composants/Cadre";
import { Fleche } from "@/composants/Icones";
import { Projection } from "@/composants/Projection";
import { Nuage, Saisie, SceneChiffres, SceneReponse, SceneTaches } from "@/composants/Vitrine";
import { prixAffiche } from "@/lib/calculs";
import { PALIERS } from "@/lib/paliers";
import { STRATEGIES } from "@/lib/strategies";
import { OFFRES, prixDe } from "@/lib/tarifs";

const TARIF = `Oui. Tu réponds d'abord aux questions, puis tu débloques ton plan : tes idées, ton prompt, les stratégies et la suite. L'accès coûte ${OFFRES.map((o) => `${prixAffiche(prixDe(o)!)} pour ${o.nom}`).join(", ")}.`;
const QUESTIONS = [
  ["Il faut savoir coder ?", "Non. Tu colles un prompt dans un outil comme Lovable, Cursor ou Claude Code, et l'IA écrit le code. Si elle s'arrête en route, tu écris « continue »."],
  ["Et si je n'ai aucune idée ?", "C'est le point de départ. Tes réponses servent à choisir trois idées de SaaS : à qui elles servent, à quel prix et où trouver les premiers clients."],
  ["C'est payant ?", TARIF],
  ["Il y a d'autres frais ?", "Oui, à part de TrendsMRR. L'outil d'IA qui construit ton SaaS a son propre tarif, un nom de domaine se paie à l'année, et Stripe prend une commission sur tes ventes."],
  ["Est-ce que je vais gagner de l'argent ?", "Personne ne peut le garantir. TrendsMRR te donne une méthode et des outils. Le résultat dépend de ton produit, de ton marché et du temps que tu y mets."],
  ["Comment j'arrête ?", "Depuis ton compte, en ligne. Tu gardes l'accès jusqu'à la fin de la période déjà payée."],
];

const OUTILS = ["Lovable", "Cursor", "Claude Code", "Bolt", "v0", "Replit", "Framer", "Webflow"];

export default async function Accueil() {
  const { ouvert } = await coach();
  return (
    <Page>
      <section className="cadre ouverture">
        <h1><span>Zéro idée. Zéro code.</span><em>Lance ton SaaS quand même.</em></h1>
        <p className="accroche">On te trouve l&apos;idée. On écrit le prompt qui crée ton app avec l&apos;IA. Et on te montre où sont tes premiers clients.</p>
        <Link className="bouton gros" href="/diagnostic">Trouver mon idée <Fleche /></Link>
        <p className="petit doux">Réponds aux questions, puis débloque ton plan dès {prixAffiche(Math.min(...OFFRES.map((o) => prixDe(o)!)))}.</p>
        <Saisie />
      </section>

      <section className="defilant" aria-label="Outils compatibles">
        <p className="doux petit">Ton prompt se colle dans l&apos;outil que tu utilises déjà</p>
        <div><ul>{OUTILS.map((o) => <li key={o}>{o}</li>)}</ul><ul aria-hidden="true">{OUTILS.map((o) => <li key={o}>{o}</li>)}</ul></div>
      </section>

      <section className="cadre section ecart">
        <div className="titre-centre"><h2>De « je ne sais pas quoi lancer » à ton app en ligne</h2></div>
        <ol className="trajet">
          <li><SceneReponse /><h3>On trouve ton idée</h3><p>Une question par écran, presque rien à écrire. Trois SaaS sortent de tes réponses.</p></li>
          <li><SceneTaches /><h3>L&apos;IA le construit</h3><p>Un seul prompt à coller. Tout est dedans : l&apos;app, la page de vente, le paiement.</p></li>
          <li><SceneChiffres /><h3>Tu trouves tes clients</h3><p>{STRATEGIES.length} stratégies prêtes{ouvert ? ", et Kylian, ton coach IA, pour savoir quoi faire ensuite" : ", avec le message à copier et quoi faire ensuite"}.</p></li>
        </ol>
      </section>

      <section className="cadre section ecart">
        <div className="titre-centre"><h2>De 0 € à un revenu qui tient</h2><p>Six étapes, une seule à la fois. Tu pars de la première.</p></div>
        <ol className="chemin">{PALIERS.map((p, i) => <li key={p.id}><b>{i + 1}</b><h3>{p.nom}</h3><small>{p.repere}</small><p>{p.but}</p></li>)}</ol>
      </section>

      <section className="cadre section ecart">
        <div className="titre-centre"><h2>Et si ton prix était trop bas ?</h2><p>Bouge les curseurs avec tes chiffres : l&apos;écart se creuse tout seul.</p></div>
        <Projection />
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

      <section className="cadre final"><div><h2>Ton idée t&apos;attend au bout de quelques questions</h2><Link className="bouton gros" href="/diagnostic">Trouver mon idée <Fleche /></Link></div></section>
    </Page>
  );
}
