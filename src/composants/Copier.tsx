"use client";
import { useState } from "react";

export function Copier({ texte, libelle = "Copier le modèle" }: { texte: string; libelle?: string }) {
  const [etat, setEtat] = useState("");
  async function copier() {
    try { await navigator.clipboard.writeText(texte); setEtat("Copié"); }
    catch { setEtat("Copie impossible, sélectionne le texte"); }
    setTimeout(() => setEtat(""), 2500);
  }
  return <div><button type="button" className="bouton clair" onClick={copier}><span aria-live="polite">{etat || libelle}</span></button></div>;
}
