import Link from "next/link";
import { Page } from "@/composants/Cadre";
import { Fleche } from "@/composants/Icones";
import { Projection } from "@/composants/Projection";
import { Nuage, Saisie, SceneChiffres, SceneReponse, SceneTaches } from "@/composants/Vitrine";
import { prixAffiche } from "@/lib/calculs";
import { PALIERS } from "@/lib/paliers";
import { STRATEGIES } from "@/lib/strategies";
import { OFFRES, prixDe } from "@/lib/tarifs";

const TARIF = `Le plan, ton premier prompt, le premier palier, le suivi de tes chiffres et ${STRATEGIES.filter((s) => s.libre).length} stratégies complètes sont gratuits. L'accès complet coûte ${OFFRES.map((o) => `${prixAffiche(prixDe(o)!)} pour ${o.nom}`).join(", ")}.`;
const QUESTIONS = [
  ["Il faut déjà avoir un produit ?", "Non. Le premier palier sert justement à trouver un problème pour lequel quelqu'un paie. Si tu vends déjà, le questionnaire te place directement au bon palier."],
  ["C'est payant ?", TARIF],
  ["Est-ce que je vais gagner de l'argent ?", "Personne ne peut le garantir. TrendsMRR te donne une méthode et des outils. Le résultat dépend de ton produit, de ton marché et du temps que tu y mets."],
  ["Augmenter mes prix ne va pas faire fuir mes clients ?", "Certains peuvent partir. C'est pour ça que la méthode commence par les nouveaux clients et calcule à l'avance combien de ventes tu peux perdre sans gagner moins."],
  ["Comment j'arrête ?", "Depuis ton compte, en ligne. Tu gardes l'accès jusqu'à la fin de la période déjà payée."],
];

const OUTILS = ["Lovable", "Cursor", "Claude Code", "Bolt", "v0", "Replit", "Framer", "Webflow"];

export default function Accueil() {
  return (
    <Page>
      <section className="cadre ouverture">
        <h1><span>Arrête de construire.</span><em>Commence à vendre.</em></h1>
        <p className="accroche">Réponds à quelques questions. Tu repars avec la stratégie à lancer cette semaine, les mots pour la vendre et le bon moment pour monter ton prix.</p>
        <Link className="bouton gros" href="/diagnostic">Construire mon plan <Fleche /></Link>
        <p className="petit doux">Gratuit, sans carte bancaire et sans compte.</p>
        <Saisie />
      </section>

      <section className="defilant" aria-label="Outils compatibles">
        <p className="doux petit">Tes prompts se collent dans l&apos;outil que tu utilises déjà</p>
        <div><ul>{OUTILS.map((o) => <li key={o}>{o}</li>)}</ul><ul aria-hidden="true">{OUTILS.map((o) => <li key={o}>{o}</li>)}</ul></div>
      </section>

      <section className="cadre section ecart">
        <div className="titre-centre"><h2>Quelques questions, et tu sais quoi faire lundi</h2></div>
        <ol className="trajet">
          <li><SceneReponse /><h3>Tu dis où ça coince</h3><p>Une question par écran : où tu en es, ce qui bloque, ce que tu as déjà tenté.</p></li>
          <li><SceneTaches /><h3>Tu suis une stratégie</h3><p>Cinq actions, le message à copier et le signal qui dit que ça marche.</p></li>
          <li><SceneChiffres /><h3>Tu vois ce qui rapporte</h3><p>Tu notes tes chiffres. Ton coach s&apos;en sert pour te dire quoi garder et quoi arrêter.</p></li>
        </ol>
      </section>

      <section className="cadre section ecart">
        <div className="titre-centre"><h2>De 0 € à un revenu qui tient</h2><p>Cinq étapes, une seule à la fois. Tes réponses te placent au bon endroit.</p></div>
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

      <section className="cadre final"><div><h2>Ton prochain client n&apos;attend pas que ton site soit parfait</h2><Link className="bouton gros" href="/diagnostic">Construire mon plan <Fleche /></Link></div></section>
    </Page>
  );
}
