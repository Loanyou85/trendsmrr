import type { Scene } from "@/composants/Conversation";
import { prixAffiche } from "./calculs";
import { CHANTIER } from "./chantier";
import { IDEE_EXEMPLE } from "./exemple";
/** La conversation d'exemple, préparée côté serveur : seuls les titres des étapes partent vers le navigateur. */
export const SCENE: Scene = { nom: IDEE_EXEMPLE.nom, pitch: IDEE_EXEMPLE.pitch, prix: prixAffiche(IDEE_EXEMPLE.prix), etapes: CHANTIER.map((e) => e.titre) };
