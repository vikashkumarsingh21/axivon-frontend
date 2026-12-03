// Safe self-unregistering Service Worker to clear any stale cached HTML/auth redirects
self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      try {
        const cacheNames = await caches.keys();
        await Promise.all(cacheNames.map((name) => caches.delete(name)));
      } catch {
        // Ignore cache cleanup errors
      }
      try {
        await self.clients.claim();
      } catch {
        // Ignore claim errors
      }
      try {
        await self.registration.unregister();
      } catch {
        // Ignore unregister errors
      }
    })()
  );
});
