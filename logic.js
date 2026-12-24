/* Lógica comum do Checklist dos Aviários (usada no app e no servidor).
   Datas são textos 'AAAA-MM-DD' no horário de Brasília (UTC-3, sem horário de verão). */
var CL = (function () {
  var OFF = 3 * 3600e3, DAY = 86400e3, H = 3600e3;
  var PRAZO_H = 24;            // horas de prazo depois que o dia (ou período) termina
  var TOL_RELOGIO = 10 * 60e3; // tolerância para relógio do celular adiantado

  function parts(s) { return String(s).split('-').map(Number); }
  function dayStart(s) { var p = parts(s); return Date.UTC(p[0], p[1] - 1, p[2]) + OFF; }
  function dateStr(ms) { return new Date(ms - OFF).toISOString().slice(0, 10); }
  function addDays(s, n) { var p = parts(s); return new Date(Date.UTC(p[0], p[1] - 1, p[2] + n)).toISOString().slice(0, 10); }
  function diffDays(a, b) { return Math.round((dayStart(a) - dayStart(b)) / DAY); }
  function weekday(s) { var p = parts(s); return (new Date(Date.UTC(p[0], p[1] - 1, p[2])).getUTCDay() + 6) % 7; } // 0=seg
  function mondayOf(s) { return addDays(s, -weekday(s)); }
  function fimDoDiaMaisPrazo(s) { return dayStart(addDays(s, 1)) + PRAZO_H * H; }
  function br(s) { var p = String(s).split('-'); return p[2] + '/' + p[1] + '/' + p[0].slice(2); }

  var FICHAS = {
    diaria:       { nome: 'Ficha diária', per: 'dia', ordem: 1 },
    alojamento:   { nome: 'Durante o alojamento', per: 'dia', ordem: 2 },
    forno_inicio: { nome: 'Forno — início do aquecimento', per: 'lote', ordem: 3 },
    forno:        { nome: 'Forno — controle diário', per: 'dia', ordem: 4 },
    forno_fim:    { nome: 'Forno — ao terminar o aquecimento', per: 'lote', ordem: 5 },
    semanal:      { nome: 'Teste de motores', per: 'semana', ordem: 6 },
    preparacao:   { nome: 'Preparação para o alojamento', per: 'lote', ordem: 7 },
    apanha:       { nome: 'Apanha / abate', per: 'lote', ordem: 8 },
    vazio:        { nome: 'Vazio sanitário', per: 'lote', ordem: 9 },
    racao:        { nome: 'Recebimento de ração', per: 'entrega', ordem: 10 },
    visitas:      { nome: 'Visitas', per: 'dia', ordem: 11 },
    energia:      { nome: 'Falta de energia', per: 'dia', ordem: 12 },
    veiculos:     { nome: 'Veículos', per: 'dia', ordem: 13 },
    assinatura:   { nome: 'Dia concluído', per: 'dia', ordem: 98 },
    conferido:    { nome: 'Conferido pelo responsável', per: 'livre', ordem: 99 }
  };

  /* Lotes de uma unidade, em ordem. Cada lote: {u, lote, prep, aloj, fimForno, apanha, fimVazio} */
  function lotesDa(lotes, u) {
    u = String(u).split(':').slice(0, 2).join(':');   // 'NR:AV1:F1' usa os lotes de 'NR:AV1'
    return lotes.filter(function (r) { return r.u === u; }).sort(function (a, b) {
      return (a.aloj || a.prep || '9999').localeCompare(b.aloj || b.prep || '9999');
    });
  }
  function fimForno(r) { return r.fimForno || (r.aloj ? addDays(r.aloj, 14) : null); }
  /* Dia em que o carregamento termina: início da apanha (dia + hora, coluna J) + 12 h. Sem hora = conta 00:00 */
  function diaApanha(r) {
    if (!r || !r.apanha) return null;
    if (r.apanhaFim) return r.apanhaFim;
    var m = /^(\d{2}):(\d{2})$/.exec(r.apanhaHora || ''), min = (m ? +m[1] * 60 + +m[2] : 0) + 12 * 60;
    return addDays(r.apanha, Math.floor(min / 1440));
  }
  /* Vazio sanitário: do dia em que o carregamento termina, por 7 dias (sem passar do dia antes do próximo alojamento) */
  function fimVazio(rs, i) {
    var r = rs[i], next = rs[i + 1], A = diaApanha(r), fim = null;
    if (r.fimVazio) return r.fimVazio;
    if (A) fim = addDays(A, 6);
    if (next && next.aloj) { var antes = addDays(next.aloj, -1); if (!fim || antes < fim) fim = antes; }
    return fim;
  }

  /* Em que fase cada lote está no dia D */
  function fases(lotes, u, D) {
    var rs = lotesDa(lotes, u), f = { alojado: null, forno: null, preparacao: null, apanha: null };
    rs.forEach(function (r, i) {
      var A = diaApanha(r);
      if (r.aloj && r.aloj <= D && (!A || D < A)) f.alojado = r;
      if (r.aloj && D >= addDays(r.aloj, -1) && D <= fimForno(r)) f.forno = r;
      if (r.prep && D >= r.prep && (!r.aloj || D <= r.aloj)) f.preparacao = r;
      if (A && D >= A) { var fv = fimVazio(rs, i); if (!fv || D <= fv) f.apanha = r; }
    });
    return f;
  }

  /* Até quando dá para marcar uma ficha "por lote" (null = ainda aberta): o último dia da janela de cada ficha + 24 h
     apanha: véspera e dia em que o carregamento termina · vazio: 7 dias · forno início: véspera e dia do alojamento ·
     forno fim: último dia do forno e o seguinte · preparação: até o alojamento */
  function prazoLote(lotes, u, ficha, lote) {
    var rs = lotesDa(lotes, u), i = -1;
    rs.forEach(function (r, k) { if (String(r.lote) === String(lote)) i = k; });
    if (i < 0) return null;
    var r = rs[i], fim = null;
    if (ficha === 'preparacao' || ficha === 'forno_inicio') fim = r.aloj || null;
    else if (ficha === 'forno_fim') fim = fimForno(r) ? addDays(fimForno(r), 1) : null;
    else if (ficha === 'apanha') fim = diaApanha(r);
    else if (ficha === 'vazio') fim = fimVazio(rs, i);
    return fim ? fimDoDiaMaisPrazo(fim) : null;
  }

  function entregaDia(ref) { var ms = parseInt(String(ref).split('#')[1], 36); return isNaN(ms) ? null : dateStr(ms); }

  /* Início e prazo final de um registro: {ini, fim} em ms (fim null = sem prazo) */
  function janela(ctx, u, ficha, ref) {
    if (ficha === 'assinatura' && String(ref).indexOf('#') > 0) ficha = 'racao';   // conclusão de uma entrega de ração
    var per = (FICHAS[ficha] || {}).per;
    if (per === 'dia') return { ini: dayStart(ref), fim: fimDoDiaMaisPrazo(ref) };
    if (per === 'semana') return { ini: dayStart(ref), fim: fimDoDiaMaisPrazo(addDays(ref, 2)) };   // feita na quarta + 24 h
    if (per === 'lote') return { ini: 0, fim: prazoLote(ctx.lotes, u, ficha, ref) };
    if (per === 'entrega') { var d = entregaDia(ref); return { ini: d ? dayStart(d) : 0, fim: d ? fimDoDiaMaisPrazo(d) : null }; }
    return { ini: 0, fim: null };
  }

  /* Confere uma marcação. op: {u,f,r,i,v,t}. Retorna {status:'ok'|'atrasado'|'correcao'|'recusado', motivo, t} */
  function validar(op, ctx) {
    var agora = ctx.agora, t = Number(op.t) || agora;
    if (t > agora + TOL_RELOGIO) t = agora;
    if (!FICHAS[op.f]) return { status: 'recusado', motivo: 'Ficha desconhecida', t: t };
    if (ctx.admin) return { status: 'correcao', motivo: '', t: t };
    if (op.f === 'conferido') return { status: 'recusado', motivo: 'Só o responsável confere', t: t };
    if (op.f === 'visitas' || op.f === 'energia' || op.f === 'veiculos') { if (!/^v[0-9a-z]{4,24}$/.test(String(op.i)) || String(op.v).length > 600) return { status: 'recusado', motivo: 'Registro inválido', t: t }; }
    else if (op.f !== 'assinatura' && !(String(op.i) === '#dia' && FICHAS[op.f].per === 'lote') && !ctx.itemExiste(op.f, String(op.i).replace(/#m$/, ''))) return { status: 'recusado', motivo: 'Item desconhecido', t: t };   // #dia = dia na tela quando a ficha de lote foi marcada
    var j = janela(ctx, op.u, op.f, op.r);
    if (t < j.ini) return { status: 'recusado', motivo: 'Período ainda não começou', t: t };
    if (j.fim !== null && t > j.fim) return { status: 'recusado', motivo: 'Prazo de ' + PRAZO_H + ' h encerrado', t: t };
    if (j.fim !== null && agora > j.fim) return { status: 'atrasado', motivo: 'Feita no prazo, enviada depois', t: t };
    return { status: 'ok', motivo: '', t: t };
  }

  function chave(u, f, r, i) { return [u, f, r, i].join('|'); }

  /* Junta um registro no estado: vale o que foi marcado por último (hora da marcação) */
  function juntar(estado, k, reg) {
    var a = estado[k];
    if (!a || reg.t > a.t || (reg.t === a.t && (reg.rc || 0) >= (a.rc || 0))) estado[k] = reg;
  }

  /* '1' = feito; '2' = não se aplica no dia (conta como feito); '3' = não feito (com motivo, no item "id#m"); '0' ou vazio = em aberto */
  function marcado(v) { return v === 1 || v === '1' || v === true || v === 2 || v === '2'; }
  function naoSeAplica(v) { return v === 2 || v === '2'; }
  function naoFeito(v) { return v === 3 || v === '3'; }
  function respondido(v) { return marcado(v) || naoFeito(v); }

  /* Semana da ficha semanal (S1..S9) a partir da data de início da folha */
  function semanaDaFicha(inicio, D) {
    if (!inicio) return null;
    var n = Math.floor(diffDays(mondayOf(D), mondayOf(inicio)) / 7);
    if (n < 0) return null;
    var folha = Math.floor(n / 9);
    return { s: (n % 9) + 1, inicioFolha: addDays(mondayOf(inicio), folha * 63), fimFolha: addDays(mondayOf(inicio), folha * 63 + 62) };
  }

  return {
    DAY: DAY, PRAZO_H: PRAZO_H, FICHAS: FICHAS,
    dayStart: dayStart, dateStr: dateStr, addDays: addDays, diffDays: diffDays, weekday: weekday, mondayOf: mondayOf,
    br: br, lotesDa: lotesDa, fases: fases, prazoLote: prazoLote, janela: janela, validar: validar,
    chave: chave, juntar: juntar, marcado: marcado, naoSeAplica: naoSeAplica, naoFeito: naoFeito, respondido: respondido, entregaDia: entregaDia, semanaDaFicha: semanaDaFicha, fimForno: fimForno, diaApanha: diaApanha, fimVazio: fimVazio
  };
})();
if (typeof module !== 'undefined') module.exports = CL;
