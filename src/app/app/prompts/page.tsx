import type { Metadata } from "next";
import { Cadenas } from "@/composants/Cadenas";
import { Copier } from "@/composants/Copier";
import { ReprendrePlan } from "@/composants/ReprendrePlan";
import { espace, exigerMembre } from "@/lib/membre";
import { promptsPour } from "@/lib/prompts";
export const metadata: Metadata = { title: "Prompts" };
export default async function Prompts() {
  const [moi, { projet }] = await Promise.all([exigerMembre(), espace()]);
  const tous = projet ? promptsPour(projet) : [];
  const fermes = moi.abonne ? [] : tous.filter((p) => !p.libre);
  return <><div className="pile"><h1 className="moyen">Tes prompts</h1><p>Le premier crée ton SaaS de zéro. Les autres le font grandir. Colle-les un par un dans Lovable, Cursor, Claude Code ou un outil du même genre.</p></div>
    {!projet && <ReprendrePlan vide />}
    {tous.filter((p) => !fermes.includes(p)).map((p) => <section className={`bloc${p.id === "creation" ? " vedette" : ""}`} key={p.id}><div className="pile"><h2>{p.titre}</h2><p>{p.usage}</p></div><p className="modele petit defile" tabIndex={0}>{p.texte}</p><Copier texte={p.texte} libelle="Copier le prompt" /></section>)}
    {fermes.length > 0 && <Cadenas titre={`${fermes.length} prompts de plus`}>{fermes.map((p) => p.titre).join(", ")}.</Cadenas>}
  </>;
}
