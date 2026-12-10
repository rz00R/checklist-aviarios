/* Armazenamento no celular (IndexedDB) e envio das marcações. Usado pela página e pelo service worker. */
var Core = (function () {
  var dbp = null;
  function abrir() {
    if (!dbp) dbp = new Promise(function (res, rej) {
      var r = indexedDB.open('checklist-aviarios', 1);
      r.onupgradeneeded = function () { var db = r.result; db.createObjectStore('kv'); db.createObjectStore('fila', { keyPath: 'id' }); };
      r.onsuccess = function () { res(r.result); };
      r.onerror = function () { dbp = null; rej(r.error); };
    });
    return dbp;
  }
  function pedido(store, modo, fn) {
    return abrir().then(function (db) {
      return new Promise(function (res, rej) {
        var t = db.transaction(store, modo), r = fn(t.objectStore(store));
        t.oncomplete = function () { res(r && 'result' in r ? r.result : undefined); };
        t.onerror = function () { rej(t.error); };
        t.onabort = function () { rej(t.error); };
      });
    });
  }
  var get = function (k) { return pedido('kv', 'readonly', function (s) { return s.get(k); }); };
  var put = function (k, v) { return pedido('kv', 'readwrite', function (s) { return s.put(v, k); }); };
  var fila = function () { return pedido('fila', 'readonly', function (s) { return s.getAll(); }); };
  var enfileirar = function (op) { return pedido('fila', 'readwrite', function (s) { return s.put(op); }); };
  var tirar = function (ids) { return pedido('fila', 'readwrite', function (s) { ids.forEach(function (id) { s.delete(id); }); }); };
  var limpar = function () {
    return pedido('kv', 'readwrite', function (s) { s.clear(); }).then(function () { return pedido('fila', 'readwrite', function (s) { s.clear(); }); });
  };

  function post(api, corpo) {
    return fetch(api, { method: 'POST', body: JSON.stringify(corpo), redirect: 'follow' }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    }).then(function (j) { if (!j.ok) { var e = new Error(j.erro || 'Erro no servidor'); e.servidor = true; throw e; } return j; });
  }

  var emAndamento = null;
  /* Envia o que está na fila e traz as novidades. boot=true também traz unidades, lotes e itens. */
  function sincronizar(boot) {
    if (emAndamento) return emAndamento.catch(function () {}).then(function () { return sincronizar(boot); });
    emAndamento = (async function () {
      var cfg = await get('cfg');
      if (!cfg || !cfg.c || !cfg.api) return { ok: false, motivo: 'sem-config' };
      var f = (await fila()).sort(function (a, b) { return a.t - b.t; }).slice(0, 300);
      var cursor = (await get('cursor')) || 0, geracao = await get('geracao');
      /* quantas tarefas feitas de quantas, por núcleo e dia (vai para a aba Dias da planilha) */
      var res = (await get('resumos')) || {}, resumos = Object.keys(res).slice(0, 60).map(function (k) { return res[k]; });
      var t0 = Date.now();
      var j = await post(cfg.api, { c: cfg.c, dev: cfg.dev, ops: f, desde: cursor, geracao: geracao === undefined ? null : geracao, relogio: t0, boot: !!boot, resumos: resumos });
      var est = j.reset ? {} : ((await get('estado')) || {});
      (j.estado || []).forEach(function (a) { CL.juntar(est, a[0], { v: a[1], t: a[2], s: a[3], por: a[4], rc: a[5] }); });
      await put('estado', est);
      await put('cursor', j.cursor || 0);
      if (j.geracao !== undefined) await put('geracao', j.geracao);
      /* diferença entre o relógio do celular e o do servidor (para não errar o dia e o prazo se o celular estiver com a hora errada) */
      if (j.agora) await put('desvio', j.agora - Math.round((t0 + Date.now()) / 2));
      if (j.boot) await put('boot', j.boot);
      var rec = (await get('recusados')) || [], ids = [];
      (j.resultados || []).forEach(function (r) {
        ids.push(r.id);
        if (r.status === 'recusado') {
          var op = f.filter(function (o) { return o.id === r.id; })[0];
          if (op) rec.push({ op: op, motivo: r.motivo, quando: Date.now() });
        }
      });
      if (ids.length) await tirar(ids);
      /* servidor novo (versão 4) guardou as contagens: tira as que não mudaram enquanto enviava */
      if (resumos.length && (j.versao || 1) >= 4) {
        var agoraRes = (await get('resumos')) || {};
        resumos.forEach(function (x) { var k = x.u + '|' + x.d, a = agoraRes[k]; if (a && a.f === x.f && a.n === x.n && a.x === x.x && a.t === x.t) delete agoraRes[k]; });
        await put('resumos', agoraRes);
      }
      await put('recusados', rec.slice(-30));
      await put('ultimoContato', Date.now());
      await put('versaoServidor', j.versao || 1);
      return { ok: true, enviados: ids.length, mais: f.length === 300 || Object.keys(res).length > 60 };
    })();
    return emAndamento.finally(function () { emAndamento = null; });
  }

  function historico(h) {
    return get('cfg').then(function (cfg) { return post(cfg.api, { c: cfg.c, hist: h }); }).then(function (j) { return j.hist || []; });
  }

  /* Busca de dias concluídos (todo o histórico do núcleo). Servidor antigo não conhece: devolve null */
  function dias(u) {
    return get('cfg').then(function (cfg) { return post(cfg.api, { c: cfg.c, dias: { u: u } }); }).then(function (j) { return j.dias || null; });
  }

  return { dias: dias, get: get, put: put, fila: fila, enfileirar: enfileirar, limpar: limpar, sincronizar: sincronizar, historico: historico };
})();
