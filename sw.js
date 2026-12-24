/* Service worker: deixa o app abrir sem internet e envia as marcações quando a conexão voltar. */
importScripts('logic.js', 'core.js');
var CACHE = 'checklist-v109';
var ARQUIVOS = ['./', 'index.html', 'tema.js', 'app.js', 'logic.js', 'core.js', 'config.js', 'manifest.webmanifest', 'icone-192.png', 'icone-512.png', 'fontes/outfit-latin-300-normal.woff2', 'fontes/outfit-latin-400-normal.woff2', 'fontes/outfit-latin-500-normal.woff2', 'fontes/outfit-latin-600-normal.woff2', 'fontes/outfit-latin-700-normal.woff2'];

/* Pede sempre o arquivo novo ao GitHub, passando por fora da cópia guardada no meio do caminho (CDN),
   para a página e o programa virem sempre da mesma versão */
function fresco(url) { var u = new URL(url, location.href); u.searchParams.set('_', Date.now().toString(36)); return fetch(u.href, { cache: 'no-store' }); }
/* Instala a versão nova inteira ou nenhuma: se algum arquivo falhar ou vier de outra versão (publicação ainda pela metade),
   desiste e continua valendo a versão que já está no celular; tenta de novo na próxima vez */
self.addEventListener('install', function (e) {
  var v = CACHE.replace('checklist-', '');
  e.waitUntil(Promise.all(ARQUIVOS.map(function (a) {
    return fresco(a).then(function (r) {
      if (!r.ok) throw new Error('falhou ' + a);
      var marca = a === 'app.js' ? "VERSAO = '" + v + "'" : a === './' || a === 'index.html' ? 'content="' + v + '"' : null;
      if (!marca) return [a, r];
      return r.clone().text().then(function (t) { if (t.indexOf(marca) < 0) throw new Error('outra versão ' + a); return [a, r]; });
    });
  })).then(function (rs) {
    return caches.open(CACHE).then(function (c) { return Promise.all(rs.map(function (x) { return c.put(new URL(x[0], location.href).href, x[1]); })); });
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
  // Sempre a cópia guardada, na hora: com sinal fraco, esperar a internet deixava o app preso na tela de abertura.
  // A versão nova é baixada por trás (install) e entra inteira quando está pronta.
  e.respondWith(caches.open(CACHE).then(function (c) {
    return c.match(u.origin + u.pathname).then(function (salvo) {
      return salvo || fresco(u.origin + u.pathname).catch(function () { return c.match('index.html'); });
    });
  }));
});
self.addEventListener('sync', function (e) {
  if (e.tag === 'enviar') e.waitUntil(Core.sincronizar(false).then(function () {
    return self.clients.matchAll().then(function (cs) { cs.forEach(function (c) { c.postMessage('atualizado'); }); });
  }));
});
