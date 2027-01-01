"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { exigerAbonne, exigerMembre } from "@/lib/membre";
import { PALIERS } from "@/lib/paliers";
import { supabaseServeur } from "@/lib/supabase/serveur";

export async function cocher(tache: string, fait: boolean) {
  const moi = await exigerAbonne();
  if (!PALIERS.some((p) => p.taches.some((t) => t.id === tache))) return;
  const table = (await supabaseServeur()).from("progression");
  const { error } = fait ? await table.upsert({ user_id: moi.id, tache }) : await table.delete().eq("user_id", moi.id).eq("tache", tache);
  if (error) throw new Error(error.message);
  revalidatePath("/app", "layout");
}

/** Coupe une connexion de Claude. La base ne laisse supprimer que les siennes. */
export async function couperConnexion(id: string) {
  const moi = await exigerMembre();
  const { error } = await (await supabaseServeur()).from("connecteur_acces").delete().eq("id", id).eq("user_id", moi.id);
  if (error) throw new Error(error.message);
  revalidatePath("/app", "layout");
}

export async function effacerCoach() {
  const moi = await exigerMembre();
  const { error } = await (await supabaseServeur()).from("messages_coach").delete().eq("user_id", moi.id);
  if (error) throw new Error(error.message);
  revalidatePath("/app/coach");
}

export async function supprimerCompte(form: FormData) {
  await exigerMembre();
  if (form.get("accord") !== "on") redirect("/app/compte?erreur=accord");
  const supabase = await supabaseServeur();
  const { data, error } = await supabase.rpc("supprimer_mon_compte");
  if (error) throw new Error(error.message);
  if (!data) redirect("/app/compte?erreur=abonnement");
  await supabase.auth.signOut({ scope: "local" });
  redirect("/");
}
