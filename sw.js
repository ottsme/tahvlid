// Tahvlid — service worker
// Strateegia: näita kohe vahemälust, uuenda taustal (stale-while-revalidate).
// Uus sisu ilmub seega järgmisel avamisel, kui telefon on vahepeal võrgus olnud.
const CACHE = 'tahvlid-v2';
const CORE = [
  './', 'index.html', 'app.css', 'app.js', 'manifest.webmanifest', 'tahvlid.json',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png'
];

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await c.addAll(CORE);
    const reg = await (await fetch('tahvlid.json', { cache: 'no-store' })).json();
    const extra = reg.tahvlid.flatMap(t => [t.fail, ...(t.fondid || [])]);
    await c.addAll([...new Set(extra)]);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const cached = await c.match(req, { ignoreSearch: true });
    const net = fetch(req).then(r => { if (r.ok) c.put(req, r.clone()); return r; }).catch(() => null);
    if (cached) { e.waitUntil(net); return cached; }
    return (await net) || new Response('Võrguühendus puudub', { status: 503 });
  })());
});
