"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { exigerMembre } from "@/lib/membre";
import { PALIERS } from "@/lib/paliers";
import { ideeDe, ideesPour, projetDepuis } from "@/lib/idees";
import { validerReponses } from "@/lib/projet";
import { supabaseServeur } from "@/lib/supabase/serveur";

export async function enregistrerProjet(brut: unknown): Promise<boolean> {
  const moi = await exigerMembre();
  const r = validerReponses(brut);
  if (!r) return false;
  const p = projetDepuis(ideesPour(r)[0], r);
  const { error } = await (await supabaseServeur()).from("projets").upsert({ ...p, user_id: moi.id, updated_at: new Date().toISOString() });
  if (error) { console.error("projet", error.message); return false; }
  revalidatePath("/app", "layout");
  return true;
}

/** Change l'idée retenue. Les deux autres idées font partie de l'accès payant. */
export async function choisirIdee(id: string) {
  const moi = await exigerMembre();
  const supabase = await supabaseServeur();
  const { data } = await supabase.from("projets").select("profil").maybeSingle();
  const r = validerReponses(data?.profil), i = ideeDe(id);
  if (!moi.abonne || !r || !i || !ideesPour(r).includes(i)) return;
  const { offre, cible, prix, canal, idee } = projetDepuis(i, r);
  const { error } = await supabase.from("projets").update({ offre, cible, prix, canal, idee, updated_at: new Date().toISOString() }).eq("user_id", moi.id);
  if (error) throw new Error(error.message);
  revalidatePath("/app", "layout");
}

export async function cocher(tache: string, fait: boolean) {
  const moi = await exigerMembre();
  const palier = PALIERS.findIndex((p) => p.taches.some((t) => t.id === tache));
  if (palier < 0 || (palier > 0 && !moi.abonne)) return;
  const table = (await supabaseServeur()).from("progression");
  const { error } = fait ? await table.upsert({ user_id: moi.id, tache }) : await table.delete().eq("user_id", moi.id).eq("tache", tache);
  if (error) throw new Error(error.message);
  revalidatePath("/app", "layout");
}

export async function ajouterReleve(form: FormData) {
  const moi = await exigerMembre();
  const mois = String(form.get("mois") ?? ""), mrr = Number(form.get("mrr")), clients = Number(form.get("clients"));
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(mois) || !(mrr >= 0 && mrr < 1e9) || !(Number.isInteger(clients) && clients >= 0 && clients < 1e9)) redirect("/app/chiffres?erreur=1");
  const { error } = await (await supabaseServeur()).from("releves").upsert({ user_id: moi.id, mois: `${mois}-01`, mrr, clients });
  if (error) throw new Error(error.message);
  revalidatePath("/app/chiffres");
  redirect("/app/chiffres");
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
