import type { Metadata } from "next";
import { Logo } from "@/composants/Cadre";
import { Onglets } from "@/composants/Onglets";
import { coach } from "@/lib/coach";
import { exigerMembre } from "@/lib/membre";
export const metadata: Metadata = { title: { default: "Mon espace", template: "%s · TrendsMRR" }, robots: { index: false } };
export default async function Espace({ children }: { children: React.ReactNode }) {
  const [moi, { ouvert }] = await Promise.all([exigerMembre(), coach()]);
  return <div className="cadre membre"><header className="entete"><Logo /><form action="/deconnexion" method="post"><button className="lien-nu">Se déconnecter</button></form></header>{moi.offre && <Onglets admin={moi.admin} offre={moi.offre} coach={ouvert} />}<main className="espace">{children}</main></div>;
}
