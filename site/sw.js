// Network first, so a deploy shows up on the next load; cache when offline.
const CACHE = 'charades-v1'
const FILES = ['./', 'style.css', 'app.js', 'game.js', 'tilt.js', 'words.js', 'manifest.webmanifest',
  'fonts/limelight.woff2', 'fonts/jost.woff2', 'icons/icon.svg', 'icons/icon-180.png', 'icons/icon-512.png']

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()))
})

self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()))

self.addEventListener('fetch', (e) => {
  const { request } = e
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return
  e.respondWith(
    fetch(request, { cache: 'no-cache' }) // skip the browser's 10 minute copy, so files never mix versions
      .then((res) => {
        if (res.ok) {
          const copy = res.clone()
          e.waitUntil(caches.open(CACHE).then((c) => c.put(request, copy)))
        }
        return res
      })
      .catch(async () => (await caches.match(request, { ignoreSearch: true })) ?? Response.error()),
  )
})
