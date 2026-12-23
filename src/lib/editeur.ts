const A_COMPLETER = "à compléter avant l'ouverture des ventes";
const v = (x?: string) => x?.trim() || A_COMPLETER;
/** Identité légale, lue dans les variables d'environnement. */
export const EDITEUR = {
  nom: v(process.env.EDITEUR_NOM), statut: v(process.env.EDITEUR_STATUT), adresse: v(process.env.EDITEUR_ADRESSE),
  immatriculation: v(process.env.EDITEUR_IMMATRICULATION), email: process.env.EDITEUR_EMAIL?.trim() || "maavosupport@gmail.com",
};
