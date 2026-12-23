import { reglage } from "./reglages";

export const EDITEUR = { email: process.env.EDITEUR_EMAIL?.trim() || "maavosupport@gmail.com" };

type Vendeur = { nom: string; statut: string; adresse: string; immatriculation: string };
/** Identité légale, lue dans la table « vendeur ». Un champ vide se voit sur la page. */
export async function vendeur(): Promise<Vendeur> {
  const l = await reglage<Record<keyof Vendeur, string | null>>("vendeur", "nom,statut,adresse,immatriculation");
  const v = (x?: string | null) => x?.trim() || "à compléter";
  return { nom: v(l.nom), statut: v(l.statut), adresse: v(l.adresse), immatriculation: v(l.immatriculation) };
}
