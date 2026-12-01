// JARVIS offline support (scope /jarvis): caches the command shell document
// and its content-hashed assets so JARVIS — including the batch calculator —
// opens with no connection after it has been loaded online. Live data and
// API calls are never cached; they pass straight to the network.
const CACHE = "jarvis-offline-v1";

self.addEventListener("install", () => self.skipWaiting());

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith("jarvis-offline-") && key !== CACHE)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Content-hashed build assets never change under the same name: cache-first.
  if (url.pathname.startsWith("/assets/")) {
    event.respondWith(
      caches.match(request).then(
        (hit) =>
          hit ||
          fetch(request).then((response) => {
            if (response.ok) {
              const copy = response.clone();
              void caches.open(CACHE).then((cache) => cache.put(request, copy));
            }
            return response;
          }),
      ),
    );
    return;
  }

  // The JARVIS shell document: fresh from the network when online, last
  // cached copy when offline.
  if (request.mode === "navigate" && url.pathname.startsWith("/jarvis")) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            void caches.open(CACHE).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(async () => {
          const cache = await caches.open(CACHE);
          const hit =
            (await cache.match(request, { ignoreSearch: true })) ||
            (await cache.match("/jarvis", { ignoreSearch: true }));
          return hit || Response.error();
        }),
    );
  }
});
