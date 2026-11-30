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

const PRECACHE = ["./","./assets/BuilderPage-UOcaP65i.js","./assets/PackImport-4Z9-nK9w.js","./assets/Viewer-CfJVxOlb.js","./assets/index-BQf0DOYS.css","./assets/index-CbevyhSh.js","./favicon.svg","./icons/apple-touch-icon-180.png","./icons/icon-192.png","./icons/icon-512.png","./icons/icon-maskable-512.png","./icons/icon.svg","./index.html","./manifest.webmanifest"];
const CACHE = "shell-c667003459";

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
