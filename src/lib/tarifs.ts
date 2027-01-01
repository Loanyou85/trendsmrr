const ECART = 1;
/** Messages du coach. `reference` : le montant relevé chez le concurrent, à baisser de ECART. Pas encore en vente. */
export const RECHARGES: { credits: 200 | 450 | 1000; reference: number; lien: string | null }[] = [
  { credits: 200, reference: 10, lien: null },
  { credits: 450, reference: 20, lien: null },
  { credits: 1000, reference: 40, lien: null },
];
/** Mention obligatoire tant que le vendeur est en franchise de TVA. */
export const MENTION_TVA = "TVA non applicable, article 293 B du CGI";
/** Page Stripe où l'abonné change de carte, télécharge ses factures ou résilie. */
export const PORTAIL: string | null = "https://billing.stripe.com/p/login/9B6cN51mT4mG0MYaT953O00";

/** Arrondi au centime : 19,99 - 1 ne tombe pas juste en virgule flottante. */
export const prixDe = (o: { reference: number | null }) =>
  o.reference === null ? null : Math.round((o.reference - ECART) * 100) / 100;
export const enVente = (o: { reference: number | null; lien: string | null }) => o.reference !== null && o.lien !== null;

/** Attache le paiement au compte connecté. */
export function lienPaiement(lien: string, userId: string, email: string) {
  const u = new URL(lien);
  u.searchParams.set("client_reference_id", userId);
  u.searchParams.set("prefilled_email", email);
  return u.toString();
}

