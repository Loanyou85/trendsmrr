import "server-only";
import { SITE } from "@/lib/site";
/** L'adresse du site pour les documents de connexion. Fixe en ligne, locale pendant les essais. */
export const origine = () => process.env.CONNECTEUR_SITE ?? SITE;
