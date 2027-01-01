import type { Metadata } from "next";
import { Tunnel } from "@/composants/Cadre";
import { Copier } from "@/composants/Copier";
import { Guide } from "@/composants/Guide";
import { SITE } from "@/lib/site";
export const metadata: Metadata = { title: "Mets TrendsMRR dans ton Claude", description: "Ajoute le connecteur TrendsMRR à Claude en quatre étapes, puis lance ton SaaS en lui parlant." };
export default function P() {
  return <Tunnel><div className="colonne">
    <div className="pile"><h1>Mets TrendsMRR dans ton Claude</h1><p>Quatre étapes, une seule fois. Ensuite, tu choisis ton offre avec Claude et il se met au travail.</p></div>
    <div className="info sur-telephone"><p>Tu es sur ton téléphone&nbsp;? C&apos;est plus simple sur un ordinateur. Envoie-toi cette page.</p><Copier texte={`${SITE}/brancher`} libelle="Copier le lien de la page" /></div>
    <section className="bloc"><Guide visiteur /></section>
  </div></Tunnel>;
}
