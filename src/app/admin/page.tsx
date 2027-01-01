import type { Metadata } from "next";
import { changerAcces } from "./actions";
import { Alertes } from "@/composants/Alertes";
import { Logo } from "@/composants/Cadre";
import { SansMoi } from "@/composants/Mesure";
import { Mesures, PERIODES, type M } from "@/composants/Mesures";
import { Onglets } from "@/composants/Onglets";
import { exigerAdmin } from "@/lib/membre";
import { ORDRE } from "@/lib/mesures";
import { supabaseServeur } from "@/lib/supabase/serveur";
export const metadata: Metadata = { title: "Admin", robots: { index: false }, manifest: "/admin.webmanifest", icons: { apple: "/admin-180.png" }, appleWebApp: { title: "TrendsMRR", statusBarStyle: "black" } };
type T = { comptes: number; plans: number; branches: number; abonnes: number; offerts: { email: string; role: string }[]; clients: { email: string; inscrit: string; offre: string | null; statut: string | null; intervalle: string | null; nb: number | null; forfait: string | null; branche: boolean }[] };
const duree = (i: string | null, n: number | null) => i === "year" ? "12 mois" : i === "month" ? `${n ?? 1} mois` : "";
export default async function Admin({ searchParams }: { searchParams: Promise<{ erreur?: string; jours?: string }> }) {
  await exigerAdmin();
  const { erreur, jours: j } = await searchParams, jours = PERIODES.find(([x]) => String(x) === j)?.[0] ?? 7;
  const supabase = await supabaseServeur();
  const [{ data, error }, mesures] = await Promise.all([supabase.rpc("admin_tableau"), supabase.rpc("admin_mesures", { p_jours: jours, p_tunnel: ORDRE })]);
  if (error) throw new Error(error.message);
  if (mesures.error) throw new Error(mesures.error.message);
  const t = data as T;
  return <div className="cadre"><header className="entete"><Logo /></header><Onglets admin offre="max" coach={false} /><main className="espace"><h1 className="moyen">Admin</h1><SansMoi />
    <Alertes />
    <Mesures m={mesures.data as M} jours={jours} />
    <section className="bloc"><h2>Depuis le début</h2><dl className="faits"><div><dt>Comptes</dt><dd>{t.comptes}</dd></div><div><dt>Claude branché</dt><dd>{t.branches}</dd></div><div><dt>Plans enregistrés</dt><dd>{t.plans}</dd></div><div><dt>Abonnés payants</dt><dd>{t.abonnes}</dd></div></dl></section>
    <section className="bloc"><h2>Accès offerts</h2><p>La personne a tout, sans payer, dès qu&apos;elle se connecte avec cette adresse.</p>
      {erreur && <p className="erreur" role="alert">Cette adresse e-mail n&apos;est pas valide.</p>}
      <form action={changerAcces} className="pile"><input type="hidden" name="offrir" value="1" /><label className="champ"><span>E-mail</span><input type="email" name="email" required /></label><div><button className="bouton">Offrir l&apos;accès</button></div></form>
      <table><tbody>{t.offerts.map((o) => <tr key={o.email}><td>{o.email}</td><td>{o.role === "admin" ? "Admin" : <form action={changerAcces}><input type="hidden" name="email" value={o.email} /><button className="lien-nu" aria-label={`Retirer l'accès de ${o.email}`}>Retirer</button></form>}</td></tr>)}</tbody></table></section>
    <section className="bloc"><h2>Derniers comptes</h2><div className="defile-x"><table><thead><tr><th scope="col">E-mail</th><th scope="col">Inscrit le</th><th scope="col">Claude</th><th scope="col">Produit</th><th scope="col">Abonnement</th></tr></thead><tbody>{t.clients.map((c) => <tr key={c.email}><td>{c.email}</td><td>{new Date(c.inscrit).toLocaleDateString("fr-FR", { timeZone: "UTC" })}</td><td>{c.branche ? "Branché" : ""}</td><td>{c.offre ?? ""}</td><td>{c.statut ? `${c.forfait ?? ""} ${c.statut} ${duree(c.intervalle, c.nb)}` : t.offerts.some((o) => o.email === c.email.toLowerCase()) ? "Accès offert" : "Pas payé"}</td></tr>)}</tbody></table></div></section>
  </main></div>;
}
