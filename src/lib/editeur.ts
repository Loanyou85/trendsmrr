import { SUPABASE_CLE, SUPABASE_URL } from "./supabase/config";

export const EDITEUR = { email: process.env.EDITEUR_EMAIL?.trim() || "maavosupport@gmail.com" };

type Vendeur = { nom: string; statut: string; adresse: string; immatriculation: string };
const A_COMPLETER = "à compléter";
/** Identité légale, lue dans la table « vendeur » et relue toutes les cinq minutes. Un champ vide se voit sur la page. */
export async function vendeur(): Promise<Vendeur> {
  let l: Partial<Record<keyof Vendeur, string | null>> = {};
  try {
    const r = await fetch(`${SUPABASE_URL}/rest/v1/vendeur?select=nom,statut,adresse,immatriculation`, { headers: { apikey: SUPABASE_CLE }, next: { revalidate: 300 } });
    if (!r.ok) throw new Error(String(r.status));
    l = (await r.json())[0] ?? {};
  } catch (e) { console.error("vendeur", e); }
  const v = (x?: string | null) => x?.trim() || A_COMPLETER;
  return { nom: v(l.nom), statut: v(l.statut), adresse: v(l.adresse), immatriculation: v(l.immatriculation) };
}
