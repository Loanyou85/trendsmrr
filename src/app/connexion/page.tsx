import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Tunnel } from "@/composants/Cadre";
import { Connexion } from "@/composants/Connexion";
import { membre } from "@/lib/membre";
export const metadata: Metadata = { title: "Connexion", robots: { index: false } };
const SUITES = ["/app", "/tarifs", "/admin"];

export default async function P({ searchParams }: { searchParams: Promise<{ suite?: string }> }) {
  const { suite } = await searchParams;
  const vers = SUITES.find((s) => s === suite) ?? "/app";
  if (await membre()) redirect(vers);
  return <Tunnel><div className="colonne"><div className="pile"><h1>Entre ton e-mail, ton plan te suit</h1><p className="doux">Pas de mot de passe. On t&apos;envoie un code par e-mail, et ton compte se crée tout seul la première fois.</p></div><Connexion suite={vers} origine={vers === "/tarifs" ? "offres" : "connexion"} /></div></Tunnel>;
}
