// Faz o Diligências abrir sem internet depois da primeira visita.
// Regra: tenta a internet primeiro (para pegar a versão nova);
// sem internet, usa a cópia guardada no aparelho.
// Os DADOS das diligências não passam por aqui: ficam no banco do navegador.
const CACHE = 'diligencias-site';

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(['./', 'index.html', 'flutter_bootstrap.js', 'main.dart.js', 'manifest.json'])).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(
    fetch(req)
      .then((resp) => {
        if (resp.ok) {
          const copia = resp.clone();
          caches.open(CACHE).then((c) => c.put(req, copia));
        }
        return resp;
      })
      .catch(() =>
        caches.match(req, { ignoreSearch: true }).then((r) => r || caches.match('index.html'))
      )
  );
});
