'use strict';

const scope = self.registration.scope;
const entry = new URL(self.location.href).searchParams.get('entry');
const cachePrefix = 'titan-fox-atlas:' + scope;
const cacheName = cachePrefix + ':' + entry;
const core = [
  'index.html',
  'flutter_bootstrap.js',
  'manifest.json',
  'version.json',
  'web-version.json',
  'icons/tflogo.png',
  'icons/tflogo-512.png',
  'favicon.png',
  entry,
  'assets/AssetManifest.bin.json',
  'assets/FontManifest.json',
  'assets/fonts/MaterialIcons-Regular.otf',
  'assets/assets/data/data.json',
  'assets/assets/data/masteries.json',
  'assets/assets/data/boss_drops.json',
  'assets/assets/data/loadout.json',
  'assets/assets/data/maps.json',
  'assets/assets/data/wiki_manifest.json',
  'assets/assets/fonts/Cinzel-SemiBold.ttf',
  'assets/assets/fonts/NotoSansSC-Regular.ttf',
  'assets/assets/fonts/NotoSansSC-Bold.ttf',
  'assets/assets/fonts/NotoSerifSC-Display.ttf',
  'assets/assets/images/style/fox_mark.svg',
  ...[1, 2, 3, 4, 6].map(n => 'assets/assets/images/style/bg' + n + '.jpg'),
  ...[1, 2, 3, 4, 5, 6, 7].map(n => 'assets/assets/images/map_preview/act' + n + '.webp'),
  ...['', 'chromium/', 'webparagraph/'].flatMap(path => [
    'canvaskit/' + path + 'canvaskit.js',
    'canvaskit/' + path + 'canvaskit.wasm',
  ]),
];

async function installAtlas() {
  const cache = await caches.open(cacheName);
  const request = path => new Request(new URL(path, scope), {cache: 'reload'});
  if (entry !== 'main.dart.js') {
    const manifest = await fetch(request('precache_manifest.json'));
    if (!manifest.ok) throw new Error('Atlas asset manifest unavailable.');
    const {entries} = await manifest.json();
    const releaseFiles = new Map(entries.map(({url, hash, urlHashed}) => [
      urlHashed ? url.replace('.' + hash, '') : url,
      url,
    ]));
    await cache.addAll([
      request('precache_manifest.json'),
      ...core.map(path => request(releaseFiles.get(path) || path)),
    ]);
  } else {
    await cache.addAll(core.map(request));
  }
}

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    await installAtlas();
    // Replace the retired Flutter worker without waiting for users to close the app.
    const previous = self.registration.active?.scriptURL;
    if (previous && new URL(previous).pathname.endsWith('/flutter_service_worker.js')) {
      await self.skipWaiting();
    }
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith(cachePrefix + ':') && key !== cacheName) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const incoming = event.request;
  if (incoming.method !== 'GET' || !incoming.url.startsWith(scope) ||
      incoming.headers.has('Range')) return;
  const path = new URL(incoming.url).pathname.slice(new URL(scope).pathname.length);
  const isDocument = incoming.mode === 'navigate' && (!path || path === 'index.html');
  if (!isDocument && !core.includes(path) &&
      !/^(assets\/|canvaskit\/|main\.dart\.|precache_manifest\.json$)/.test(path)) return;
  const key = isDocument ? new URL('index.html', scope) : new URL(incoming.url);
  key.search = '';
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    try {
      const response = await fetch(incoming);
      if (response.ok && response.type === 'basic') {
        await cache.put(key.href, response.clone()).catch(() => {});
      } else if (response.status >= 500) {
        const cached = await cache.match(key.href);
        if (cached) return cached;
      }
      return response;
    } catch (error) {
      const cached = await cache.match(key.href);
      if (cached) return cached;
      throw error;
    }
  })());
});
