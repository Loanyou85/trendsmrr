import type { Idee } from "./idees";

/** L'exemple montré sur le site. Il n'est pas dans IDEES : les idées du catalogue restent réservées à l'accès payant. */
export const IDEE_EXEMPLE: Omit<Idee, "passion"> = {
  id: "exemple", nom: "Le suivi des impayés", pitch: "Tes factures en retard se relancent toutes seules.",
  cible: "graphistes indépendants", probleme: "Ils attendent leur argent des semaines, et n'osent pas réclamer.",
  prix: 15, canal: "direct", effort: 1,
  fonctions: ["Ajouter une facture avec son montant et sa date", "Envoyer un rappel poli quand la date est passée", "Voir d'un coup d'œil qui n'a pas payé", "Arrêter les rappels dès que la facture est payée"],
  donnees: ["indépendant", "client", "facture", "rappel"], accroche: "Tes clients paient. Tu n'as plus à courir après.",
};
