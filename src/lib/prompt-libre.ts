import type { Projet } from "./calculs";

export type Prompt = { id: string; titre: string; usage: string; libre: boolean; texte: string };
const euro = (n: number) => `${n.toLocaleString("fr-FR")} €`;

export function cadrePrompt(p: Projet) {
  const prix = p.prix > 0 ? `${euro(p.prix)} par mois` : "un prix mensuel que tu me demandes de confirmer avant de l'écrire";
  return {
    contexte: `Contexte\n- Produit : ${p.offre}\n- Client visé : ${p.cible}\n- Prix : ${prix}`,
    regles: "Règles\n- Écris en français simple, avec les mots du client.\n- N'invente ni avis, ni chiffre, ni logo de client.\n- Vérifie l'affichage à 390 px de large et la navigation au clavier.\n- S'il te manque une information, pose la question au lieu de deviner.",
  };
}

/** Le prompt offert. Seul fichier de prompts qui part dans le navigateur. */
export function promptLibre(p: Projet): Prompt {
  const { contexte, regles } = cadrePrompt(p);
  return { id: "page", titre: "La page de vente", usage: "À lancer en premier. Une page, une promesse, un bouton.", libre: true, texte:
`Construis la page de vente de mon produit.

${contexte}

La page contient, dans cet ordre :
1. Un titre qui annonce le résultat obtenu par le client, en moins de dix mots, puis une phrase qui précise pour qui et sans quelle contrainte.
2. Un seul bouton d'action, répété en bas de page avec le même libellé.
3. Le produit montré en situation, avec un exemple réaliste indiqué comme exemple.
4. Les trois hésitations probables de ce client, chacune avec une réponse directe.
5. Le prix, ce qu'il comprend et la façon d'arrêter.

Propose-moi d'abord trois titres différents et attends mon choix avant de coder.

${regles}` };
}
