// Service worker for the installable web apps (one registration per app, scoped to that app's page).
// Network first, so buyers always get the latest version; the saved copy is used only when offline.
// It never touches the store pages, the API or other sites.
const CACHE = "wiz-apps-v1";

self.addEventListener("install", (event) => {
  self.skipWaiting();
  const page = new URL(self.registration.scope).pathname;
  event.waitUntil(caches.open(CACHE).then((c) => c.add(page)).catch(() => {}));
});

self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin || url.pathname.startsWith("/api/")) return;
  const key = req.mode === "navigate" ? url.pathname : req;
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok && (req.mode === "navigate" || url.pathname.startsWith("/pwa/"))) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(key, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(key, { ignoreSearch: true }).then((m) => m || Response.error()))
  );
});
