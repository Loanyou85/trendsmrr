/**
 * Prix payés par le client, en euros. Le vendeur ne facture pas de TVA. Règle : tarif public de FirstMRR moins 1 €.
 * `reference` = montant relevé chez FirstMRR. Tant qu'il vaut null, l'offre n'est pas en vente
 * et le site l'indique : on n'affiche jamais un prix supposé.
 * `lien` = lien de paiement Stripe (public par nature).
 */
export type Offre = { id: "annuel" | "trimestre" | "mensuel"; nom: string; periode: string; reference: number | null; mois: number; lien: string | null };
const ECART = 1;

// Références relevées le 23/12/2026 sur l'écran d'abonnement de FirstMRR.
export const OFFRES: Offre[] = [
  { id: "annuel", nom: "12 mois", periode: "par an", reference: 69.99, mois: 12, lien: "https://buy.stripe.com/fZu6oH9TpdXg0MY6CT53O02" },
  { id: "trimestre", nom: "3 mois", periode: "tous les 3 mois", reference: 29.99, mois: 3, lien: "https://buy.stripe.com/28E28r5D94mGgLWbXd53O01" },
  { id: "mensuel", nom: "1 mois", periode: "par mois", reference: 17.99, mois: 1, lien: "https://buy.stripe.com/9B6cN51mT4mG0MYaT953O00" },
];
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

const JOURS = { annuel: 365, trimestre: 365 / 4, mensuel: 365 / 12 };
/** Prix ramené au jour, arrondi au centime supérieur pour ne jamais afficher moins que le coût réel. */
export const parJour = (o: Offre) => Math.ceil((prixDe(o)! / JOURS[o.id]) * 100) / 100;
/** Réduction réelle, en %, face au même nombre de mois payés au prix mensuel. */
export const economie = (o: Offre) => Math.floor((1 - prixDe(o)! / (prixDe(OFFRES.find((x) => x.mois === 1)!)! * o.mois)) * 100);
