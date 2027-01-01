import { test } from "node:test";
import assert from "node:assert/strict";
import { clientsPour, simuler, seuilDePerte, recommander } from "../src/lib/calculs.ts";
import { STRATEGIES } from "../src/lib/strategies.ts";
import { promptCreation } from "../src/lib/prompt-creation.ts";
import { IDEES, ideeDe, ideePerso, ideeRetenue, ideesPour, PERSO, projetDepuis } from "../src/lib/idees.ts";
import { extrait, IDEE_EXEMPLE, premierePhrase } from "../src/lib/exemple.ts";
import { CLIENTS, clientsDe, OUTILS, PASSIONS, STYLES, validerMienne, validerReponses } from "../src/lib/projet.ts";
import { PALIERS } from "../src/lib/paliers.ts";
import { ETAPE_VALIDE, ORDRE, sourceDe } from "../src/lib/mesures.ts";
import { economie, OFFRES, parJour, prixDe, RECHARGES, lienPaiement, enVente } from "../src/lib/tarifs.ts";

test("simulation : sans départ ni hausse, le MRR s'additionne", () => {
  const m = simuler({ prix: 10, nouveaux: 3, depart: 0, hausse: 0 });
  assert.equal(m.length, 12);
  assert.equal(m[11].stable, 360);
  assert.equal(m[11].avecHausses, 360);
});
test("simulation : hausses aux mois 5 et 9, pour les nouveaux seulement", () => {
  const m = simuler({ prix: 10, nouveaux: 1, depart: 0, hausse: 50 });
  assert.deepEqual(m.filter((x) => x.hausse).map((x) => x.mois), [5, 9]);
  assert.equal(m[11].avecHausses, 4 * 10 + 4 * 15 + 4 * 22.5);
});
test("seuil de perte", () => {
  assert.ok(Math.abs(seuilDePerte(10, 13) - 3 / 13) < 1e-12);
  assert.equal(seuilDePerte(10, 9), 0);
  assert.equal(seuilDePerte(0, 0), 0);
});
test("recommandation : trois stratégies adaptées, pour chaque profil", () => {
  for (const etape of ["idee", "produit", "premiers", "croissance"] as const)
    for (const canal of ["ecrit", "video", "direct", "produit"] as const) {
      const r = recommander({ offre: "x", cible: "y", etape, canal, prix: 0, clients: 0, heures: 5 }, STRATEGIES);
      assert.ok(r.length >= 2, `${etape}/${canal}`);
      assert.ok(r.every((s) => s.etapes.includes(etape)));
    }
});
test("contenu : identifiants uniques et renvois valides", () => {
  const slugs = STRATEGIES.map((s) => s.slug);
  assert.equal(new Set(slugs).size, 20);
  const taches = PALIERS.flatMap((p) => p.taches);
  assert.equal(new Set(taches.map((t) => t.id)).size, taches.length);
  for (const t of taches) if (t.strategie) assert.ok(slugs.includes(t.strategie), t.strategie);
});
test("tarifs : un euro sous la référence, rien en vente sans prix ni lien", () => {
  assert.deepEqual(RECHARGES.map(prixDe), [9, 19, 39]);
  assert.deepEqual(OFFRES.map(prixDe), [68.99, 28.99, 16.99]);
  assert.deepEqual(OFFRES.map(parJour), [0.19, 0.32, 0.56]);
  assert.deepEqual(OFFRES.map(economie), [66, 43, 0]);
  assert.equal(prixDe({ reference: null }), null);
  assert.equal(enVente({ reference: null, lien: "https://x" }), false);
  assert.match(lienPaiement("https://buy.stripe.com/a", "id-1", "a+b@c.fr"), /client_reference_id=id-1&prefilled_email=a%2Bb%40c.fr/);
});
test("recommandation : le frein déclaré passe devant", () => {
  const base = { offre: "x", cible: "y", etape: "croissance", canal: "produit", prix: 20, clients: 40, heures: 10 } as const;
  assert.equal(recommander({ ...base, frein: "departs" }, STRATEGIES)[0].famille, "Garder");
  assert.equal(recommander({ ...base, frein: "prix" }, STRATEGIES)[0].famille, "Tarifer");
});
test("clients nécessaires pour un objectif", () => {
  assert.equal(clientsPour(1000, 19), 53);
  assert.equal(clientsPour(1000, 0), null);
});
test("questionnaire : les réponses du navigateur sont nettoyées", () => {
  const r = validerReponses({ passion: "sport", client: "3", heures: "15", objectif: 100000, outil: "cursor", style: "<x>" })!;
  assert.deepEqual(r, { passion: "sport", client: "3", heures: 15, objectif: 100000, outil: "cursor", style: "" });
  assert.equal(validerReponses({ passion: "inconnu" }), null); assert.equal(validerReponses("x"), null);
  assert.deepEqual(validerReponses(r), r);
  // Un plan enregistré avec l'ancien questionnaire reste lisible.
  assert.equal(validerReponses({ prenom: "Ana", age: 20, passion: "jeux", heures: 8, objectif: 2000 })!.client, "");
});
test("idées : trois par univers, et un seul prompt complet pour chacune", () => {
  assert.equal(new Set(IDEES.map((i) => i.id)).size, IDEES.length);
  for (const p of PASSIONS) for (const heures of [8, 45]) assert.equal(ideesPour({ passion: p.v, heures }).length, 3);
  for (const i of IDEES) {
    const r = validerReponses({ passion: i.passion, objectif: 5000, heures: 8 })!, p = projetDepuis(ideeDe(i.id)!, r), texte = promptCreation(i);
    assert.equal(p.idee, i.id); assert.equal(p.prix, i.prix);
    for (const x of [i.nom, i.cible, i.probleme, i.accroche, `${i.prix * 10} € par an`, ...i.fonctions, "# Page de vente", "# Premier pas", "# Paiement", "# Mesure"]) assert.ok(texte.includes(x), x);
    assert.ok(!/undefined|null|NaN/.test(texte));
  }
});
test("idée apportée par le membre : nettoyée, retenue, et dans le prompt", () => {
  const saisie: Record<string, string> = { nom: "  Mon  outil ", pitch: "Il trie tout.", cible: "fleuristes", probleme: "Les commandes se perdent.", prix: "24", fonction1: "Noter une commande", fonction3: "Prévenir le client" };
  const m = validerMienne((c) => saisie[c])!;
  assert.deepEqual(m, { nom: "Mon outil", pitch: "Il trie tout.", cible: "fleuristes", probleme: "Les commandes se perdent.", prix: 24, fonctions: ["Noter une commande", "Prévenir le client"] });
  for (const vide of ["nom", "pitch", "cible", "probleme", "fonction1"]) assert.equal(validerMienne((c) => (c === vide || c === "fonction3" ? " " : saisie[c])), null, vide);
  for (const prix of ["0", "abc", "1000"]) assert.equal(validerMienne((c) => (c === "prix" ? prix : saisie[c])), null);
  assert.equal(validerMienne((c) => (c === "nom" ? "x".repeat(500) : saisie[c]))!.nom.length, 60);
  const r = validerReponses({ passion: "sport", objectif: 5000, heures: 8 })!, p = projetDepuis(ideePerso(m, "sport"), r);
  assert.equal(p.idee, PERSO); assert.equal(ideeDe(PERSO), undefined);
  const texte = promptCreation(ideeRetenue({ ...p, profil: { ...r, mienne: m } })!, r);
  for (const x of [m.nom, m.pitch, m.cible, m.probleme, "24 € par mois", ...m.fonctions, "Déduis les tables"]) assert.ok(texte.includes(x), x);
  assert.ok(!/undefined|null|NaN|Tables à prévoir/.test(texte));
  assert.equal(ideeRetenue({ idee: PERSO, profil: r }), undefined); assert.equal(ideeRetenue({ idee: IDEES[0].id, profil: r }), IDEES[0]);
});
test("questionnaire : chaque réponse change l'idée ou le prompt", () => {
  for (const p of PASSIONS) {
    assert.equal(CLIENTS[p.v].length, 3); assert.equal(clientsDe(p.v).length, 4);
    const base = IDEES.filter((i) => i.passion === p.v);
    for (const n of [1, 2, 3]) for (const heures of [8, 45]) {
      const l = ideesPour({ passion: p.v, heures, client: String(n) });
      assert.equal(l[0], base[n - 1]); assert.equal(new Set(l).size, 3);
    }
  }
  const i = IDEES[0], court = promptCreation(i, { heures: 8 }), long = promptCreation(i, { heures: 45 });
  assert.notEqual(court, long); assert.equal(long, promptCreation(i));
  assert.equal(new Set(OUTILS.map((o) => promptCreation(i, { outil: o.v }))).size, 4);
  assert.equal(new Set(STYLES.map((o) => promptCreation(i, { style: o.v }))).size, STYLES.length);
  for (const o of OUTILS) for (const x of STYLES) assert.ok(!/undefined|null|NaN|false/.test(promptCreation(i, { outil: o.v, style: x.v, heures: 8 })));
});
test("mesures : chaque étape est acceptée par la base et la source est lue", () => {
  assert.ok(ORDRE.every((e) => ETAPE_VALIDE.test(e)));
  assert.equal(new Set(ORDRE).size, ORDRE.length);
  assert.equal(sourceDe("?utm_source=TikTok Ads", "", "www.trendsmrr.com"), "tiktokads");
  assert.equal(sourceDe("", "https://l.instagram.com/x", "www.trendsmrr.com"), "instagram.com");
  assert.equal(sourceDe("", "https://www.trendsmrr.com/radar", "www.trendsmrr.com"), "direct");
  assert.equal(sourceDe("", "", "www.trendsmrr.com"), "direct");
});
test("exemple de l'écran des prix : hors du catalogue payant, et jamais le prompt entier", () => {
  assert.equal(ideeDe(IDEE_EXEMPLE.id), undefined);
  assert.ok(IDEES.every((i) => i.nom !== IDEE_EXEMPLE.nom && i.pitch !== IDEE_EXEMPLE.pitch));
  const e = extrait(promptCreation({ ...IDEE_EXEMPLE, passion: "autre" }), 4);
  assert.equal(e.debut.split("\n").length, 4);
  assert.ok(e.total > 60);
  assert.ok(!e.debut.includes(IDEE_EXEMPLE.fonctions[0]));
  const p = premierePhrase(STRATEGIES.find((s) => s.slug === "vingt-conversations")!.modele);
  assert.match(p, /aujourd'hui\.$/); assert.ok(!/\[(métier|problème)\]/.test(p));
});
