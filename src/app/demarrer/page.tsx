import type { Metadata } from "next";
import { Tunnel } from "@/composants/Cadre";
import { Demarrage } from "@/composants/Demarrage";
import { SCENE } from "@/lib/scene";
export const metadata: Metadata = { title: "Lance ton SaaS avec Claude", description: "Trois questions, puis tu branches TrendsMRR à Claude. Il trouve ton idée et construit ton SaaS avec toi." };
export default function P() { return <Tunnel><Demarrage s={SCENE} /></Tunnel>; }
