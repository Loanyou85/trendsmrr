import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import "./globals.css";

const texte = Geist({ subsets: ["latin"], variable: "--texte", display: "swap" });

export const metadata: Metadata = {
  title: { default: "TrendsMRR : arrête de construire, commence à vendre", template: "%s · TrendsMRR" },
  description: "Quelques questions, puis la stratégie marketing à lancer cette semaine, les mots pour vendre et le bon moment pour monter ton prix.",
};
export const viewport: Viewport = { themeColor: "#030509" };

export default function Racine({ children }: { children: React.ReactNode }) {
  return <html lang="fr" className={texte.variable}><body>{children}</body></html>;
}
