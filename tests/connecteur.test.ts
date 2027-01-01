import { test } from "node:test";
import assert from "node:assert/strict";
import { adresseRetour, lireDemande, metadonnees, nomDuRetour, ressource, retourAdmis, suiteAdmise } from "../src/lib/connecteur/oauth.ts";
import { CHANTIER, cahier, etapeChantier } from "../src/lib/chantier.ts";
import { IDEES } from "../src/lib/idees.ts";
import { lireDepart, phrase } from "../src/lib/depart.ts";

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
test("première phrase : elle suit les réponses, et rien d'autre n'est relu", () => {
  assert.match(phrase({ depart: "zero", objectif: 100000 }), /zéro idée.*100 000 € par mois/);
  assert.match(phrase({ depart: "precise", objectif: 3000 }), /déjà mon idée/);
  assert.equal(lireDepart({ depart: "x", objectif: 3000 }), null); assert.equal(lireDepart(null), null); assert.equal(lireDepart({ depart: "zero", objectif: 1 }), null);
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
