import type { Metadata } from "next";
import { Copier } from "@/composants/Copier";
import { ReprendrePlan } from "@/composants/ReprendrePlan";
import { ideeRetenue } from "@/lib/idees";
import { espace, exigerAbonne } from "@/lib/membre";
import { promptCreation } from "@/lib/prompt-creation";
export const metadata: Metadata = { title: "Mon prompt" };
export default async function Prompt() {
  await exigerAbonne();
  const { projet } = await espace();
  const idee = ideeRetenue(projet), texte = idee ? promptCreation(idee, projet?.profil) : null;
  return <><div className="pile"><h1 className="moyen">Un seul prompt. Tout ton SaaS.</h1><p>L&apos;app, la page de vente, le paiement et la mesure sont dedans. Ouvre un projet vide dans Lovable, Cursor ou Claude Code, et colle-le en entier.</p></div>
    {!idee && <ReprendrePlan vide />}
    {idee && texte && <section className="bloc vedette"><div className="pile"><small className="etiquette">Ton SaaS</small><h2>{idee.nom}</h2></div>
      <Copier texte={texte} libelle="Copier mon prompt" fort />
      <p className="modele petit defile long" tabIndex={0}>{texte}</p>
      <p className="petit doux">Si l&apos;outil s&apos;arrête en route, écris « continue ». Il reprend là où il en était.</p></section>}
  </>;
}
