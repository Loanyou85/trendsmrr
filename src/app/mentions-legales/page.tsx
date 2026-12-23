import type { Metadata } from "next";
import { Page } from "@/composants/Cadre";
import { Contact } from "@/composants/Contact";
import { vendeur } from "@/lib/editeur";
export const metadata: Metadata = { title: "Mentions légales" };
export default async function P() {
  const v = await vendeur();
  return <Page><article className="cadre section article"><h1 className="moyen">Mentions légales</h1>
    <section><h2>Éditeur</h2><dl className="faits"><div><dt>Nom</dt><dd>{v.nom}</dd></div><div><dt>Statut</dt><dd>{v.statut}</dd></div><div><dt>Adresse</dt><dd>{v.adresse}</dd></div><div><dt>Immatriculation</dt><dd>{v.immatriculation}</dd></div></dl><p>Contact : <Contact /></p><p>Directeur de la publication : {v.nom}</p></section>
    <section><h2>Hébergement</h2><p>Site : Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis. Base de données : Supabase, région Irlande (Union européenne).</p></section>
    <section><h2>Marques citées</h2><p>Les outils cités sur le site appartiennent à leurs propriétaires. TrendsMRR n&apos;est affilié à aucun d&apos;eux.</p></section>
  </article></Page>;
}
