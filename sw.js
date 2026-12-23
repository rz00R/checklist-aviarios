/* Service worker: deixa o app abrir sem internet e envia as marcações quando a conexão voltar. */
importScripts('logic.js', 'core.js');
var CACHE = 'checklist-v101';
var ARQUIVOS = ['./', 'index.html', 'tema.js', 'app.js', 'logic.js', 'core.js', 'config.js', 'manifest.webmanifest', 'icone-192.png', 'icone-512.png', 'fontes/outfit-latin-300-normal.woff2', 'fontes/outfit-latin-400-normal.woff2', 'fontes/outfit-latin-500-normal.woff2', 'fontes/outfit-latin-600-normal.woff2', 'fontes/outfit-latin-700-normal.woff2'];

/* Pede sempre o arquivo novo ao GitHub, passando por fora da cópia guardada no meio do caminho (CDN),
   para a página e o programa virem sempre da mesma versão */
function fresco(url) { var u = new URL(url, location.href); u.searchParams.set('_', Date.now().toString(36)); return fetch(u.href, { cache: 'no-store' }); }
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return Promise.all(ARQUIVOS.map(function (a) { return fresco(a).then(function (r) { if (r.ok) return c.put(new URL(a, location.href).href, r); }); }));
  }).then(function () { return self.skipWaiting(); }));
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
    var limpo = u.origin + u.pathname;
    return fresco(limpo).then(function (r) {
      if (r.ok) c.put(limpo, r.clone());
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
