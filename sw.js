/* Service Worker — Promover Fundamental II (BNCC · Multi-Escola)
   Mantenha VERSION e CACHE sincronizados com ?v= em todos os HTMLs. */
const VERSION = '0.4.1';
const CACHE = 'promover-fund2-v0.4.1';

const PRECACHE = [
  './',
  './index.html',
  './escola.html',
  './professor.html',
  './admin.html',
  './manifest.json',
  './manifest-prof.json',
  './css/style.css?v=0.4.1',
  './js/theme.js?v=0.4.1',
  './js/api.js?v=0.4.1',
  './js/qr.js?v=0.4.1',
  './js/estudo.js?v=0.4.1',
  './js/editor-delta.js?v=0.4.1',
  './js/aluno.js?v=0.4.1',
  './js/admin.js?v=0.4.1',
  './js/escola.js?v=0.4.1',
  './js/professor.js?v=0.4.1',
  './conteudo/mapa-bncc.json',
  './img/icon.svg',
  './img/icon-prof.svg',
  './img/logo-promover-claro.svg',
  './img/logo-promover-escuro.svg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => Promise.allSettled(PRECACHE.map((url) => cache.add(url))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

function isNetworkOnly(url) {
  if (url.origin !== self.location.origin) return true;
  if (/supabase\.co$/i.test(url.hostname)) return true;
  const p = url.pathname;
  if (p.includes('/functions/v1/') || p.includes('/rest/v1/') || p.includes('/auth/v1/')) return true;
  if (p.endsWith('/js/config-cloud.js')) return true;
  return false;
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (isNetworkOnly(url)) return;

  const isStaticAsset = url.pathname.includes('/img/') || url.pathname.includes('/conteudo/');

  if (isStaticAsset) {
    // Cache-first com atualização em segundo plano
    event.respondWith(
      caches.match(req).then((cached) => {
        const net = fetch(req)
          .then((res) => {
            if (res && res.ok) {
              const copy = res.clone();
              caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
            }
            return res;
          })
          .catch(() => cached);
        return cached || net;
      })
    );
    return;
  }

  // Network-first com fallback para cache (HTML, CSS, JS, manifests)
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(req).then((cached) => {
        if (cached) return cached;
        if (req.mode === 'navigate') return caches.match('./index.html');
        return new Response('Offline', { status: 503, statusText: 'Offline' });
      }))
  );
});
