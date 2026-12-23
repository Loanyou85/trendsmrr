import type { Metadata } from "next";
import { Tunnel } from "@/composants/Cadre";
import { Diagnostic } from "@/composants/Diagnostic";
export const metadata: Metadata = { title: "Ton plan gratuit", description: "Quelques questions à choix, puis ton plan pour créer ton SaaS avec l'IA et trouver tes premiers clients." };
export default function P() { return <Tunnel><Diagnostic /></Tunnel>; }
