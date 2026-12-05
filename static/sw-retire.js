// Only used on the old address, nyah.netlify.app (netlify.toml serves it there as /sw.js).
// Browsers that visited the old site kept an offline copy of it. When they check for
// an update, they get this file instead: it deletes that copy, removes itself and
// reloads the page, so the visitor follows the redirect to https://bestnyah.dev.
// On bestnyah.dev nothing loads this file.

self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', event => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.map(key => caches.delete(key)));
      await self.clients.claim();
      await self.registration.unregister();
      const windows = await self.clients.matchAll({ type: 'window' });
      windows.forEach(client => client.navigate(client.url));
    })(),
  );
});
