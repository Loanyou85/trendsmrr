import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import type { Projet } from "./calculs";
import { niveauDe, ouvre, type Niveau } from "./offres";
import { supabaseServeur } from "./supabase/serveur";

export type Abonnement = { statut: string; intervalle: string | null; fin_periode: string | null; resiliation_prevue: boolean };

/** Le visiteur connecté et son accès, ou null. */
export const membre = cache(async () => {
  const supabase = await supabaseServeur();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const [abo, acces, admin] = await Promise.all([
    supabase.from("abonnements").select("statut, intervalle, fin_periode, resiliation_prevue")
      .in("statut", ["active", "trialing", "past_due"]).limit(1).maybeSingle<Abonnement>(),
    supabase.rpc("mon_offre"),
    supabase.rpc("est_admin"),
  ]);
  for (const r of [abo, acces, admin]) if (r.error) console.error("accès", r.error.message);
  const offre = niveauDe(acces.data);
  return { id: user.id, email: user.email ?? "", offre, abonne: offre !== null, admin: admin.data === true, abonnement: abo.data };
});

export async function exigerMembre() {
  const m = await membre();
  if (!m) redirect("/connexion");
  return m;
}

/** Rien ne s'ouvre sans payer : sans abonnement, on revient à l'écran des prix. */
export async function exigerAbonne() {
  const m = await exigerMembre();
  if (!m.abonne) redirect("/tarifs");
  return m;
}

/** Claude est-il déjà branché à ce compte ? */
export async function estBranche() {
  const { count } = await (await supabaseServeur()).from("connecteur_acces").select("id", { count: "exact", head: true });
  return Boolean(count);
}
export async function exigerOffre(n: Niveau) {
  const m = await exigerAbonne();
  if (!ouvre(m.offre, n)) redirect("/app/compte");
  return m;
}

export async function exigerAdmin() {
  const m = await exigerMembre();
  if (!m.admin) redirect("/app");
  return m;
}

export const espace = cache(async () => {
  const supabase = await supabaseServeur();
  const [projet, progression, releves, acces, saas] = await Promise.all([
    supabase.from("projets").select("offre, cible, etape, prix, clients, heures, canal, frein, objectif, idee, profil, etude").maybeSingle(),
    supabase.from("progression").select("tache"),
    supabase.from("releves").select("mois, mrr, clients").order("mois", { ascending: false }).limit(12),
    supabase.from("connecteur_acces").select("id, nom, cree_le, vu_le").order("cree_le", { ascending: false }),
    supabase.from("saas").select("id, nom").order("range_le", { ascending: false }),
  ]);
  for (const r of [projet, progression, releves, acces, saas]) if (r.error) throw new Error(r.error.message);
  return {
    projet: projet.data ? ({ ...projet.data, prix: Number(projet.data.prix) } as Projet) : null,
    faites: (progression.data ?? []).map((l) => l.tache as string),
    releves: (releves.data ?? []).map((r) => ({ mois: r.mois as string, mrr: Number(r.mrr), clients: r.clients as number })).reverse(),
    autres: (saas.data ?? []) as { id: string; nom: string }[],
    connexions: (acces.data ?? []) as { id: string; nom: string; cree_le: string; vu_le: string | null }[],
  };
});
