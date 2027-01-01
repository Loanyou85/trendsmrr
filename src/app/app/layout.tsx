import type { Metadata } from "next";
import { Logo } from "@/composants/Cadre";
import { Onglets } from "@/composants/Onglets";
import { exigerMembre } from "@/lib/membre";
export const metadata: Metadata = { title: { default: "Mon espace", template: "%s · TrendsMRR" }, robots: { index: false } };
export default async function Espace({ children }: { children: React.ReactNode }) {
  const moi = await exigerMembre();
  return <div className="cadre membre"><header className="entete"><Logo /><form action="/deconnexion" method="post"><button className="lien-nu">Se déconnecter</button></form></header>{moi.abonne && <Onglets admin={moi.admin} />}<main className="espace">{children}</main></div>;
}
