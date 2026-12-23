import "server-only";
import { SUPABASE_CLE, SUPABASE_URL } from "./supabase/config";

/** Première ligne d'une table de réglages publique, relue toutes les cinq minutes. */
export async function reglage<T extends object>(table: string, colonnes: string): Promise<Partial<T>> {
  try {
    const r = await fetch(`${SUPABASE_URL}/rest/v1/${table}?select=${colonnes}`, { headers: { apikey: SUPABASE_CLE }, next: { revalidate: 300 } });
    if (!r.ok) throw new Error(String(r.status));
    return (await r.json())[0] ?? {};
  } catch (e) { console.error("réglage", table, e); return {}; }
}
