"use client";
import { useEffect, useState } from "react";
import { reglerAlerte } from "@/app/admin/actions";
import { SUPABASE_CLE, SUPABASE_URL } from "@/lib/supabase/config";
import { supabaseNavigateur } from "@/lib/supabase/navigateur";

type Etat = "attente" | "iphone" | "absent" | "bloque" | "coupe" | "actif";
const TEXTES: Record<Etat, string> = {
  attente: "Un instant…",
  iphone: "Sur iPhone, ouvre cette page dans Safari, touche Partager, puis « Sur l'écran d'accueil ». Ouvre ensuite TrendsMRR depuis cette icône et reviens ici.",
  absent: "Ce navigateur ne sait pas recevoir de notifications. Essaie avec Chrome ou Safari.",
  bloque: "Les notifications de ce site sont bloquées. Autorise-les dans les réglages du navigateur, puis recharge la page.",
  coupe: "Reçois une notification dès que quelqu'un arrive sur le site, même quand cette page est fermée.",
  actif: "Activées sur cet appareil. Une par minute au maximum, et les robots ne comptent pas.",
};
async function essayer() {
  const { data, error } = await supabaseNavigateur().functions.invoke("alerte", { body: { essai: true } });
  if (error || !data?.envoyes) throw new Error("envoi");
}

export function Alertes() {
  const [etat, setEtat] = useState<Etat>("attente"), [occupe, setOccupe] = useState(false), [info, setInfo] = useState("");
  useEffect(() => { void (async () => {
    if (!("serviceWorker" in navigator && "PushManager" in window && "Notification" in window))
      return setEtat(/iPhone|iPad/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1) ? "iphone" : "absent");
    if (Notification.permission === "denied") return setEtat("bloque");
    const sub = await (await navigator.serviceWorker.getRegistration("/alertes.js"))?.pushManager.getSubscription();
    setEtat(sub ? "actif" : "coupe");
  })().catch(() => setEtat("absent")); }, []);

  const lancer = (action: () => Promise<string>) => async () => {
    setOccupe(true); setInfo("");
    try { setInfo(await action()); } catch { setInfo("Ça n'a pas marché. Réessaie dans une minute."); }
    setOccupe(false);
  };
  const activer = lancer(async () => {
    // La permission se demande en premier : Safari l'exige juste après le clic.
    const p = await Notification.requestPermission();
    if (p !== "granted") { if (p === "denied") setEtat("bloque"); return ""; }
    const r = await fetch(`${SUPABASE_URL}/functions/v1/alerte`, { headers: { apikey: SUPABASE_CLE } });
    if (!r.ok) throw new Error("clé");
    await navigator.serviceWorker.register("/alertes.js");
    const sub = await (await navigator.serviceWorker.ready).pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: (await r.json()).cle });
    const { keys } = sub.toJSON();
    if (!await reglerAlerte({ endpoint: sub.endpoint, p256dh: keys?.p256dh ?? "", auth: keys?.auth ?? "" }, true)) { await sub.unsubscribe(); throw new Error("enregistrement"); }
    setEtat("actif");
    await essayer();
    return "C'est activé. Une notification d'essai vient de partir.";
  });
  const tester = lancer(async () => { await essayer(); return "Notification d'essai envoyée."; });
  const couper = lancer(async () => {
    const sub = await (await navigator.serviceWorker.ready).pushManager.getSubscription();
    if (sub) { await reglerAlerte({ endpoint: sub.endpoint, p256dh: "", auth: "" }, false); await sub.unsubscribe(); }
    setEtat("coupe");
    return "Notifications arrêtées sur cet appareil.";
  });

  return <section className="bloc"><h2>Notifications de visite</h2><p>{TEXTES[etat]}</p>
    {etat === "coupe" && <div><button type="button" className="bouton" disabled={occupe} onClick={activer}>Activer les notifications</button></div>}
    {etat === "actif" && <div className="rang"><button type="button" className="bouton clair" disabled={occupe} onClick={tester}>Envoyer un essai</button><button type="button" className="lien-nu" disabled={occupe} onClick={couper}>Arrêter</button></div>}
    <p className="petit doux" role="status">{info}</p></section>;
}
