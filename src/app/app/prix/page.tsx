import type { Metadata } from "next";
import { LaboPrix } from "@/composants/LaboPrix";
import { espace, exigerAbonne } from "@/lib/membre";
export const metadata: Metadata = { title: "Labo de prix" };
export default async function Prix() {
  await exigerAbonne();
  const { projet } = await espace();
  return <><div className="pile"><h1 className="moyen">Le labo de prix</h1><p>Avant d&apos;augmenter, regarde combien de clients tu peux te permettre de perdre.</p></div>
    <LaboPrix prix={projet?.prix ?? 0} clients={projet?.clients ?? 0} objectif={projet?.objectif ?? 1000} offre={projet?.offre ?? "[ton produit]"} />
  </>;
}
