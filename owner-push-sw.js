// Owner push alerts only (no caching).
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("push", (event) => {
  let d = {};
  try {
    d = event.data ? event.data.json() : {};
  } catch {
    d = { body: event.data && event.data.text() };
  }
  const tasks = [
    self.registration.showNotification(d.title || "TidyMamas", {
      body: d.body || "",
      icon: "/favicon.png",
      badge: "/favicon.png",
      data: { url: d.url || "/admin" },
    }),
  ];
  /* Pushes no longer stamp an icon badge (Alex, Dec 1 2026): the broad
     owner total landed on the JARVIS icon, where no list backs it. The
     JARVIS icon now badges only JARVIS's own alerts, and the HQ count
     rides the JARVIS Business tab / the HQ app's own icon sync. */
  event.waitUntil(Promise.all(tasks));
});
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = (event.notification.data && event.notification.data.url) || "/admin";
  event.waitUntil(
    (async () => {
      const all = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
      for (const c of all) {
        if ("focus" in c) {
          await c.navigate(url).catch(() => {});
          return c.focus();
        }
      }
      return self.clients.openWindow(url);
    })(),
  );
});
