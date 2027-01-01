import type { ReactNode } from "react";
import { euros, prixAffiche, seuilDePerte } from "@/lib/calculs";
import { CHANTIER } from "@/lib/chantier";
import { IDEE_EXEMPLE as EX } from "@/lib/exemple";
import { Coche } from "./Icones";
import { Symbole } from "./Symbole";

/** Les écrans de l'accueil. Ils montrent un seul projet d'exemple, du premier message au prix. Les clients et les montants sont inventés. */
export const Ecran = ({ adresse, titre, etat, children }: { adresse?: string; titre?: string; etat?: string; children: ReactNode }) => <div className="ecran-f" aria-hidden="true">
  <div className="chrome">{adresse ? <><i /><i /><i /><span>{adresse}</span></> : <><strong>{titre}</strong>{etat && <em>{etat}</em>}</>}</div>{children}</div>;

const FACTURES: [string, number, string, string][] = [["Agence Rivage", 840, "Payée", "bon"], ["Café Pilote", 320, "Rappel envoyé", "encours"], ["Menuiserie Colin", 1250, "Payée", "bon"], ["Studio Nord", 480, "En retard", "tard"]];
const Factures = ({ n = 4 }: { n?: number }) => <ul className="factures">{FACTURES.slice(0, n).map(([c, m, e, k]) => <li key={c}><strong>{c}</strong><span>{euros(m)}</span><em className={k}>{e}</em></li>)}</ul>;

const Questions = <Ecran titre="Claude" etat="TrendsMRR connecté"><div className="e-chat">
  <p className="dit">J&apos;ai zéro idée. Je veux lancer mon SaaS.</p>
  <p>Ça marche. Tu connais bien les indépendants. À qui tu veux vendre&nbsp;?</p>
  <ol>{["Des graphistes", "Des artisans", "Des coachs sportifs", "Je ne sais pas encore"].map((t, i) => <li key={t} className={i ? "" : "pris"}><b>{i + 1}</b>{t}</li>)}</ol>
  <small>Question 2 sur 5</small>
</div></Ecran>;

const Idee = <Ecran adresse="trendsmrr.com/app"><div className="e-app">
  <div className="cote"><p><Symbole taille={11} /> TrendsMRR</p>{["Mon SaaS", "Connecteur", "Stratégies", "Radar", "Kylian", "Compte"].map((t, i) => <span key={t} className={i ? "" : "ici"}>{t}</span>)}</div>
  <div className="plein"><small>Idée 1 sur 3</small><h4>{EX.nom}</h4><p>{EX.pitch}</p>
    <dl><div><dt>Client</dt><dd>Graphistes indépendants</dd></div><div><dt>Problème</dt><dd>{EX.probleme}</dd></div><div><dt>Prix de départ</dt><dd>{prixAffiche(EX.prix)} par mois</dd></div><div><dt>Pour viser {euros(3000)}</dt><dd>200 clients</dd></div></dl>
    <b className="noir">Choisir cette idée</b></div>
</div></Ecran>;

const Construction = <Ecran adresse="claude.ai/code"><div className="e-app large">
  <div className="cote"><p>Étape 4 sur {CHANTIER.length}</p><u><i /></u>{CHANTIER.map((e, i) => <span key={e.id} className={i < 3 ? "fini" : i === 3 ? "ici" : ""}><i>{i < 3 && <Coche />}</i>{e.titre}</span>)}</div>
  <div className="plein"><small>Aperçu de ton app</small><div className="apercu"><div><h4>Factures</h4><b>Ajouter</b></div><Factures /></div>
    <p>La première fonction marche. Je mets cette version en ligne.</p></div>
</div></Ecran>;

const EnLigne = <Ecran adresse="ton-saas.vercel.app"><div className="e-site">
  <div className="tete"><strong>Impayés</strong><span>Fonctions</span><span>Prix</span><span>Connexion</span></div>
  <div className="affiche"><h4>{EX.accroche}</h4><p>{EX.pitch}</p><b>Suivre mes factures</b><Factures n={3} /></div>
  <div className="trois">{[["Ajoute", "Un nom, un montant, une date."], ["Oublie", "Le rappel part le bon jour."], ["Encaisse", "Tu vois qui a payé."]].map(([t, d]) => <div key={t}><strong>{t}</strong><p>{d}</p></div>)}</div>
</div></Ecran>;

const Clients = <Ecran titre="Premiers clients" etat="Prêt à envoyer"><div className="e-app">
  <div className="cote jours">{[["Lister 40 graphistes", "Fait"], ["Écrire à dix d'entre eux", "Aujourd'hui"], ["Poser cinq questions", "Ensuite"], ["Montrer la première version", "Ensuite"]].map(([t, j], i) => <div key={t} className={i === 1 ? "ici" : ""}><b>{i + 1}</b><span><strong>{t}</strong><small>{j}</small></span></div>)}</div>
  <div className="plein lettre"><h4>Une question sur tes factures</h4><p>Salut,</p><p>Quand un client te paie en retard, tu fais comment&nbsp;? Je regarde comment les graphistes s&apos;en sortent.</p><p>Je n&apos;ai rien à te vendre, je cherche à comprendre. Tu aurais dix minutes cette semaine&nbsp;?</p><p>Merci, bonne journée.</p><b className="noir">Copier le message</b></div>
</div></Ecran>;

const Prix = <Ecran titre="Ton prix" etat="Calcul fait"><div className="e-prix">
  <div>{[["Prix actuel", prixAffiche(15)], ["Nouveau prix", prixAffiche(20)], ["Clients aujourd'hui", "100"]].map(([t, v]) => <p key={t}><small>{t}</small><span>{v}</span></p>)}</div>
  <div className="verdict"><small>Tu peux perdre</small><strong>{Math.floor(seuilDePerte(15, 20) * 100)} clients</strong><p>et gagner autant qu&apos;avant.</p>
    <table><tbody><tr><td>100 clients à 15&nbsp;€</td><td>{euros(1500)}</td></tr><tr><td>75 clients à 20&nbsp;€</td><td>{euros(1500)}</td></tr></tbody></table></div>
</div></Ecran>;
export const ECRANS_ACCUEIL = [Questions, Idee, Construction, EnLigne, Clients, Prix];
