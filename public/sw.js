const CACHE = "grindcourt-public-v3";
const CORE_ASSETS = ["/manifest.json", "/walkthrough.html"];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(CORE_ASSETS)));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k.startsWith("grindcourt-") && k !== CACHE).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin || event.request.headers.has("rsc")) return;
  const publicAsset = CORE_ASSETS.includes(url.pathname) ||
    url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/icons/");
  if (!publicAsset) return;
  event.respondWith(
    fetch(event.request)
      .then((res) => {
        const clone = res.clone();
        if (res.ok && !res.redirected) event.waitUntil(caches.open(CACHE).then((cache) => cache.put(event.request, clone)));
        return res;
      })
      .catch(async () => {
        // Network failed (offline, or the server was mid-restart). Try the
        // cache, but caches.match() can resolve to undefined — respondWith
        // requires a real Response, so undefined here crashes the whole
        // page load ("FetchEvent.respondWith received an error: Returned
        // response is null"). Always fall back to a real Response.
        const cached = await caches.match(event.request);
        if (cached) return cached;
        return new Response("Offline — try again in a moment.", {
          status: 503,
          headers: { "Content-Type": "text/plain" },
        });
      })
  );
});

self.addEventListener("push", (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = { title: "GrindCourt", body: event.data ? event.data.text() : "" };
  }
  event.waitUntil(
    self.registration.showNotification(data.title || "GrindCourt", {
      body: data.body || "",
      icon: "/icons/icon-192.png",
      badge: "/icons/icon-192.png",
      tag: data.tag || "grindcourt",
      renotify: true,
    })
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((clients) => {
      for (const client of clients) {
        if ("focus" in client) return client.focus();
      }
      return self.clients.openWindow("/");
    })
  );
});
