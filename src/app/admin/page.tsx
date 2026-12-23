import type { Metadata } from "next";
import { changerAcces } from "./actions";
import { Logo } from "@/composants/Cadre";
import { Onglets } from "@/composants/Onglets";
import { exigerAdmin } from "@/lib/membre";
import { supabaseServeur } from "@/lib/supabase/serveur";
export const metadata: Metadata = { title: "Admin", robots: { index: false } };
type T = { comptes: number; plans: number; abonnes: number; offerts: { email: string; role: string }[]; clients: { email: string; inscrit: string; offre: string | null; statut: string | null; intervalle: string | null; nb: number | null }[] };
const duree = (i: string | null, n: number | null) => i === "year" ? "12 mois" : i === "month" ? `${n ?? 1} mois` : "";
export default async function Admin({ searchParams }: { searchParams: Promise<{ erreur?: string }> }) {
  await exigerAdmin();
  const [{ erreur }, { data, error }] = await Promise.all([searchParams, (await supabaseServeur()).rpc("admin_tableau")]);
  if (error) throw new Error(error.message);
  const t = data as T;
  return <div className="cadre"><header className="entete"><Logo /></header><Onglets admin /><main className="espace"><h1 className="moyen">Admin</h1>
    <dl className="faits"><div><dt>Comptes</dt><dd>{t.comptes}</dd></div><div><dt>Plans enregistrés</dt><dd>{t.plans}</dd></div><div><dt>Abonnés payants</dt><dd>{t.abonnes}</dd></div></dl>
    <section className="bloc"><h2>Accès offerts</h2><p>La personne a tout, sans payer, dès qu&apos;elle se connecte avec cette adresse.</p>
      {erreur && <p className="erreur" role="alert">Cette adresse e-mail n&apos;est pas valide.</p>}
      <form action={changerAcces} className="pile"><input type="hidden" name="offrir" value="1" /><label className="champ"><span>E-mail</span><input type="email" name="email" required /></label><div><button className="bouton">Offrir l&apos;accès</button></div></form>
      <table><tbody>{t.offerts.map((o) => <tr key={o.email}><td>{o.email}</td><td>{o.role === "admin" ? "Admin" : <form action={changerAcces}><input type="hidden" name="email" value={o.email} /><button className="lien-nu" aria-label={`Retirer l'accès de ${o.email}`}>Retirer</button></form>}</td></tr>)}</tbody></table></section>
    <section className="bloc"><h2>Derniers comptes</h2><div className="defile-x"><table><thead><tr><th scope="col">E-mail</th><th scope="col">Inscrit le</th><th scope="col">Produit</th><th scope="col">Abonnement</th></tr></thead><tbody>{t.clients.map((c) => <tr key={c.email}><td>{c.email}</td><td>{new Date(c.inscrit).toLocaleDateString("fr-FR", { timeZone: "UTC" })}</td><td>{c.offre ?? ""}</td><td>{c.statut ? `${c.statut} ${duree(c.intervalle, c.nb)}` : "Gratuit"}</td></tr>)}</tbody></table></div></section>
  </main></div>;
}
