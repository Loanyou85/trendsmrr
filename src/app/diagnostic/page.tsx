import type { Metadata } from "next";
import { Tunnel } from "@/composants/Cadre";
import { Diagnostic } from "@/composants/Diagnostic";
export const metadata: Metadata = { title: "Trouve ton SaaS", description: "Quelques questions à choix, puis tu débloques ton plan pour créer ton SaaS avec l'IA et trouver tes premiers clients." };
export default function P() { return <Tunnel><Diagnostic /></Tunnel>; }
