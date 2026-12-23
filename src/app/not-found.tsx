import Link from "next/link";
import { Page } from "@/composants/Cadre";
export default function Perdu() { return <Page><div className="cadre section article"><h1>Cette page n&apos;existe pas</h1><div className="rang"><Link className="bouton" href="/">Retour à l&apos;accueil</Link><Link className="bouton clair" href="/strategies">Voir les stratégies</Link></div></div></Page>; }
