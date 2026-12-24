// Offline app shell. Hand-written; the build plugin (scripts/vite-sw-plugin.ts)
// fills in the two placeholders below and emits the result as dist/sw.js.
//
// - Install precaches every built file (URLs are relative to the SW scope, so
//   this works under /<repo>/ on GitHub Pages).
// - Activation only when the page asks (the user taps Reload in the app's update
//   banner, which posts a 'SKIP_WAITING' message). Until then an updated worker waits,
//   so a session never mixes files from two builds.
// - Only same-origin GET requests are handled; everything else is left alone.
// - Nothing is written to any cache after install (no runtime caching).

const PRECACHE = ["./","./assets/BuilderPage-CnZpA8IE.js","./assets/PackImport-aoenGlOA.js","./assets/Viewer-C4mDmxts.js","./assets/albert-sans-latin-wght-BJ0ssN8N.woff2","./assets/alegreya-sans-latin-400-DtLlO8BS.woff2","./assets/alegreya-sans-latin-700-DEbcy2sF.woff2","./assets/atkinson-next-BcXVPD7q.woff2","./assets/barlow-condensed-latin-700-v1xN8_Wq.woff2","./assets/caprasimo-latin-400-u3avbpQ7.woff2","./assets/index-DRVAJftW.js","./assets/index-DSM_Po0D.css","./assets/mulish-latin-wght-WL5YNY-W.woff2","./assets/philosopher-latin-700-B0uR-cIJ.woff2","./assets/sansita-latin-700-CBV-aY9Q.woff2","./assets/sansita-latin-800-DHuJtqzu.woff2","./favicon.svg","./icons/apple-touch-icon-180.png","./icons/icon-192.png","./icons/icon-512.png","./icons/icon-maskable-512.png","./icons/icon.svg","./index.html","./manifest.webmanifest"];
const CACHE = "shell-0059c6ae65";

const toUrl = (path) => new URL(path, self.registration.scope).href;
const INDEX = toUrl('./index.html');

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      // cache: 'reload' bypasses the HTTP cache so a fresh build is never
      // mixed with stale files held by the host's CDN/browser cache.
      .then((cache) => cache.addAll(PRECACHE.map((path) => new Request(toUrl(path), { cache: 'reload' })))),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) =>
        Promise.all(names.filter((n) => n.startsWith('shell-') && n !== CACHE).map((n) => caches.delete(n))),
      ),
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  if (new URL(request.url).origin !== self.location.origin) return;

  // Any URL variant of the app (directory URL, ?query, #hash) opens the cached shell.
  if (request.mode === 'navigate') {
    event.respondWith(
      caches
        .open(CACHE)
        .then((cache) => cache.match(INDEX))
        .then((hit) => hit || fetch(request)),
    );
    return;
  }

  event.respondWith(
    caches
      .open(CACHE)
      .then((cache) => cache.match(request))
      .then((hit) => hit || fetch(request)),
  );
});

// The page asks for activation only when the user taps Reload (see src/ui/pwa/updates.ts).
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});
