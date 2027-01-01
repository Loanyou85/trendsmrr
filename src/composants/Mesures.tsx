import Link from "next/link";
import { ORDRE, ORIGINES, TUNNEL } from "@/lib/mesures";
import { FORFAITS } from "@/lib/offres";

export type M = { visites: number; telephone: number; payer: number; etapes: Record<string, number>; arrets: Record<string, number>; sources: { source: string; visites: number; inscrits: number; clics: number; payes: number }[] };
export const PERIODES = [[1, "24 heures"], [7, "7 jours"], [30, "30 jours"], [90, "90 jours"]] as const;
const n = (x: number) => x.toLocaleString("fr-FR");
const pct = (a: number, b: number) => b ? (a > 0 && a / b < 0.01 ? "< 1 %" : `${Math.round((a / b) * 100)} %`) : "";

export function Mesures({ m, jours }: { m: M; jours: number }) {
  const vu = (e: string) => (e === "payer" ? m.payer : m.etapes[e] ?? 0), arret = (e: string) => m.arrets[e] ?? 0;
  const somme = (prefixe: string) => Object.entries(m.etapes).reduce((t, [e, x]) => t + (e.startsWith(prefixe) ? x : 0), 0);
  const max = Math.max(1, ...ORDRE.map(vu));
  const noms = new Map(TUNNEL.flatMap((g) => g.etapes));
  const pires = ORDRE.filter((e) => e !== "paye" && arret(e) > 0).sort((a, b) => arret(b) - arret(a)).slice(0, 3);
  const pages = Object.entries(m.etapes).filter(([e]) => e.startsWith("page:")).sort((a, b) => b[1] - a[1]).slice(0, 20);
  return <>
    <nav className="onglets periodes" aria-label="Période">{PERIODES.map(([j, t]) => <Link key={j} href={`/admin?jours=${j}`} scroll={false} aria-current={j === jours ? "page" : undefined}>{t}</Link>)}</nav>
    <dl className="tuiles">
      <div><dt>Visites</dt><dd>{n(m.visites)}</dd><small>{m.visites ? `${pct(m.telephone, m.visites)} sur téléphone` : "Aucune pour l'instant"}</small></div>
      <div><dt>Inscriptions</dt><dd>{n(somme("inscrit:"))}</dd><small>{pct(somme("inscrit:"), m.visites) || "0 %"} des visites</small></div>
      <div><dt>Page de carte ouverte</dt><dd>{n(m.payer)}</dd><small>{pct(m.payer, m.visites) || "0 %"} des visites</small></div>
      <div><dt>Paiements réussis</dt><dd>{n(vu("paye"))}</dd><small>{pct(vu("paye"), m.payer) || "0 %"} des pages de carte</small></div>
    </dl>
    <section className="bloc"><h2>Où ça bloque</h2>
      {pires.length ? <ol className="pires">{pires.map((e) => <li key={e}><strong>{noms.get(e)}</strong><span>{n(arret(e))} {arret(e) > 1 ? "visites arrêtées" : "visite arrêtée"} ici, soit {pct(arret(e), vu(e))} de celles qui l&apos;ont vu</span></li>)}</ol>
        : <p>Pas encore assez de visites pour le dire.</p>}
      <p className="petit doux">Une visite est arrêtée sur l&apos;écran le plus loin qu&apos;elle a atteint, après 30 minutes sans avancer.</p></section>
    <section className="bloc"><h2>Écran par écran</h2>
      <div className="defile-x"><table className="tunnel-t"><thead><tr><th scope="col">Écran</th><th scope="col">Visites</th><th scope="col">Arrêtées ici</th></tr></thead>
        {TUNNEL.map((g) => <tbody key={g.groupe}><tr><th scope="rowgroup" colSpan={3}>{g.groupe}</th></tr>
          {g.etapes.map(([e, t]) => <tr key={e} title={`${t} : ${n(vu(e))} visites, ${n(arret(e))} arrêtées ici`}><th scope="row">{t}<i aria-hidden="true"><b style={{ width: `${(vu(e) / max) * 100}%` }} /></i></th><td>{n(vu(e))}</td><td>{e === "paye" ? "" : <>{n(arret(e))}{arret(e) > 0 && <small> {pct(arret(e), vu(e))}</small>}</>}</td></tr>)}</tbody>)}
      </table></div></section>
    <div className="colonnes">
      <section className="bloc"><h2>Inscriptions par page</h2><div className="defile-x"><table><thead><tr><th scope="col">Où</th><th scope="col">E-mail demandé</th><th scope="col">Code envoyé</th><th scope="col">Inscrits</th></tr></thead><tbody>
        {Object.entries(ORIGINES).map(([o, t]) => <tr key={o}><td>{t}</td><td>{n(vu(`email:${o}`))}</td><td>{n(vu(`code:${o}`))}</td><td>{n(vu(`inscrit:${o}`))}</td></tr>)}</tbody></table></div>
        <p className="petit doux">Visites avec un code refusé : {n(vu("echec:code"))}. Avec un envoi raté : {n(vu("echec:envoi"))}.</p></section>
      <section className="bloc"><h2>Page de carte, par offre</h2><table><thead><tr><th scope="col">Offre</th><th scope="col">Ouvertures</th></tr></thead><tbody>{FORFAITS.flatMap((o) => [[o.id, `${o.nom}, par mois`], [`${o.id}-an`, `${o.nom}, par an`]]).map(([k, t]) => <tr key={k}><td>{t}</td><td>{n(vu(`payer:${k}`))}</td></tr>)}</tbody></table>
        <p className="petit doux">Le nombre de paiements compte les personnes revenues sur le site après avoir payé. Le montant exact est dans Stripe.</p></section>
    </div>
    <section className="bloc"><h2>D&apos;où viennent les visites</h2>
      {m.sources.length ? <div className="defile-x"><table><thead><tr><th scope="col">Source</th><th scope="col">Visites</th><th scope="col">Inscrits</th><th scope="col">Page de carte</th><th scope="col">Payés</th></tr></thead><tbody>{m.sources.map((s) => <tr key={s.source}><td>{s.source === "direct" ? "Accès direct" : s.source}</td><td>{n(s.visites)}</td><td>{n(s.inscrits)}</td><td>{n(s.clics)}</td><td>{n(s.payes)}</td></tr>)}</tbody></table></div> : <p>Aucune visite sur cette période.</p>}
      <p className="petit doux">Pour suivre une pub, ajoute <code>?utm_source=tiktok</code> à la fin de son lien, avec le nom que tu veux.</p></section>
    <section className="bloc"><h2>Visites par page</h2>
      {pages.length ? <table><thead><tr><th scope="col">Page</th><th scope="col">Visites</th></tr></thead><tbody>{pages.map(([e, x]) => <tr key={e}><td>{e.slice(5)}</td><td>{n(x)}</td></tr>)}</tbody></table> : <p>Aucune visite sur cette période.</p>}</section>
  </>;
}
