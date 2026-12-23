"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { exigerAdmin } from "@/lib/membre";
import { supabaseServeur } from "@/lib/supabase/serveur";
export async function changerAcces(form: FormData) {
  await exigerAdmin();
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) redirect("/admin?erreur=email");
  const { error } = await (await supabaseServeur()).rpc("admin_acces", { p_email: email, p_offrir: form.get("offrir") === "1" });
  if (error) throw new Error(error.message);
  revalidatePath("/admin");
  redirect("/admin");
}
