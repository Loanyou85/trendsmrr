"use client";
import Link from "next/link";
import { useOptimistic, useTransition } from "react";
import { cocher } from "@/app/app/actions";
import type { Tache as T } from "@/lib/paliers";
export function Tache({ t, faite }: { t: T; faite: boolean }) {
  const [vue, setVue] = useOptimistic(faite);
  const [, lancer] = useTransition();
  return <li className={`tache${vue ? " faite" : ""}`}><button type="button" aria-pressed={vue} aria-label={`Fait : ${t.titre}`} onClick={() => lancer(async () => { setVue(!vue); await cocher(t.id, !vue); })} />
    <div><strong>{t.titre}</strong><p className="petit doux">{t.detail}{t.strategie && <> <Link href={`/strategies/${t.strategie}`}>Voir la méthode</Link></>}</p></div></li>;
}
