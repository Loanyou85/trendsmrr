import { reglage } from "./reglages";

/** Le coach répond dès qu'un modèle est réglé. On ne le vend que lorsqu'il est marqué « ouvert ». */
export async function coach() {
  const r = await reglage<{ modele: string | null; ouvert: boolean }>("reglage_coach", "modele,ouvert");
  const modele = process.env.COACH_MODELE?.trim() || r.modele?.trim() || null;
  return { modele, ouvert: Boolean(modele && r.ouvert) };
}
