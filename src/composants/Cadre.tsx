import Link from "next/link";
import type { ReactNode } from "react";
import { Symbole } from "./Symbole";

export const Logo = () => <Link href="/" className="logo" aria-label="TrendsMRR, accueil"><Symbole taille={26} /><span>TrendsMRR</span></Link>;
export const ACTION = "Lancer mon SaaS";

export function Entete({ connecte = false }: { connecte?: boolean }) {
  return <header className="barre"><div className="cadre entete">
    <a className="saut" href="#contenu">Aller au contenu</a>
    <Logo />
    <nav aria-label="Principal"><Link href="/#comment">Comment ça marche</Link><Link href="/#prix">Prix</Link><Link href="/strategies">Stratégies</Link></nav>
    {connecte ? <Link className="bouton petit-b" href="/app">Mon espace</Link> : <>
      <Link className="discret" href="/connexion">Connexion</Link>
      <Link className="bouton petit-b" href="/demarrer">{ACTION}</Link>
    </>}
  </div></header>;
}
export function Pied() {
  return <footer className="pied"><div className="cadre">
    <div className="marque"><Logo /><p>Le connecteur qui fait passer Claude de « je discute » à « je lance ton SaaS ».</p></div>
    <nav aria-label="Produit"><strong>Produit</strong><Link href="/demarrer">{ACTION}</Link><Link href="/#prix">Prix</Link><Link href="/strategies">Stratégies</Link><Link href="/radar">Radar</Link><Link href="/connexion">Connexion</Link></nav>
    <nav aria-label="Légal"><strong>Légal</strong><Link href="/conditions">Conditions de vente</Link><Link href="/confidentialite">Confidentialité</Link><Link href="/mentions-legales">Mentions légales</Link></nav>
    <p className="note">TrendsMRR ne garantit aucun revenu. TrendsMRR est un service indépendant : il n&apos;est pas édité par Anthropic, qui édite Claude.</p>
  </div></footer>;
}
export const Page = ({ children, connecte }: { children: ReactNode; connecte?: boolean }) => <><Entete connecte={connecte} /><main id="contenu">{children}</main><Pied /></>;
/** Écrans où l'on ne fait qu'une chose : le logo, et rien pour s'échapper. */
export const Tunnel = ({ children }: { children: ReactNode }) => <div className="fond-tunnel"><header className="cadre entete seule"><Logo /></header><main id="contenu" className="tunnel">{children}</main></div>;
