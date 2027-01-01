import type { Metadata, Viewport } from "next";
import { Figtree } from "next/font/google";
import { Pages } from "@/composants/Mesure";
import { SITE } from "@/lib/site";
import "./globals.css";

const texte = Figtree({ subsets: ["latin"], variable: "--texte", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  alternates: { canonical: "./" },
  title: { default: "TrendsMRR : lance ton SaaS avec Claude, même sans idée", template: "%s · TrendsMRR" },
  description: "Branche TrendsMRR à Claude. Il te pose les questions, trouve ton idée, construit et met en ligne ton SaaS avec toi, puis t'aide à trouver tes clients.",
};
export const viewport: Viewport = { themeColor: "#ffffff" };

export default function Racine({ children }: { children: React.ReactNode }) {
  return <html lang="fr" className={texte.variable}><body>{children}<Pages /></body></html>;
}
