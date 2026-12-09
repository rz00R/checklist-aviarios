/* Service worker: deixa o app abrir sem internet e envia as marcações quando a conexão voltar. */
importScripts('logic.js', 'core.js');
var CACHE = 'checklist-v36';
var ARQUIVOS = ['./', 'index.html', 'app.js', 'logic.js', 'core.js', 'config.js', 'manifest.webmanifest', 'icone-192.png', 'icone-512.png', 'fontes/outfit-latin-300-normal.woff2', 'fontes/outfit-latin-400-normal.woff2', 'fontes/outfit-latin-500-normal.woff2', 'fontes/outfit-latin-600-normal.woff2', 'fontes/outfit-latin-700-normal.woff2'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(ARQUIVOS); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  // Com internet: sempre a versão mais nova. Sem internet: a cópia guardada.
  e.respondWith(caches.open(CACHE).then(function (c) {
    return fetch(e.request, { cache: 'no-store' }).then(function (r) {
      if (r.ok) c.put(e.request, r.clone());
      return r;
    }).catch(function () {
      return c.match(e.request, { ignoreSearch: true }).then(function (salvo) { return salvo || c.match('index.html'); });
    });
  }));
});
self.addEventListener('sync', function (e) {
  if (e.tag === 'enviar') e.waitUntil(Core.sincronizar(false).then(function () {
    return self.clients.matchAll().then(function (cs) { cs.forEach(function (c) { c.postMessage('atualizado'); }); });
  }));
});
