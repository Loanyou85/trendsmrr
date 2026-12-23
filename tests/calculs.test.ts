import { test } from "node:test";
import assert from "node:assert/strict";
import { clientsPour, simuler, seuilDePerte, recommander } from "../src/lib/calculs.ts";
import { STRATEGIES } from "../src/lib/strategies.ts";
import { promptsPour } from "../src/lib/prompts.ts";
import { PALIERS } from "../src/lib/paliers.ts";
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
test("prompts : un seul offert, le projet y figure", () => {
  const p = promptsPour({ offre: "Devis express", cible: "électriciens", etape: "produit", canal: "ecrit", prix: 19, clients: 0, heures: 5 });
  assert.deepEqual(p.map((x) => x.libre), [true, false, false, false, false]);
  assert.ok(p.every((x) => x.texte.includes("Devis express") && x.texte.includes("électriciens")));
});
