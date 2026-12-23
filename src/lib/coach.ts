/** Côté serveur. Tant que COACH_MODELE manque sur l'hébergement, le coach ne peut pas répondre : on ne le vend donc pas. */
export const COACH_OUVERT = Boolean(process.env.COACH_MODELE);
