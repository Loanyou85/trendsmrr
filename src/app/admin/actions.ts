"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { exigerAdmin } from "@/lib/membre";
import { supabaseServeur } from "@/lib/supabase/serveur";
/** Ajoute ou retire cet appareil des notifications de visite. */
export async function reglerAlerte(a: { endpoint: string; p256dh: string; auth: string }, activer: boolean): Promise<boolean> {
  await exigerAdmin();
  const { error } = await (await supabaseServeur()).rpc("admin_alerte", { p_endpoint: String(a.endpoint), p_p256dh: String(a.p256dh), p_auth: String(a.auth), p_activer: activer === true });
  if (error) console.error("alerte", error.message);
  return !error;
}
export async function changerAcces(form: FormData) {
  await exigerAdmin();
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) redirect("/admin?erreur=email");
  const { error } = await (await supabaseServeur()).rpc("admin_acces", { p_email: email, p_offrir: form.get("offrir") === "1" });
  if (error) throw new Error(error.message);
  revalidatePath("/admin");
  redirect("/admin");
}
