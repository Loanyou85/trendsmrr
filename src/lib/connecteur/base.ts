import "server-only";
import { createClient } from "@supabase/supabase-js";
import { SUPABASE_CLE, SUPABASE_URL } from "@/lib/supabase/config";

/** La base vue par le connecteur : aucune session, seulement des fonctions qui exigent un jeton. */
const base = createClient(SUPABASE_URL, SUPABASE_CLE, { auth: { persistSession: false, autoRefreshToken: false } });
export async function appeler<T>(nom: `connecteur_${string}`, p: Record<string, unknown>): Promise<T> {
  const { data, error } = await base.rpc(nom, p);
  if (error) { console.error(nom, error.message); throw new Error("La base n'a pas répondu"); }
  return data as T;
}
