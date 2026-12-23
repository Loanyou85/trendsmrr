import type { Metadata } from "next";
import { Cadenas } from "@/composants/Cadenas";
import { Copier } from "@/composants/Copier";
import { ReprendrePlan } from "@/composants/ReprendrePlan";
import { ideeDe } from "@/lib/idees";
import { espace, exigerMembre } from "@/lib/membre";
import { promptCreation } from "@/lib/prompt-creation";
export const metadata: Metadata = { title: "Mon prompt" };
export default async function Prompt() {
  const [moi, { projet }] = await Promise.all([exigerMembre(), espace()]);
  const idee = ideeDe(projet?.idee), texte = moi.abonne && idee ? promptCreation(idee) : null;
  return <><div className="pile"><h1 className="moyen">Un seul prompt. Tout ton SaaS.</h1><p>L&apos;app, la page de vente, le paiement et la mesure sont dedans. Ouvre un projet vide dans Lovable, Cursor ou Claude Code, et colle-le en entier.</p></div>
    {!idee && <ReprendrePlan vide />}
    {idee && texte && <section className="bloc vedette"><div className="pile"><small className="etiquette">Ton SaaS</small><h2>{idee.nom}</h2></div>
      <Copier texte={texte} libelle="Copier mon prompt" fort />
      <p className="modele petit defile long" tabIndex={0}>{texte}</p>
      <p className="petit doux">Si l&apos;outil s&apos;arrête en route, écris « continue ». Il reprend là où il en était.</p></section>}
    {idee && !texte && <Cadenas titre={`Le prompt qui crée « ${idee.nom} »`}>Un seul texte à coller : les écrans, les données, la page de vente, le paiement mensuel et annuel, et la mesure.</Cadenas>}
  </>;
}
