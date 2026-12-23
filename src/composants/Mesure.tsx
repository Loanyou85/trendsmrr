"use client";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { CLE_REFUS, noter } from "@/lib/noter";

/** Note chaque page ouverte. */
export function Pages() {
  const ici = usePathname();
  useEffect(() => { if (!ici.startsWith("/admin")) noter(`page:${ici}`); }, [ici]);
  return null;
}
export function Noter({ etape }: { etape: string }) {
  useEffect(() => noter(etape), [etape]);
  return null;
}
/** L'administrateur ne se compte pas lui-même sur cet appareil. */
export function SansMoi() {
  useEffect(() => { try { localStorage.setItem(CLE_REFUS, "1"); } catch { /* stockage bloqué */ } }, []);
  return null;
}
export function Refus() {
  const [refuse, setRefuse] = useState(false);
  useEffect(() => { queueMicrotask(() => { try { setRefuse(Boolean(localStorage.getItem(CLE_REFUS))); } catch { /* stockage bloqué */ } }); }, []);
  const basculer = () => { try { if (refuse) localStorage.removeItem(CLE_REFUS); else localStorage.setItem(CLE_REFUS, "1"); setRefuse(!refuse); } catch { /* stockage bloqué */ } };
  return <p role="status">{refuse ? "Tes visites ne sont pas comptées sur cet appareil. " : ""}<button type="button" className="lien-nu" onClick={basculer}>{refuse ? "Me compter à nouveau" : "Ne pas compter mes visites"}</button></p>;
}
