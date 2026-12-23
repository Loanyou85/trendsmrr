import type { Metadata } from "next";
import { Cadenas } from "@/composants/Cadenas";
import { Coach } from "@/composants/Coach";
import { exigerMembre } from "@/lib/membre";
import { supabaseServeur } from "@/lib/supabase/serveur";
export const metadata: Metadata = { title: "Coach" };
export default async function P() {
  const moi = await exigerMembre();
  const titre = <div className="pile"><h1 className="moyen">Le coach</h1><p>C&apos;est une intelligence artificielle. Elle connaît ton plan, tes tâches et tes chiffres, et elle peut se tromper.</p></div>;
  if (!moi.abonne) return <>{titre}<Cadenas titre="250 messages par mois">Pose tes questions sur ta page, ton prix ou ton prochain message à envoyer.</Cadenas></>;
  const supabase = await supabaseServeur();
  const [m, s] = await Promise.all([
    supabase.from("messages_coach").select("role, contenu").order("id", { ascending: false }).limit(40),
    supabase.rpc("solde_credits").single<{ inclus: number; achetes: number }>(),
  ]);
  if (m.error || s.error) throw new Error((m.error ?? s.error)!.message);
  return <>{titre}<Coach depart={(m.data as { role: "user" | "assistant"; contenu: string }[]).reverse()} solde={s.data.inclus + s.data.achetes} /></>;
}
