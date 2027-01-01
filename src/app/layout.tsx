import type { Metadata, Viewport } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import { Pages } from "@/composants/Mesure";
import { SITE } from "@/lib/site";
import "./globals.css";

const texte = Inter({ subsets: ["latin"], variable: "--texte", display: "swap" });
const titre = Plus_Jakarta_Sans({ subsets: ["latin"], weight: "800", variable: "--titre", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  alternates: { canonical: "./" },
  title: { default: "TrendsMRR : lance ton SaaS avec Claude, même sans idée", template: "%s · TrendsMRR" },
  description: "Branche TrendsMRR à Claude. Il te pose les questions, trouve ton idée, construit et met en ligne ton SaaS avec toi, puis t'aide à trouver tes clients.",
};
export const viewport: Viewport = { themeColor: "#ffffff" };

export default function Racine({ children }: { children: React.ReactNode }) {
  return <html lang="fr" className={`${texte.variable} ${titre.variable}`}><body>{children}<Pages /></body></html>;
}
