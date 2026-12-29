// Affiche les notifications de l'admin, même quand le site est fermé.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("push", (e) => {
  let p = {};
  try { p = e.data.json(); } catch { /* message vide */ }
  e.waitUntil(self.registration.showNotification(p.titre || "Quelqu'un est sur TrendsMRR", { body: p.texte || "", icon: "/admin-192.png", tag: "visite", renotify: true }));
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: "window" }).then((l) => {
    const f = l.find((c) => new URL(c.url).pathname === "/admin");
    return f ? f.focus() : self.clients.openWindow("/admin?jours=1");
  }));
});
