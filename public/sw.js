// Retirement worker for the independent, online-first edition.
self.addEventListener("install", event => event.waitUntil(self.skipWaiting()));
self.addEventListener("activate", event => event.waitUntil((async () => {
  for (const name of await caches.keys()) if (name.startsWith("kd-app-shell-")) await caches.delete(name);
  await self.clients.claim();
  await self.registration.unregister();
})()));
// Deliberately no fetch interception, preloading or background sync.
