"use client";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { effacerCoach } from "@/app/app/actions";
type M = { role: "user" | "assistant"; contenu: string };
const IDEES = ["Par quoi je commence cette semaine ?", "L'outil affiche une erreur : ", "Est-ce que mon prix est trop bas ?"];
export function Coach({ depart, solde }: { depart: M[]; solde: number }) {
  const [fil, setFil] = useState(depart);
  const [texte, setTexte] = useState("");
  const [occupe, setOccupe] = useState(false);
  const [erreur, setErreur] = useState("");
  const champ = useRef<HTMLTextAreaElement>(null), bas = useRef<HTMLDivElement>(null);
  const router = useRouter();
  useEffect(() => { bas.current?.scrollIntoView({ block: "nearest" }); }, [fil]);
  async function envoyer() {
    const message = texte.trim();
    if (!message || occupe) return;
    const avant = fil;
    setOccupe(true); setErreur(""); setTexte("");
    setFil([...avant, { role: "user", contenu: message }, { role: "assistant", contenu: "" }]);
    try {
      const r = await fetch("/api/coach", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message }) });
      if (!r.ok || !r.body) throw new Error((await r.json().catch(() => null))?.erreur);
      const lecteur = r.body.pipeThrough(new TextDecoderStream()).getReader();
      let recu = "";
      for (;;) { const { done, value } = await lecteur.read(); if (done) break; recu += value; setFil([...avant, { role: "user", contenu: message }, { role: "assistant", contenu: recu }]); }
      router.refresh();
    } catch (e) { setFil(avant); setTexte(message); setErreur((e instanceof Error && e.message) || "Kylian ne répond pas. Réessaie dans un instant."); }
    setOccupe(false);
  }
  return <>
    <div className="fil-coach">{fil.map((m, i) => <p key={i} className={`bulle ${m.role}`}><span className="saut">{m.role === "user" ? "Toi : " : "Kylian : "}</span>{m.contenu || "Il réfléchit"}</p>)}<div ref={bas} /></div>
    {fil.length === 0 && <div className="filtres">{IDEES.map((i) => <button key={i} type="button" className="bouton clair" onClick={() => { setTexte(i); champ.current?.focus(); }}>{i.trim()}</button>)}</div>}
    <form className="bloc" onSubmit={(e) => { e.preventDefault(); void envoyer(); }}>
      <label className="champ"><span>Ton message</span><textarea ref={champ} rows={3} maxLength={4000} value={texte} onChange={(e) => setTexte(e.target.value)} /></label>
      {erreur && <p className="erreur" role="alert">{erreur}</p>}
      <div className="rang"><button className="bouton" disabled={occupe || !texte.trim()}>{occupe ? "Réponse en cours" : "Envoyer"}</button><span className="petit doux">{solde} messages restants</span>
        {fil.length > 0 && !occupe && <button type="button" className="lien-nu" onClick={() => void effacerCoach().then(() => setFil([]))}>Effacer la conversation</button>}</div>
    </form>
  </>;
}
