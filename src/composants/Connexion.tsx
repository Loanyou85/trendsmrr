"use client";
import { useEffect, useRef, useState } from "react";
import { SUPABASE_CLE, SUPABASE_URL } from "@/lib/supabase/config";
import { supabaseNavigateur } from "@/lib/supabase/navigateur";

export function Connexion({ suite, fini }: { suite: string; fini?: () => void }) {
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [envoye, setEnvoye] = useState(false);
  const [occupe, setOccupe] = useState(false);
  const [message, setMessage] = useState("");
  const champ = useRef<HTMLInputElement>(null);
  useEffect(() => { if (envoye) champ.current?.focus(); }, [envoye]);

  async function envoyer() {
    setOccupe(true); setMessage("");
    try {
      const r = await fetch(`${SUPABASE_URL}/functions/v1/connexion`, {
        method: "POST", headers: { "Content-Type": "application/json", apikey: SUPABASE_CLE }, body: JSON.stringify({ email: email.trim() }),
      });
      if (r.ok) setEnvoye(true);
      else setMessage((await r.json().catch(() => null))?.erreur ?? "Le code n'a pas pu partir. Réessaie dans une minute.");
    } catch { setMessage("Pas de connexion. Vérifie ton réseau puis réessaie."); }
    setOccupe(false);
  }
  async function verifier() {
    setOccupe(true); setMessage("");
    const { error } = await supabaseNavigateur().auth.verifyOtp({ email: email.trim().toLowerCase(), token: code, type: "email" });
    if (error) { setMessage("Ce code n'est pas le bon, ou il a expiré."); setOccupe(false); return; }
    if (fini) fini(); else window.location.assign(suite);
  }

  return (
    <form className="pile" onSubmit={(e) => { e.preventDefault(); void (envoye ? verifier() : envoyer()); }}>
      {!envoye
        ? <label className="champ"><span>Ton e-mail</span><input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
        : <label className="champ"><span>Le code reçu à {email}</span><input ref={champ} required inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6,8}" maxLength={8} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} /></label>}
      <div role="alert">{message && <p className="erreur">{message}</p>}</div>
      <button className={fini ? "bouton blanc large" : "bouton large"} disabled={occupe}>{occupe ? "Un instant" : envoye ? "Me connecter" : "Recevoir mon code"}</button>
      {envoye && <div className="rang"><button type="button" className="lien-nu" disabled={occupe} onClick={() => void envoyer()}>Renvoyer un code</button><button type="button" className="lien-nu" onClick={() => { setEnvoye(false); setCode(""); setMessage(""); }}>Changer d&apos;e-mail</button></div>}
    </form>
  );
}
