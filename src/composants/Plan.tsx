import Link from "next/link";
import { clientsPour, nbClients, euros, prixAffiche, recommander, type Projet } from "@/lib/calculs";
import { DEJA_TENTE } from "@/lib/projet";
import { promptLibre } from "@/lib/prompt-libre";
import type { Fiche } from "@/lib/strategies";
import { Compteur, Lettres } from "./Anime";
import { Copier } from "./Copier";
import type { R, Repere } from "./Diagnostic";
import { Fleche } from "./Icones";

/** Découpe les clients à trouver selon les étapes du parcours : 1 à 10, 10 à 30, puis au-delà. */
const TRANCHES = [["Les premiers, à la main", 0, 10], ["Un canal qui se répète", 10, 30], ["Le prix et la durée", 30, Infinity]] as const;

export function Plan({ catalogue, palier, p, r, titre, recommencer }: { catalogue: Fiche[]; palier: Repere; p: Projet; r: R; titre: React.RefObject<HTMLHeadingElement | null>; recommencer: () => void }) {
  const faites = r.essais.split(",").map((e) => DEJA_TENTE[e]).filter(Boolean);
  const choisies = recommander(p, catalogue, faites);
  const prompt = promptLibre(p), nom = r.prenom.trim();
  const base = p.prix || 19, haut = Math.round(base * 1.3);
  const total = clientsPour(p.objectif!, base)!, mini = clientsPour(p.objectif!, haut)!;
  const atteint = p.prix * p.clients >= p.objectif!;
  const axe = total * 1.35;
  const tranches = TRANCHES.map(([t, de, a]) => [t, Math.max(0, Math.min(a, total) - de)] as const).filter(([, n]) => n > 0);
  return (
    <div className="revele colonne plan">
      <h1 ref={titre} tabIndex={-1}><Lettres>{atteint ? `${nom}, ton objectif est déjà atteint.` : "Ton objectif, en nombre de clients."}</Lettres></h1>
      <section className="bloc estimation">
        <small>{nom}, pour {euros(p.objectif!)} par mois</small>
        <p className="fourchette nombre"><Compteur valeur={mini} /><i>à</i><Compteur valeur={total} /></p>
        <small>clients, entre un prix de {prixAffiche(haut)} et de {prixAffiche(base)}</small>
        <div className="echelle" aria-hidden="true"><i style={{ left: `${(mini / axe) * 100}%`, width: `${Math.max(3, ((total - mini) / axe) * 100)}%` }} />{p.clients > 0 && p.clients < axe && <b style={{ left: `${(p.clients / axe) * 100}%` }}><span>Toi, {p.clients}</span></b>}</div>
        <div className="segments" aria-hidden="true">{tranches.map(([t, n], i) => <i key={t} style={{ flexGrow: n, "--i": i } as React.CSSProperties} />)}</div>
        <ul>{tranches.map(([t, n]) => <li key={t}><i />{t}<strong className="nombre">{nbClients(n)}</strong></li>)}</ul>
        <p className="doux petit">Un calcul à partir de tes réponses, pas une prévision.</p>
      </section>
      <section className="ecart serre"><h2>Tu es à l&apos;étape « {palier.nom} »</h2><p className="doux">{palier.but}{r.encaisse === "non" && " Avant tout, crée un lien de paiement : sans lui, personne ne peut acheter."}</p>
        <ol className="podium">{choisies.map((s, i) => <li key={s.slug}><Link href={`/strategies/${s.slug}`}><b>{i + 1}</b><div><strong>{s.titre}</strong><p>{s.resume}</p><small>{i === 0 ? `${r.semaine === "oui" ? "Cette semaine" : "À lancer en premier"}${r.moment ? `, ${r.moment}` : ""} · ` : ""}{s.heures} h · {s.libre ? "Offerte" : "Avec l'abonnement"}</small></div></Link></li>)}</ol>
        {faites.length > 0 && <p className="doux petit">Ce que tu as déjà tenté n&apos;est pas reproposé ici.</p>}</section>
      <section className="ecart serre"><h2>Ton premier prompt, offert</h2><p className="doux">Colle-le dans Lovable, Cursor, Claude Code ou un outil du même genre pour créer ta page de vente.</p>
        <div className="editeur"><header><span>page-de-vente.txt</span><Copier texte={prompt.texte} libelle="Copier" /></header><p className="defile" tabIndex={0}>{prompt.texte}</p></div></section>
      <div className="action"><Link className="bouton blanc large" href="/tarifs">Débloquer mon plan complet <Fleche /></Link>
        <div className="rang"><Link className="lien-nu" href="/connexion">Garder la version gratuite</Link><button className="lien-nu" onClick={recommencer}>Modifier mes réponses</button></div></div>
    </div>
  );
}
