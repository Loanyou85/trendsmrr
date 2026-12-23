"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { enregistrerProjet } from "@/app/app/actions";
import { CLE_PROJET } from "@/lib/projet";

/** Après la connexion, range dans le compte le plan fait en tant que visiteur. */
export function ReprendrePlan({ vide }: { vide: boolean }) {
  const [etat, setEtat] = useState<"attente" | "erreur" | "rien">("attente");
  useEffect(() => {
    let brut: string | null = null;
    try { brut = localStorage.getItem(CLE_PROJET); } catch { /* stockage bloqué */ }
    let p: unknown = null;
    try { p = brut && JSON.parse(brut); } catch { /* contenu illisible */ }
    // Le résultat n'existe que dans le navigateur : il ne peut être lu qu'ici.
    void (p ? enregistrerProjet(p) : Promise.resolve(null)).then((ok) => {
      if (ok) { try { localStorage.removeItem(CLE_PROJET); } catch { /* idem */ } }
      setEtat(ok === false ? "erreur" : "rien");
    }).catch(() => setEtat("erreur"));
  }, []);
  if (etat === "erreur") return <p className="erreur" role="alert">Ton plan n&apos;a pas pu être enregistré. Il est toujours dans ce navigateur : recharge la page pour réessayer.</p>;
  if (!vide) return null;
  return etat === "attente" ? <p role="status">On récupère ton plan.</p> : <section className="bloc"><h2>Ton plan n&apos;est pas encore fait</h2><p>Quelques questions courtes, et cette page se remplit.</p><div><Link className="bouton" href="/diagnostic">Faire mon plan</Link></div></section>;
}
