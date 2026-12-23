import Link from "next/link";
import { clientsPour, euros, nbClients } from "@/lib/calculs";
import { Compteur, Lettres } from "./Anime";
import { Fleche } from "./Icones";

/** Découpe les clients à trouver selon les étapes du parcours : 1 à 10, 10 à 30, puis au-delà. */
const TRANCHES = [["Les premiers, à la main", 0, 10], ["Un canal qui se répète", 10, 30], ["Le prix et la durée", 30, Infinity]] as const;
const BAS = 19, HAUT = 29;

export function Plan({ nom, objectif, heures, titre, recommencer }: { nom: string; objectif: number; heures: string; titre: React.RefObject<HTMLHeadingElement | null>; recommencer: () => void }) {
  const total = clientsPour(objectif, BAS)!, mini = clientsPour(objectif, HAUT)!, axe = total * 1.35;
  const tranches = TRANCHES.map(([t, de, a]) => [t, Math.max(0, Math.min(a, total) - de)] as const).filter(([, n]) => n > 0);
  return (
    <div className="revele colonne plan">
      <h1 ref={titre} tabIndex={-1}><Lettres>{`Voici ce que ${objectif.toLocaleString("fr-FR")} € par mois demandent.`}</Lettres></h1>
      <section className="bloc estimation">
        <small>{nom ? `Calculé pour ${nom}` : "Calculé avec tes réponses"}</small>
        <p className="fourchette nombre"><Compteur valeur={mini} /><i>à</i><Compteur valeur={total} /></p>
        <small>clients, selon que tu vends à {HAUT} € ou à {BAS} € par mois</small>
        <div className="echelle" aria-hidden="true"><i style={{ left: `${(mini / axe) * 100}%`, width: `${Math.max(3, ((total - mini) / axe) * 100)}%` }} /></div>
        <div className="segments" aria-hidden="true">{tranches.map(([t, n], i) => <i key={t} style={{ flexGrow: Math.max(n, total * 0.12), "--i": i } as React.CSSProperties} />)}</div>
        <ul>{tranches.map(([t, n]) => <li key={t}><i />{t}<strong className="nombre">{nbClients(n)}</strong></li>)}</ul>
        <p className="doux petit">Un calcul, pas une prévision. Le résultat dépend de ton travail, de ton produit et de ton marché.</p>
      </section>
      <section className="bloc"><h2>Tu commences par un seul client</h2><p className="doux">{`${heures} par semaine${heures.startsWith("Moins") ? " suffisent pour démarrer" : ", c'est de quoi démarrer"}. Ton plan contient ton idée, le prompt qui crée ton SaaS et l'endroit où trouver ce premier client.`}</p></section>
      <div className="action"><Link className="bouton blanc large" href="/tarifs">Débloquer mon plan <Fleche /></Link>
        <button className="lien-nu" onClick={recommencer}>Modifier mes réponses</button></div>
    </div>
  );
}
