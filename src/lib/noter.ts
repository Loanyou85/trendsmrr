import { ETAPE_VALIDE, sourceDe } from "./mesures";
export const CLE_REFUS = "trendsmrr.sans-mesure";
const CLE = "trendsmrr.visite", vues = new Set<string>();
let secours: { v: string; s: string } | null = null;

/** La visite dure le temps de l'onglet : un numéro au hasard, sans cookie et sans lien avec le compte. */
function visite() {
  try { const p = JSON.parse(sessionStorage.getItem(CLE) ?? "null"); if (p?.v) return p as { v: string; s: string }; } catch { /* stockage bloqué */ }
  secours ??= { v: crypto.randomUUID(), s: sourceDe(location.search, document.referrer, location.hostname) };
  try { sessionStorage.setItem(CLE, JSON.stringify(secours)); } catch { /* stockage bloqué */ }
  return secours;
}
/** Note une étape atteinte. Ne doit jamais gêner la page : toute erreur est ignorée. */
export function noter(etape: string) {
  try {
    if (navigator.webdriver || vues.has(etape) || !ETAPE_VALIDE.test(etape)) return;
    try { if (localStorage.getItem(CLE_REFUS)) return; } catch { /* stockage bloqué */ }
    vues.add(etape);
    const corps = JSON.stringify({ ...visite(), e: etape });
    if (!navigator.sendBeacon?.("/api/mesure", corps)) void fetch("/api/mesure", { method: "POST", body: corps, keepalive: true }).catch(() => {});
  } catch { /* la mesure est facultative */ }
}
