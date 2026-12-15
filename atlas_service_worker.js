'use strict';

// Retire the v2 Atlas worker for browsers that have not reloaded the site yet.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', event => {
  const prefix = 'titan-fox-atlas:' + self.registration.scope + ':';
  event.waitUntil((async () => {
    const cacheNames = await caches.keys();
    await Promise.all(cacheNames.filter(name => name.startsWith(prefix))
      .map(name => caches.delete(name)));
  })());
});
