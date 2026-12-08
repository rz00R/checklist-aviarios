/* Checklist dos Aviários — tela do celular */
(function () {
  'use strict';
  var DIAS = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];
  var SEMANAL_PADRAO = '2026-12-16';
  var S = {
    cfg: null, boot: null, estado: {}, fila: {}, filaN: 0, recusados: [], ultimoContato: 0,
    dia: null, diaAuto: true, unidade: null, aba: 'painel', corrigir: false,
    sincronizando: false, erro: '', fechados: {}, imp: { u: null, tipo: 'semana', data: null, lote: '', dados: null, carregando: false },
    instalar: null, renderPendente: false
  };

  /* ---------- utilidades ---------- */
  function h(tag, at) {
    var el = document.createElement(tag), kids = Array.prototype.slice.call(arguments, 2);
    if (at) Object.keys(at).forEach(function (k) {
      var v = at[k]; if (v === null || v === undefined || v === false) return;
      if (k === 'class') el.className = v;
      else if (k.slice(0, 2) === 'on') el.addEventListener(k.slice(2), v);
      else if (k === 'value') el.value = v;
      else if (k === 'checked' || k === 'disabled' || k === 'open' || k === 'selected') el[k] = !!v;
      else el.setAttribute(k, v === true ? '' : v);
    });
    kids.forEach(function add(c) {
      if (c === null || c === undefined || c === false) return;
      if (Array.isArray(c)) return c.forEach(add);
      el.appendChild(c.nodeType ? c : document.createTextNode(String(c)));
    });
    return el;
  }
  function uuid() { return (crypto.randomUUID ? crypto.randomUUID() : 'x' + Date.now().toString(36) + Math.random().toString(36).slice(2)); }
  function hoje() { return CL.dateStr(Date.now()); }
  function hora(ms) { var d = new Date(ms - 3 * 3600e3); return ('0' + d.getUTCHours()).slice(-2) + ':' + ('0' + d.getUTCMinutes()).slice(-2); }
  function dataHora(ms) { return CL.br(CL.dateStr(ms)).slice(0, 5) + ' ' + hora(ms); }
  function admin() { return S.boot && S.boot.papel === 'admin'; }
  function gestor() { return S.boot && (S.boot.papel === 'admin' || S.boot.papel === 'consulta'); }
  function unidadeAtual() {
    var us = (S.boot && S.boot.unidades) || [];
    var u = us.filter(function (x) { return x.id === S.unidade; })[0] || us[0];
    if (u) S.unidade = u.id;
    return u;
  }
  function itensDa(ficha) { return ((S.boot && S.boot.itens) || []).filter(function (x) { return x.ficha === ficha; }); }
  function primeiroNome(n) { return String(n || '').split(' ')[0]; }
  function ctx() { return { lotes: (S.boot && S.boot.lotes) || [] }; }

  function valor(est, fila, u, f, r, i) {
    var k = CL.chave(u, f, r, i), p = fila && fila[k];
    if (p) return { v: p.v, t: p.t, pend: true, por: S.boot && S.boot.nome };
    return est[k] || null;
  }
  function val(u, f, r, i) { return valor(S.estado, S.fila, u, f, r, i); }

  function editavel(u, f, r) {
    if (gestor()) return admin() && S.corrigir;
    var j = CL.janela(ctx(), u, f, r), agora = Date.now();
    return agora >= j.ini && (j.fim === null || agora <= j.fim);
  }

  /* ---------- dados ---------- */
  async function carregar() {
    S.cfg = await Core.get('cfg');
    S.boot = await Core.get('boot');
    S.estado = (await Core.get('estado')) || {};
    S.recusados = (await Core.get('recusados')) || [];
    S.ultimoContato = (await Core.get('ultimoContato')) || 0;
    var f = await Core.fila(), m = {};
    f.sort(function (a, b) { return a.t - b.t; }).forEach(function (op) { m[CL.chave(op.u, op.f, op.r, op.i)] = op; });
    S.fila = m; S.filaN = f.length;
    if (!S.boot) return;
    if (!gestor()) S.aba = 'dia';
    if (!admin() && S.aba === 'lotes') S.aba = 'painel';
    if (S.diaAuto) S.dia = hoje();
  }

  var tEnvio = null;
  function agendarEnvio() {
    clearTimeout(tEnvio);
    tEnvio = setTimeout(function () { enviar(false); }, 1200);
    if ('serviceWorker' in navigator) navigator.serviceWorker.ready.then(function (r) { if (r.sync) return r.sync.register('enviar'); }).catch(function () {});
  }

  async function enviar(boot) {
    if (!S.cfg) return;
    if (!navigator.onLine) { pintar(); return; }
    S.sincronizando = true; pintarStatus();
    try {
      var r = await Core.sincronizar(boot);
      S.erro = '';
      if (r && r.mais) setTimeout(function () { enviar(false); }, 200);
    } catch (e) {
      S.erro = e.servidor ? e.message : 'Sem conexão com o servidor agora. As marcações continuam guardadas no celular.';
    }
    S.sincronizando = false;
    await carregar();
    pintar();
  }

  async function marcar(u, f, r, i, v) {
    var op = { id: uuid(), u: u, f: f, r: r, i: i, v: String(v), t: Date.now() };
    await Core.enfileirar(op);
    S.fila[CL.chave(u, f, r, i)] = op; S.filaN++;
    pintar();
    agendarEnvio();
  }

  /* ---------- pintura ---------- */
  function pintar() {
    var ativo = document.activeElement;
    if (ativo && /INPUT|TEXTAREA|SELECT/.test(ativo.tagName) && ativo.type !== 'checkbox' && document.getElementById('principal').contains(ativo)) {
      S.renderPendente = true; pintarStatus(); return;
    }
    S.renderPendente = false;
    var y = window.scrollY, main = document.getElementById('principal');
    main.textContent = '';
    if (!S.cfg || !S.cfg.c) main.appendChild(telaCodigo());
    else if (!S.boot) main.appendChild(h('div', { class: 'vazio' }, S.erro ? S.erro : 'Carregando pela primeira vez… é preciso internet só agora.'));
    else if (gestor()) main.appendChild(telaAdmin());
    else main.appendChild(telaDia(false));
    pintarStatus();
    window.scrollTo(0, y);
  }

  function pintarStatus() {
    var el = document.getElementById('status'); if (!el) return;
    el.textContent = ''; el.className = 'status';
    if (!S.cfg || !S.boot) return;
    var txt;
    if (!navigator.onLine) { el.classList.add('off'); txt = S.filaN ? 'Sem internet — ' + S.filaN + ' marcação(ões) guardada(s) no celular. Envia sozinho quando voltar.' : 'Sem internet — pode marcar normalmente.'; }
    else if (S.sincronizando) txt = S.filaN ? 'Enviando ' + S.filaN + ' marcação(ões)…' : 'Atualizando…';
    else if (S.filaN) { el.classList.add('off'); txt = S.filaN + ' marcação(ões) aguardando envio.'; }
    else txt = 'Tudo enviado ✓' + (S.ultimoContato ? ' · ' + dataHora(S.ultimoContato) : '');
    el.appendChild(h('span', null, txt));
    if (S.erro && navigator.onLine && !S.sincronizando) el.appendChild(h('div', { class: 'erro' }, S.erro));
  }

  function telaCodigo() {
    var inp = h('input', { type: 'text', placeholder: 'Código', autocapitalize: 'characters', class: 'campo' });
    return h('div', { class: 'cartao' },
      h('h2', null, 'Entrar'),
      h('p', null, 'Abra o link que você recebeu pelo WhatsApp, ou digite o seu código:'),
      inp,
      h('button', { class: 'botao', onclick: function () { if (inp.value.trim()) entrarCom(inp.value.trim().toUpperCase(), null); } }, 'Entrar'));
  }

  function avisoRecusados() {
    var rec = S.recusados.filter(function (x) { return Date.now() - x.quando < 3 * CL.DAY; });
    if (!rec.length) return null;
    var it = itensMapa();
    return h('div', { class: 'alerta' },
      h('b', null, rec.length + ' marcação(ões) não foram aceitas:'),
      h('ul', null, rec.slice(-5).map(function (x) {
        var item = it[x.op.f + '|' + x.op.i];
        return h('li', null, (item ? item.texto.slice(0, 60) : (CL.FICHAS[x.op.f] || {}).nome || x.op.f) + ' — ' + x.motivo);
      })),
      h('button', { class: 'link', onclick: async function () { await Core.put('recusados', []); await carregar(); pintar(); } }, 'Entendi'));
  }
  function itensMapa() { var m = {}; ((S.boot && S.boot.itens) || []).forEach(function (x) { m[x.ficha + '|' + x.id] = x; }); return m; }

  /* ---------- dia (granjeiro e correção do responsável) ---------- */
  function aviariosDe(u) { return (u.aviarios && u.aviarios.length ? u.aviarios : ['']).map(function (av) { return { id: av ? u.id + ':' + av : u.id, nome: av, aviarios: av ? [av] : [], pai: u }; }); }

  function telaDia(modoAdmin) {
    var u = unidadeAtual(); if (!u) return h('div', { class: 'vazio' }, 'Nenhuma unidade liberada para este código.');
    var D = S.dia || hoje();
    var wrap = h('div', null), _ap = wrap.appendChild.bind(wrap);
    wrap.appendChild = function (x) { return x ? _ap(x) : null; };
    if (!modoAdmin) wrap.appendChild(avisoRecusados());
    var us = S.boot.unidades;
    wrap.appendChild(h('div', { class: 'topo' },
      us.length > 1 ? h('select', { class: 'campo', onchange: function (e) { S.unidade = e.target.value; pintar(); } },
        us.map(function (x) { return h('option', { value: x.id, selected: x.id === u.id }, x.nome); })) : h('h2', null, u.nome),
      modoAdmin && admin() ? h('label', { class: 'troca' }, h('input', { type: 'checkbox', checked: S.corrigir, onchange: function (e) { S.corrigir = e.target.checked; pintar(); } }), ' Modo correção') : null));
    wrap.appendChild(seletorDias(D));
    var avs = aviariosDe(u);
    wrap.appendChild(h('div', { class: 'info' }, avs.map(function (av) { return h('div', null, av.nome ? h('b', null, av.nome + ': ') : null, textoFase(CL.fases(S.boot.lotes, av.id, D), D)); })));

    wrap.appendChild(cartaoFicha(u, 'diaria', D, 'Ficha diária', 'Núcleo — vale para os dois aviários'));
    var seg = CL.mondayOf(D), sf = CL.semanaDaFicha(u.semanalInicio || SEMANAL_PADRAO, D);
    wrap.appendChild(cartaoFicha(u, 'semanal', seg, 'Ficha semanal', (sf ? 'S' + sf.s + ' · ' : '') + 'semana ' + CL.br(seg).slice(0, 5) + ' a ' + CL.br(CL.addDays(seg, 6)).slice(0, 5) + ' · fazer na quarta-feira'));
    var loteRacao = null;
    avs.forEach(function (av) {
      var fs = CL.fases(S.boot.lotes, av.id, D), p = av.nome ? av.nome + ' · ' : '';
      if (!loteRacao) loteRacao = (fs.alojado || fs.preparacao || {}).lote;
      if (fs.alojado) wrap.appendChild(cartaoFicha(av, 'alojamento', D, p + 'Durante o alojamento', 'Lote ' + fs.alojado.lote + ' · ' + (CL.diffDays(D, fs.alojado.aloj) + 1) + 'º dia'));
      if (fs.forno) {
        var L = fs.forno.lote;
        wrap.appendChild(cartaoFicha(av, 'forno_inicio', L, p + 'Forno — início do aquecimento', 'Lote ' + L + ' · uma vez'));
        wrap.appendChild(cartaoFicha(av, 'forno', D, p + 'Forno — controle diário', 'Dia ' + (CL.diffDays(D, fs.forno.aloj) + 2) + ' do aquecimento'));
        wrap.appendChild(cartaoFicha(av, 'forno_fim', L, p + 'Forno — ao terminar o aquecimento', 'Lote ' + L + ' · uma vez'));
      }
      if (fs.preparacao) wrap.appendChild(cartaoFicha(av, 'preparacao', fs.preparacao.lote, p + 'Preparação para o alojamento', 'Lote ' + fs.preparacao.lote + ' · uma vez'));
      if (fs.apanha) {
        wrap.appendChild(cartaoFicha(av, 'apanha', fs.apanha.lote, p + 'Apanha / abate', 'Lote ' + fs.apanha.lote + ' · uma vez'));
        wrap.appendChild(cartaoFicha(av, 'vazio', fs.apanha.lote, p + 'Vazio sanitário', 'Lote ' + fs.apanha.lote + ' · uma vez'));
      }
    });
    if (loteRacao) wrap.appendChild(cartaoRacao(u, loteRacao, D));
    wrap.appendChild(cartaoConcluir(u, D));
    return wrap;
  }

  function seletorDias(D) {
    var t = hoje(), box = h('div', { class: 'dias' });
    for (var k = 6; k >= 0; k--) {
      (function (d) {
        var aberto = gestor() ? true : CL.janela(ctx(), S.unidade, 'diaria', d).fim >= Date.now();
        var rot = d === t ? 'Hoje' : d === CL.addDays(t, -1) ? 'Ontem' : DIAS[CL.weekday(d)];
        box.appendChild(h('button', {
          class: 'dia' + (d === D ? ' sel' : '') + (aberto ? '' : ' fechado'),
          onclick: function () { S.dia = d; S.diaAuto = d === hoje(); pintar(); }
        }, h('b', null, rot), h('small', null, CL.br(d).slice(0, 5))));
      })(CL.addDays(t, -k));
    }
    setTimeout(function () { var sel = box.querySelector('.sel'); if (sel) box.scrollLeft = sel.offsetLeft - box.clientWidth + sel.offsetWidth + 8; }, 0);
    return box;
  }

  function textoFase(fs, D) {
    var p = [];
    if (fs.alojado) p.push('Lote ' + fs.alojado.lote + ' · ' + (CL.diffDays(D, fs.alojado.aloj) + 1) + 'º dia (alojado em ' + CL.br(fs.alojado.aloj).slice(0, 5) + ')');
    if (fs.preparacao) p.push('Preparando o lote ' + fs.preparacao.lote + (fs.preparacao.aloj ? ' (alojamento em ' + CL.br(fs.preparacao.aloj) + ')' : ''));
    if (fs.apanha) p.push('Apanha / vazio sanitário do lote ' + fs.apanha.lote);
    if (!p.length) p.push('Sem lote em andamento — aguardando datas do próximo lote.');
    return p.join(' · ');
  }

  function cartaoFicha(u, ficha, ref, titulo, sub) {
    var itens = itensDa(ficha);
    if (!itens.length) return null;
    var pode = editavel(u.id, ficha, ref), total = 0, feitos = 0, corpo = [], secao = null;
    var secoes = itens.reduce(function (a, x) { if (a.indexOf(x.secao) < 0) a.push(x.secao); return a; }, []);
    itens.forEach(function (x) {
      if (secoes.length > 1 && x.secao !== secao) { secao = x.secao; corpo.push(h('div', { class: 'secao' }, secao)); }
      if (x.tipo === 'check') { total++; var v = val(u.id, ficha, ref, x.id); if (v && CL.marcado(v.v)) feitos++; }
      corpo.push(campoItem(u, ficha, ref, x, pode));
    });
    return cartao(ficha + '@' + ref, titulo, sub, total ? feitos + '/' + total : '', total && feitos === total, pode, corpo, u, ficha, ref);
  }

  function cartao(id, titulo, sub, prog, completo, pode, corpo, u, ficha, ref) {
    var conf = val(u.id, 'conferido', ficha + '@' + ref, 'ok');
    var conferido = conf && CL.marcado(conf.v);
    var det = h('details', { class: 'cartao' + (completo ? ' completo' : ''), open: !S.fechados[id] },
      h('summary', null,
        h('div', { class: 'tit' }, h('b', null, titulo), sub ? h('small', null, sub) : null),
        h('span', { class: 'prog' }, prog, conferido ? ' ✔︎' : '')),
      pode ? null : h('div', { class: 'trava' }, admin() ? 'Somente leitura — ligue o Modo correção para alterar.' : gestor() ? 'Somente consulta.' : 'Prazo de 48 h encerrado — somente leitura.'),
      corpo,
      gestor() && (admin() || conferido) ? h('div', { class: 'conf' }, conferido
        ? h('span', null, 'Conferido por ' + primeiroNome(conf.por) + ' em ' + dataHora(conf.t) + ' ', !admin() ? null : h('button', { class: 'link', onclick: function () { marcar(u.id, 'conferido', ficha + '@' + ref, 'ok', 0); } }, 'desfazer'))
        : h('button', { class: 'botao sec', onclick: function () { marcar(u.id, 'conferido', ficha + '@' + ref, 'ok', 1); } }, 'Marcar como conferido')) : null);
    det.addEventListener('toggle', function () { S.fechados[id] = !det.open; });
    return det;
  }

  function meta(v) {
    if (!v) return null;
    var p = [];
    if (v.pend) p.push('⏳ aguardando envio');
    else { p.push(dataHora(v.t)); if (v.por && gestor()) p.push(primeiroNome(v.por)); }
    if (v.s === 'atrasado') p.push('enviada depois');
    if (v.s === 'correcao') p.push('correção do responsável');
    return h('small', { class: 'meta' }, p.join(' · '));
  }

  function campoItem(u, ficha, ref, x, pode) {
    var v = val(u.id, ficha, ref, x.id), atual = v ? v.v : '';
    var salvar = function (novo) { if (String(novo) !== String(atual)) marcar(u.id, ficha, ref, x.id, novo); };
    if (x.tipo === 'aviso') return h('div', { class: 'aviso' }, x.texto);
    if (x.tipo === 'check') {
      var ok = CL.marcado(atual);
      return h('label', { class: 'item' + (ok ? ' ok' : '') + (pode ? '' : ' bloq') },
        h('input', { type: 'checkbox', checked: ok, disabled: !pode, onchange: function (e) { marcar(u.id, ficha, ref, x.id, e.target.checked ? 1 : 0); } }),
        h('span', null, x.texto, ok ? meta(v) : (v && v.pend ? meta(v) : null)));
    }
    var input;
    if (x.tipo === 'texto') input = h('textarea', { class: 'campo', rows: 2, disabled: !pode, placeholder: 'Escreva aqui (opcional)', onchange: function (e) { salvar(e.target.value.trim()); } }, atual);
    else if (x.tipo === 'data') input = h('input', { type: 'date', class: 'campo', value: atual, disabled: !pode, onchange: function (e) { salvar(e.target.value); } });
    else if (x.tipo === 'aviario') input = h('select', { class: 'campo', disabled: !pode, onchange: function (e) { salvar(e.target.value); } },
      h('option', { value: '' }, '—'), (u.aviarios || []).map(function (a) { return h('option', { value: a, selected: a === atual }, a); }));
    else input = h('input', { type: 'text', class: 'campo', value: atual, disabled: !pode, onchange: function (e) { salvar(e.target.value.trim()); } });
    return h('label', { class: 'linha' }, h('span', null, x.texto), input, v ? meta(v) : null);
  }

  function entregasDo(u, lote) {
    var refs = {}, pref = u + '|racao|' + lote + '#';
    Object.keys(S.estado).concat(Object.keys(S.fila)).forEach(function (k) { if (k.indexOf(pref) === 0) refs[k.split('|')[2]] = 1; });
    return Object.keys(refs).sort(function (a, b) { return parseInt(a.split('#')[1], 36) - parseInt(b.split('#')[1], 36); });
  }

  function cartaoRacao(u, lote, D) {
    var refs = entregasDo(u.id, lote), corpo = [];
    var itens = itensDa('racao');
    refs.forEach(function (ref, n) {
      var pode = editavel(u.id, 'racao', ref);
      var dt = val(u.id, 'racao', ref, (itens.filter(function (x) { return x.tipo === 'data'; })[0] || {}).id);
      var bloco = h('details', { class: 'entrega', open: pode },
        h('summary', null, 'Entrega ' + (n + 1) + (dt && dt.v ? ' · ' + CL.br(dt.v) : '') + (pode ? '' : ' · fechada')));
      itens.forEach(function (x) { bloco.appendChild(campoItem(u, 'racao', ref, x, pode)); });
      corpo.push(bloco);
    });
    if (!gestor() || (admin() && S.corrigir)) corpo.push(h('button', {
      class: 'botao sec', onclick: function () {
        var ref = lote + '#' + Date.now().toString(36);
        var d = itens.filter(function (x) { return x.tipo === 'data'; })[0];
        if (d) marcar(u.id, 'racao', ref, d.id, D);
      }
    }, '+ Registrar nova entrega de ração'));
    if (!refs.length) corpo.unshift(h('p', { class: 'dica' }, 'Nenhuma entrega registrada neste lote.'));
    return cartao('racao@' + lote, 'Recebimento de ração', 'Lote ' + lote + ' · preencher na descarga', refs.length ? refs.length + ' entrega(s)' : '', false, true, corpo, u, 'racao', lote);
  }

  function cartaoConcluir(u, D) {
    var v = val(u.id, 'assinatura', D, 'ok'), feito = v && CL.marcado(v.v), pode = editavel(u.id, 'assinatura', D);
    return h('div', { class: 'cartao concluir' + (feito ? ' completo' : '') },
      feito ? h('div', null, h('b', null, '✓ Dia ' + CL.br(D) + ' concluído'), h('br'), h('small', null, (v.pend ? 'aguardando envio' : 'por ' + v.por + ' em ' + dataHora(v.t))),
        pode ? h('div', null, h('button', { class: 'link', onclick: function () { marcar(u.id, 'assinatura', D, 'ok', 0); } }, 'desfazer')) : null)
        : h('button', { class: 'botao', disabled: !pode, onclick: function () { marcar(u.id, 'assinatura', D, 'ok', 1); } }, 'Concluí o dia ' + CL.br(D).slice(0, 5)));
  }

  /* ---------- responsável ---------- */
  function telaAdmin() {
    var abas = h('div', { class: 'abas' }, [['painel', 'Painel'], ['dia', 'Ver dia'], ['lotes', 'Lotes'], ['imprimir', 'Imprimir']].filter(function (a) { return a[0] !== 'lotes' || admin(); }).map(function (a) {
      return h('button', { class: S.aba === a[0] ? 'sel' : '', onclick: function () { S.aba = a[0]; pintar(); } }, a[1]);
    }));
    var corpo = S.aba === 'painel' ? telaPainel() : S.aba === 'dia' ? telaDia(true) : S.aba === 'lotes' ? telaLotes() : telaImprimir();
    return h('div', null, abas, corpo);
  }

  function progresso(u, ficha, ref) {
    var t = 0, f = 0;
    itensDa(ficha).forEach(function (x) { if (x.tipo !== 'check') return; t++; var v = val(u, ficha, ref, x.id); if (v && CL.marcado(v.v)) f++; });
    return { t: t, f: f };
  }
  function pill(rot, p) {
    if (!p || !p.t) return null;
    return h('span', { class: 'pill ' + (p.f === p.t ? 'ok' : p.f ? 'meio' : 'nada') }, rot + ' ' + p.f + '/' + p.t);
  }

  function telaPainel() {
    var D = hoje(), ontem = CL.addDays(D, -1), box = h('div', null);
    box.appendChild(h('p', { class: 'dica' }, 'Atualiza sozinho a cada minuto enquanto esta tela estiver aberta.'));
    S.boot.unidades.forEach(function (u) {
      var avs = aviariosDe(u), ult = 0, ocorr = [];
      Object.keys(S.estado).forEach(function (k) {
        if (k.split('|')[0].split(':')[0] !== u.id) return;
        var e = S.estado[k]; if (e.rc > ult && e.s !== 'correcao' && e.por !== S.boot.nome) ult = e.rc;
      });
      [D, ontem, CL.addDays(D, -2)].forEach(function (d) {
        itensDa('diaria').forEach(function (x) { if (x.tipo !== 'texto') return; var v = val(u.id, 'diaria', d, x.id); if (v && v.v) ocorr.push(CL.br(d).slice(0, 5) + ': ' + v.v); });
      });
      function linha(d, rot) {
        var a = val(u.id, 'assinatura', d, 'ok'), pills = [pill('Diária', progresso(u.id, 'diaria', d))];
        avs.forEach(function (av) {
          var f2 = CL.fases(S.boot.lotes, av.id, d), n = av.nome ? av.nome + ' ' : '';
          if (f2.alojado) pills.push(pill(n + 'alojamento', progresso(av.id, 'alojamento', d)));
          if (f2.forno) pills.push(pill(n + 'forno', progresso(av.id, 'forno', d)));
        });
        pills.push(h('span', { class: 'pill ' + (a && CL.marcado(a.v) ? 'ok' : 'nada') }, a && CL.marcado(a.v) ? 'Concluído ' + hora(a.t) : 'Não concluído'));
        return h('div', { class: 'plinha' }, h('b', null, rot), pills);
      }
      box.appendChild(h('div', { class: 'cartao' },
        h('div', { class: 'tit' }, h('b', null, u.nome), avs.map(function (av) { return h('small', null, (av.nome ? av.nome + ': ' : '') + textoFase(CL.fases(S.boot.lotes, av.id, D), D)); })),
        linha(D, 'Hoje'), linha(ontem, 'Ontem'),
        h('div', { class: 'plinha' }, h('b', null, 'Semana'), pill('Semanal', progresso(u.id, 'semanal', CL.mondayOf(D)))),
        h('small', { class: 'meta' }, ult ? 'Último envio do granjeiro: ' + dataHora(ult) : 'Ainda sem envios do granjeiro'),
        ocorr.length ? h('div', { class: 'ocorr' }, h('b', null, 'Ocorrências'), ocorr.map(function (o) { return h('div', null, o); })) : null,
        h('button', { class: 'botao sec', onclick: function () { S.unidade = u.id; S.dia = D; S.diaAuto = true; S.aba = 'dia'; pintar(); } }, 'Ver o dia')));
    });
    return box;
  }

  /* ---------- lotes ---------- */
  async function salvarLote(u, lote, campos) {
    if (!navigator.onLine) { alert('Precisa de internet para alterar os lotes.'); return; }
    try {
      var cfg = await Core.get('cfg');
      var r = await fetch(cfg.api, { method: 'POST', body: JSON.stringify({ c: cfg.c, lote: { u: u, lote: lote, campos: campos }, boot: true, desde: (await Core.get('cursor')) || 0 }) });
      var j = await r.json(); if (!j.ok) throw new Error(j.erro);
      await Core.put('boot', j.boot);
      await carregar(); pintar();
    } catch (e) { alert('Não salvou: ' + (e.message || e)); }
  }

  function telaLotes() {
    var box = h('div', null, h('p', { class: 'dica' }, 'As fichas que cada aviário vê dependem destas datas. Ao apagar uma data, o campo fica em branco.'));
    var campos = [['prep', 'Início da preparação'], ['aloj', 'Alojamento'], ['fimForno', 'Fim do forno (em branco = 15 dias)'], ['apanha', 'Início da apanha'], ['fimVazio', 'Fim do vazio sanitário']];
    S.boot.unidades.forEach(function (u) {
      aviariosDe(u).forEach(function (av) {
        var ls = CL.lotesDa(S.boot.lotes, av.id).slice(-2);
        var card = h('div', { class: 'cartao' }, h('div', { class: 'tit' }, h('b', null, u.nome + (av.nome ? ' · ' + av.nome : ''))));
        ls.forEach(function (l) {
          card.appendChild(h('div', { class: 'secao' }, 'Lote ' + l.lote));
          campos.forEach(function (c) {
            card.appendChild(h('label', { class: 'linha' }, h('span', null, c[1]),
              h('input', { type: 'date', class: 'campo', value: l[c[0]] || '', onchange: function (e) { var o = {}; o[c[0]] = e.target.value; salvarLote(av.id, l.lote, o); } })));
          });
        });
        var ult = ls.length ? Number(ls[ls.length - 1].lote) : 0;
        var prox = ult ? String(ult % 100 === 99 ? ult + 1 : ult + 1) : '';
        card.appendChild(h('button', { class: 'botao sec', onclick: function () {
          var n = prompt('Número do novo lote (ex.: ' + (prox || '2607') + ')', prox);
          if (n && /^\d{4}$/.test(n.trim())) salvarLote(av.id, n.trim(), {});
        } }, '+ Cadastrar próximo lote'));
        box.appendChild(card);
      });
    });
    return box;
  }

  /* ---------- impressão ---------- */
  function telaImprimir() {
    var I = S.imp, us = S.boot.unidades;
    if (!I.u) I.u = (unidadeAtual() || {}).id;
    if (!I.data) I.data = hoje();
    var un = us.filter(function (x) { return x.id === I.u; })[0] || us[0];
    var avs = aviariosDe(un);
    if (!I.av || avs.every(function (a) { return a.id !== I.av; })) I.av = avs[0].id;
    var porAviario = ['forno', 'lote'].indexOf(I.tipo) >= 0, precisaLote = ['forno', 'lote', 'racao'].indexOf(I.tipo) >= 0;
    var lotes = CL.lotesDa(S.boot.lotes, porAviario ? I.av : avs[0].id);
    if ((!I.lote || lotes.every(function (l) { return l.lote !== I.lote; })) && lotes.length) I.lote = lotes[lotes.length - 1].lote;
    var form = h('div', { class: 'cartao noprint' },
      h('label', { class: 'linha' }, h('span', null, 'Núcleo'), h('select', { class: 'campo', onchange: function (e) { I.u = e.target.value; I.av = null; I.dados = null; pintar(); } },
        us.map(function (x) { return h('option', { value: x.id, selected: x.id === I.u }, x.nome); }))),
      h('label', { class: 'linha' }, h('span', null, 'Ficha'), h('select', { class: 'campo', onchange: function (e) { I.tipo = e.target.value; I.dados = null; pintar(); } },
        [['semana', 'Ficha diária da semana (frente e verso)'], ['semanal', 'Ficha semanal (folha de 9 semanas)'], ['forno', 'Ficha do forno do lote'],
         ['lote', 'Preparação, apanha e vazio do lote'], ['racao', 'Recebimento de ração do lote']].map(function (o) { return h('option', { value: o[0], selected: o[0] === I.tipo }, o[1]); }))),
      porAviario && avs.length > 1 ? h('label', { class: 'linha' }, h('span', null, 'Aviário'), h('select', { class: 'campo', onchange: function (e) { I.av = e.target.value; I.dados = null; pintar(); } },
        avs.map(function (a) { return h('option', { value: a.id, selected: a.id === I.av }, a.nome); }))) : null,
      precisaLote
        ? h('label', { class: 'linha' }, h('span', null, 'Lote'), h('select', { class: 'campo', onchange: function (e) { I.lote = e.target.value; I.dados = null; pintar(); } },
          lotes.map(function (l) { return h('option', { value: l.lote, selected: l.lote === I.lote }, l.lote); })))
        : h('label', { class: 'linha' }, h('span', null, 'Qualquer dia do período'), h('input', { type: 'date', class: 'campo', value: I.data, onchange: function (e) { I.data = e.target.value; I.dados = null; pintar(); } })),
      h('button', { class: 'botao', disabled: I.carregando, onclick: gerarImpressao }, I.carregando ? 'Buscando…' : 'Gerar ficha'),
      I.dados ? h('button', { class: 'botao sec', onclick: function () { window.print(); } }, 'Imprimir / salvar PDF') : null);
    return h('div', null, form, I.dados ? h('div', { id: 'impressao' }, montarImpressao()) : null);
  }

  async function gerarImpressao() {
    var I = S.imp, q = { u: I.u, refs: [], prefixos: [] };
    var L = CL.lotesDa(S.boot.lotes, I.av).filter(function (l) { return l.lote === I.lote; })[0];
    if (I.tipo === 'semana') {
      var seg = CL.mondayOf(I.data); q.de = seg; q.ate = CL.addDays(seg, 6);
      for (var k = 0; k < 7; k++) ['diaria', 'alojamento'].forEach(function (f) { q.refs.push(f + '@' + CL.addDays(seg, k)); });
    } else if (I.tipo === 'semanal') {
      var sf = semanalFolha(I.u, I.data);
      for (var w = 0; w < 9; w++) { var m = CL.addDays(sf.inicioFolha, w * 7); q.refs.push(m, 'semanal@' + m); }
    } else if (I.tipo === 'forno') {
      if (!L || !L.aloj) { alert('Esse lote ainda não tem data de alojamento.'); return; }
      q.de = CL.addDays(L.aloj, -1); q.ate = CL.fimForno(L);
      q.refs.push(L.lote, 'forno_inicio@' + L.lote, 'forno_fim@' + L.lote);
      for (var d = q.de; d <= q.ate; d = CL.addDays(d, 1)) q.refs.push('forno@' + d);
    } else if (I.tipo === 'lote') {
      q.refs.push(I.lote, 'preparacao@' + I.lote, 'apanha@' + I.lote, 'vazio@' + I.lote);
    } else if (I.tipo === 'racao') {
      q.prefixos.push(I.lote + '#', 'racao@' + I.lote + '#'); q.refs.push('racao@' + I.lote);
    }
    I.carregando = true; pintar();
    try {
      var linhas = await Core.historico(q), est = {};
      linhas.forEach(function (a) { CL.juntar(est, a[0], { v: a[1], t: a[2], s: a[3], por: a[4], rc: a[5] }); });
      I.dados = { est: est, lote: L, q: q };
    } catch (e) { alert('Não consegui buscar os dados: ' + (e.message || e) + '. Precisa de internet para gerar a ficha.'); }
    I.carregando = false; pintar();
  }

  function semanalFolha(u, D) {
    var un = S.boot.unidades.filter(function (x) { return x.id === u; })[0] || {};
    return CL.semanaDaFicha(un.semanalInicio || SEMANAL_PADRAO, D) || { s: 1, inicioFolha: CL.mondayOf(D), fimFolha: CL.addDays(CL.mondayOf(D), 62) };
  }

  function montarImpressao() {
    var I = S.imp, est = I.dados.est, u = I.u, un = S.boot.unidades.filter(function (x) { return x.id === u; })[0];
    var UK = u, AVN = '';
    var vv = function (f, r, i) { return est[CL.chave(UK, f, r, i)] || null; };
    var marca = function (f, r, i) { var v = vv(f, r, i); return v && CL.marcado(v.v) ? '✓' : ''; };
    var out = [];
    function cab(titulo, lote, periodo) {
      return [h('h3', { class: 'ptit' }, titulo), h('table', { class: 'pcab' }, h('tr', null,
        h('td', null, 'Núcleo: ', h('b', null, un.nome + (AVN ? ' · ' + AVN : ''))), h('td', null, 'Lote nº: ', h('b', null, lote || '—')), h('td', null, periodo)))];
    }
    function tabelaDias(f, cols, rot, extras) {
      var itens = itensDa(f).filter(function (x) { return x.tipo === 'check'; }), secao = null;
      var t = h('table', { class: 'ptab' }, h('tr', null, h('th', null, 'Tarefa'), cols.map(function (c, k) { var pr = String(rot[k]).split(' '); return h('th', { class: 'c' }, pr[0], pr[1] ? h('br') : null, pr[1] || ''); })));
      itens.forEach(function (x) {
        if (x.secao !== secao) { secao = x.secao; t.appendChild(h('tr', { class: 'psec' }, h('td', { colspan: cols.length + 1 }, secao))); }
        t.appendChild(h('tr', null, h('td', null, x.texto), cols.map(function (c) { return h('td', { class: 'c' }, c === null ? '—' : marca(f, c, x.id)); })));
      });
      (extras || []).forEach(function (tr) { t.appendChild(tr); });
      return t;
    }
    function linhaPor(rotulo, f, cols, i) {
      return h('tr', { class: 'pass' }, h('td', null, rotulo), cols.map(function (c) {
        var v = c && vv(f, c, i); return h('td', { class: 'c' }, v && CL.marcado(v.v) ? primeiroNome(v.por) + ' ' + hora(v.t) : '');
      }));
    }
    function listaLote(f, ref, titulo) {
      var t = h('table', { class: 'ptab' }, h('tr', null, h('th', null, titulo), h('th', { class: 'c' }, '✓'), h('th', null, 'Quando'), h('th', null, 'Quem')));
      itensDa(f).forEach(function (x) {
        var v = vv(f, ref, x.id);
        if (x.tipo === 'aviso') return t.appendChild(h('tr', null, h('td', { colspan: 4, class: 'paviso' }, x.texto)));
        if (x.tipo !== 'check') return t.appendChild(h('tr', null, h('td', null, x.texto), h('td', { colspan: 3 }, v ? v.v : '')));
        var ok = v && CL.marcado(v.v);
        t.appendChild(h('tr', null, h('td', null, x.texto), h('td', { class: 'c' }, ok ? '✓' : ''), h('td', null, ok ? dataHora(v.t) : ''), h('td', null, ok ? primeiroNome(v.por) : '')));
      });
      var c = vv('conferido', f + '@' + ref, 'ok');
      return [t, h('p', { class: 'pconf' }, 'Conferido pelo responsável: ', c && CL.marcado(c.v) ? c.por + ' em ' + dataHora(c.t) : '______________________')];
    }
    function textos(f, refs, rots, titulo) {
      var linhas = [];
      itensDa(f).filter(function (x) { return x.tipo === 'texto'; }).forEach(function (x) {
        refs.forEach(function (r, k) { var v = vv(f, r, x.id); if (v && v.v) linhas.push(h('div', null, h('b', null, rots[k] + ': '), v.v)); });
      });
      return h('div', { class: 'pocorr' }, h('b', null, titulo), linhas.length ? linhas : h('div', null, 'Nenhuma.'));
    }

    if (I.tipo === 'semana') {
      var seg = I.dados.q.de, ds = [], rot = [];
      for (var k = 0; k < 7; k++) { ds.push(CL.addDays(seg, k)); rot.push(DIAS[k] + ' ' + CL.br(ds[k]).slice(0, 5)); }
      var periodo = 'Dia: ' + CL.br(seg) + ' até ' + CL.br(ds[6]);
      var avsI = aviariosDe(un), lotesSem = {};
      avsI.forEach(function (av) { ds.forEach(function (d) { var f = CL.fases(S.boot.lotes, av.id, d); if (f.alojado) lotesSem[f.alojado.lote] = 1; }); });
      out.push(h('section', { class: 'pfolha' }, cab('FICHA DIÁRIA — MARCAR TODO DIA', Object.keys(lotesSem).join(' e '), periodo),
        tabelaDias('diaria', ds, rot, [linhaPor('Dia concluído', 'assinatura', ds, 'ok'), linhaPor('Conferido', 'conferido', ds.map(function (d) { return 'diaria@' + d; }), 'ok')]),
        textos('diaria', ds, rot, 'Ocorrências / não conformidades')));
      avsI.forEach(function (av) {
        var colsA = ds.map(function (d) { return CL.fases(S.boot.lotes, av.id, d).alojado ? d : null; });
        if (!colsA.some(Boolean)) return;
        UK = av.id; AVN = av.nome;
        var lt = {}; ds.forEach(function (d) { var f = CL.fases(S.boot.lotes, av.id, d); if (f.alojado) lt[f.alojado.lote] = 1; });
        out.push(h('section', { class: 'pfolha' }, cab('FICHA DIÁRIA — MARCAR TODO DIA DURANTE O ALOJAMENTO', Object.keys(lt).join(' e '), periodo),
          tabelaDias('alojamento', colsA, rot, [linhaPor('Conferido', 'conferido', colsA.map(function (d) { return d && 'alojamento@' + d; }), 'ok')])));
      });
      UK = u; AVN = '';
    } else if (I.tipo === 'semanal') {
      var sf = semanalFolha(u, I.data), ms = [], rs = [];
      for (var w = 0; w < 9; w++) { ms.push(CL.addDays(sf.inicioFolha, w * 7)); rs.push('S' + (w + 1) + ' ' + CL.br(CL.addDays(ms[w], 2)).slice(0, 5)); }
      out.push(h('section', { class: 'pfolha' }, cab('FICHA SEMANAL — MARCAR UMA VEZ POR SEMANA', '', 'Dia: ' + CL.br(CL.addDays(ms[0], 2)) + ' até ' + CL.br(CL.addDays(ms[8], 2))),
        tabelaDias('semanal', ms, rs, [linhaPor('Conferido', 'conferido', ms.map(function (m) { return 'semanal@' + m; }), 'ok')]),
        itensDa('semanal').filter(function (x) { return x.tipo === 'aviso'; }).map(function (x) { return h('div', { class: 'paviso' }, x.texto); })));
    } else if (I.tipo === 'forno') {
      UK = I.av; AVN = I.av.split(':')[1] || '';
      var L = I.dados.lote, dd = [], rr = [];
      for (var d = I.dados.q.de; d <= I.dados.q.ate; d = CL.addDays(d, 1)) { dd.push(d); rr.push(DIAS[CL.weekday(d)] + ' ' + CL.br(d).slice(0, 5)); }
      out.push(h('section', { class: 'pfolha largo' }, cab('FICHA DO FORNO — FASE DE AQUECIMENTO', L.lote, 'Dia: ' + CL.br(dd[0]) + ' até ' + CL.br(dd[dd.length - 1])),
        listaLote('forno_inicio', L.lote, 'Início do aquecimento'),
        tabelaDias('forno', dd, rr),
        listaLote('forno_fim', L.lote, 'Ao terminar o aquecimento')));
    } else if (I.tipo === 'lote') {
      UK = I.av; AVN = I.av.split(':')[1] || '';
      out.push(h('section', { class: 'pfolha' }, cab('FICHA DE PREPARAÇÃO PARA O ALOJAMENTO', I.lote, ''), listaLote('preparacao', I.lote, 'Preparação para o alojamento')));
      out.push(h('section', { class: 'pfolha' }, cab('FICHA DE APANHA / ABATE E VAZIO SANITÁRIO', I.lote, ''), listaLote('apanha', I.lote, 'Apanha e abate'), listaLote('vazio', I.lote, 'Vazio sanitário')));
    } else if (I.tipo === 'racao') {
      var refs = {}; Object.keys(est).forEach(function (k) { var p = k.split('|'); if (p[1] === 'racao') refs[p[2]] = 1; });
      var lista = Object.keys(refs).sort(function (a, b) { return parseInt(a.split('#')[1], 36) - parseInt(b.split('#')[1], 36); });
      for (var g = 0; g < Math.max(1, lista.length); g += 8) {
        var grupo = lista.slice(g, g + 8), t = h('table', { class: 'ptab' }, h('tr', null, h('th', null, 'Entrega →'), grupo.map(function (r, k) { return h('th', { class: 'c' }, String(g + k + 1)); })));
        itensDa('racao').forEach(function (x) {
          if (x.tipo === 'texto') return;
          if (x.tipo === 'aviso') return t.appendChild(h('tr', null, h('td', { colspan: grupo.length + 1, class: 'paviso' }, x.texto)));
          t.appendChild(h('tr', null, h('td', null, x.texto), grupo.map(function (r) {
            var v = vv('racao', r, x.id); if (!v) return h('td', { class: 'c' }, '');
            return h('td', { class: 'c' }, x.tipo === 'check' ? (CL.marcado(v.v) ? '✓' : '') : x.tipo === 'data' ? CL.br(v.v).slice(0, 5) : v.v);
          })));
        });
        out.push(h('section', { class: 'pfolha' }, cab('FICHA DE RECEBIMENTO DE RAÇÃO', I.lote, ''), t,
          textos('racao', grupo, grupo.map(function (r, k) { return 'Entrega ' + (g + k + 1); }), 'Ocorrências no recebimento')));
      }
    }
    out.push(h('p', { class: 'prodape' }, 'Gerado pelo app em ' + dataHora(Date.now()) + '. ✓ = marcado pelo granjeiro no celular.'));
    return out;
  }

  /* ---------- início ---------- */
  async function entrarCom(codigo, api) {
    var cfg = await Core.get('cfg');
    if (cfg && cfg.c !== codigo) { await Core.limpar(); cfg = null; }
    await Core.put('cfg', { c: codigo, api: api || (cfg && cfg.api) || API_URL, dev: (cfg && cfg.dev) || uuid() });
    await carregar(); pintar();
    await enviar(true);
  }

  async function iniciar() {
    var hs = new URLSearchParams(location.hash.slice(1));
    if (hs.get('c')) {
      history.replaceState(null, '', location.pathname);
      await entrarCom(hs.get('c').trim().toUpperCase(), hs.get('api'));
    } else {
      await carregar(); pintar();
      if (S.cfg) enviar(true);
    }
    window.addEventListener('online', function () { enviar(false); });
    window.addEventListener('offline', pintarStatus);
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') enviar(true); });
    document.addEventListener('focusout', function () { setTimeout(function () { if (S.renderPendente) pintar(); }, 50); });
    setInterval(function () {
      if (document.visibilityState !== 'visible') return;
      if (S.diaAuto && S.dia !== hoje()) { S.dia = hoje(); pintar(); }
      if (gestor() || S.filaN) enviar(false);
    }, 60000);
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('sw.js').catch(function () {});
      navigator.serviceWorker.addEventListener('message', async function (e) { if (e.data === 'atualizado') { await carregar(); pintar(); } });
    }
    window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); S.instalar = e; mostrarInstalar(); });
    mostrarInstalar();
    document.getElementById('sair').addEventListener('click', async function () {
      if (S.filaN && !confirm('Ainda há ' + S.filaN + ' marcação(ões) sem enviar. Sair mesmo assim vai perdê-las.')) return;
      if (!confirm('Trocar de código neste celular?')) return;
      await Core.limpar(); location.hash = ''; location.reload();
    });
  }

  function mostrarInstalar() {
    var el = document.getElementById('instalar');
    var instalado = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone;
    el.textContent = '';
    if (instalado) return;
    if (S.instalar) el.appendChild(h('button', { class: 'botao sec', onclick: function () { S.instalar.prompt(); S.instalar = null; mostrarInstalar(); } }, 'Instalar o app neste celular'));
    else el.appendChild(h('small', null, 'Dica: no menu do navegador, toque em "Adicionar à tela inicial" para usar sem internet.'));
  }

  iniciar();
})();
