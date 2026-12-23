import type { Metadata } from "next";
import { Tunnel } from "@/composants/Cadre";
import { Diagnostic } from "@/composants/Diagnostic";
import { PALIERS } from "@/lib/paliers";
import { enFiche, STRATEGIES } from "@/lib/strategies";
export const metadata: Metadata = { title: "Ton plan gratuit", description: "Quelques questions courtes, puis ton point de départ, trois stratégies marketing et un premier prompt." };
export default function P() { return <Tunnel><Diagnostic catalogue={STRATEGIES.map(enFiche)} paliers={PALIERS.map(({ nom, but, repere }) => ({ nom, but, repere }))} /></Tunnel>; }
