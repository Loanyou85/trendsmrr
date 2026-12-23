import type { Metadata } from "next";
import { Cadenas } from "@/composants/Cadenas";
import { LaboPrix } from "@/composants/LaboPrix";
import { espace, exigerMembre } from "@/lib/membre";
export const metadata: Metadata = { title: "Labo de prix" };
export default async function Prix() {
  const [moi, { projet }] = await Promise.all([exigerMembre(), espace()]);
  return <><div className="pile"><h1 className="moyen">Le labo de prix</h1><p>Avant d&apos;augmenter, regarde combien de clients tu peux te permettre de perdre.</p></div>
    {moi.abonne ? <LaboPrix prix={projet?.prix ?? 0} clients={projet?.clients ?? 0} objectif={projet?.objectif ?? 1000} offre={projet?.offre ?? "[ton produit]"} />
      : <Cadenas titre="Le calcul se fait avec tes chiffres">Ton seuil de perte, le nombre de clients qu&apos;il te faut et l&apos;annonce prête à envoyer.</Cadenas>}
  </>;
}
