import type { Metadata } from "next";
import { Cadenas } from "@/composants/Cadenas";
import { coach } from "@/lib/coach";
import { Coach } from "@/composants/Coach";
import { COACH, Portrait } from "@/composants/Kylian";
import { exigerMembre } from "@/lib/membre";
import { supabaseServeur } from "@/lib/supabase/serveur";
export const metadata: Metadata = { title: "Kylian, ton coach IA" };
export default async function P() {
  const [moi, { modele }] = await Promise.all([exigerMembre(), coach()]);
  const titre = <div className="pile"><h1 className="moyen qui"><Portrait taille={48} />{COACH}</h1><p>Ton coach est une intelligence artificielle. Il connaît ton idée, tes tâches et tes chiffres, et il peut se tromper.</p></div>;
  if (!modele) return <>{titre}<section className="bloc"><h2>Pas encore ouvert</h2><p>Le coach n'est pas inclus dans l'offre pour l'instant. En attendant, ton prompt, tes paliers et les stratégies sont prêts.</p></section></>;
  if (!moi.abonne) return <>{titre}<Cadenas titre="250 messages par mois">Pose tes questions sur ton idée, ton SaaS, ton prix ou ton prochain message à envoyer.</Cadenas></>;
  const supabase = await supabaseServeur();
  const [m, s] = await Promise.all([
    supabase.from("messages_coach").select("role, contenu").order("id", { ascending: false }).limit(40),
    supabase.rpc("solde_credits").single<{ inclus: number; achetes: number }>(),
  ]);
  if (m.error || s.error) throw new Error((m.error ?? s.error)!.message);
  return <>{titre}<Coach depart={(m.data as { role: "user" | "assistant"; contenu: string }[]).reverse()} solde={s.data.inclus + s.data.achetes} /></>;
}
