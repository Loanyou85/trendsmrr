import type { Metadata } from "next";
import { Copier } from "@/composants/Copier";
import { Verrou } from "@/composants/Cadenas";
import { etudeDe } from "@/lib/connecteur/max";
import { espace, exigerAbonne } from "@/lib/membre";
import { ouvre } from "@/lib/offres";
export const metadata: Metadata = { title: "Contenu" };
const n = (x: number) => x.toLocaleString("fr-FR");
/** Ces liens ont été trouvés par Claude : on n'ouvre que de vraies adresses web. */
const Dehors = ({ href, children }: { href: string; children: React.ReactNode }) => /^https:\/\//.test(href) ? <a href={href} target="_blank" rel="noopener noreferrer nofollow">{children}</a> : <>{children}</>;
export default async function P() {
  const moi = await exigerAbonne();
  if (!ouvre(moi.offre, "max")) return <><div className="pile"><h1>Ton contenu</h1></div><Verrou niveau="max" titre="La stratégie TikTok est dans l'offre Max">Claude cherche dans le monde entier les SaaS qui ressemblent au tien, regarde leurs TikTok, puis t&apos;écrit 30 jours de vidéos, fonction par fonction.</Verrou></>;
  const { projet } = await espace(), { concurrents = [], constats = [], videos = [] } = etudeDe(projet), faites = videos.filter((v) => v.faite).length;
  return <>
    <div className="pile"><h1>Ton contenu</h1><p>{videos.length ? `${faites} vidéos tournées sur ${videos.length}. Dis à Claude quand tu en publies une.` : "Ce que font les SaaS qui te ressemblent, et les vidéos à tourner pour le tien."}</p></div>
    {!concurrents.length && <section className="bloc fort"><h2>Écris ça à Claude</h2><p className="modele">Analyse les SaaS qui ressemblent au mien et leurs TikTok.</p><Copier texte="Analyse les SaaS qui ressemblent au mien et leurs TikTok." libelle="Copier la phrase" /></section>}
    {concurrents.length > 0 && !videos.length && <section className="bloc fort"><h2>La suite : tes 30 vidéos</h2><p className="modele">Écris-moi mes 30 jours de TikTok.</p><Copier texte="Écris-moi mes 30 jours de TikTok." libelle="Copier la phrase" /></section>}
    {videos.length > 0 && <section className="bloc"><h2>Tes vidéos</h2><ol className="videos">{videos.map((v, i) => <li key={i} className={v.faite ? "ok" : undefined}><details><summary><b>{i + 1}</b><span><strong>{v.accroche}</strong><small>{v.format} · {v.fonction}{v.faite ? " · tournée" : ""}{v.vues !== undefined ? ` · ${n(v.vues)} vues` : ""}</small></span></summary>
      <dl><div><dt>Titre à l&apos;écran</dt><dd>{v.titre}</dd></div><div><dt>À filmer</dt><dd><ol>{v.plans.map((x, k) => <li key={k}>{x}</li>)}</ol></dd></div><div><dt>À dire</dt><dd>{v.texte}</dd></div><div><dt>À la fin</dt><dd>{v.appel}</dd></div><div><dt>Légende</dt><dd>{v.legende}</dd></div>{v.inspiration && <div><dt>Format repéré</dt><dd><Dehors href={v.inspiration}>Voir la vidéo</Dehors></dd></div>}</dl></details></li>)}</ol></section>}
    {constats.length > 0 && <section className="bloc"><h2>Ce qu&apos;on retient</h2><ul className="liste">{constats.map((c) => <li key={c}>{c}</li>)}</ul></section>}
    {concurrents.length > 0 && <section className="bloc"><h2>Les SaaS qui te ressemblent</h2><ul className="rivaux">{concurrents.map((c) => <li key={c.site}><h3><Dehors href={c.site}>{c.nom}</Dehors></h3><p className="petit doux">{[c.pays, c.prix].filter(Boolean).join(" · ")}</p><p>{c.ressemble}</p><p><strong>Ce qui marche :</strong> {c.marche}</p><p><strong>La place libre :</strong> {c.manque}</p>
      {c.comptes.length > 0 && <p className="rang">{c.comptes.map((x) => <Dehors key={x.lien} href={x.lien}>{x.reseau}{x.abonnes !== undefined ? `, ${n(x.abonnes)} abonnés` : ""}</Dehors>)}</p>}
      {c.videos.length > 0 && <ul className="liste">{c.videos.map((x) => <li key={x.lien}><Dehors href={x.lien}>« {x.accroche} »</Dehors> <span className="doux">{x.format}{x.vues !== undefined ? `, ${n(x.vues)} vues` : ""}</span></li>)}</ul>}</li>)}</ul>
      <p className="petit doux">Trouvé par Claude sur le web. Les chiffres datent du jour de l&apos;analyse, et manquent quand la page ne les montrait pas. Reprends un format, jamais la vidéo d&apos;un autre.</p></section>}
  </>;
}
