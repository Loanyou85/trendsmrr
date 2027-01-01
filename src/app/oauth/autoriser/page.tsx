import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Tunnel } from "@/composants/Cadre";
import { Coche } from "@/composants/Icones";
import { adresseRetour, lireDemande, nomDuRetour } from "@/lib/connecteur/oauth";
import { origine } from "@/lib/connecteur/origine";
import { membre } from "@/lib/membre";
import { supabaseServeur } from "@/lib/supabase/serveur";
export const metadata: Metadata = { title: "Autoriser Claude", robots: { index: false }, referrer: "no-referrer" };
type Q = Record<string, string | string[] | undefined>;

/** Revérifie tout à la réception : ce que le navigateur renvoie n'est pas cru sur parole. */
async function repondre(q: Record<string, string>, form: FormData) {
  "use server";
  const r = lireDemande(q);
  if (!r.ok) redirect("/app/connecteur");
  const { client, retour, defi, etat } = r.d;
  if (form.get("choix") !== "oui") redirect(adresseRetour(retour, { error: "access_denied", state: etat, iss: origine() }));
  const { data, error } = await (await supabaseServeur()).rpc("connecteur_autoriser", { p_client: client, p_retour: retour, p_defi: defi, p_nom: nomDuRetour(retour) });
  if (error) throw new Error(error.message);
  if (!data) redirect("/tarifs");
  redirect(adresseRetour(retour, { code: data as string, state: etat, iss: origine() }));
}

export default async function Autoriser({ searchParams }: { searchParams: Promise<Q> }) {
  const q = await searchParams, r = lireDemande(q);
  if (!r.ok) {
    if (r.retour) redirect(adresseRetour(r.retour, { error: r.erreur, state: r.etat, iss: origine() }));
    return <Tunnel><div className="colonne"><h1>Cette demande n&apos;est pas valable</h1><p>Repars de Claude : ouvre tes connecteurs, puis clique sur « Connecter » à côté de TrendsMRR.</p><Link className="bouton large" href="/app/connecteur">Revoir le guide</Link></div></Tunnel>;
  }
  const champs = Object.fromEntries(Object.entries(q).filter((x): x is [string, string] => typeof x[1] === "string"));
  const moi = await membre();
  if (!moi) redirect(`/connexion?suite=${encodeURIComponent(`/oauth/autoriser?${new URLSearchParams(champs)}`)}`);
  const nom = nomDuRetour(r.d.retour);
  if (!moi.abonne) return <Tunnel><div className="colonne"><div className="pile"><h1>Ton accès n&apos;est pas encore ouvert</h1><p>Le connecteur marche avec un abonnement TrendsMRR. Une fois ouvert, reviens dans Claude et clique à nouveau sur « Connecter ».</p></div><Link className="bouton large" href="/tarifs">Débloquer TrendsMRR</Link><p className="petit doux">Connecté avec {moi.email}</p></div></Tunnel>;
  return <Tunnel><div className="colonne">
    <div className="pile"><h1>Brancher TrendsMRR à {nom} ?</h1><p>Avec le compte {moi.email}.</p></div>
    <ul className="inclus bloc">{["Lire ton projet, tes étapes et tes chiffres TrendsMRR", "Enregistrer tes réponses, ton idée et ton avancement", "Lire la méthode et les stratégies de ton abonnement"].map((t) => <li key={t}><Coche />{t}</li>)}</ul>
    <p className="petit doux">Rien d&apos;autre : ni ta carte, ni ton mot de passe, ni tes autres comptes. Autorise seulement si tu viens de cliquer sur « Connecter » dans {nom}. Tu peux couper l&apos;accès depuis ton espace.</p>
    <form action={repondre.bind(null, champs)} className="pile"><button className="bouton large" name="choix" value="oui">Autoriser</button><button className="bouton clair large" name="choix" value="non">Refuser</button></form>
  </div></Tunnel>;
}
