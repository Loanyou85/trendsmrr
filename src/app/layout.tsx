import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Pages } from "@/composants/Mesure";
import { SITE } from "@/lib/site";
import "./globals.css";

const texte = Geist({ subsets: ["latin"], variable: "--texte", display: "swap" });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--mono", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  alternates: { canonical: "./" },
  title: { default: "TrendsMRR : lance ton SaaS, avec ou sans idée", template: "%s · TrendsMRR" },
  description: "Réponds à six questions, puis débloque ton plan : une idée de SaaS ou la tienne, le prompt qui la crée avec l'IA et les stratégies pour trouver tes clients.",
};
export const viewport: Viewport = { themeColor: "#030509" };

export default function Racine({ children }: { children: React.ReactNode }) {
  return <html lang="fr" className={`${texte.variable} ${mono.variable}`}><body>{children}<Pages /></body></html>;
}
