import type { ReactNode } from "react";
import { euros, prixAffiche } from "@/lib/calculs";
import { CHANTIER } from "@/lib/chantier";
import { IDEE_EXEMPLE as EX } from "@/lib/exemple";
import { Coche } from "./Icones";
import { Symbole } from "./Symbole";

/** Les écrans de l'accueil. Ils montrent un seul projet d'exemple, du premier message au prix. Les clients et les montants sont inventés. */
export const Ecran = ({ adresse, titre, etat, children }: { adresse?: string; titre?: string; etat?: string; children: ReactNode }) => <div className="ecran-f" aria-hidden="true">
  <div className="chrome">{adresse ? <><i /><i /><i /><span>{adresse}</span></> : <><strong>{titre}</strong>{etat && <em>{etat}</em>}</>}</div>{children}</div>;

/** L'appel d'outil, comme Claude l'affiche. */
const Appel = ({ n }: { n: string }) => <p className="appel-o"><Symbole taille={10} /> trendsmrr · <code>{n}</code><Coche /></p>;

const FACTURES: [string, number, string, string][] = [["Agence Rivage", 840, "Payée", "bon"], ["Café Pilote", 320, "Rappel envoyé", "encours"], ["Menuiserie Colin", 1250, "Payée", "bon"], ["Studio Nord", 480, "En retard", "tard"]];
const Factures = ({ n = 4 }: { n?: number }) => <ul className="factures">{FACTURES.slice(0, n).map(([c, m, e, k]) => <li key={c}><strong>{c}</strong><span>{euros(m)}</span><em className={k}>{e}</em></li>)}</ul>;

const Questions = <Ecran titre="Claude" etat="TrendsMRR connecté"><div className="e-chat">
  <p className="dit">J&apos;ai zéro idée. Je veux lancer mon SaaS.</p>
  <Appel n="commencer" />
  <p>Ça marche. Tu connais bien les indépendants. À qui tu veux vendre&nbsp;?</p>
  <ol>{["Des graphistes", "Des artisans", "Des coachs sportifs", "Je ne sais pas encore"].map((t, i) => <li key={t} className={i ? "" : "pris"}><b>{i + 1}</b>{t}</li>)}</ol>
  <small>Question 2 sur 5</small>
</div></Ecran>;

const Idee = <Ecran adresse="trendsmrr.com/app"><div className="e-app">
  <div className="cote"><p><Symbole taille={11} /> TrendsMRR</p>{["Mon SaaS", "Connecteur", "Contenu", "Stratégies", "Radar", "Compte"].map((t, i) => <span key={t} className={i ? "" : "ici"}>{t}</span>)}</div>
  <div className="plein"><Appel n="trouver_idees" /><h4>{EX.nom}</h4><p>{EX.pitch}</p>
    <dl><div><dt>Client</dt><dd>Graphistes indépendants</dd></div><div><dt>Problème</dt><dd>{EX.probleme}</dd></div><div><dt>Prix de départ</dt><dd>{prixAffiche(EX.prix)} par mois</dd></div><div><dt>Pour viser {euros(3000)}</dt><dd>200 clients</dd></div></dl>
    <b className="noir">Choisir cette idée</b></div>
</div></Ecran>;

const Construction = <Ecran adresse="claude.ai/code"><div className="e-app large">
  <div className="cote"><p>Étape 4 sur {CHANTIER.length}</p><u><i /></u>{CHANTIER.map((e, i) => <span key={e.id} className={i < 3 ? "fini" : i === 3 ? "ici" : ""}><i>{i < 3 && <Coche />}</i>{e.titre}</span>)}</div>
  <div className="plein"><Appel n="construire_mon_saas" /><div className="apercu"><div><h4>Factures</h4><b>Ajouter</b></div><Factures /></div>
    <p>La première fonction marche. Je mets cette version en ligne.</p></div>
</div></Ecran>;

const EnLigne = <Ecran adresse="ton-saas.vercel.app"><div className="e-site">
  <div className="tete"><strong>Impayés</strong><span>Fonctions</span><span>Prix</span><span>Connexion</span></div>
  <div className="affiche"><h4>{EX.accroche}</h4><p>{EX.pitch}</p><b>Suivre mes factures</b><Factures n={3} /></div>
  <div className="trois">{[["Ajoute", "Un nom, un montant, une date."], ["Oublie", "Le rappel part le bon jour."], ["Encaisse", "Tu vois qui a payé."]].map(([t, d]) => <div key={t}><strong>{t}</strong><p>{d}</p></div>)}</div>
</div></Ecran>;

const Clients = <Ecran titre="Premiers clients" etat="Prêt à envoyer"><div className="e-app">
  <div className="cote jours">{[["Lister 40 graphistes", "Fait"], ["Écrire à dix d'entre eux", "Aujourd'hui"], ["Poser cinq questions", "Ensuite"], ["Montrer la première version", "Ensuite"]].map(([t, j], i) => <div key={t} className={i === 1 ? "ici" : ""}><b>{i + 1}</b><span><strong>{t}</strong><small>{j}</small></span></div>)}</div>
  <div className="plein lettre"><Appel n="quoi_faire_aujourdhui" /><h4>Une question sur tes factures</h4><p>Salut,</p><p>Quand un client te paie en retard, tu fais comment&nbsp;? Je regarde comment les graphistes s&apos;en sortent.</p><p>Je n&apos;ai rien à te vendre, je cherche à comprendre. Tu aurais dix minutes cette semaine&nbsp;?</p><p>Merci, bonne journée.</p><b className="noir">Copier le message</b></div>
</div></Ecran>;

const VIDEOS: [string, string][] = [["Il me doit 480 € depuis deux mois.", "Le problème en direct"], ["Regarde ce que j'envoyais avant.", "Avant / après"], ["Un rappel, en quatre secondes.", "La démo en une prise"], ["Trois phrases pour être payé.", "La méthode en trois points"]];
const Contenu = <Ecran titre="Ton contenu" etat="Offre Max"><div className="e-videos"><Appel n="strategie_contenu" /><h4>Les prochaines à tourner</h4>
  <ol>{VIDEOS.map(([a, f], i) => <li key={a} className={i ? "" : "pris"}><b>{i + 1}</b><span><strong>{a}</strong><small>{f}</small></span></li>)}</ol>
  <p><strong>À filmer</strong> Ta facture en retard à l&apos;écran, puis le clic sur « Rappeler ».</p></div></Ecran>;

const OUTILS = [["TrendsMRR", "Les questions, l'idée, la méthode"], ["Claude", "Il écrit le code avec toi"], ["GitHub", "Là où ton code est gardé"], ["Vercel", "Là où ton site vit"], ["Supabase", "Les comptes et les données"], ["Stripe", "Là où tu encaisses"]];
const Outils = <ul className="e-outils">{OUTILS.map(([n, d]) => <li key={n}><strong>{n}</strong><span>{d}</span></li>)}</ul>;
export const ECRANS_ACCUEIL = [Questions, Idee, Construction, EnLigne, Clients, Contenu, Outils];
