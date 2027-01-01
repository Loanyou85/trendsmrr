import Link from "next/link";
import type { ReactNode } from "react";
import { Symbole } from "./Symbole";

export function Logo() {
  return <Link href="/" className="logo" aria-label="TrendsMRR, accueil"><Symbole /><span>TrendsMRR</span></Link>;
}

export function Entete({ connecte = false }: { connecte?: boolean }) {
  return (
    <header className="barre"><div className="cadre entete">
      <a className="saut" href="#contenu">Aller au contenu</a>
      <Logo />
      {connecte ? <Link className="bouton petit-b" href="/app">Mon espace</Link> : <>
        <Link className="discret" href="/connexion">Connexion</Link>
        <Link className="bouton petit-b" href="/diagnostic">Trouver mon idée</Link>
      </>}
    </div></header>
  );
}

export function Pied() {
  return (
    <footer className="pied"><div className="cadre">
      <div className="marque"><Logo /><p>De ta première vente à un revenu qui tombe chaque mois.</p></div>
      <nav aria-label="Produit"><strong>Produit</strong><Link href="/diagnostic">Trouver mon idée</Link><Link href="/strategies">Stratégies</Link><Link href="/radar">Radar</Link><Link href="/connexion">Connexion</Link></nav>
      <nav aria-label="Légal"><strong>Légal</strong><Link href="/conditions">Conditions de vente</Link><Link href="/confidentialite">Confidentialité</Link><Link href="/mentions-legales">Mentions légales</Link></nav>
      <p className="note">TrendsMRR ne garantit aucun revenu. Les simulations sont des calculs, pas des prévisions.</p>
      <p className="geant" aria-hidden="true">TrendsMRR</p>
    </div></footer>
  );
}

export function Page({ children, connecte }: { children: ReactNode; connecte?: boolean }) {
  return <><Entete connecte={connecte} /><main id="contenu">{children}</main><Pied /></>;
}
/** Écrans où l'on ne fait qu'une chose : le logo, et rien pour s'échapper. */
export function Tunnel({ children }: { children: ReactNode }) {
  return <><header className="cadre entete seule"><Logo /></header><main id="contenu" className="tunnel">{children}</main></>;
}
