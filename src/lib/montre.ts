import type { Montre } from "@/composants/Exemple";
import { prixAffiche } from "./calculs";
import { extrait, IDEE_EXEMPLE, premierePhrase } from "./exemple";
import { PALIERS } from "./paliers";
import { promptCreation } from "./prompt-creation";
import { STRATEGIES } from "./strategies";

export const TACHES = PALIERS.flatMap((p) => p.taches).length;
const { nom, pitch, cible, prix, fonctions } = IDEE_EXEMPLE;
/** L'exemple de plan, préparé côté serveur : seul l'extrait du prompt part vers le navigateur. */
export const MONTRE: Montre = {
  nom, pitch, cible, prix: prixAffiche(prix), fonctions: fonctions.slice(0, 2), prompt: extrait(promptCreation({ ...IDEE_EXEMPLE, passion: "autre" }), 4),
  message: premierePhrase(STRATEGIES.find((s) => s.slug === "vingt-conversations")!.modele), strategies: STRATEGIES.length, taches: TACHES,
};
