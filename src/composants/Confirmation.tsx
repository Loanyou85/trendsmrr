"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

/** Au retour de Stripe, l'accès s'ouvre dès que le paiement est confirmé : on vérifie toutes les deux secondes. */
export function Confirmation({ email }: { email: string | null }) {
  const router = useRouter();
  const [essais, setEssais] = useState(0);
  const lent = essais >= 20;
  useEffect(() => {
    if (lent) return;
    const t = setTimeout(() => { router.refresh(); setEssais((n) => n + 1); }, 2000);
    return () => clearTimeout(t);
  }, [essais, lent, router]);
  return <section className="bloc vedette" role="status"><h2>{lent ? "Ton accès met plus de temps que prévu" : "Paiement reçu, on ouvre ton accès"}</h2>
    <p>{lent ? <>Ton paiement est bien passé par Stripe, inutile de payer une deuxième fois. Recharge cette page dans une minute.{email && <> Si rien ne change, écris à <a href={`mailto:${email}`}>{email}</a>.</>}</> : "Quelques secondes suffisent. Ton prompt s'affiche juste après."}</p></section>;
}
