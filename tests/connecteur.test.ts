import { test } from "node:test";
import assert from "node:assert/strict";
import { adresseRetour, lireDemande, metadonnees, nomDuRetour, ressource, retourAdmis, suiteAdmise } from "../src/lib/connecteur/oauth.ts";
import { CHANTIER, cahier, etapeChantier } from "../src/lib/chantier.ts";
import { IDEES } from "../src/lib/idees.ts";

const CLAUDE = "https://claude.ai/api/mcp/auth_callback", DEFI = "a".repeat(43);
test("connexion : seuls Claude et l'ordinateur de la personne peuvent recevoir un code", () => {
  for (const x of [CLAUDE, "http://localhost:1234/callback", "http://127.0.0.1:9/callback"]) assert.ok(retourAdmis(x), x);
  for (const x of ["https://claude.ai.pirate.com/api/mcp/auth_callback", "https://pirate.com", "http://localhost.pirate.com/", "http://user@localhost/", "https://claude.ai/autre", "javascript:alert(1)", "", null, {}]) assert.ok(!retourAdmis(x), String(x));
  assert.equal(nomDuRetour(CLAUDE), "Claude");
});
test("connexion : une demande incomplète ne passe pas", () => {
  const q = { client_id: "x", redirect_uri: CLAUDE, response_type: "code", code_challenge: DEFI, code_challenge_method: "S256", state: "é&=" };
  assert.ok(lireDemande(q).ok);
  for (const k of ["client_id", "redirect_uri", "response_type", "code_challenge", "code_challenge_method"]) assert.ok(!lireDemande({ ...q, [k]: "" }).ok, k);
  assert.ok(!lireDemande({ ...q, code_challenge_method: "plain" }).ok);
  const mauvais = lireDemande({ ...q, redirect_uri: "https://pirate.com" });
  assert.ok(!mauvais.ok && !mauvais.retour);
  assert.equal(new URL(adresseRetour(CLAUDE, { code: "c", state: q.state })).searchParams.get("state"), q.state);
});
test("connexion : adresses publiées et suite après e-mail", () => {
  const s = "https://www.trendsmrr.com";
  assert.equal(ressource(s).resource, `${s}/mcp`); assert.deepEqual(ressource(s).authorization_servers, [metadonnees(s).issuer]);
  assert.equal(suiteAdmise("/oauth/autoriser?client_id=x", ["/app"]), "/oauth/autoriser?client_id=x");
  for (const x of ["//pirate.com", "https://pirate.com", "/oauth/autoriser", "/oauth/autoriser?\\x", "/app/x", undefined]) assert.equal(suiteAdmise(x, ["/app"]), null);
});
test("construction : huit étapes, dans l'ordre, avec un cahier complet", () => {
  assert.equal(etapeChantier([])?.id, "chantier-1"); assert.equal(etapeChantier(CHANTIER.map((e) => e.id)), undefined);
  for (const i of IDEES) { const c = cahier(i, undefined); assert.ok(c.includes(i.nom) && !/undefined|null|NaN/.test(c), i.id); }
});
import * as dire from "../src/lib/connecteur/dire.ts";
import { ideesPour, projetDepuis } from "../src/lib/idees.ts";
import { PASSIONS, validerReponses } from "../src/lib/projet.ts";
test("textes donnés à Claude : complets pour chaque univers, sans trou", () => {
  for (const p of PASSIONS) {
    const r = validerReponses({ passion: p.v, client: "0", heures: 8, style: "clair", objectif: 100000, outil: "claude" }) ?? validerReponses({ passion: p.v, client: "0", heures: 8, style: "sobre", objectif: 100000, outil: "claude" });
    assert.ok(r, p.v);
    const projet = { ...projetDepuis(ideesPour(r)[0], r), profil: r };
    for (const t of [dire.questions(), dire.ideesProposees(projet), dire.etapeEnCours(projet, []), dire.reprise(projet, ["creer-1"]), dire.aujourdhui(projet, ["creer-1"]), dire.etapeEnCours(projet, CHANTIER.map((e) => e.id))]) { assert.ok(t.length > 40); assert.ok(!/undefined|\bnull\b|NaN|\[object/.test(t), t.slice(0, 300)); }
  }
  assert.match(dire.prixCalcule(15, 20, 100), /25 %.*25 sur 100/);
});
import * as max from "../src/lib/connecteur/max.ts";
import { FORFAITS, niveauDe, ouvre } from "../src/lib/offres.ts";
test("offres : chacune ouvre ce que la précédente ouvre, et l'année coûte dix mois", () => {
  assert.deepEqual(FORFAITS.map((f) => f.id), ["starter", "pro", "max"]); assert.deepEqual(FORFAITS.map((f) => f.saas), [1, 3, null]);
  for (const f of FORFAITS) assert.equal(Math.round(f.mois * 1000) / 100, f.an, f.id);
  assert.ok(ouvre("max", "pro") && ouvre("pro", "starter") && ouvre("pro", "pro")); assert.ok(!ouvre("starter", "pro") && !ouvre("pro", "max") && !ouvre(null, "starter"));
  assert.equal(niveauDe("max"), "max"); assert.equal(niveauDe("gratuit"), null); assert.equal(niveauDe(null), null);
});
test("sans offre : Claude reçoit le lien et les trois prix, jamais la méthode", () => {
  assert.match(dire.FERME, /trendsmrr\.com\/tarifs/); for (const f of FORFAITS) assert.ok(dire.FERME.includes(f.nom));
  assert.ok(!/univers|cinq questions/.test(dire.FERME)); assert.match(dire.verrou("max"), /offre Max/);
});
test("offre Max : textes complets, et rien ne s'écrit avant l'analyse", () => {
  const r = validerReponses({ passion: "business", client: "1", heures: 8, style: "clair", objectif: 3000, outil: "claude" })!, p = { ...projetDepuis(ideesPour(r)[0], r), profil: r };
  const c = (nom: string, site: string): max.Concurrent => ({ nom, site, ressemble: "a", comptes: [], videos: [{ lien: "https://t.co/1", accroche: "Salut", format: "Démo" }], marche: "b.", manque: "c" });
  const v: max.Video = { fonction: "f", format: "g", accroche: "Accroche", titre: "t", plans: ["un", "deux"], texte: "x", appel: "y", legende: "z" };
  assert.match(max.contenus(p, false), /d'abord savoir/);
  const avec = { ...p, etude: { concurrents: [c("A", "https://a.com")], constats: ["d"] } }, plan = { ...p, etude: { ...avec.etude, videos: [{ ...v, faite: true, vues: 1200, clics: 30 }, v] } };
  assert.match(max.contenus(avec, false), /30 vidéos/); assert.match(max.contenus(plan, false), /1 vidéos tournées sur 2[\s\S]*Vidéo 2/); assert.match(max.contenus(plan, true), /30 jours/);
  for (const t of [max.etudier(p), max.etudier(avec), max.contenus(avec, false), max.contenus(plan, false), max.pages(p), max.pages(p, max.NOMS_PAGES[1]), max.controle(p), max.bilan(plan, [{ mois: "2027-01-01", mrr: 10, clients: 1 }, { mois: "2027-02-01", mrr: 30, clients: 2 }]), max.bilan(p, []), ...max.OBJETS.map((o) => max.vendre(p, o))]) { assert.ok(t.length > 300); assert.ok(!/undefined|\bnull\b|NaN|\[object/.test(t), t.slice(0, 200)); }
  assert.deepEqual(max.fusionner([c("Éklo", "https://www.capterra.com/p/1"), c("B", "https://tiktok.com/@b")], [c("EKLO", "https://eklo.fr"), c("C", "https://tiktok.com/@c")]).map((x) => x.nom), ["EKLO", "B", "C"]);
});
