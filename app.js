/* Checklist dos Aviários — app do celular (Material Design 3) */
(function () {
  'use strict';
  var VERSAO = 'v113';   // igual ao <meta name="versao-pagina"> do index.html e ao CACHE do sw.js
  var DIAS = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];
  var SEMANAL_PADRAO = '2026-12-16';
  var S = {
    cfg: null, boot: null, estado: {}, fila: {}, filaN: 0, recusados: [], ultimoContato: 0,
    dia: null, diaAuto: true, progDia: {}, busca: '', buscaAberta: false, diasServ: {}, hist: {}, histPedido: {}, lotesAbertos: {}, navAlvo: null, dlgAberto: false, ignorarPop: false, unidade: null, aba: 'painel', corrigir: false,
    sincronizando: false, erro: '', fechados: {}, abertos: {}, completos: {}, imp: { u: null, av: null, tipo: 'semana', data: null, lote: '', dados: null, carregando: false },
    instalar: null, renderPendente: false, resumos: {}, resumoVisto: {}, visitaForm: null, energiaForm: null, veiculoForm: null
  };

  /* ---------- ícones (Material Symbols, desenhados em SVG para funcionar sem internet) ---------- */
  var ICON = {
    check: 'M9 16.17 4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z',
    nuvemOk: 'M19.35 10.04C18.67 6.59 15.64 4 12 4 9.11 4 6.6 5.64 5.35 8.04 2.34 8.36 0 10.91 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96zM10 17l-3.5-3.5 1.41-1.41L10 14.17 15.18 9l1.41 1.41L10 17z',
    nuvemOff: 'M19.35 10.04C18.67 6.59 15.64 4 12 4c-1.48 0-2.85.43-4.01 1.17l1.46 1.46C10.21 6.23 11.08 6 12 6c3.04 0 5.5 2.46 5.5 5.5v.5H19c1.66 0 3 1.34 3 3 0 1.13-.64 2.11-1.56 2.62l1.45 1.45C23.16 18.16 24 16.68 24 15c0-2.64-2.05-4.78-4.65-4.96zM3 5.27l2.75 2.74C2.56 8.15 0 10.77 0 14c0 3.31 2.69 6 6 6h11.73l2 2L21 20.73 4.27 4 3 5.27zM7.73 10l8 8H6c-2.21 0-4-1.79-4-4s1.79-4 4-4h1.73z',
    sync: 'M12 4V1L8 5l4 4V6c3.31 0 6 2.69 6 6 0 1.01-.25 1.97-.7 2.8l1.46 1.46C19.54 15.03 20 13.57 20 12c0-4.42-3.58-8-8-8zm0 14c-3.31 0-6-2.69-6-6 0-1.01.25-1.97.7-2.8L5.24 7.74C4.46 8.97 4 10.43 4 12c0 4.42 3.58 8 8 8v3l4-4-4-4v3z',
    seta: 'M16.59 8.59 12 13.17 7.41 8.59 6 10l6 6 6-6z',
    seta2: 'M8.59 16.59 13.17 12 8.59 7.41 10 6l6 6-6 6z',
    voltar: 'M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z',
    lista: 'M3 13h2v-2H3v2zm0 4h2v-2H3v2zm0-8h2V7H3v2zm4 4h14v-2H7v2zm0 4h14v-2H7v2zM7 7v2h14V7H7z',
    painel: 'M3 13h8V3H3zm0 8h8v-6H3zm10 0h8V11h-8zm0-18v6h8V3z',
    dia: 'M19 4h-1V2h-2v2H8V2H6v2H5c-1.11 0-2 .9-2 2v14a2 2 0 0 0 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 16H5V10h14zM7 12h5v5H7z',
    semana: 'M9 11H7v2h2zm4 0h-2v2h2zm4 0h-2v2h2zm2-7h-1V2h-2v2H8V2H6v2H5c-1.11 0-2 .9-2 2v14a2 2 0 0 0 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 16H5V9h14z',
    ave: 'M12 3C8.5 3 5 9.33 5 13.5 5 17.64 8.13 21 12 21s7-3.36 7-7.5C19 9.33 15.5 3 12 3zm0 16c-2.76 0-5-2.47-5-5.5C7 10.4 9.87 5 12 5s5 5.4 5 8.5c0 3.03-2.24 5.5-5 5.5z',
    fogo: 'M19.48 12.35c-1.57-4.08-7.16-4.3-5.81-10.23.1-.44-.37-.78-.75-.55C9.29 3.71 6.68 8 8.87 13.62c.18.46-.36.89-.75.59-1.81-1.37-2-3.34-1.84-4.75.06-.52-.62-.77-.91-.34C4.69 10.16 4 11.84 4 14.37c.38 5.6 5.11 7.32 6.81 7.54 2.43.31 5.06-.14 6.95-1.87 2.08-1.93 2.84-5.01 1.72-7.69zm-9.28 5.03c1.44-.35 2.18-1.39 2.38-2.31.33-1.43-.96-2.83-.09-5.09.33 1.87 3.27 3.04 3.27 5.08.08 2.53-2.66 4.7-5.56 2.32z',
    lupa: 'M15.5 14h-.79l-.28-.27A6.471 6.471 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z',
    caixas: 'M7.66,17.88 22.4,15.1 22.4,16.12 7.66,18.9ZM7.45,17.86 1.6,15.24 1.6,16.26 7.45,18.87ZM7.77,22.19 22.4,19.43 22.4,16.57 7.77,19.33ZM9.1,21.37 10.43,21.12 10.43,19.4 9.1,19.65ZM11.76,20.86 13.09,20.61 13.09,18.9 11.76,19.15ZM14.42,20.36 15.75,20.11 15.75,18.39 14.42,18.64ZM17.08,19.86 18.41,19.61 18.41,17.89 17.08,18.14ZM19.74,19.36 21.07,19.11 21.07,17.39 19.74,17.64ZM7.34,22.14 1.6,19.57 1.6,16.71 7.34,19.28ZM6.19,21.05 5.04,20.54 5.04,18.82 6.19,19.33ZM3.89,20.03 2.75,19.51 2.75,17.8 3.89,18.31ZM7.66,12.48 22.4,9.7 22.4,10.72 7.66,13.5ZM7.45,12.46 1.6,9.84 1.6,10.86 7.45,13.47ZM7.77,16.79 22.4,14.03 22.4,11.17 7.77,13.93ZM9.1,15.97 10.43,15.72 10.43,14 9.1,14.25ZM11.76,15.46 13.09,15.21 13.09,13.5 11.76,13.75ZM14.42,14.96 15.75,14.71 15.75,12.99 14.42,13.24ZM17.08,14.46 18.41,14.21 18.41,12.49 17.08,12.74ZM19.74,13.96 21.07,13.71 21.07,11.99 19.74,12.24ZM7.34,16.74 1.6,14.17 1.6,11.31 7.34,13.88ZM6.19,15.65 5.04,15.14 5.04,13.42 6.19,13.93ZM3.89,14.63 2.75,14.11 2.75,12.4 3.89,12.91ZM7.55,6.83 22.4,4.03 16.45,1.37 1.6,4.17ZM8.32,5.85 10.7,5.41 9.51,4.87 7.13,5.32ZM6.06,4.84 8.43,4.39 7.24,3.86 4.87,4.31ZM12.48,5.07 14.85,4.62 13.66,4.09 11.29,4.54ZM10.22,4.06 12.59,3.61 11.4,3.08 9.03,3.53ZM16.64,4.28 19.01,3.83 17.82,3.3 15.45,3.75ZM14.38,3.27 16.75,2.82 15.56,2.29 13.18,2.74ZM7.66,7.08 22.4,4.3 22.4,5.32 7.66,8.1ZM7.45,7.06 1.6,4.44 1.6,5.46 7.45,8.07ZM7.77,11.39 22.4,8.63 22.4,5.77 7.77,8.53ZM9.1,10.57 10.43,10.32 10.43,8.6 9.1,8.85ZM11.76,10.06 13.09,9.81 13.09,8.1 11.76,8.35ZM14.42,9.56 15.75,9.31 15.75,7.59 14.42,7.84ZM17.08,9.06 18.41,8.81 18.41,7.09 17.08,7.34ZM19.74,8.56 21.07,8.31 21.07,6.59 19.74,6.84ZM7.34,11.34 1.6,8.77 1.6,5.91 7.34,8.48ZM6.19,10.25 5.04,9.74 5.04,8.02 6.19,8.53ZM3.89,9.23 2.75,8.71 2.75,7 3.89,7.51Z',   // três caixas de frango empilhadas (desenho próprio, preenchimento evenodd)
    lacrado: 'M7.45,21.71 22.75,18.82 22.75,14.22 7.45,17.12ZM8.26,19.63 21.94,17.05 21.94,15.67 8.26,18.25ZM6.58,21.61 0.88,19.06 0.88,14.46 3.94,13.08 6.58,16.86ZM5.04,20.92 2.84,19.94 2.84,16.35 5.04,17.34ZM7.25,17.17 23.62,14.08 20.14,9.57 4.16,12.59ZM17.6,3.6 22,3.6 22,7.03 17.6,7.03ZM18.13,3.6 18.13,2.5 18.18,2.07 18.35,1.66 18.62,1.32 18.96,1.05 19.37,0.88 19.8,0.83 20.23,0.88 20.64,1.05 20.98,1.32 21.25,1.66 21.42,2.07 21.47,2.5 21.47,3.6 20.77,3.6 20.77,2.5 20.74,2.25 20.64,2.02 20.48,1.82 20.28,1.66 20.05,1.56 19.8,1.53 19.55,1.56 19.32,1.66 19.12,1.82 18.96,2.02 18.86,2.25 18.83,2.5 18.83,3.6ZM19.45,4.63 20.15,4.63 20.15,6.07 19.45,6.07Z',   // aviário com cadeado (vazio sanitário; desenho próprio, evenodd)
    ovo: 'M19.5,14.5A7.5,7.5 0 0,1 12,22A7.5,7.5 0 0,1 4.5,14.5C4.5,10.36 7.86,2 12,2C16.14,2 19.5,10.36 19.5,14.5Z',
    ferramenta: 'M22.7 19l-9.1-9.1c.9-2.3.4-5-1.5-6.9-2-2-5-2.4-7.4-1.3L9 6 6 9 1.6 4.7C.4 7.1.9 10.1 2.9 12.1c1.9 1.9 4.6 2.4 6.9 1.5l9.1 9.1c.4.4 1 .4 1.4 0l2.3-2.3c.5-.4.5-1.1.1-1.4z',
    caminhao: 'M20 8h-3V4H3c-1.1 0-2 .9-2 2v11h2c0 1.66 1.34 3 3 3s3-1.34 3-3h6c0 1.66 1.34 3 3 3s3-1.34 3-3h2v-5l-3-4zM6 18.5c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zm13.5-9 1.96 2.5H17V9.5h2.5zm-1.5 9c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5z',
    agua: 'M12 2c-5.33 4.55-8 8.48-8 11.8 0 4.98 3.8 8.2 8 8.2s8-3.22 8-8.2c0-3.32-2.67-7.25-8-11.8z',
    saida: 'M17 7l-1.41 1.41L18.17 11H8v2h10.17l-2.58 2.58L17 17l5-5zM4 5h8V3H4c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h8v-2H4V5z',
    cadeado: 'M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zM9 6c0-1.66 1.34-3 3-3s3 1.34 3 3v2H9zm9 14H6V10h12zm-6-3c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2z',
    alerta: 'M1 21h22L12 2 1 21zm12-3h-2v-2h2zm0-4h-2v-4h2z',
    mais: 'M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6z',
    relogio: 'M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z',
    camadas: 'M11.99 18.54l-7.37-5.73L3 14.07l9 7 9-7-1.63-1.27-7.38 5.74zM12 16l7.36-5.73L21 9l-9-7-9 7 1.63 1.27L12 16z',
    imprimir: 'M19 8H5c-1.66 0-3 1.34-3 3v6h4v4h12v-4h4v-6c0-1.66-1.34-3-3-3zm-3 11H8v-5h8zm3-7c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1zm-1-9H6v4h12z',
    feitoTudo: 'M18 7l-1.41-1.41-6.34 6.34 1.41 1.41L18 7zm4.24-1.41L11.66 16.17 7.48 12l-1.41 1.41L11.66 19l12-12-1.42-1.41zM.41 13.41 6 19l1.41-1.41L1.83 12 .41 13.41z',
    baixar: 'M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z',
    nota: 'M14 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8zm2 16H8v-2h8zm0-4H8v-2h8zm-3-5V3.5L18.5 9z',
    menos: 'M19 13H5v-2h14z',
    proibido: 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm5 11H7v-2h10v2z',
    raio: 'M11 21h-1l1-7H7.5c-.88 0-.33-.75-.31-.78C8.48 10.94 10.42 7.54 13 3h1l-1 7h3.5c.49 0 .56.33.47.51C12.96 17.55 11 21 11 21z',
    pessoas: 'M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z',
    lixeira: 'M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z',
    editar: 'M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z',
    fechar: 'M19 6.41 17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z'
  };
  /* Campos com lista de escolha (tipos de ração da Seara) */
  var OPCOES = { 'racao|rac02': ['Pré Inicial (RAPI)', 'Inicial (RAI)', 'Crescimento 1 (RAC 1)', 'Crescimento 2 (RAC 2)', 'Final 5 Dias (RAF)'] };
  var OBRIGATORIOS_RACAO = ['racAV', 'rac02', 'rac03', 'rac04'];   // aviário, tipo de ração, NF e lacre
  var ICONE_FICHA = { diaria: 'dia', semanal: 'semana', alojamento: 'galinha', forno_inicio: 'fogo', forno: 'fogo', forno_fim: 'fogo', preparacao: 'ovo', apanha: 'caixas', vazio: 'lacrado', racao: 'caminhao', visitas: 'pessoas' };
  /* tarefas da ficha diária ligadas a um registro (visita, falta de energia, veículo) */
  var ITEM_VISITAS = 'dia10', ITEM_ENERGIA = 'dia13', ITEM_VEICULO = 'dia09';
  var TIPO_REG = { dia10: 'visitas', dia13: 'energia', dia09: 'veiculos' };
  function ehRegistro(x) { return x.id === ITEM_VISITAS || x.id === ITEM_ENERGIA || (x.id === ITEM_VEICULO && S.versaoServidor >= 11); }
  /* tarefas que podem não ter acontecido no dia: ganham uma opção própria (valor 2, conta como respondida, em azul) */
  var OPCAO_NAO = { dia09: 'Não entrou veículo', dia10: 'Não visitaram', dia13: 'Não faltou energia' };
  function opcaoNao(ficha, x) {
    if (ficha === 'apanha' && x.id === 'apa08' && x.na !== false) return 'Não precisou';   // ligada pela coluna nao_se_aplica da aba Itens
    return ficha === 'diaria' && S.versaoServidor >= 10 && OPCAO_NAO[x.id] || '';
  }
  function temOpcao(ficha, id) { return (ficha === 'diaria' && !!OPCAO_NAO[id]) || (ficha === 'apanha' && id === 'apa08'); }
  function regsDo(tipo, uid, D) { return tipo === 'visitas' ? visitasDo(uid, D) : tipo === 'veiculos' ? veiculosDo(uid, D) : energiaDo(uid, D); }
  /* visitas, veículos ou faltas de energia registradas no dia */
  function registrosDaTarefa(alvos, x) { var u = String(alvos[0].id).split(':')[0], D = alvos[0].ref; return ehRegistro(x) ? regsDo(TIPO_REG[x.id], u, D) : []; }

  /* ---------- utilidades ---------- */
  function h(tag, at) {
    var el = document.createElement(tag), kids = Array.prototype.slice.call(arguments, 2);
    if (at) Object.keys(at).forEach(function (k) {
      var v = at[k]; if (v === null || v === undefined || v === false) return;
      if (k === 'class') el.className = v;
      else if (k === 'style') el.setAttribute('style', v);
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
  /* Galinha branca de perfil, bico para a direita, estilo chapado (desenho próprio). Tudo branco; olho e linhas da asa só para dar forma */
  var GALINHA = '<g transform="scale(.24)"><g fill="#fff">' +
    '<path d="M66 20C62 30 56 36 48 37 38 38 22 28 11 19 8 17 5 18 5 22L4 40c0 6 3 10 4 14 2 6 1 10 4 14 3 4 4 8 10 10 8 6 18 8 28 7 14-1 24-7 29-19 4-9 5-18 4-26-1-4 0-7 2-9L70 18z"/>' +
    '<circle cx="77" cy="23" r="12"/>' +
    '<path d="M66 17c-3-6 1-10 4-6 0-6 5-7 6-2 1.5-5.5 6.5-5 6 .5 3-2.5 7 1 4 5z"/>' +
    '<path d="M87.5 21l8 3.5-8 3.5z"/>' +
    '<path d="M82 30c4-2 9 0 8 6-1 5-6 5-7 1z"/></g>' +
    '<path d="M45 85v9.5M41 95h7.5M56 85l.5 9.5M53 95h8.5" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/>' +
    '<path d="M27 44c6-2 13-2 18 0M27 44c-1 12 7 22 21 22l16-2M33 52c4 6 13 8 23 6M37 59c4 3 10 4 16 2" fill="none" stroke="#BFC5D2" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<circle cx="80.5" cy="20" r="1.8" fill="#1B1B1F"/></g>';
  /* Frango crescendo (0, 7, 14, 21, 28, 35 e 42 dias), mesma pose da galinha, centralizado; usado no topo conforme a idade do lote */
  var FRANGOS = [
    '<g transform="scale(.24) translate(-1.0 -17.7)"><g transform="translate(50 95) scale(0.78) translate(-50 -95)"><path d="M41.9 81.2V95M37.9 95h8.5" fill="none" stroke="#F5A524" stroke-width="3.2" stroke-linecap="round"/><path d="M48.8 81.2V95M44.8 95h8.5" fill="none" stroke="#F5A524" stroke-width="3.2" stroke-linecap="round"/><ellipse cx="46" cy="64" rx="23" ry="21" transform="rotate(0 46 64)" fill="#FFF2C5"/><circle cx="26.1" cy="57.4" r="3.7" fill="#FFF2C5"/><circle cx="30.3" cy="51.1" r="3.7" fill="#FFF2C5"/><circle cx="36.7" cy="46.6" r="3.7" fill="#FFF2C5"/><circle cx="44.5" cy="44.7" r="3.7" fill="#FFF2C5"/><circle cx="52.5" cy="45.6" r="3.7" fill="#FFF2C5"/><circle cx="59.6" cy="49.2" r="3.7" fill="#FFF2C5"/><circle cx="64.7" cy="54.9" r="3.7" fill="#FFF2C5"/><circle cx="63" cy="40" r="16.5" fill="#FFF2C5"/><path d="M76.5 35.4L86.4 40L76.5 44.6Z" fill="#F5A524"/><g transform="translate(19.3 28.7) scale(0.6)"><path d="M27 44c6-2 13-2 18 0M27 44c-1 12 7 22 21 22l16-2M33 52c4 6 13 8 23 6" fill="none" stroke="#E2C374" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"/></g><circle cx="68.8" cy="36.4" r="3" fill="#1B1B1F"/><circle cx="69.8" cy="35.3" r="1.1" fill="#fff"/></g></g>',
    '<g transform="scale(.24) translate(0.3 -15.6)"><g transform="translate(50 95) scale(0.83) translate(-50 -95)"><path d="M40.3 80.2V95M36.3 95h8.5" fill="none" stroke="#F5A524" stroke-width="3.4" stroke-linecap="round"/><path d="M48.1 80.2V95M44.1 95h8.5" fill="none" stroke="#F5A524" stroke-width="3.4" stroke-linecap="round"/><path d="M47.6 43.7C38.5 47.2 29.4 46.2 23.6 47.7Q20.1 45.2 19.6 49.7C15.9 56.7 19 67.2 29.4 74.5Z" fill="#FFF2C5"/><ellipse cx="45" cy="63" rx="26" ry="21" transform="rotate(-6 45 63)" fill="#FFF2C5"/><circle cx="22.5" cy="56.4" r="2.4" fill="#FFF2C5"/><circle cx="27.2" cy="50.1" r="2.4" fill="#FFF2C5"/><circle cx="34.5" cy="45.6" r="2.4" fill="#FFF2C5"/><circle cx="43.3" cy="43.7" r="2.4" fill="#FFF2C5"/><circle cx="52.4" cy="44.6" r="2.4" fill="#FFF2C5"/><circle cx="60.4" cy="48.2" r="2.4" fill="#FFF2C5"/><circle cx="66.1" cy="53.9" r="2.4" fill="#FFF2C5"/><path d="M50.8 39.5L73.2 49.2L68.9 62L51.5 43.7Z" fill="#FFF2C5"/><circle cx="65" cy="38" r="15" fill="#FFF2C5"/><path d="M77.3 33.8L86.3 38L77.3 42.2Z" fill="#F5A524"/><g transform="translate(14.5 22.7) scale(0.7)"><path d="M27 44c6-2 13-2 18 0M27 44c-1 12 7 22 21 22l16-2M33 52c4 6 13 8 23 6" fill="none" stroke="#E2C374" stroke-width="3.3" stroke-linecap="round" stroke-linejoin="round"/></g><circle cx="70.2" cy="34.7" r="3" fill="#1B1B1F"/><circle cx="71.3" cy="33.7" r="1.1" fill="#fff"/></g></g>',
    '<g transform="scale(.24) translate(2.8 -11.7)"><g transform="translate(50 95) scale(0.88) translate(-50 -95)"><path d="M38.8 80V95M34.8 95h8.5" fill="none" stroke="#F5A524" stroke-width="3.6" stroke-linecap="round"/><path d="M47.5 80V95M43.5 95h8.5" fill="none" stroke="#F5A524" stroke-width="3.6" stroke-linecap="round"/><path d="M46.9 37.6C36.8 41.7 26.6 40.5 19 33.9Q15.5 31.4 15 35.9C11.5 52.7 15 64.9 26.6 73.4Z" fill="#FFF2C5"/><ellipse cx="44" cy="60" rx="29" ry="24.4" transform="rotate(-8 44 60)" fill="#FFF2C5"/><path d="M54.2 36.4L74.4 45.1L70.7 58.8L51.2 37.6Z" fill="#FFF2C5"/><path transform="translate(67 23) scale(0.7) translate(-77 -12.5)" d="M66 17c-3-6 1-10 4-6 0-6 5-7 6-2 1.5-5.5 6.5-5 6 .5 3-2.5 7 1 4 5z" fill="#E5484D"/><circle cx="67" cy="35" r="13.5" fill="#FFF2C5"/><path d="M78.1 31.2L86.2 35L78.1 38.8Z" fill="#F5A524"/><g transform="translate(9.8 14.7) scale(0.8)"><path d="M27 44c6-2 13-2 18 0M27 44c-1 12 7 22 21 22l16-2M33 52c4 6 13 8 23 6" fill="none" stroke="#BFC5D2" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g><circle cx="71.7" cy="32" r="1.8" fill="#1B1B1F"/><circle cx="72.4" cy="31.4" r="0.7" fill="#fff"/></g></g>',
    '<g transform="scale(.24) translate(4.1 -8.9)"><g transform="translate(50 95) scale(0.92) translate(-50 -95)"><path d="M37.4 81.3V95M33.4 95h8.5" fill="none" stroke="#F5A524" stroke-width="3.8" stroke-linecap="round"/><path d="M46.7 81.3V95M42.7 95h8.5" fill="none" stroke="#F5A524" stroke-width="3.8" stroke-linecap="round"/><path d="M46.1 36.1C35.2 40.5 24.4 39.2 15.8 28.5Q12.3 26 11.8 30.5C8.3 52.2 12 65.2 24.4 74.3Z" fill="#FFFFFF"/><ellipse cx="43" cy="60" rx="31" ry="26" transform="rotate(-9 43 60)" fill="#FFFFFF"/><path d="M57.1 33.2L75.9 41.4L71.5 58.7L50.8 36.1Z" fill="#FFFFFF"/><path transform="translate(69 21) scale(0.8) translate(-77 -12.5)" d="M66 17c-3-6 1-10 4-6 0-6 5-7 6-2 1.5-5.5 6.5-5 6 .5 3-2.5 7 1 4 5z" fill="#E5484D"/><circle cx="69" cy="32" r="12.5" fill="#FFF4CF"/><path d="M79.2 28.5L86.8 32L79.2 35.5Z" fill="#F5A524"/><ellipse cx="76.8" cy="43.9" rx="2.3" ry="3.3" fill="#E5484D"/><g transform="translate(6.2 11.3) scale(0.9)"><path d="M27 44c6-2 13-2 18 0M27 44c-1 12 7 22 21 22l16-2M33 52c4 6 13 8 23 6" fill="none" stroke="#BFC5D2" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></g><circle cx="73.4" cy="29.2" r="1.8" fill="#1B1B1F"/><circle cx="74" cy="28.6" r="0.7" fill="#fff"/></g></g>',
    '<g transform="scale(.24) translate(5.0 -7.7)"><g transform="translate(50 95) scale(0.95) translate(-50 -95)"><path d="M37.1 82.1V95M33.1 95h8.5" fill="none" stroke="#F5A524" stroke-width="4.1" stroke-linecap="round"/><path d="M47 82.1V95M43 95h8.5" fill="none" stroke="#F5A524" stroke-width="4.1" stroke-linecap="round"/><path d="M46.3 35.2C34.8 39.8 23.2 38.4 13.7 24.9Q10.2 22.4 9.7 26.9C6 51.9 10 65.4 23.2 74.8Z" fill="#FFFFFF"/><ellipse cx="43" cy="60" rx="33" ry="27" transform="rotate(-9 43 60)" fill="#FFFFFF"/><path d="M58.6 32.2L76.6 40L73.4 58.6L51.2 35.2Z" fill="#FFFFFF"/><path transform="translate(70 20.5) scale(0.8) translate(-77 -12.5)" d="M66 17c-3-6 1-10 4-6 0-6 5-7 6-2 1.5-5.5 6.5-5 6 .5 3-2.5 7 1 4 5z" fill="#E5484D"/><circle cx="70" cy="31" r="12" fill="#FFFFFF"/><path d="M79.8 27.6L87 31L79.8 34.4Z" fill="#F5A524"/><ellipse cx="77.4" cy="42.4" rx="2.8" ry="4" fill="#E5484D"/><g transform="translate(3.8 8) scale(0.9)"><path d="M27 44c6-2 13-2 18 0M27 44c-1 12 7 22 21 22l16-2M33 52c4 6 13 8 23 6" fill="none" stroke="#BFC5D2" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></g><circle cx="74.2" cy="28.4" r="1.8" fill="#1B1B1F"/><circle cx="74.8" cy="27.7" r="0.7" fill="#fff"/></g></g>',
    '<g transform="scale(.24) translate(5.3 -5.6)"><g transform="translate(50 95) scale(0.98) translate(-50 -95)"><path d="M36.7 83V95M32.7 95h8.5" fill="none" stroke="#F5A524" stroke-width="4.4" stroke-linecap="round"/><path d="M47.2 83V95M43.2 95h8.5" fill="none" stroke="#F5A524" stroke-width="4.4" stroke-linecap="round"/><path d="M46.5 34.2C34.2 39 22 37.6 11.8 22.8Q8.3 20.3 7.8 24.8C3.8 51.6 8 65.6 22 75.4Z" fill="#FFFFFF"/><ellipse cx="43" cy="60" rx="35" ry="28" transform="rotate(-8 43 60)" fill="#FFFFFF"/><path d="M59.6 31.2L77.6 39L75.2 58.6L51.8 34.2Z" fill="#FFFFFF"/><path transform="translate(71 19.5) scale(0.9) translate(-77 -12.5)" d="M66 17c-3-6 1-10 4-6 0-6 5-7 6-2 1.5-5.5 6.5-5 6 .5 3-2.5 7 1 4 5z" fill="#E5484D"/><circle cx="71" cy="30" r="12" fill="#FFFFFF"/><path d="M80.8 26.6L88 30L80.8 33.4Z" fill="#F5A524"/><ellipse cx="78.4" cy="41.4" rx="3.1" ry="4.6" fill="#E5484D"/><g transform="translate(1.2 4.7) scale(1)"><path d="M27 44c6-2 13-2 18 0M27 44c-1 12 7 22 21 22l16-2M33 52c4 6 13 8 23 6" fill="none" stroke="#BFC5D2" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></g><circle cx="75.2" cy="27.4" r="1.8" fill="#1B1B1F"/><circle cx="75.8" cy="26.7" r="0.7" fill="#fff"/></g></g>',
    '<g transform="scale(.24) translate(5.4 -4.2)"><g transform="translate(50 95) scale(1.0) translate(-50 -95)"><path d="M36.5 83.8V95M32.5 95h8.5" fill="none" stroke="#F5A524" stroke-width="4.7" stroke-linecap="round"/><path d="M47.3 83.8V95M43.3 95h8.5" fill="none" stroke="#F5A524" stroke-width="4.7" stroke-linecap="round"/><path d="M46.6 33.3C34 38.2 21.4 36.8 10.8 20.7Q7.3 18.2 6.8 22.7C2.7 51.3 7 65.8 21.4 76Z" fill="#FFFFFF"/><ellipse cx="43" cy="60" rx="36" ry="29" transform="rotate(-7 43 60)" fill="#FFFFFF"/><path d="M60.6 30.2L78.6 38L76.1 58.5L52 33.3Z" fill="#FFFFFF"/><path transform="translate(72 18.5) scale(1) translate(-77 -12.5)" d="M66 17c-3-6 1-10 4-6 0-6 5-7 6-2 1.5-5.5 6.5-5 6 .5 3-2.5 7 1 4 5z" fill="#E5484D"/><circle cx="72" cy="29" r="12" fill="#FFFFFF"/><path d="M81.8 25.6L89 29L81.8 32.4Z" fill="#F5A524"/><ellipse cx="79.4" cy="40.4" rx="3.4" ry="5" fill="#E5484D"/><g transform="translate(0 3) scale(1)"><path d="M27 44c6-2 13-2 18 0M27 44c-1 12 7 22 21 22l16-2M33 52c4 6 13 8 23 6" fill="none" stroke="#BFC5D2" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></g><circle cx="76.2" cy="26.4" r="1.8" fill="#1B1B1F"/><circle cx="76.8" cy="25.7" r="0.7" fill="#fff"/></g></g>'
  ];
  function icFrango(idade) {
    var ns = 'http://www.w3.org/2000/svg', s = document.createElementNS(ns, 'svg');
    s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', 'ic cor'); s.setAttribute('aria-hidden', 'true');
    s.innerHTML = FRANGOS[estagioFrango(idade)]; return s;
  }
  function estagioFrango(idade) { return Math.max(0, Math.min(6, Math.floor((idade + 3) / 7))); }
  function ic(nome, cls) {
    var ns = 'http://www.w3.org/2000/svg', s = document.createElementNS(ns, 'svg'), p = document.createElementNS(ns, 'path');
    s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', 'ic' + (cls ? ' ' + cls : '')); s.setAttribute('aria-hidden', 'true');
    if (nome === 'galinha') { s.setAttribute('class', s.getAttribute('class') + ' cor'); s.innerHTML = GALINHA; return s; }
    p.setAttribute('d', ICON[nome] || ICON.check); if (nome === 'caixas' || nome === 'lacrado') p.setAttribute('fill-rule', 'evenodd'); s.appendChild(p); return s;
  }
  function uuid() { return (crypto.randomUUID ? crypto.randomUUID() : 'x' + Date.now().toString(36) + Math.random().toString(36).slice(2)); }
  /* hora certa: a do celular corrigida pela diferença para o servidor, se o relógio do celular estiver errado (mais de 5 min) */
  function agoraCerta() { var d = S.desvio || 0; return Date.now() + (Math.abs(d) > 5 * 60e3 ? d : 0); }
  function hoje() { return CL.dateStr(agoraCerta()); }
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
  function aviariosDe(u) { return (u.aviarios && u.aviarios.length ? u.aviarios : ['']).map(function (av) { return { id: av ? u.id + ':' + av : u.id, nome: av, aviarios: av ? [av] : [], pai: u }; }); }
  function itensMapa() { var m = {}; ((S.boot && S.boot.itens) || []).forEach(function (x) { m[x.ficha + '|' + x.id] = x; }); return m; }

  function val(u, f, r, i) {
    var k = CL.chave(u, f, r, i), p = S.fila[k];
    if (p) return { v: p.v, t: p.t, pend: true, por: S.boot && S.boot.nome };
    return S.estado[k] || S.hist[k] || null;   // S.hist: dias antigos buscados no servidor
  }
  function editavel(u, f, r) {
    if (gestor()) return admin() && S.corrigir;
    var j = CL.janela(ctx(), u, f, r), agora = agoraCerta();
    return agora >= j.ini && (j.fim === null || agora <= j.fim);
  }
  function progresso(u, ficha, ref) { return progressoItens([{ id: u, ref: ref }], ficha); }
  /* "Não feito" só aparece quando a planilha já tem o código novo (versão 5); antes, o ciclo continua feito → não se aplica → vazio */
  function comNaoFeito() { return S.versaoServidor >= 5; }
  /* valores por onde o toque passa depois da primeira marcação (nunca volta para em branco) */
  function proximaSeq(x) { var nf = comNaoFeito(); return x.na !== false || !nf ? (nf ? ['1', '2', '3'] : ['1', '2']) : ['1', '3']; }
  function proxValor(seq, v) { var k = seq.indexOf(String(v)); return k < 0 ? '1' : seq[(k + 1) % seq.length]; }
  /* alguma tarefa (de qualquer ficha) aceita "não se aplica"? (coluna H da aba Itens) */
  function algumNa() { return ((S.boot && S.boot.itens) || []).some(function (x) { return x.tipo === 'check' && x.na !== false && !temOpcao(x.ficha, x.id); }); }
  /* Fichas de vários dias abaixo: a tarefa não feita tem duas opções prontas no motivo.
     "Não precisa ser feito" (neste lote): fica como feita (✓) e finalizada, com o motivo guardado.
     "Será feito amanhã": continua como não feita no dia e volta em aberto no dia seguinte; o dia vai junto do motivo:
     "Será feito amanhã (24/12/26)". */
  var FICHAS_ADIAR = ['vazio', 'preparacao', 'forno_fim'], NAO_PRECISA = 'Não precisa ser feito', AMANHA = 'Será feito amanhã';
  function diaTela() { return S.dia || hoje(); }
  function simples(t) { return String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z ]/g, '').replace(/\s+/g, ' ').trim(); }
  function comoAdiar(ficha, t) { return FICHAS_ADIAR.indexOf(ficha) < 0 ? null : [NAO_PRECISA, AMANHA].filter(function (m) { return simples(m) === simples(t); })[0] || null; }
  function lerAdiar(ficha, t) {
    var m = /^(.+) \((\d\d)\/(\d\d)\/(\d\d)\)$/.exec(String(t || '')), txt = m && comoAdiar(ficha, m[1]);
    return txt ? { txt: txt, dia: '20' + m[4] + '-' + m[3] + '-' + m[2] } : null;
  }
  /* adiamento da tarefa: null = não tem; vale = ainda vale para o dia da tela */
  function adiamento(alvos, ficha, x) {
    if (FICHAS_ADIAR.indexOf(ficha) < 0) return null;
    var m = val(alvos[0].id, ficha, alvos[0].ref, x.id + '#m'), a = m && lerAdiar(ficha, m.v);
    if (!a || !alvos.some(function (q) { var v = val(q.id, ficha, q.ref, x.id); return v && CL.naoFeito(v.v); })) return null;
    a.vale = a.dia >= diaTela(); return a;
  }
  /* último dia para fazer uma tarefa de ficha de lote (sem contar as 24 h de tolerância); null = sem data ainda */
  function ultimoDia(alvo, ficha) { var f = CL.prazoLote(S.boot.lotes, alvo.id, ficha, alvo.ref); return f ? CL.dateStr(f - CL.PRAZO_H * 3600e3 - 1) : null; }
  function podeAdiar(alvos, ficha) {   // no último dia não dá mais para deixar para amanhã
    return FICHAS_ADIAR.indexOf(ficha) >= 0 && alvos.every(function (a) { var f = ultimoDia(a, ficha); return !f || diaTela() < f; });
  }
  function motivoDe(alvo, ficha, x) {
    var m = val(alvo.id, ficha, alvo.ref, x.id + '#m'), t = m ? String(m.v || '') : '', a = lerAdiar(ficha, t);
    return a ? (a.dia >= diaTela() ? a.txt : '') : t;   // adiamento vencido: precisa responder de novo
  }
  /* Situação de um item somando os aviários/fornos: ok = feito, na = não se aplica, nf = não feito, '' = em aberto.
     Não feito sem motivo escrito ainda conta como em aberto (semMotivo). */
  /* "Pessoas visitaram o aviário hoje?": marcada como feita, só vale com a visita registrada naquele aviário
     no mesmo dia (não feita vale com o motivo). Devolve os aviários marcados como feitos que ainda não têm visita. */
  function faltaVisita(alvos, ficha, x) {
    if (ficha !== 'diaria' || x.id !== ITEM_VISITAS || opcaoNao(ficha, x)) return [];
    return alvos.filter(function (a) {
      var v = val(a.id, ficha, a.ref, x.id); if (!v || String(v.v) !== '1') return false;
      var p = String(a.id).split(':'), nome = p[1] || '';
      return !visitasDo(p[0], a.ref).some(function (vi) { return !nome || vi.a.indexOf(nome) >= 0; });
    });
  }
  function situacao(alvos, ficha, x) {
    var vs = alvos.map(function (a) { var v = val(a.id, ficha, a.ref, x.id); return v ? String(v.v) : ''; });
    var toque = vs.some(function (v) { return v !== '' && v !== '0'; });
    var nao = opcaoNao(ficha, x);
    /* visita, veículo e energia: vale com registro ou com "não teve"; só o ✓ sem registro continua em aberto
       (no veículo, o ✓ sem registro é de antes do registro existir: continua valendo) */
    if (nao && ehRegistro(x)) {
      if (registrosDaTarefa(alvos, x).length) return { s: 'ok', toque: true };
      if (x.id !== ITEM_VEICULO && vs.some(function (v) { return v === '1'; })) return { s: '', toque: true };
    }
    if (!vs.every(function (v) { return CL.respondido(v); })) return { s: '', toque: toque };
    if (faltaVisita(alvos, ficha, x).length) return { s: '', toque: true, semVisita: true };
    var ad = adiamento(alvos, ficha, x);
    if (ad && !ad.vale) return { s: '', toque: true };                 // era para amanhã, e amanhã chegou: em aberto
    if (vs.some(function (v) { return CL.naoFeito(v); })) return { s: 'nf', toque: true, semMotivo: !motivoDe(alvos[0], ficha, x).trim() };
    return { s: vs.every(function (v) { return CL.naoSeAplica(v); }) && !nao ? 'na' : 'ok', toque: true };
  }
  /* Tarefa com dias do lote (coluna "dias" da aba Itens, ex.: 1-3): só aparece para o aviário que está nesses dias
     do alojamento (dia da chegada dos pintinhos = dia 0). Sem "dias" = todo dia. */
  function noPeriodo(alvoId, D, x) {
    var fx = x && x.dias; if (!fx || !/^\d{4}-\d{2}-\d{2}$/.test(String(D))) return true;
    var av = String(alvoId).split(':').slice(0, 2).join(':'), fa = CL.fases(S.boot.lotes, av, D).alojado;
    if (!fa) return false;
    var n = CL.diffDays(D, fa.aloj);
    return n >= fx.de && n <= fx.ate;
  }
  function alvosDo(alvos, x) { return alvos.filter(function (a) { return noPeriodo(a.id, a.ref, x); }); }
  /* Idade do lote: o dia da chegada dos pintinhos é o dia 0 */
  function idadeLote(D, aloj) { var n = CL.diffDays(D, aloj); return n === 0 ? 'dia do alojamento' : n + 'º dia'; }
  function avsAtivos(u, ficha, D) {
    var avs = aviariosDe(u);
    return ficha === 'alojamento' ? avs.filter(function (av) { return CL.fases(S.boot.lotes, av.id, D).alojado; }) : avs;
  }
  /* Conta por item (somando os aviários/fornos). f = respondidas (feito, não se aplica ou não feito com motivo), de t.
     ok/na/nf = quantas de cada; sm = não feitas ainda sem motivo; toque = alguma coisa já foi marcada na ficha */
  function progressoItens(alvos, ficha) {
    var p = { t: 0, f: 0, ok: 0, na: 0, nf: 0, sm: 0, toque: false };
    if (!alvos.length) return p;
    itensDa(ficha).forEach(function (x) {
      if (x.tipo !== 'check') return;
      var al = alvosDo(alvos, x); if (!al.length) return;
      p.t++;
      var st = situacao(al, ficha, x); if (st.toque) p.toque = true;
      if (!st.s) return;
      p[st.s]++; if (st.semMotivo) p.sm++; else p.f++;
    });
    return p;
  }
  function progressoDuplo(u, ficha, D) {
    return progressoItens(avsAtivos(u, ficha, D).map(function (av) { return { id: av.id, ref: D }; }), ficha);
  }
  function barra(p, extra) { return h('div', { class: 'barra' + (p.t && p.f === p.t ? ' ok' : '') + (extra ? ' ' + extra : '') }, h('i', { style: 'width:' + (p.t ? Math.round(100 * p.f / p.t) : 0) + '%' })); }

  /* ---------- dados ---------- */
  /* Dia em que o carregamento termina: início (dia + hora) + 12 h. Sem hora = conta 00:00 */
  function fimCarregamento(dia, hora) { return CL.diaApanha({ apanha: dia, apanhaHora: hora }); }
  /* Lotes vindos da planilha: a "apanha" que vale para as fichas é o dia em que o carregamento termina (a planilha guarda o
     início em apanhaIni + apanhaHora); a preparação do próximo lote em branco vale o dia seguinte (marcada como "auto") */
  function prepAutomatica(boot) {
    if (!boot || !boot.lotes) return;
    boot.lotes.forEach(function (l) { if (l.apanha && !l.apanhaIni) { l.apanhaIni = l.apanha; l.apanha = l.apanhaFim = fimCarregamento(l.apanha, l.apanhaHora); } });
    var avs = {}; boot.lotes.forEach(function (l) { avs[l.u] = 1; });
    Object.keys(avs).forEach(function (u) {
      var rs = CL.lotesDa(boot.lotes, u);
      rs.forEach(function (r, i) {
        var n = rs[i + 1];
        /* uma fase depois da outra: a preparação começa no dia seguinte ao fim do vazio. Data igual à da regra antiga
           (dia seguinte ao carregamento, que o próprio app gravava) também conta como automática */
        if (r.apanha && n && (!n.prep || n.prepAuto || n.prep === CL.addDays(r.apanha, 1))) { n.prep = CL.addDays(CL.fimVazio(rs, i), 1); n.prepAuto = true; }
      });
    });
  }
  async function carregar() {
    S.cfg = await Core.get('cfg');
    S.boot = await Core.get('boot');
    prepAutomatica(S.boot);
    S.estado = (await Core.get('estado')) || {};
    S.recusados = (await Core.get('recusados')) || [];
    S.ultimoContato = (await Core.get('ultimoContato')) || 0;
    S.versaoServidor = (await Core.get('versaoServidor')) || 1;
    S.resumos = (await Core.get('resumos')) || {};
    S.desvio = (await Core.get('desvio')) || 0;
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
      S.erro = e.servidor ? e.message : !S.boot ? 'Sem conexão com a internet agora. Assim que o sinal voltar, o app carrega sozinho (é preciso internet só nesta primeira vez).' : 'Sem conexão com o servidor agora. As marcações continuam guardadas no celular. (' + (e.message || e) + ')';
    }
    S.sincronizando = false;
    await carregar();
    pintar();
  }

  /* ---------- motivo pendente ----------
     Marcou ✕ (não feito): até escrever o motivo, não marca outra tarefa, não sai da ficha e, se o app for fechado,
     ao abrir de novo volta direto para essa tarefa. Fica guardado no celular (localStorage). */
  var PEND = 'checklist-motivo-pendente';
  function lerPend() { try { return JSON.parse(localStorage.getItem(PEND) || 'null'); } catch (e) { return null; } }
  function gravarPend(p) {
    try { if (p) localStorage.setItem(PEND, JSON.stringify(p)); else localStorage.removeItem(PEND); } catch (e) {}
    /* resolvida: tira a entrada extra do histórico, para o próximo "voltar" sair da ficha normalmente */
    if (!p && S.travaArmada && history.state && history.state.trava) { S.travaArmada = false; S.ignorarPop = true; history.back(); }
  }
  function pendAtivo() {
    var p = lerPend(); if (!p || !S.boot) return null;
    var x = itensDa(p.f).filter(function (i) { return i.id === p.i; })[0];
    if (!x || !p.alvos || !p.alvos.length || (S.cfg && p.c !== S.cfg.c)) { gravarPend(null); return null; }
    var foco = document.activeElement;                                   // motivo digitado e ainda não salvo: salva agora
    if (foco && foco.closest && foco.closest('.motivo') && foco.value && foco.value.trim()) foco.blur();
    var st = situacao(p.alvos, p.f, x);
    var pode = gestor() ? admin() : p.alvos.some(function (a) { return editavel(a.id, p.f, a.ref); });   // responsável: vale com ou sem o Corrigir ligado
    if (st.s !== 'nf' || !st.semMotivo || !pode) { gravarPend(null); return null; }
    return p;
  }
  /* depois de marcar uma tarefa: ficou ✕ sem motivo? vira a pendência (e o cursor vai para o motivo) */
  function conferirPend(alvos, ficha, x) {
    var st = situacao(alvos, ficha, x), p = lerPend(), outra = pendAtivo();
    if (outra && !(outra.f === ficha && outra.i === x.id && outra.D === alvos[0].ref)) return;   // a marcação foi barrada
    if (st.s === 'nf' && st.semMotivo) {
      gravarPend({ c: S.cfg && S.cfg.c, u: S.unidade, dia: S.dia, D: alvos[0].ref, f: ficha, i: x.id, tela: S.ficha, aba: S.aba,
        alvos: alvos.map(function (a) { return { id: a.id, ref: a.ref }; }) });
      armarTrava();
      setTimeout(function () { focarMotivo(x.id, false); }, 60);
    } else if (p && p.f === ficha && p.i === x.id && p.D === alvos[0].ref) gravarPend(null);
  }
  function focarMotivo(id, piscar) {
    var inp = document.querySelector('[data-item="' + id + '"] .motivo input');
    if (!inp) return false;
    var lab = inp.closest('.motivo');
    lab.scrollIntoView({ block: 'center', behavior: piscar ? 'smooth' : 'auto' });
    if (piscar) { lab.classList.remove('chama'); void lab.offsetWidth; lab.classList.add('chama'); }
    try { inp.focus({ preventScroll: true }); } catch (e) { inp.focus(); }
    return true;
  }
  function avisoRapido(msg) {
    var el = document.getElementById('aviso-rapido');
    if (!el) { el = h('div', { id: 'aviso-rapido', role: 'alert' }); document.body.appendChild(el); }
    el.textContent = msg; el.classList.add('vis');
    clearTimeout(S.tAviso); S.tAviso = setTimeout(function () { el.classList.remove('vis'); }, 3500);
  }
  /* leva a pessoa até a tarefa pendente (abrindo o dia e a ficha, se preciso) */
  function irParaPend(p) {
    if (gestor() && admin() && !S.corrigir) { S.corrigir = true; pintar(true); }   // o motivo do responsável é escrito no modo Corrigir
    armarTrava();
    avisoRapido('Antes de continuar, escreva o motivo da tarefa não feita.');
    if (focarMotivo(p.i, true)) return;
    S.unidade = p.u; if (p.dia) { S.dia = p.dia; S.diaAuto = p.dia === hoje(); }
    var alvo = { nav: 1, aba: gestor() ? 'dia' : (p.aba || S.aba), ficha: p.tela };
    var c = nivel({ aba: S.aba, ficha: S.ficha }), n = nivel(alvo);
    for (var k = c; k < n; k++) history.pushState(alvo, ''); if (n <= c) history.replaceState(alvo, '');
    aplicarNav(alvo);
    setTimeout(function () { focarMotivo(p.i, true); }, 80);
  }
  /* Entrada extra no histórico, criada durante um toque: o gesto "voltar" consome ela e a pessoa continua na tarefa.
     (Entradas criadas sem toque o Chrome do celular pula, e aí o voltar fecharia o app.) */
  function armarTrava() {
    if (S.travaArmada || !navigator.userActivation || !navigator.userActivation.isActive) return;
    S.travaArmada = true; history.pushState({ nav: 1, aba: S.aba, ficha: S.ficha, trava: 1 }, '');
  }
  ['pointerdown', 'keydown'].forEach(function (ev) {
    document.addEventListener(ev, function () { if (lerPend() && S.ficha) setTimeout(function () { if (pendAtivo()) armarTrava(); }, 0); }, true);
  });
  /* true = bloqueado (e já avisou e levou até a tarefa) */
  function travadoPorMotivo(ops) {
    var p = pendAtivo(); if (!p) return false;
    if (ops && ops.every(function (o) { return o.f === p.f && o.r === p.D && (o.i === p.i || o.i === p.i + '#m'); })) return false;
    irParaPend(p); return true;
  }

  async function marcarVarios(lista) {
    if (travadoPorMotivo(lista.map(function (o) { return { f: o.f, r: o.r, i: o.i }; }))) return;
    var t = Date.now(), ops = lista.map(function (o) { return { id: uuid(), u: o.u, f: o.f, r: o.r, i: o.i, v: String(o.v), t: t }; });
    ops = ops.concat(opsDoDia(ops));
    ops.forEach(function (op) { S.fila[CL.chave(op.u, op.f, op.r, op.i)] = op; S.filaN++; });
    S.marcouEm = Date.now();
    pintar();
    for (var k = 0; k < ops.length; k++) await Core.enfileirar(ops[k]);
    agendarEnvio();
  }

  async function marcar(u, f, r, i, v, adiar) {
    if (travadoPorMotivo([{ f: f, r: r, i: i }])) return;
    var op = { id: uuid(), u: u, f: f, r: r, i: i, v: String(v), t: Date.now() };
    var extras = opsDoDia([op]);
    S.fila[CL.chave(u, f, r, i)] = op; S.filaN++; S.marcouEm = Date.now();   // já vale na tela antes de gravar no celular
    extras.forEach(function (o) { S.fila[CL.chave(o.u, o.f, o.r, o.i)] = o; S.filaN++; });
    var gravado = Core.enfileirar(op);
    for (var k = 0; k < extras.length; k++) Core.enfileirar(extras[k]);
    /* vindo de um campo de texto (ao sair dele), espera o toque que causou a saída terminar antes de redesenhar a tela */
    if (adiar) setTimeout(pintar, 350); else pintar();
    await gravado;
    agendarEnvio();
  }

  /* ---------- pintura ---------- */
  function pintar(forcar) {
    var ativo = document.activeElement;
    /* não redesenha enquanto a pessoa digita (perderia o texto); lista de escolha e data podem redesenhar na hora */
    var digitando = forcar !== true && ativo && (ativo.tagName === 'TEXTAREA' || (ativo.tagName === 'INPUT' && /^(text|search|number|tel|email)$/.test(ativo.type)));
    if (digitando && document.getElementById('principal').contains(ativo)) {
      S.renderPendente = true; pintarStatus(); return;
    }
    S.renderPendente = false;
    var y = window.scrollY, main = document.getElementById('principal');
    main.textContent = '';
    document.body.classList.toggle('com-nav', !!gestor());
    document.body.classList.toggle('heroi', !!(S.cfg && S.cfg.c && S.boot && unidadeAtual() && (!gestor() || S.aba === 'dia')));
    if (!S.cfg || !S.cfg.c) main.appendChild(telaCodigo());
    else if (!S.boot) main.appendChild(h('div', { class: 'vazio' }, h('p', null, S.erro ? S.erro : 'Carregando pela primeira vez… é preciso internet só agora.'),
      S.erro ? h('button', { class: 'btn tonal', onclick: function () { S.erro = ''; pintar(); enviar(true); } }, ic('sync'), 'Tentar de novo') : null));
    else if (gestor()) main.appendChild(S.aba === 'painel' ? telaPainel() : S.aba === 'dia' ? telaDia(true) : S.aba === 'lotes' ? telaLotes() : telaImprimir());
    else main.appendChild(telaDia(false));
    pintarStatus(); pintarFaixas(); pintarNav(); pintarFab();
    document.getElementById('sair').style.display = S.boot && !admin() ? 'none' : '';   // só o responsável troca de código (ou quem ainda não entrou)
    var sub = document.getElementById('subtitulo');
    sub.textContent = S.boot ? (gestor() ? S.boot.nome + (admin() ? '' : ' · consulta') : (unidadeAtual() || {}).nome + ' · ' + S.boot.nome) : '';
    ajustarTitulos();
    window.scrollTo(0, y);
    if (!S.pendVisto && S.boot && S.cfg && S.cfg.c) {                   // abriu o app com um ✕ sem motivo: vai direto para ele
      S.pendVisto = true; var pend = pendAtivo(); if (pend) setTimeout(function () { irParaPend(pend); }, 0);
    }
    if (window.aplicarTema) window.aplicarTema();
  }

  /* Título do card com palavra comprida ("aquecimento") que não cabe na largura: diminui só a letra daquele título,
     em vez de cortar a palavra no meio */
  function ajustarTitulos() {
    var tts = Array.prototype.slice.call(document.querySelectorAll('.bloco .tt')), menor = 99;
    tts.forEach(function (t) {
      t.style.fontSize = '';
      var tam = parseFloat(getComputedStyle(t).fontSize);
      /* como antes: a palavra pode avançar na margem de dentro do card; só diminui se for passar da borda */
      var b = t.closest('.bloco'), limite = b ? b.getBoundingClientRect().right - 5 - t.getBoundingClientRect().left : t.clientWidth;
      while (t.scrollWidth > limite + 0.5 && tam > 11) { tam -= 0.5; t.style.fontSize = tam + 'px'; }
      menor = Math.min(menor, tam);
    });
    tts.forEach(function (t) { t.style.fontSize = menor < 99 ? menor + 'px' : ''; });   // todos os cards com a mesma letra
  }
  var tAjuste = null;
  window.addEventListener('resize', function () { clearTimeout(tAjuste); tAjuste = setTimeout(ajustarTitulos, 150); });

  function pintarStatus() {
    var el = document.getElementById('status'); if (!el) return;
    el.textContent = '';
    if (!S.cfg || !S.boot) return;
    var cls = 'estado', icone = 'nuvemOk', txt, longo;
    if (!navigator.onLine) { cls += ' off'; icone = 'nuvemOff'; txt = S.filaN ? S.filaN + ' no celular' : 'Sem internet'; longo = S.filaN ? S.filaN + ' marcação(ões) guardada(s) neste celular. Vão sozinhas quando o sinal voltar.' : 'Sem internet agora. Pode marcar normalmente: fica guardado no celular.'; }
    else if (S.sincronizando) { cls += ' gira'; icone = 'sync'; txt = S.filaN ? 'Enviando ' + S.filaN : 'Atualizando'; longo = 'Atualizando com a planilha…'; }
    else if (S.filaN) { cls += ' off'; icone = 'sync'; txt = S.filaN + ' a enviar'; longo = S.filaN + ' marcação(ões) esperando para enviar.'; }
    else { txt = S.ultimoContato ? 'Salvo ' + hora(S.ultimoContato) : 'Salvo'; longo = 'Tudo salvo na planilha' + (S.ultimoContato ? ' (última vez às ' + hora(S.ultimoContato) + ').' : '.'); }
    el.appendChild(h('button', { class: cls, title: txt, 'aria-label': txt, onclick: function () { if (S.buscarVersao) S.buscarVersao(); dialogo(txt, longo + ' ' + textoVersoes() + '.', null, null, null); } },
      ic(icone, 'p'), h('span', { class: 'txt' }, txt), S.filaN ? h('i', { class: 'contador' }, S.filaN) : null));
  }

  /* versão do app e do código da planilha: no rodapé e na nuvem; o responsável é avisado se a planilha ficou para trás */
  var PLANILHA_NOVA = 11;
  function textoVersoes() { return 'Aplicativo ' + VERSAO.slice(1) + (S.boot ? ' · Planilha ' + S.versaoServidor : ''); }
  function pintarFaixas() {
    var el = document.getElementById('faixas'); el.textContent = '';
    var rod = document.getElementById('versoes'); if (rod) rod.textContent = textoVersoes();
    if (!S.boot) return;
    if (admin() && S.versaoServidor < PLANILHA_NOVA) el.appendChild(h('div', { class: 'faixa' }, ic('alerta', 'p'),
      h('div', { class: 'flex' }, h('b', null, 'A planilha ainda está com o código antigo (' + S.versaoServidor + '; o novo é ' + PLANILHA_NOVA + ')'),
        h('div', null, 'No Apps Script, cole o código novo e salve. Depois: Implantar → Gerenciar implantações → lápis → Nova versão → Implantar.'))));
    if (!navigator.onLine && S.filaN) el.appendChild(h('div', { class: 'faixa' }, ic('nuvemOff', 'p'),
      h('div', { class: 'flex' }, 'Sem internet. ' + S.filaN + ' marcação(ões) guardada(s) neste celular — vão sozinhas quando o sinal voltar.')));
    if (S.erro && navigator.onLine && !S.sincronizando) el.appendChild(h('div', { class: 'faixa erro' }, ic('alerta', 'p'), h('div', { class: 'flex' }, S.erro)));
    var rec = S.recusados.filter(function (x) { return Date.now() - x.quando < 3 * CL.DAY; });
    if (rec.length && !gestor()) {
      var it = itensMapa();
      el.appendChild(h('div', { class: 'faixa erro' }, ic('alerta', 'p'),
        h('div', { class: 'flex' }, h('b', null, rec.length + ' marcação(ões) não aceita(s)'),
          h('ul', null, rec.slice(-5).map(function (x) {
            var item = it[x.op.f + '|' + String(x.op.i).replace(/#m$/, '')];
            return h('li', null, (item ? item.texto.slice(0, 60) : (CL.FICHAS[x.op.f] || {}).nome || x.op.f) + ' — ' + x.motivo);
          })),
          h('button', { class: 'btn texto', onclick: async function () { await Core.put('recusados', []); await carregar(); pintar(); } }, 'Entendi'))));
    }
  }

  function pintarNav() {
    var el = document.getElementById('nav'); el.textContent = '';
    if (!gestor()) return;
    var abas = [['painel', 'Painel', 'painel'], ['dia', 'Dia', 'dia'], ['lotes', 'Lotes', 'camadas'], ['imprimir', 'Imprimir', 'imprimir']].filter(function (a) { return a[0] !== 'lotes' || admin(); });
    el.appendChild(h('nav', { class: 'nav' }, abas.map(function (a) {
      return h('button', { class: S.aba === a[0] ? 'sel' : '', onclick: function () { if (S.aba !== a[0]) navegar({ aba: a[0], ficha: null }); } },
        h('span', { class: 'pilula' }, ic(a[2])), a[1]);
    })));
  }

  function pintarFab() {
    var el = document.getElementById('fab'); el.textContent = '';
    return;   // concluir o dia agora fica na faixa azul da tela inicial
    if (!S.boot || gestor() || S.aba !== 'dia') return;
    var u = unidadeAtual(); if (!u) return;
    var D = S.dia || hoje(), v = val(u.id, 'assinatura', D, 'ok'), feito = v && CL.marcado(v.v), pode = editavel(u.id, 'assinatura', D);
    if (feito) el.appendChild(h('button', { class: 'fab feito', disabled: !pode, onclick: function () {
      dialogo('Desfazer a conclusão?', 'O dia ' + CL.br(D) + ' volta a ficar em aberto.', null, 'Desfazer', function () { marcar(u.id, 'assinatura', D, 'ok', 0); });
    } }, ic('feitoTudo'), (v.pend ? 'Concluído · aguardando envio' : 'Dia concluído ' + hora(v.t))));
    else if (pode) el.appendChild(h('button', { class: 'fab', onclick: function () {
      var p = progressoDuplo(u, 'diaria', D);
      dialogo('Concluir o dia ' + CL.br(D).slice(0, 5) + '?', p.f < p.t ? 'Ainda faltam ' + (p.t - p.f) + ' item(ns) na ficha diária. Concluir mesmo assim?' : 'Isso registra que você terminou as fichas de hoje.', null, 'Concluir', function () { marcar(u.id, 'assinatura', D, 'ok', 1); });
    } }, ic('check'), 'Concluir o dia'));
  }

  function confirmar(titulo, texto, botao) { return new Promise(function (res) { var ok = false; dialogo(titulo, texto, null, botao, function () { ok = true; res(true); }); var el = document.getElementById('dialogo'); var obs = new MutationObserver(function () { if (!el.firstChild) { obs.disconnect(); if (!ok) res(false); } }); obs.observe(el, { childList: true }); }); }

  /* Diálogo M3 (substitui alert/prompt) */
  function dialogo(titulo, texto, campo, botao, ok) {
    var el = document.getElementById('dialogo'), inp = null;
    function fechar() { el.textContent = ''; if (S.dlgAberto) { S.dlgAberto = false; S.ignorarPop = true; history.back(); } }
    if (campo) inp = h('input', { class: 'campo', type: campo.tipo || 'text', value: campo.valor || '', placeholder: campo.placeholder || '', inputmode: campo.inputmode || null });
    var marca = campo && campo.marca ? h('input', { type: 'checkbox', checked: true }) : null;
    el.textContent = '';
    el.appendChild(h('div', { class: 'veu', onclick: function (e) { if (e.target === e.currentTarget) fechar(); } },
      h('div', { class: 'dialogo', role: 'dialog', 'aria-modal': 'true' }, h('h2', null, titulo), texto ? h('p', null, texto) : null, inp,
        marca ? h('label', { class: 'dlg-marca' }, marca, campo.marca) : null,
        h('div', { class: 'acoes' },
          botao ? h('button', { class: 'btn texto', onclick: fechar }, 'Cancelar') : null,
          h('button', { class: 'btn texto', onclick: function () { var v = inp ? inp.value.trim() : true, m = marca ? marca.checked : false; fechar(); if (ok) ok(v, m); } }, botao || 'OK')))));
    if (!S.dlgAberto) { S.dlgAberto = true; history.pushState(history.state, ''); }
    if (inp) setTimeout(function () { inp.focus(); }, 50);
  }

  /* Janela com opções para tocar (uma por linha) */
  function escolher(titulo, texto, ops) {
    dialogo(titulo, texto, null, 'x', null);
    var ac = document.querySelector('#dialogo .acoes'); ac.className = 'acoes opcoes'; var cancelar = ac.firstChild; ac.textContent = '';
    ops.forEach(function (o) { ac.appendChild(h('button', { class: 'btn', onclick: function () { cancelar.click(); o.ok(); } }, o.t)); });
    ac.appendChild(cancelar);
  }

  function telaCodigo() {
    var inp = h('input', { type: 'text', placeholder: 'Cole o link ou digite o código', autocapitalize: 'off', autocomplete: 'off', spellcheck: 'false', class: 'campo' });
    return h('div', { class: 'card', style: 'padding:24px 20px;margin-top:24px' },
      h('h2', { class: 'titulo-l', style: 'margin-top:0' }, 'Entrar'),
      h('p', { class: 'apoio' }, 'Copie o link que você recebeu pelo WhatsApp e cole aqui:'),
      inp,
      h('div', { style: 'margin-top:16px' }, h('button', { class: 'btn largo', onclick: function () {
        var t = inp.value.trim(), m = t.match(/[#?&]c=([A-Za-z0-9]+)/); if (!t) return;
        if (m) entrarCom(m[1], new URLSearchParams(t.slice(t.indexOf('#') + 1)).get('api')); else entrarCom(t, null);
      } }, 'Entrar')));
  }

  /* ---------- dia ---------- */
  function telaDia(modoAdmin) {
    var u = unidadeAtual(); if (!u) return h('div', { class: 'vazio' }, 'Nenhum núcleo liberado para este código.');
    var D = S.dia || hoje(), us = S.boot.unidades, avs = aviariosDe(u);
    /* monta todos os cartões de ficha do dia */
    var cards = [], add = function (x) { if (x) cards.push(x); };
    add(cartaoDuplo(u, 'diaria', D, 'Ficha diária', null));
    var alojados = avsAtivos(u, 'alojamento', D);
    if (alojados.length) add(cartaoDuplo(u, 'alojamento', D, 'Durante o alojamento', alojados.map(function (av) {
      var fa = CL.fases(S.boot.lotes, av.id, D).alojado; return (av.nome ? av.nome + ' ' : '') + idadeLote(D, fa.aloj);
    }).join(' · ')));
    add(cartaoForno(u, 'forno_inicio', D, 'Forno · início do aquecimento'));
    add(cartaoForno(u, 'forno', D, 'Forno · controle diário'));
    add(cartaoForno(u, 'forno_fim', D, 'Forno · ao terminar o aquecimento'));
    var seg = CL.mondayOf(D), sf = CL.semanaDaFicha(u.semanalInicio || SEMANAL_PADRAO, D);
    var qua = CL.addDays(seg, 2), ps = progresso(u.id, 'semanal', seg), sem = sf ? 'S' + sf.s + ' · ' : '';
    if (D === qua) add(cartaoFicha(u, 'semanal', seg, 'Teste de motores', sem + 'hoje é quarta-feira'));
    else if (D > qua && ps.f < ps.t && (gestor() ? D <= CL.addDays(qua, 1) : editavel(u.id, 'semanal', seg)))   // atrasado só até acabar o prazo (quinta); depois, só escolhendo a quarta
      add(cartaoFicha(u, 'semanal', seg, 'Teste de motores · atrasado', sem + 'era para quarta ' + CL.br(qua).slice(0, 5)));
    var lotesRacao = {}, temRacao = false, grupos = { preparacao: [], apanha: [], vazio: [] };
    avs.forEach(function (av) {
      var fs = CL.fases(S.boot.lotes, av.id, D);
      var lr = fs.alojado || fs.preparacao || proximoLote(av.id, D); if (lr) { lotesRacao[av.nome] = lr.lote; temRacao = true; }   // ração: cada aviário no lote dele
      if (fs.preparacao) grupos.preparacao.push({ av: av, id: av.id, nome: av.nome, ref: fs.preparacao.lote });
      /* véspera da apanha (fechar silo, erguer linhas): a ficha de apanha já aparece, junto com a diária */
      var vesp = !fs.apanha && fs.alojado && fs.alojado.apanha === CL.addDays(D, 1) ? fs.alojado : null;
      if (vesp) grupos.apanha.push({ av: av, id: av.id, nome: av.nome, ref: vesp.lote, vesp: true });
      if (fs.apanha) {   // apanha: só no dia em que o carregamento termina (e na véspera, acima); vazio: 7 dias
        if (D === fs.apanha.apanha) grupos.apanha.push({ av: av, id: av.id, nome: av.nome, ref: fs.apanha.lote });
        grupos.vazio.push({ av: av, id: av.id, nome: av.nome, ref: fs.apanha.lote });
      }
    });
    /* fichas de uma vez por lote: um cartão só, com os aviários dentro de cada tarefa (igual à diária) */
    /* ordem de execução: apanha → vazio sanitário → preparação para o alojamento */
    [['apanha', 'Apanha / abate'], ['vazio', 'Vazio sanitário'], ['preparacao', 'Preparação para o alojamento']].forEach(function (g) {
      var al = grupos[g[0]]; if (!al.length) return;
      var lotes = al.map(function (a) { return a.ref; }).filter(function (r, i, l) { return l.indexOf(r) === i; });
      var sub = lotes.length === 1 ? 'Lote ' + lotes[0] : al.map(function (a) { return a.nome + ' lote ' + a.ref; }).join(' · ');
      if (al.length === 1 && avs.length > 1) sub = al[0].nome + ' · ' + sub;
      var vesps = al.filter(function (a) { return a.vesp; });
      sub += vesps.length === al.length ? ' · começa amanhã' : vesps.length ? ' · ' + vesps.map(function (a) { return a.nome; }).join(', ') + ' começa amanhã' : ' · uma vez';
      var c = cartaoLote(u, g[0], al, g[1], sub);
      if (c && vesps.length === al.length) c.dataset.naoConta = '1';   // só véspera: não conta para concluir o dia
      add(c);
    });
    if (temRacao) add(cartaoRacao(u, lotesRacao, D));
    if (S.versaoServidor >= 6) add(cartaoVisitas(u, D));   // sempre por último; não conta para concluir o dia
    /* fichas de uma vez só por lote: depois de completas, só aparecem no dia em que foram feitas */
    var UMA_VEZ = ['forno_inicio', 'forno_fim', 'preparacao', 'apanha', 'vazio'];
    cards = cards.filter(function (c) {
      var m = c._m; if (UMA_VEZ.indexOf(m.ficha) < 0) return true;
      if (!(m.p && m.p.t && m.p.f === m.p.t)) return m.pode || gestor();   // incompleta: some para o granjeiro quando o prazo acabou
      if (m.p.nf) return true;   // tem tarefa não feita: continua aparecendo nos dias da janela para ser feita
      var t = ultimaMarca(m.uid, m.ficha, m.refs); return t && diaDaConclusao(m, t) === D;
    });
    var tf = 0, tt = 0, soma = { ok: 0, na: 0, nf: 0, sm: 0 }, emAberto = [];
    cards.forEach(function (c) {
      if (!c.dataset.t || c.dataset.naoConta) return;
      tf += +c.dataset.f; tt += +c.dataset.t;
      ['ok', 'na', 'nf', 'sm'].forEach(function (k) { soma[k] += +c.dataset[k] || 0; });
      if (+c.dataset.f < +c.dataset.t) emAberto.push(c.dataset.id);
    });
    /* quando a última marcação deixa o dia em 100%, o dia é concluído sozinho */
    var chDia = u.id + '|' + D, antes = S.progDia[chDia], agora = tt ? tf / tt : 0, asn = val(u.id, 'assinatura', D, 'ok');
    S.progDia[chDia] = agora;
    /* contagem do dia para a aba Dias da planilha: só de quem acabou de marcar neste celular */
    if (tt && Date.now() - (S.marcouEm || 0) < 5000 && !(S.boot && S.boot.papel === 'consulta')) {
      var assin = [soma.ok, soma.na, soma.nf, tt].join('/');
      if (S.resumoVisto[chDia] !== assin) { S.resumoVisto[chDia] = assin; S.resumos[chDia] = { u: u.id, d: D, f: soma.ok, n: soma.na, x: soma.nf, t: tt }; Core.put('resumos', S.resumos); }
    }
    if (tt && agora === 1 && antes !== undefined && antes < 1 && Date.now() - (S.marcouEm || 0) < 5000 && !(asn && CL.marcado(asn.v)) && podeConcluir(u, D))
      setTimeout(function () { marcar(u.id, 'assinatura', D, 'ok', 1); }, 0);

    /* uma ficha aberta em tela própria */
    if (S.ficha && S.ficha !== '*') {
      var sel = cards.filter(function (c) { return c.dataset.id === S.ficha; })[0];
      if (sel) return telaFicha(sel, u, D, cards[cards.indexOf(sel) + 1]);
      S.ficha = null; history.replaceState({ nav: 1, aba: S.aba, ficha: null }, '');
    }

    var wrap = h('div', { class: 'tela-dia' }), _ap = wrap.appendChild.bind(wrap);
    wrap.appendChild = function (x) { return x ? _ap(x) : null; };
    var hr = new Date().getHours(), ola = hr < 12 ? 'Bom dia' : hr < 18 ? 'Boa tarde' : 'Boa noite';
    /* topo: um desenho para cada aviário, em cima do texto dele; se os desenhos forem iguais, um só no meio.
       Com frango alojado, o frango da idade do lote; sem frango, o mesmo ícone do cartão da fase */
    var topo = avs.map(function (av) {
      var num = String(av.nome || '').replace(/\D/g, ''), n = num ? 'Aviário ' + ('0' + num).slice(-2) : (av.nome || 'Aviário');
      var es = estadoAv(av.id, D), dias = es.t === 'alojado' ? CL.diffDays(D, es.lote.aloj) : null;
      return { des: dias === null ? es.t : 'frango' + estagioFrango(dias),
        ico: function () { return dias === null ? ic(ICONE_FICHA[es.t] || 'galinha') : icFrango(dias); },
        txt: h('span', null, n + ' - ' + (dias === null ? NOME_FASE[es.t] : dias ? dias + 'º dia' : 'Alojamento')) };
    });
    var varios = topo.some(function (x) { return x.des !== topo[0].des; }), nome = h('div', { class: 'nome-nucleo' }, u.nome);
    var idades = h('div', { class: 'idades' + (varios ? ' varios' : '') + (topo.length < 2 ? ' uma' : '') }, topo.map(function (x) {
      return varios ? h('div', null, h('div', { class: 'avatar' }, x.ico()), x.txt) : x.txt;
    }));
    wrap.appendChild(h('section', { class: 'heroi-bloco' },
      varios ? idades : h('div', { class: 'avatar' }, topo.length ? topo[0].ico() : ic('galinha')),
      nome,
      varios ? null : idades,
      h('h2', null, ola + ', ' + primeiroNome(S.boot.nome) + '!')));
    wrap.appendChild(cartaoDias(D, u));
    if (modoAdmin || us.length > 1) wrap.appendChild(h('div', { class: 'topo' },
      us.length > 1 ? h('select', { class: 'campo', 'aria-label': 'Núcleo', onchange: function (e) { if (travadoPorMotivo()) { e.target.value = S.unidade; return; } S.unidade = e.target.value; S.diasAncora = null; e.target.blur(); pintar(); } },
        us.map(function (x) { return h('option', { value: x.id, selected: x.id === u.id }, x.nome); })) : h('h2', { class: 'titulo-l' }, u.nome),
      modoAdmin && admin() ? h('label', { class: 'troca' }, h('input', { type: 'checkbox', checked: S.corrigir, onchange: function (e) { if (!e.target.checked && travadoPorMotivo()) { e.target.checked = true; return; } S.corrigir = e.target.checked; pintar(); } }), h('span', { class: 'switch' }), 'Corrigir') : null));
    wrap.appendChild(faixaDia(u, D, tf, tt, emAberto, soma.sm));
    avisosPrazo(u, D, cards, grupos).forEach(function (a) { wrap.appendChild(a); });
    if (S.ficha === '*') {
      wrap.appendChild(h('div', { class: 'resumo' }, avs.map(function (av) { return blocoAviario(av, D); })));
      wrap.appendChild(h('div', { class: 'tit-fichas' }, h('span', null, D === hoje() ? 'Fichas de hoje' : 'Fichas de ' + CL.br(D).slice(0, 5)),
        h('button', { class: 'btn texto', id: 'ver-blocos', onclick: function () { navegar({ ficha: null }); } }, ic('painel', 'p'), 'Ver em blocos')));
      cards.forEach(function (c) { wrap.appendChild(c); });
    } else {
      wrap.appendChild(h('div', { class: 'blocos' }, cards.map(bloco)));
    }
    return wrap;
  }

  /* Aviso na tela inicial: tarefas ainda não feitas (em aberto, não feitas ou adiadas) das fichas de vários dias, quando faltam
     2 dias, 1 dia ou nenhum para o último dia de fazer. Só no dia de hoje. */
  function avisosPrazo(u, D, cards, grupos) {
    if (D !== hoje()) return [];
    var out = [];
    FICHAS_ADIAR.forEach(function (ficha) {
      var alvos = ficha === 'forno_fim' ? fornosAtivos(u, ficha, D) : grupos[ficha], card = cards.filter(function (c) { return c._m.ficha === ficha; })[0];
      if (!card || !alvos || !alvos.length) return;
      [0, 1, 2].forEach(function (resta) {
        var al = alvos.filter(function (a) { var f = ultimoDia(a, ficha); return f && CL.diffDays(f, D) === resta; }); if (!al.length) return;
        var tarefas = itensDa(ficha).filter(function (x) { return x.tipo === 'check' && !al.every(function (a) { var v = val(a.id, ficha, a.ref, x.id); return v && CL.marcado(v.v); }); });
        if (!tarefas.length) return;
        var uma = tarefas.length === 1, mostra = tarefas.slice(0, 4), nomes = al.map(function (a) { return a.nome; }).filter(Boolean);
        out.push(h('button', { class: 'aviso-prazo' + (resta < 2 ? ' forte' : ''), type: 'button', onclick: function () { navegar({ ficha: card.dataset.id }); } },
          ic('relogio'),
          h('span', { class: 'tx' },
            h(resta < 2 ? 'b' : 'span', { class: 'tt' }, resta === 2 ? 'Faltam 2 dias para encerrar o prazo' : resta === 1 ? 'O último dia para fazer é amanhã' : 'Hoje é o último dia para fazer'),
            h('small', null, card._m.titulo + (nomes.length && nomes.length < aviariosDe(u).length ? ' · ' + nomes.join(', ') : '')),
            mostra.map(function (x) { return h('span', { class: 'li' }, x.texto); }),
            tarefas.length > 4 ? h('span', { class: 'li mais' }, 'e mais ' + (tarefas.length - 4)) : null,
            resta ? h('span', { class: 'sugere' }, 'Talvez seja melhor fazer hoje.') : null),
          ic('seta2', 'p')));
      });
    });
    return out;
  }

  /* hora da última marcação feita numa ficha (para saber em que dia ela foi preenchida) */
  /* Ficha de uma vez por lote completa: aparece no dia que estava na tela quando ela foi marcada pela última vez.
     Esse dia vai junto com as marcações (item "#dia" da ficha, um por aviário/forno) e fica na planilha, igual em todos os celulares. */
  var FICHAS_LOTE = ['forno_inicio', 'forno_fim', 'preparacao', 'apanha', 'vazio'];
  function opsDoDia(ops) {
    if (!(S.versaoServidor >= 7)) return [];
    var dia = S.dia || hoje(), feitos = {}, out = [];
    ops.forEach(function (o) {
      if (FICHAS_LOTE.indexOf(o.f) < 0 || /#(m|dia)$/.test(o.i)) return;
      var k = o.u + '|' + o.f + '|' + o.r; if (feitos[k]) return; feitos[k] = 1;
      var v = val(o.u, o.f, o.r, '#dia'); if (v && String(v.v) === dia) return;
      out.push({ id: uuid(), u: o.u, f: o.f, r: o.r, i: '#dia', v: dia, t: o.t });
    });
    return out;
  }
  function diaDaConclusao(m, t) {
    var melhor = null;
    function olhar(k, e) {
      var p = k.split('|'); if (p[1] !== m.ficha || p[3] !== '#dia' || m.refs.indexOf(p[2]) < 0) return;
      if (p[0] !== m.uid && p[0].indexOf(m.uid + ':') !== 0) return;
      if (!melhor || e.t > melhor.t) melhor = e;
    }
    [S.hist, S.estado, S.fila].forEach(function (o) { Object.keys(o).forEach(function (k) { olhar(k, o[k]); }); });
    return melhor && /^\d{4}-\d{2}-\d{2}$/.test(String(melhor.v)) ? String(melhor.v) : CL.dateStr(t);
  }
  function ultimaMarca(uid, ficha, refs) {
    var max = 0;
    function olhar(k, t, v) {
      var p = k.split('|'); if (p[1] !== ficha || refs.indexOf(p[2]) < 0) return;
      if (p[0] !== uid && p[0].indexOf(uid + ':') !== 0) return;
      if (CL.respondido(v) && t > max) max = t;
    }
    Object.keys(S.estado).forEach(function (k) { var e = S.estado[k]; olhar(k, e.t, e.v); });
    Object.keys(S.fila).forEach(function (k) { var o = S.fila[k]; olhar(k, o.t, o.v); });
    return max;
  }

  function diaPorExtenso(D) {
    var semana = ['segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado', 'domingo'][CL.weekday(D)];
    return (D === hoje() ? 'hoje, ' : '') + semana + ', ' + CL.br(D).slice(0, 5);
  }

  /* Bloco (atalho) de uma ficha na tela inicial */
  function bloco(c) {
    var m = c._m, p = m.p, completo = m.feito || (p && p.t && p.f === p.t), info, mostraNa = false;
    if (p && p.t) {
      /* ficha com tarefas: nada marcado ainda = só o nome; depois, feitas ✓ · não se aplica ⛔ · não feitas ✕ e a barra do andamento */
      if (p.toque) {
        var pct = function (n) { return (100 * n / p.t).toFixed(2) + '%'; };
        /* "não se aplica" só aparece se a ficha tem tarefa que aceita (coluna H da aba Itens) */
        mostraNa = p.na > 0 || itensDa(m.ficha).some(function (x) { return x.tipo === 'check' && x.na !== false && !temOpcao(m.ficha, x.id); });
        info = [h('span', { class: 'contas' },
          h('span', { class: 'cnt ok' + (p.ok ? '' : ' zero') }, h('i', null, ic('check')), p.ok),
          mostraNa ? h('span', { class: 'cnt na' + (p.na ? '' : ' zero') }, h('i', null, ic('menos')), p.na) : null,
          h('span', { class: 'cnt nf' + (p.nf ? '' : ' zero') }, h('i', null, ic('fechar')), p.nf)),
          h('span', { class: 'pr seg' }, h('i', { class: 'ok', style: 'width:' + pct(p.ok) }), h('i', { class: 'na', style: 'width:' + pct(p.na) }), h('i', { class: 'nf', style: 'width:' + pct(p.nf) }))];
      } else info = null;
    } else info = h('small', null, m.linha || m.textoNum || (m.ficha === 'racao' ? 'Registrar entrega' : typeof m.sub === 'string' ? m.sub : ''));
    if (m.linha && p && p.t) info = h('small', null, m.linha);
    var rotulo = p && p.t ? m.titulo + ': ' + p.ok + ' feitas, ' + (mostraNa ? p.na + ' não se aplica, ' : '') + p.nf + ' não feitas, de ' + p.t : null;
    return h('button', { class: 'bloco' + (completo ? ' feito' : '') + ' ficha-' + m.ficha, 'data-id': c.dataset.id, 'data-prog': p && p.t ? p.f + ' de ' + p.t : null, 'aria-label': rotulo,
      onclick: function () { navegar({ ficha: c.dataset.id }); } },
      h('span', { class: 'circ' }, ic(completo ? 'check' : ICONE_FICHA[m.ficha] || 'nota')),
      h('span', { class: 'tx' }, h('b', { class: 'tt' }, m.titulo), info));
  }

  /* Tela de uma ficha: cabeçalho com voltar + o cartão aberto */
  function telaFicha(card, u, D, prox) {
    card.open = true; card.classList.add('fixo');
    var sm = card.querySelector('summary'); if (sm) sm.addEventListener('click', function (e) { e.preventDefault(); });
    var voltar = function () { navegar({ ficha: null }); };
    card.appendChild(h('div', { class: 'ir-prox' }, prox
      ? h('button', { class: 'btn texto', onclick: function () { navegar({ ficha: prox.dataset.id }); } }, 'Ir para ' + prox._m.titulo, ic('seta2', 'p'))
      : h('button', { class: 'btn texto', onclick: voltar }, ic('voltar', 'p'), 'Voltar ao início')));
    return h('div', { class: 'tela-dia detalhe' },
      h('section', { class: 'heroi-bloco volta' },
        h('button', { class: 'voltar', onclick: voltar }, ic('voltar', 'p'), 'Voltar'),
        h('h2', null, D === hoje() ? 'Fichas de hoje' : 'Fichas de ' + CL.br(D).slice(0, 5)),
        h('p', null, u.nome + ' · ' + diaPorExtenso(D))),
      card);
  }

  /* Navegação com o botão/gesto "voltar" do celular: cada tela entra no histórico do navegador */
  function nivel(st) { var n = 0; if (gestor() && st.aba !== 'painel') n++; if (st.ficha && (!gestor() || st.aba === 'dia')) n++; return n; }
  /* lista com todas as fichas abertas: saiu da tela; fica só para os testes automáticos */
  window.__verLista = function () { navegar({ ficha: '*' }); };
  function aplicarNav(st) { var f = document.activeElement; if (f && f.blur && document.getElementById('principal').contains(f)) f.blur(); S.aba = st.aba; if (S.ficha !== (st.ficha || null)) { S.energiaForm = null; S.veiculoForm = null; } S.ficha = st.ficha || null; if (S.visitaForm && String(S.ficha).indexOf('visitas@') !== 0) S.visitaForm = null; pintar(); window.scrollTo(0, 0);
    var alvo = S.irPara && document.querySelector('.card.fixo .item[data-item="' + S.irPara + '"]'); S.irPara = null; if (alvo) alvo.scrollIntoView({ block: 'center' }); if (S.trocarVersao) S.trocarVersao(); }
  function navegar(novo) {
    if (travadoPorMotivo()) return;
    novo = { nav: 1, aba: novo.aba || S.aba, ficha: novo.ficha === undefined ? S.ficha : novo.ficha };
    var c = nivel({ aba: S.aba, ficha: S.ficha }), n = nivel(novo);
    if (n < c && (history.state && history.state.nav)) { S.navAlvo = novo; history.go(n - c); return; }
    if (n > c) for (var k = c; k < n; k++) history.pushState(novo, ''); else history.replaceState(novo, '');
    aplicarNav(novo);
  }
  window.addEventListener('popstate', function (e) {
    if (S.ignorarPop) { S.ignorarPop = false; return; }
    if (S.dlgAberto) { S.dlgAberto = false; document.getElementById('dialogo').textContent = ''; return; }
    if (S.navAlvo) { var alvo = S.navAlvo; S.navAlvo = null; history.replaceState(alvo, ''); aplicarNav(alvo); return; }
    var pend = pendAtivo();
    if (pend) {                                                           // voltar do celular: fica na tarefa
      if (S.travaArmada) S.travaArmada = false; else history.pushState({ nav: 1, aba: S.aba, ficha: S.ficha }, '');
      irParaPend(pend); return;
    }
    S.travaArmada = false;
    var st = e.state && e.state.nav ? e.state : { aba: gestor() ? 'painel' : 'dia', ficha: null };
    aplicarNav(st);
  });

  /* Faixa azul: andamento do dia e botão de concluir */
  function podeConcluir(u, D) { return (gestor() ? admin() && S.corrigir : true) && editavel(u.id, 'assinatura', D); }

  /* Quem fez o dia: os granjeiros que marcaram alguma tarefa nele e a hora da última marcação deles; e a última alteração do
     responsável (correção). Fichas de lote, semanais e entregas entram pelo dia em que foram marcadas. "Conferido" não conta. */
  function quemFezDia(fontes, uid, D) {
    var nomes = {}, r = { nomes: [], t: 0, mod: null }, vistos = {};
    fontes.forEach(function (o, k) {
      Object.keys(o).forEach(function (ch) {
        if (vistos[ch]) return;
        var p = ch.split('|'); if (p[0].split(':')[0] !== uid || p[1] === 'conferido') return;
        var v = o[ch], doDia = p[1] !== 'semanal' && /^\d{4}-\d{2}-\d{2}$/.test(p[2]) ? p[2] === D : CL.dateStr(v.t) === D;
        if (!doDia) return;
        vistos[ch] = 1;
        var fila = v.id !== undefined, por = primeiroNome(fila ? S.boot.nome : v.por); if (!por) return;
        if (fila ? admin() : v.s === 'correcao') { if (!r.mod || v.t > r.mod.t) r.mod = { por: por, t: v.t }; return; }
        if (String(v.v) === '0' || String(v.v) === '' || p[1] === 'assinatura') return;
        nomes[por] = 1; if (v.t > r.t) r.t = v.t;
      });
    });
    r.nomes = Object.keys(nomes).sort(function (a, b) { return a.localeCompare(b, 'pt-BR'); });
    return r;
  }
  function juntaNomes(l) { return l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' e ' + l[l.length - 1]; }
  function quando(t, D) { var d = CL.dateStr(t); return (d === D ? '' : ' em ' + CL.br(d).slice(0, 5)) + ' às ' + hora(t); }

  function faixaDia(u, D, tf, tt, emAberto, semMotivo) {
    var v = val(u.id, 'assinatura', D, 'ok'), feito = v && CL.marcado(v.v), pode = podeConcluir(u, D), acao = null, tit, modif = null;
    if (feito) {
      var q = quemFezDia([S.fila, S.estado, S.hist], u.id, D), doResp = v.pend ? admin() : v.s === 'correcao';
      if (v.pend && !doResp) tit = 'Concluído · aguardando envio';
      else if (q.nomes.length) {
        tit = 'Dia concluído por ' + juntaNomes(q.nomes) + quando(doResp ? q.t : v.t, D);
        if (q.mod) modif = 'Modificado por ' + q.mod.por + quando(q.mod.t, D);
      } else tit = 'Dia concluído' + (v.por ? ' por ' + primeiroNome(v.por) : '') + quando(v.t, D);
      if (pode) acao = h('button', { class: 'acao', onclick: function () {
        dialogo('Desfazer a conclusão?', 'O dia ' + CL.br(D) + ' volta a ficar em aberto.', null, 'Desfazer', function () { marcar(u.id, 'assinatura', D, 'ok', 0); });
      } }, 'Desfazer');
    } else {
      var vencido = CL.janela(ctx(), u.id, 'assinatura', D).fim < agoraCerta();
      tit = pode ? 'Falta concluir o dia' : vencido ? 'Prazo encerrado — dia não concluído' : 'Dia ainda não concluído';
      if (pode) acao = h('button', { class: 'acao', onclick: function () {
        var falta = tt - tf, concluir = function () { marcar(u.id, 'assinatura', D, 'ok', 1); };
        if (!comNaoFeito()) {   // planilha ainda no código antigo: como era antes
          var p = progressoDuplo(u, 'diaria', D);
          dialogo('Concluir o dia ' + CL.br(D).slice(0, 5) + '?', p.f < p.t ? 'Ainda faltam ' + (p.t - p.f) + ' item(ns) na ficha diária. Concluir mesmo assim?' : 'Isso registra que você terminou as fichas de hoje.', null, 'Concluir', concluir);
          return;
        }
        if (falta > 0) {
          var msg = falta === 1 ? 'Há 1 tarefa em aberto' : 'Há ' + falta + ' tarefas em aberto';
          if (semMotivo) msg += semMotivo === falta ? (falta === 1 ? ' (falta escrever o motivo)' : ' (falta escrever os motivos)') : ' (' + semMotivo + ' sem motivo)';
          pulsar(emAberto);
          if (gestor()) { dialogo(msg, 'Concluir o dia mesmo assim? (correção do responsável)', null, 'Concluir', concluir); return; }
          avisoNaFaixa(msg + (algumNa() ? '. Marque cada uma como feita, não se aplica ou não feita.' : '. Marque cada uma como feita ou não feita.'));
          return;
        }
        dialogo('Concluir o dia ' + CL.br(D).slice(0, 5) + '?', 'Isso registra que você terminou as fichas de hoje.', null, 'Concluir', concluir);
      } }, 'Concluir', ic('seta2', 'p'));
    }
    return h('div', { class: 'faixa-dia' + (feito ? ' feito' : ''), 'data-conta': tf + ' de ' + tt },
      h('div', { class: 'tx' }, h('small', null, ic(feito ? 'feitoTudo' : 'relogio', 'p'), (D === hoje() ? 'Hoje' : CL.br(D).slice(0, 5)) + ' • ' + (tt ? Math.floor(100 * tf / tt) : 0) + '% concluído'), h('b', null, tit), modif ? h('small', { class: 'modif' }, modif) : null), acao,
      S.avisoFaixa && Date.now() < S.avisoFaixa.ate ? capaAviso(false) : null);
  }

  /* Aviso por cima do card do dia (cobre o card inteiro e some sozinho em 4 s; toque fecha). Continua lá se a tela for redesenhada. */
  function avisoNaFaixa(texto) {
    S.avisoFaixa = { texto: texto, ate: Date.now() + 4200 };
    document.querySelectorAll('.faixa-dia').forEach(function (f) { var v = f.querySelector('.aviso-faixa'); if (v) v.remove(); f.appendChild(capaAviso(true)); });
    clearTimeout(avisoNaFaixa.t); avisoNaFaixa.t = setTimeout(fecharAvisoFaixa, 4200);
  }
  function fecharAvisoFaixa() {
    clearTimeout(avisoNaFaixa.t); S.avisoFaixa = null;
    document.querySelectorAll('.aviso-faixa').forEach(function (e) { e.classList.add('sai'); setTimeout(function () { e.remove(); }, 260); });
  }
  function capaAviso(entra) {
    return h('div', { class: 'aviso-faixa' + (entra ? ' entra' : ''), role: 'status', 'aria-live': 'polite', onclick: fecharAvisoFaixa }, ic('alerta'), h('span', null, S.avisoFaixa.texto));
  }
  /* Faz pulsar 6 vezes (cerca de 7,5 s) os cards (blocos da tela inicial ou fichas da lista) que ainda têm tarefa em aberto */
  function pulsar(ids) {
    var els = [].filter.call(document.querySelectorAll('.bloco, details.card'), function (e) { return ids.indexOf(e.dataset.id) >= 0; });
    if (!els.length) return;
    /* só rola a tela se nenhum dos cards estiver à vista (o aviso fica no card do dia, lá em cima) */
    var visivel = els.some(function (e) { var r = e.getBoundingClientRect(); return r.bottom > 60 && r.top < window.innerHeight; });
    if (!visivel) els[0].scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    els.forEach(function (e) { e.classList.remove('pulsa'); void e.offsetWidth; e.classList.add('pulsa'); });
    setTimeout(function () { els.forEach(function (e) { e.classList.remove('pulsa'); }); }, 7700);
  }

  /* No vazio sanitário: o lote que vem depois (já cadastrado), para a ração que chegar antes da preparação */
  function proximoLote(avId, D) {
    var rs = CL.lotesDa(S.boot.lotes, avId), k = -1;
    rs.forEach(function (r, i) { var A = CL.diaApanha(r); if (A && A <= D) k = i; });
    return k >= 0 ? rs[k + 1] || null : null;
  }

  /* Situação do aviário no dia D: alojado (idade), apanha (dia em que o carregamento termina), vazio sanitário
     (até o fim do vazio), preparação (daí até o alojamento do próximo lote) ou sem lote */
  function estadoAv(avId, D) {
    var fs = CL.fases(S.boot.lotes, avId, D);
    if (fs.alojado) return { t: 'alojado', lote: fs.alojado };
    var rs = CL.lotesDa(S.boot.lotes, avId), k = -1;
    rs.forEach(function (r, i) { var A = CL.diaApanha(r); if (A && A <= D) k = i; });
    var prox = rs[k + 1] || null;
    if (k >= 0 && (!prox || !prox.aloj || D < prox.aloj)) {
      if (D === CL.diaApanha(rs[k])) return { t: 'apanha', lote: rs[k] };
      if (D <= CL.fimVazio(rs, k)) return { t: 'vazio', lote: rs[k] };
      return { t: 'preparacao', lote: prox };
    }
    if (fs.preparacao) return { t: 'preparacao', lote: fs.preparacao };
    return { t: 'sem' };
  }
  var NOME_FASE = { apanha: 'Apanha', vazio: 'Vazio sanitário', preparacao: 'Preparação', sem: 'Sem lote' };
  function blocoAviario(av, D) {
    var fs = CL.fases(S.boot.lotes, av.id, D), lote = null, grande, sub = '';
    if (fs.alojado) { lote = fs.alojado.lote; sub = 'Alojado em ' + CL.br(fs.alojado.aloj).slice(0, 5); var idade = CL.diffDays(D, fs.alojado.aloj); grande = h('div', { class: 'idade' }, h('b', null, idade + 'º'), ' dia'); }
    else { var es = estadoAv(av.id, D); if (es.t === 'apanha' || es.t === 'vazio') lote = es.lote.lote; if (es.t !== 'sem') grande = h('div', { class: 'idade sem' }, NOME_FASE[es.t]); }
    if (!grande) grande = h('div', { class: 'idade sem' }, 'Sem lote');
    if (fs.preparacao) sub += (sub ? ' · ' : '') + 'preparando o ' + fs.preparacao.lote + (fs.preparacao.aloj ? ' (chega ' + CL.br(fs.preparacao.aloj).slice(0, 5) + ')' : '');
    return h('div', { class: 'av' }, h('small', null, (av.nome || '—') + (lote ? ' · Lote ' + lote : '')), grande, sub ? h('small', { class: 'aloj' }, sub) : null);
  }

  /* Cartão "Dias concluídos": rola para o lado para ver dias passados; lupa busca por dia da semana ou data */
  var JANELA_LOCAL = 45;   // dias que o celular já tem guardados; mais antigos são buscados no servidor
  function semAcento(s) { return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim(); }
  function filtroBusca(q) {
    q = semAcento(q).replace(/-?feira/, '').trim();
    if (!q) return null;
    var sem = { seg: 0, ter: 1, qua: 2, qui: 3, sex: 4, sab: 5, dom: 6 }, m;
    if (q === 'hoje') return { exata: hoje() };
    if (q === 'ontem') return { exata: CL.addDays(hoje(), -1) };
    if ((m = q.match(/^(seg|ter|qua|qui|sex|sab|dom)[a-z]*$/))) return { semana: sem[m[1]] };
    if ((m = q.match(/^(\d{1,2})\s*[\/\-.]\s*(\d{1,2})$/))) return { dm: ('0' + m[2]).slice(-2) + '-' + ('0' + m[1]).slice(-2) };
    if ((m = q.match(/^(\d{1,2})\s*[\/\-.]\s*(\d{1,2})\s*[\/\-.]\s*(\d{2}|\d{4})$/))) {
      var ano = m[3].length === 2 ? '20' + m[3] : m[3];
      return { exata: ano + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[1]).slice(-2) };
    }
    return { invalida: true };
  }
  function infoDias(u) { return S.diasServ[u.id] || null; }
  function pedirDias(u, forcar) {
    var x = S.diasServ[u.id];
    if (!navigator.onLine || (x && (x.carregando || (!forcar && Date.now() - x.quando < 5 * 60e3)))) return;
    S.diasServ[u.id] = Object.assign({}, x || {}, { carregando: true, quando: Date.now() });
    Core.dias(u.id).then(function (r) {
      if (!r) { S.diasServ[u.id] = { quando: Date.now() + 86400e3, semServidor: true }; return; }   // servidor ainda na versão anterior
      var conc = {}; (r.concluidos || []).forEach(function (c) { conc[c[0]] = { por: c[1], t: c[2] }; });
      S.diasServ[u.id] = { quando: Date.now(), inicio: r.inicio, conc: conc };
      redesenharDias();
    }).catch(function () { S.diasServ[u.id] = Object.assign({}, x || {}, { carregando: false, quando: 0 }); });
  }
  /* Dia mais antigo do que o celular guarda: busca as marcações daquele dia no servidor (só para ver) */
  function pedirDiaAntigo(u, D) {
    var ch = u.id + '|' + D;
    if (CL.diffDays(hoje(), D) < JANELA_LOCAL || S.histPedido[ch] || !navigator.onLine) return;
    S.histPedido[ch] = 1;
    var q = { u: u.id, de: D, ate: D, refs: [CL.mondayOf(D)], prefixos: [] };
    aviariosDe(u).forEach(function (av) {
      var fs = CL.fases(S.boot.lotes, av.id, D);
      ['alojado', 'forno', 'preparacao', 'apanha'].forEach(function (k) { if (fs[k]) { q.refs.push(fs[k].lote); q.prefixos.push(fs[k].lote + '#'); } });
    });
    Core.historico(q).then(function (linhas) {
      linhas.forEach(function (x) { CL.juntar(S.hist, x[0], { v: x[1], t: x[2], s: x[3], por: x[4], rc: x[5] }); });
      pintar();
    }).catch(function () { S.histPedido[ch] = 0; });
  }
  /* primeiro dia com registro deste núcleo (planilha, se já buscou; senão o que o celular tem) */
  function inicioDoUso(u) {
    var x = infoDias(u), ini = x && x.inicio ? x.inicio : '';
    Object.keys(S.estado).forEach(function (k) {
      var p = k.split('|'); if (p[0].split(':')[0] !== u.id || !/^\d{4}-\d{2}-\d{2}$/.test(p[2])) return;
      if (!ini || p[2] < ini) ini = p[2];
    });
    var min = typeof INICIO_USO === 'string' ? INICIO_USO : '';   // marcações de teste de antes do começo não contam
    return ini && ini < min ? min : ini;
  }
  function concluidoEm(u, d) {
    var a = val(u.id, 'assinatura', d, 'ok');
    if (a) return CL.marcado(a.v);
    var x = infoDias(u); return !!(x && x.conc && x.conc[d]);
  }
  function datasDoCartao(u) {
    var t = hoje(), x = infoDias(u), ini = CL.addDays(t, -(JANELA_LOCAL - 1));
    if (x && x.inicio && x.inicio < ini) ini = x.inicio;
    if (CL.diffDays(t, ini) > 730) ini = CL.addDays(t, -730);
    var f = filtroBusca(S.busca), out = [];
    if (f && f.invalida) return { erro: true, lista: [] };
    if (f && f.exata) return { lista: f.exata <= t ? [f.exata] : [] };
    for (var d = ini; d <= t; d = CL.addDays(d, 1)) {
      if (f && f.semana !== undefined && CL.weekday(d) !== f.semana) continue;
      if (f && f.dm && d.slice(5) !== f.dm) continue;
      out.push(d);
    }
    return { lista: out };
  }
  var refLinhaDias = null;
  function linhaDias(D, u) {
    var t = hoje(), ano = t.slice(0, 4), r = datasDoCartao(u);
    var linha = h('div', { class: 'dias' + (S.busca ? ' datas' : ''), role: 'tablist', onscroll: function () { ancorar(); } });
    /* guarda a rolagem pelo primeiro dia que aparece inteiro (não por pixels: a lista cresce quando chegam dias antigos).
       Cada dia mostra o dia da semana (ou Hoje) e, embaixo, a data em letra menor */
    function ancorar() {
      if (!linha.isConnected || !linha.offsetWidth) return;   // faixa já trocada por outra: não mede nada certo
      var x = linha.scrollLeft, el = linha.firstElementChild;
      while (el && el.offsetLeft < x - 2) el = el.nextElementSibling;
      if (el && el.dataset.dia) S.diasAncora = { chave: chave, dia: el.dataset.dia };
    }
    var chave = u.id + '|' + S.busca;
    if (r.erro) linha.appendChild(h('p', { class: 'dica-busca' }, 'Digite um dia da semana (quarta), uma data sem ano (05/09) ou com ano (05/09/26).'));
    else if (!r.lista.length) linha.appendChild(h('p', { class: 'dica-busca' }, 'Nenhum dia encontrado.'));
    var lim = agoraCerta(), inicioUso = inicioDoUso(u);
    r.lista.forEach(function (d) {
      var aberto = true;   // todos no mesmo azul
      var ok = concluidoEm(u, d);
      /* X vermelho: prazo de 24 h acabou e o dia não foi concluído (só a partir do primeiro dia de uso do app) */
      var perdido = !ok && inicioUso && d >= inicioUso && CL.janela(ctx(), u.id, 'assinatura', d).fim < lim;
      var rotData = CL.br(d).slice(0, 5) + (d.slice(0, 4) !== ano ? '/' + d.slice(2, 4) : '');
      var rotSemana = d === t ? 'Hoje' : DIAS[CL.weekday(d)];
      linha.appendChild(h('button', {
        class: 'dia' + (d === D ? ' sel' : '') + (ok ? ' ok' : '') + (perdido ? ' perdido' : '') + (aberto ? '' : ' fechado'), role: 'tab', 'aria-selected': d === D ? 'true' : 'false',
        'aria-label': CL.br(d) + (ok ? ', concluído' : perdido ? ', não concluído' : ''), 'data-dia': d,
        onclick: function () { if (travadoPorMotivo()) return; S.dia = d; S.diaAuto = d === hoje(); if (S.ficha !== '*') S.ficha = null; pintar(); }
      }, h('span', { class: 'bola' }, ok ? ic('check') : perdido ? ic('fechar') : null), h('b', null, rotSemana), h('small', { class: 'dt' }, rotData)));
    });
    /* posição da rolagem: a que a pessoa deixou, ou o dia escolhido encostado à direita */
    requestAnimationFrame(function () {
      if (!linha.isConnected || !linha.offsetWidth) return;
      var an = S.diasAncora, el = an && an.chave === chave ? linha.querySelector('[data-dia="' + an.dia + '"]') : null;
      if (el) linha.scrollLeft = el.offsetLeft;
      else {
        /* dia escolhido aparecendo; se possível, encostado à direita (fim da lista = os últimos 7 dias) */
        var sel = linha.querySelector('.dia.sel'), w = (linha.firstElementChild || {}).offsetWidth || 1;
        linha.scrollLeft = sel ? Math.max(0, sel.offsetLeft - 6 * w) : linha.scrollWidth;
      }
      ancorar();
    });
    refLinhaDias = { el: linha, D: D, u: u };
    return linha;
  }
  function redesenharDias() {
    if (!refLinhaDias || !document.body.contains(refLinhaDias.el)) return;
    var velho = refLinhaDias.el, novo = linhaDias(refLinhaDias.D, refLinhaDias.u);
    if (velho.parentNode) velho.parentNode.replaceChild(novo, velho);
  }
  function cartaoDias(D, u) {
    pedirDias(u, false);
    pedirDiaAntigo(u, D);
    var cab;
    if (S.buscaAberta) {
      var inp = h('input', { type: 'search', class: 'busca-dia', placeholder: 'quarta, 05/09 ou 05/09/26', value: S.busca, enterkeyhint: 'search', 'aria-label': 'Buscar dia',
        oninput: function (e) { S.busca = e.target.value; redesenharDias(); } });
      cab = h('div', { class: 'cab-dias' }, ic('lupa', 'lupa-in'), inp,
        h('button', { class: 'lupa', type: 'button', 'aria-label': 'Fechar busca', onclick: function () { S.buscaAberta = false; S.busca = ''; S.diasAncora = null; pintar(); } }, ic('fechar')));
      setTimeout(function () { if (document.activeElement !== inp && !S.busca) inp.focus(); }, 30);
    } else cab = h('div', { class: 'cab-dias' }, h('h3', null, 'Dias concluídos'),
      h('button', { class: 'lupa', type: 'button', 'aria-label': 'Buscar um dia', onclick: function () { S.buscaAberta = true; pedirDias(u, true); pintar(); } }, ic('lupa')));
    return h('div', { class: 'cartao-dias' }, cab, linhaDias(D, u));
  }

  /* Fichas diárias: cada item marca por aviário (toque no texto = os dois) */
  function cartaoDuplo(u, ficha, D, titulo, sub) {
    var itens = itensDa(ficha), avs = avsAtivos(u, ficha, D);
    if (!itens.length || !avs.length) return null;
    var pode = editavel(avs[0].id, ficha, D), corpo = [], secao = null;
    var secoes = itens.reduce(function (a, x) { if (a.indexOf(x.secao) < 0) a.push(x.secao); return a; }, []);
    itens.forEach(function (x) {
      var al = alvosDo(avs.map(function (av) { return { id: av.id, nome: av.nome, ref: D }; }), x);
      if (x.tipo === 'check' && !al.length) return;                        // fora dos dias do lote: não aparece
      if (secoes.length > 1 && x.secao !== secao) { secao = x.secao; corpo.push(h('div', { class: 'secao' }, secao)); }
      corpo.push(x.tipo === 'check' ? itemDuplo(al, ficha, x) : campoItem(u, ficha, D, x, pode));
    });
    return cartao(ficha + '@' + D + '@' + u.id, titulo, sub, progressoDuplo(u, ficha, D), pode, corpo, u, ficha, D);
  }

  /* Ficha "uma vez por lote" dos aviários de um núcleo juntos: alvos [{av, id, nome, ref = lote}] */
  function cartaoLote(u, ficha, alvos, titulo, sub) {
    var itens = itensDa(ficha);
    if (!itens.length || !alvos.length) return null;
    var pode = alvos.some(function (a) { return editavel(a.id, ficha, a.ref); }), corpo = [], secao = null;
    var secoes = itens.reduce(function (a, x) { if (a.indexOf(x.secao) < 0) a.push(x.secao); return a; }, []);
    itens.forEach(function (x) {
      if (secoes.length > 1 && x.secao !== secao) { secao = x.secao; corpo.push(h('div', { class: 'secao' }, secao)); }
      if (x.tipo === 'check') { var al = alvosDo(alvos, x); if (al.length) corpo.push(itemDuplo(al, ficha, x)); return; }
      if (x.tipo === 'aviso') { corpo.push(campoItem(alvos[0].av, ficha, alvos[0].ref, x, pode)); return; }
      alvos.forEach(function (a) {   // campo de texto: um por aviário
        var xx = alvos.length > 1 ? Object.assign({}, x, { texto: a.nome + ' · ' + x.texto }) : x;
        corpo.push(campoItem(a.av, ficha, a.ref, xx, editavel(a.id, ficha, a.ref)));
      });
    });
    var refs = alvos.map(function (a) { return a.ref; });
    return cartao(ficha + '@lote@' + u.id, titulo, sub, progressoItens(alvos.map(function (a) { return { id: a.id, ref: a.ref }; }), ficha), pode, corpo, u, ficha, refs[0], null,
      { conf: alvos.map(function (a) { return { id: a.id, ref: a.ref }; }), refs: refs });
  }

  /* alvos: [{id, nome, ref}] — um por aviário ou por forno */
  function itemDuplo(alvos, ficha, x) {
    var nao = opcaoNao(ficha, x);
    if (nao && ehRegistro(x)) return itemRegistro(alvos, ficha, x, nao);
    var vs = alvos.map(function (a) { return val(a.id, ficha, a.ref, x.id); });
    var ad = adiamento(alvos, ficha, x);                               // "será feito amanhã" de um dia anterior: volta em aberto
    var sv = vs.map(function (v) { return !v || (ad && !ad.vale && CL.naoFeito(v.v)) ? '' : String(v.v); });
    var ok = sv.map(function (v) { return CL.marcado(v); });          // feito ou não se aplica
    var na = sv.map(function (v) { return CL.naoSeAplica(v); });
    var nf = sv.map(function (v) { return CL.naoFeito(v); });
    var pd = alvos.map(function (a) { return editavel(a.id, ficha, a.ref); });
    var pode = pd.some(Boolean), todos = ok.every(Boolean), todosNa = na.every(Boolean) && !nao, naoTeve = !!nao && na.every(Boolean), todosNf = nf.every(Boolean);
    var algumResp = sv.some(function (v) { return CL.respondido(v); }), algumNf = nf.some(Boolean);
    var tudoResp = sv.every(function (v) { return CL.respondido(v); });
    var nfOk = comNaoFeito();
    /* Depois de marcada, a tarefa não volta a ficar em branco: cada aviário é feito ou não feito.
       Toque no texto/quadrado: em branco (ou misturado) → todos feitos ✓ → todos não feitos ✕ → todos feitos ✓ …
       Toque no aviário: ✓ ↔ ✕ naquele aviário (se algum ainda estava em branco, os em branco viram ✓).
       Tarefa que aceita "não se aplica" (coluna H = TRUE): ✓ → ⛔ → ✕ → ✓ … */
    var seq = nao ? ['1', '3'] : proximaSeq(x);   // com opção própria, o toque não passa por "não se aplica"
    var iguais = tudoResp && sv.every(function (v) { return v === sv[0]; });
    var proximo = iguais ? proxValor(seq, sv[0]) : '1';
    /* marcada de novo como não feita noutro dia: apaga a opção antiga, para pedir um motivo novo */
    function limpaAdiar() {
      var m = val(alvos[0].id, ficha, alvos[0].ref, x.id + '#m'), a = m && lerAdiar(ficha, m.v);
      return m && ((a && a.dia < diaTela()) || comoAdiar(ficha, m.v) === NAO_PRECISA) ? [{ u: alvos[0].id, f: ficha, r: alvos[0].ref, i: x.id + '#m', v: '' }] : [];
    }
    function alterna(lista, v) {
      lista = lista.filter(function (a) { return pd[alvos.indexOf(a)]; });
      if (lista.length) { marcarVarios(lista.map(function (a) { return { u: a.id, f: ficha, r: a.ref, i: x.id, v: v }; }).concat(v === '3' ? limpaAdiar() : [])); conferirPend(alvos, ficha, x); }
    }
    function tocaAviario(i) {
      if (nao && na.some(Boolean)) { alterna(alvos, '1'); return; }   // estava "não entrou veículo": entrou
      var mud = [{ a: alvos[i], v: CL.respondido(sv[i]) ? proxValor(seq, sv[i]) : '1' }];
      alvos.forEach(function (a, k) { if (k !== i && !CL.respondido(sv[k])) mud.push({ a: a, v: '1' }); });   // sem aviário em branco
      mud = mud.filter(function (m) { return pd[alvos.indexOf(m.a)]; });
      if (mud.length) { marcarVarios(mud.map(function (m) { return { u: m.a.id, f: ficha, r: m.a.ref, i: x.id, v: m.v }; }).concat(mud.some(function (m) { return m.v === '3'; }) ? limpaAdiar() : [])); conferirPend(alvos, ficha, x); }
    }
    var ultimo = vs.filter(function (v, i) { return v && (CL.respondido(sv[i]) || v.pend); }).sort(function (a, b) { return (b.pend ? 1 : 0) - (a.pend ? 1 : 0) || b.t - a.t; })[0];
    var temNf = todosNf || (tudoResp && algumNf);   // um aviário feito e o outro não feito: mostra o ✕ (os botões dizem qual)
    if (ad && !ad.vale) ultimo = null;
    var naoPrecisa = FICHAS_ADIAR.indexOf(ficha) >= 0 && todos && motivoDe(alvos[0], ficha, x) === NAO_PRECISA;
    var cls = temNf ? ' nf' : todosNa ? ' na' : todos ? ' on' : algumResp ? ' meio' : '';
    var icone = temNf ? 'fechar' : todosNa ? 'menos' : todos ? 'check' : 'menos';
    var rotulos = { '1': 'Marcar feito', '2': 'Não se aplica hoje', '3': 'Não feito' };
    var nomes = alvos.length > 1 || alvos[0].nome;
    return h('div', { class: 'item dup' + (todos && !algumNf ? ' ok' : '') + (algumNf && tudoResp ? ' com-nf' : '') + (pode ? '' : ' bloq'), 'data-item': x.id },
      h('button', { class: 'cb-btn', type: 'button', disabled: !pode, 'aria-label': rotulos[proximo] + ' (todos)', onclick: function () { alterna(alvos, proximo); } },
        h('span', { class: 'cb' + cls }, ic(icone))),
      h('div', { class: 'txt' },
        h('span', { class: 'rot', onclick: function () { alterna(alvos, proximo); } }, x.texto),
        nomes ? h('div', { class: 'pavs' }, alvos.map(function (a, i) {
          if (naoTeve) return h('button', { class: 'pav', type: 'button', disabled: !pd[i], 'aria-pressed': 'false', onclick: function () { tocaAviario(i); } }, a.nome || 'Feito');
          return h('button', { class: 'pav' + (nf[i] ? ' nf' : ok[i] ? ' on' : '') + (na[i] ? ' na' : ''), type: 'button', disabled: !pd[i], 'aria-pressed': ok[i] ? 'true' : 'false',
            title: nf[i] ? 'Não feito' : na[i] ? 'Não se aplica hoje' : '',
            onclick: function () { tocaAviario(i); } }, nf[i] ? ic('fechar') : ok[i] ? ic(na[i] ? 'proibido' : 'check') : null, a.nome || 'Feito');
        }), nao ? h('button', { class: 'pav' + (naoTeve ? ' on' : ''), type: 'button', disabled: !pode, 'aria-pressed': naoTeve ? 'true' : 'false', onclick: function () { if (!naoTeve) alterna(alvos, '2'); } }, naoTeve ? ic('check') : null, nao) : null) : null,
        naoPrecisa ? h('div', { class: 'nao-precisa' }, ic('check', 'p'), NAO_PRECISA) : null,
        ultimo ? meta(ultimo, !!nao) : null,
        avisoVisita(alvos, ficha, x),
        algumNf ? campoMotivo(alvos[0], ficha, x, pode, alvos) : null));
  }
  /* "Pessoas visitaram o aviário hoje?" e "Em falta de energia…": duas opções, uma resposta para o núcleo.
     "Não visitaram / Não faltou energia" já responde; "Registrar" só conta depois de salvar o registro. */
  function itemRegistro(alvos, ficha, x, nao) {
    var u = unidadeDe(alvos[0].id), D = alvos[0].ref, ehVisita = x.id === ITEM_VISITAS, ehVeic = x.id === ITEM_VEICULO, tipo = TIPO_REG[x.id];
    var vs = alvos.map(function (a) { return val(a.id, ficha, a.ref, x.id); }), sv = vs.map(function (v) { return v ? String(v.v) : ''; });
    var regs = registrosDaTarefa(alvos, x), pode = alvos.some(function (a) { return editavel(a.id, ficha, a.ref); }) && editavel(u.id, tipo, D);
    var naoTeve = !regs.length && sv.every(function (v) { return v === '2'; }), nf = !regs.length && sv.some(CL.naoFeito);
    var Fq = ehVeic ? S.veiculoForm : ehVisita ? null : S.energiaForm, F = Fq && Fq.u === u.id && (Fq.tela || Fq.d) === D ? Fq : null;
    var feito = regs.length > 0 || naoTeve || (ehVeic && !nf && sv.every(CL.marcado));   // veículo marcado antes de existir o registro continua valendo
    var ultimo = feito ? vs.filter(Boolean).sort(function (a, b) { return (b.pend ? 1 : 0) - (a.pend ? 1 : 0) || b.t - a.t; })[0] : null;
    function chama(e) { var c = e.currentTarget.closest('.item').querySelector('.pavs'); c.classList.remove('chama'); void c.offsetWidth; c.classList.add('chama'); }
    function registrar(base) {
      /* tinha respondido "não teve" e agora vai registrar: a tarefa (e o dia, se já estava concluído) volta a ficar em aberto até salvar */
      if (naoTeve && !base) {
        marcarVarios(alvos.map(function (a) { return { u: a.id, f: ficha, r: a.ref, i: x.id, v: '0' }; }).concat(reabreDia(u, D)));
      }
      if (ehVeic) { S.veiculoForm = { u: u.id, tela: D, i: base ? base.i : null, d: D, p: base ? base.p : '', m: base ? base.m : '', e: base ? base.e : '', s: base ? base.s : '', a: base ? base.a.slice() : [] }; pintar(); return; }
      if (!ehVisita) { S.energiaForm = { u: u.id, d: D, i: base ? base.i : null, c: base ? base.c : '', v: base ? base.v : '', p: base ? base.p : '' }; pintar(); return; }
      S.visitaForm = novaVisita(u, D, base || {}); if (base) S.visitaForm.dOrig = D; S.visitaForm.volta = S.ficha;
      navegar({ ficha: 'visitas@' + D + '@' + u.id });
    }
    return h('div', { class: 'item dup reg' + (feito ? ' ok' : '') + (nf ? ' com-nf' : '') + (pode ? '' : ' bloq'), 'data-item': x.id },
      h('button', { class: 'cb-btn', type: 'button', disabled: !pode, 'aria-label': 'Escolha uma das opções', onclick: chama }, h('span', { class: 'cb' + (feito ? ' on' : nf ? ' nf' : '') }, ic(feito ? 'check' : nf ? 'fechar' : 'menos'))),
      h('div', { class: 'txt' },
        h('span', { class: 'rot', onclick: pode ? chama : null }, x.texto),
        h('div', { class: 'pavs' },
          h('button', { class: 'pav' + (naoTeve ? ' on' : ''), type: 'button', disabled: !pode, 'aria-pressed': naoTeve ? 'true' : 'false', onclick: function () {
            if (naoTeve) return;
            if (regs.length) { dialogo(ehVisita ? 'Já tem visita registrada' : ehVeic ? 'Já tem veículo registrado' : 'Já tem falta de energia registrada', 'Para marcar "' + nao + '", apague antes o registro que está logo abaixo.'); return; }
            S.energiaForm = null; S.veiculoForm = null; marcarVarios(alvos.map(function (a) { return { u: a.id, f: ficha, r: a.ref, i: x.id, v: '2' }; }));
          } }, naoTeve ? ic('check') : null, nao),
          h('button', { class: 'pav' + (F && !F.i ? ' on' : ''), type: 'button', disabled: !pode, onclick: function () { registrar(null); } }, ic('mais'), ehVeic ? (regs.length ? 'Registrar outro' : 'Registrar veículo') : regs.length ? 'Registrar outra' : ehVisita ? 'Registrar visita' : 'Registrar falta')),
        ultimo ? meta(ultimo, true) : null,
        regs.map(function (r) {
          var tit = ehVisita ? r.n : ehVeic ? r.p : 'Caiu ' + r.c + ' · voltou ' + r.v + (r.v < r.c ? ' (dia seguinte)' : ''), sub = ehVisita || ehVeic ? (r.m ? r.m + ' · ' : '') + r.a.join(', ') + ' · ' + r.e + ' às ' + r.s : r.p ? 'Protocolo ' + r.p : 'Sem protocolo';
          return h('div', { class: 'visita no-item' }, h('span', { class: 'circ-v' }, ic(ehVisita ? 'pessoas' : ehVeic ? 'caminhao' : 'raio', 'p')), h('div', { class: 'tx' }, h('b', null, tit), h('small', null, sub)),
            pode && !F ? h('button', { class: 'btn icone', type: 'button', 'aria-label': 'Editar registro', onclick: function () { registrar(r); } }, ic('editar')) : null,
            pode && !F ? h('button', { class: 'btn icone', type: 'button', 'aria-label': 'Apagar registro', onclick: function () { dialogo('Apagar o registro?', tit + ' · ' + sub, null, 'Apagar', function () { apagarRegistro(u, tipo, D, r.i); }); } }, ic('lixeira')) : null);
        }),
        F ? (ehVeic ? formVeiculo(u, F) : formEnergia(u, F)) : null,
        nf ? campoMotivo(alvos[0], ficha, x, pode) : null));
  }
  function unidadeDe(id) { var base = String(id).split(':')[0]; return (S.boot.unidades || []).filter(function (n) { return n.id === base; })[0]; }
  /* marca a tarefa ligada ao registro nos dois aviários: '1' com registro, '0' (em aberto) quando o último é apagado */
  function marcasDaTarefa(u, tipo, D, v) {
    if (!(S.versaoServidor >= 10)) return [];
    var i = Object.keys(TIPO_REG).filter(function (k) { return TIPO_REG[k] === tipo; })[0];
    return aviariosDe(u).filter(function (av) { var a = val(av.id, 'diaria', D, i); return editavel(av.id, 'diaria', D) && String(a ? a.v : '0') !== v; })
      .map(function (av) { return { u: av.id, f: 'diaria', r: D, i: i, v: v }; });
  }
  function reabreDia(u, D) { var a = val(u.id, 'assinatura', D, 'ok'); return a && CL.marcado(a.v) && editavel(u.id, 'assinatura', D) ? [{ u: u.id, f: 'assinatura', r: D, i: 'ok', v: 0 }] : []; }
  function apagarRegistro(u, tipo, D, id) {
    var resta = regsDo(tipo, u.id, D).filter(function (r) { return r.i !== id; }).length;
    marcarVarios([{ u: u.id, f: tipo, r: D, i: id, v: 0 }].concat(resta ? [] : marcasDaTarefa(u, tipo, D, '0'), resta || !(S.versaoServidor >= 10) ? [] : reabreDia(u, D)));
  }
  /* faltas de energia registradas de um núcleo num dia: [{i, c: caiu, v: voltou, p: protocolo}] */
  function energiaDo(uid, D) {
    var pre = uid + '|energia|' + D + '|', ids = {};
    [S.hist, S.estado, S.fila].forEach(function (o) { Object.keys(o).forEach(function (k) { if (k.indexOf(pre) === 0) ids[k.slice(pre.length)] = 1; }); });
    return Object.keys(ids).map(function (i) {
      var v = val(uid, 'energia', D, i), x = null;
      try { x = v && v.v && v.v !== '0' ? JSON.parse(v.v) : null; } catch (e) { x = null; }
      return x ? { i: i, c: String(x.c || ''), v: String(x.v || ''), p: String(x.p || '') } : null;
    }).filter(Boolean).sort(function (a, b) { return a.c < b.c ? -1 : 1; });
  }
  function formEnergia(u, F) {
    var campo = function (rot, el) { return h('label', { class: 'campo-v' }, h('span', null, rot), el); };
    return h('div', { class: 'form-visita no-item' },
      h('b', { class: 'tit-form' }, 'Falta de energia'),
      h('div', { class: 'duas' },
        campo('Caiu às *', h('input', { class: 'campo', type: 'time', value: F.c, oninput: function (e) { F.c = e.target.value; } })),
        campo('Voltou às *', h('input', { class: 'campo', type: 'time', value: F.v, oninput: function (e) { F.v = e.target.value; } }))),
      campo('Nº do protocolo da Copel (se tiver)', h('input', { class: 'campo', type: 'text', maxlength: 40, value: F.p, placeholder: 'Opcional', oninput: function (e) { F.p = e.target.value; } })),
      h('div', { class: 'acoes' },
        h('button', { class: 'btn texto', type: 'button', onclick: function () { S.energiaForm = null; pintar(); } }, 'Cancelar'),
        h('button', { class: 'btn', type: 'button', onclick: function () { salvarEnergia(u, F); } }, ic('check'), 'Salvar')));
  }
  function salvarEnergia(u, F) {
    var t = hoje(), falta = [];
    if (!F.c) falta.push('o horário em que caiu');
    if (!F.v) falta.push('o horário em que voltou');
    if (falta.length) { dialogo('Falta preencher', 'Escreva ' + falta.join(' e ') + '. Sem os dois horários a tarefa não conta como feita.'); return; }
    if (F.c === F.v) { dialogo('Horário inválido', 'O horário em que voltou não pode ser igual ao que caiu.'); return; }
    if (F.d === t && F.c > horaAgora()) { dialogo('Horário inválido', 'O horário em que caiu ainda não chegou.'); return; }
    if (F.d === t && F.v < F.c) { dialogo('Horário inválido', 'A energia não pode voltar antes de cair. Se voltou só depois da meia-noite, registre no dia seguinte, abrindo este mesmo dia na faixa de dias.'); return; }
    if ((F.d === t || (F.v < F.c && CL.addDays(F.d, 1) === t)) && F.v > horaAgora()) { dialogo('A energia ainda não voltou?', 'Esse horário ainda não chegou. Salve quando a energia voltar.'); return; }
    if (!editavel(u.id, 'energia', F.d)) { dialogo('Fora do prazo', 'O prazo deste dia já terminou.'); return; }
    var id = F.i || 'v' + agoraCerta().toString(36) + Math.random().toString(36).slice(2, 6);
    S.energiaForm = null;
    marcarVarios([{ u: u.id, f: 'energia', r: F.d, i: id, v: JSON.stringify({ c: F.c, v: F.v, p: F.p.trim().slice(0, 40) }) }].concat(marcasDaTarefa(u, 'energia', F.d, '1')));
  }
  /* ---------- veículos que entraram ---------- */
  /* registrados de um núcleo num dia: [{i, p: placa, e, s, a: [aviários]}] */
  function veiculosDo(uid, D) {
    var pre = uid + '|veiculos|' + D + '|', ids = {};
    [S.hist, S.estado, S.fila].forEach(function (o) { Object.keys(o).forEach(function (k) { if (k.indexOf(pre) === 0) ids[k.slice(pre.length)] = 1; }); });
    return Object.keys(ids).map(function (i) {
      var v = val(uid, 'veiculos', D, i), x = null;
      try { x = v && v.v && v.v !== '0' ? JSON.parse(v.v) : null; } catch (e) { x = null; }
      return x ? { i: i, p: String(x.p || ''), m: String(x.m || ''), e: String(x.e || ''), s: String(x.s || ''), a: [].concat(x.a || []) } : null;
    }).filter(Boolean).sort(function (a, b) { return a.e < b.e ? -1 : 1; });
  }
  function formVeiculo(u, F) {
    var campo = function (rot, el) { return h('label', { class: 'campo-v' }, h('span', null, rot + ' *'), el); };
    var avs = aviariosDe(u).map(function (av) { return av.nome; }).filter(Boolean); if (!avs.length) avs = [u.nome];
    return h('div', { class: 'form-visita no-item' },
      h('b', { class: 'tit-form' }, F.i ? 'Editar veículo' : 'Novo veículo'),
      campo('Placa do veículo', h('input', { class: 'campo placa', type: 'text', maxlength: 10, value: F.p, placeholder: 'ABC1D23', autocapitalize: 'characters', autocomplete: 'off', oninput: function (e) { F.p = e.target.value; } })),
      campo('Motivo da visita', h('input', { class: 'campo', type: 'text', maxlength: 120, value: F.m, placeholder: 'Escreva o motivo', oninput: function (e) { F.m = e.target.value; } })),
      campo('Dia', h('input', { class: 'campo', type: 'date', value: F.d, max: hoje(), min: CL.addDays(hoje(), -1), onchange: function (e) { F.d = e.target.value; } })),
      h('div', { class: 'duas' },
        campo('Entrada', h('input', { class: 'campo', type: 'time', value: F.e, oninput: function (e) { F.e = e.target.value; } })),
        campo('Saída', h('input', { class: 'campo', type: 'time', value: F.s, oninput: function (e) { F.s = e.target.value; } }))),
      h('div', { class: 'campo-v' }, h('span', null, 'Aviário visitado *'),
        h('div', { class: 'pavs' }, avs.map(function (nome) {
          var on = F.a.indexOf(nome) >= 0;
          return h('button', { class: 'pav' + (on ? ' on' : ''), type: 'button', 'aria-pressed': on ? 'true' : 'false', onclick: function () {
            var k = F.a.indexOf(nome); if (k >= 0) F.a.splice(k, 1); else F.a.push(nome);
            F.a.sort(); pintar(true);
          } }, on ? ic('check') : null, nome);
        }))),
      h('div', { class: 'acoes' },
        h('button', { class: 'btn texto', type: 'button', onclick: function () { S.veiculoForm = null; pintar(true); } }, 'Cancelar'),
        h('button', { class: 'btn', type: 'button', onclick: function () { salvarVeiculo(u, F); } }, ic('check'), 'Salvar veículo')));
  }
  function salvarVeiculo(u, F) {
    var falta = [], placa = F.p.trim().toUpperCase().slice(0, 10);
    if (!placa) falta.push('placa');
    if (!F.m.trim()) falta.push('motivo da visita');
    if (!F.d) falta.push('dia');
    if (!F.e) falta.push('horário de entrada');
    if (!F.s) falta.push('horário de saída');
    if (!F.a.length) falta.push('aviário visitado');
    if (falta.length) { dialogo('Falta preencher', 'Para registrar o veículo, preencha: ' + falta.join(', ') + '.'); return; }
    if (F.d > hoje()) { dialogo('Dia inválido', 'A entrada não pode ser num dia que ainda não chegou.'); return; }
    if (F.d === hoje() && F.e > horaAgora()) { dialogo('Horário inválido', 'O horário de entrada ainda não chegou.'); return; }
    if (F.s < F.e) { dialogo('Horário inválido', 'A saída não pode ser antes da entrada.'); return; }
    if (!editavel(u.id, 'veiculos', F.d)) { dialogo('Fora do prazo', 'O prazo deste dia já terminou.'); return; }
    var id = F.i || 'v' + agoraCerta().toString(36) + Math.random().toString(36).slice(2, 6);
    if (F.i && F.tela !== F.d) apagarRegistro(u, 'veiculos', F.tela, F.i);   // mudou o dia: tira do dia antigo
    S.veiculoForm = null;
    marcarVarios([{ u: u.id, f: 'veiculos', r: F.d, i: id, v: JSON.stringify({ p: placa, m: F.m.trim().slice(0, 120), e: F.e, s: F.s, a: F.a }) }].concat(marcasDaTarefa(u, 'veiculos', F.d, '1')));
  }
  function avisoVisita(alvos, ficha, x) {
    var falta = faltaVisita(alvos, ficha, x); if (!falta.length) return null;
    var base = String(falta[0].id).split(':')[0], D = falta[0].ref;
    var u = (S.boot.unidades || []).filter(function (n) { return n.id === base; })[0]; if (!u) return null;
    var nomes = falta.map(function (a) { return String(a.id).split(':')[1]; }).filter(Boolean);
    return h('div', { class: 'aviso-visita falta-visita' }, ic('alerta', 'p'),
      h('span', null, 'Falta registrar a visita' + (nomes.length && alvos.length > 1 ? ' do ' + nomes.join(' e do ') : '') + '. Sem o registro a tarefa não conta como feita.'),
      editavel(u.id, 'visitas', D) ? h('button', { class: 'btn texto', type: 'button', onclick: function (e) {
        e.stopPropagation();
        S.visitaForm = novaVisita(u, D, { a: nomes });
        navegar({ ficha: 'visitas@' + D + '@' + u.id });
      } }, ic('mais', 'p'), 'Registrar visita') : null);
  }

  /* Motivo obrigatório quando a tarefa foi marcada como não feita */
  function campoMotivo(alvo, ficha, x, pode, alvos) {
    alvos = alvos || [alvo];
    var atual = motivoDe(alvo, ficha, x), pend = lerPend(), opcoes = FICHAS_ADIAR.indexOf(ficha) < 0 ? [] : podeAdiar(alvos, ficha) ? [NAO_PRECISA, AMANHA] : [NAO_PRECISA];
    var escolhido = atual && comoAdiar(ficha, atual);
    if (pend && pend.f === ficha && pend.i === x.id && pend.D === alvo.ref && (!gestor() || admin())) pode = true;   // nunca trava sem saída
    function grava(v) {
      var op = opcoes.length && comoAdiar(ficha, v), ch = { u: alvo.id, f: ficha, r: alvo.ref, i: x.id + '#m' };
      if (op === NAO_PRECISA) {   // finaliza: vira feita em quem estava não feito, com o motivo guardado
        ch.v = NAO_PRECISA;
        marcarVarios(alvos.filter(function (a) { var q = val(a.id, ficha, a.ref, x.id); return !(q && CL.marcado(q.v)); }).map(function (a) { return { u: a.id, f: ficha, r: a.ref, i: x.id, v: '1' }; }).concat([ch]));
      } else marcar(alvo.id, ficha, alvo.ref, x.id + '#m', op === AMANHA && podeAdiar(alvos, ficha) ? AMANHA + ' (' + CL.br(diaTela()) + ')' : v, true);
      if (v) { var p = lerPend(); if (p && p.f === ficha && p.i === x.id && p.D === alvo.ref) gravarPend(null); }
    }
    /* com opções, fora do <label>: botão dentro dele roubaria o toque no texto */
    return h(opcoes.length ? 'div' : 'label', { class: 'motivo' + (atual.trim() ? '' : ' falta') },
      h('span', null, ic('fechar', 'p'), 'Por que não foi feito? *'),
      opcoes.length ? h('div', { class: 'pavs motivos' }, opcoes.map(function (m) {
        return h('button', { class: 'pav' + (escolhido === m ? ' on' : ''), type: 'button', disabled: !pode, 'aria-pressed': escolhido === m ? 'true' : 'false',
          onclick: function (e) { e.stopPropagation(); if (escolhido === m) return; grava(m); pintar(true); } }, escolhido === m ? ic('check') : null, m);
      })) : null,
      h('input', { type: 'text', class: 'campo', maxlength: 200, value: escolhido ? '' : atual, disabled: !pode, placeholder: escolhido ? 'Outro motivo' : opcoes.length ? 'Ou escreva outro motivo' : 'Escreva o motivo',
        onclick: function (e) { e.stopPropagation(); },
        onchange: function (e) { var v = e.target.value.trim(); if (escolhido && !v) return; if (v !== atual.trim()) { atual = v; grava(v); if (comoAdiar(ficha, v)) pintar(true); } } }));
  }

  /* Fornos: 2 por aviário, só dos aviários em aquecimento no dia */
  var FORNOS = ['F1', 'F2'];
  function fornosAtivos(u, ficha, D) {
    var out = [];
    aviariosDe(u).forEach(function (av) {
      var fs = CL.fases(S.boot.lotes, av.id, D), r = null;
      /* janelas: início do aquecimento = véspera e dia do alojamento; controle diário = período do forno;
         ao terminar = último dia do forno e o seguinte */
      CL.lotesDa(S.boot.lotes, av.id).forEach(function (l) {
        if (!l.aloj) return;
        var ff = CL.fimForno(l);
        if (ficha === 'forno_inicio' ? D >= CL.addDays(l.aloj, -1) && D <= l.aloj
          : ficha === 'forno_fim' ? D >= ff && D <= CL.addDays(ff, 1)
          : D >= CL.addDays(l.aloj, -1) && D <= ff) r = l;
      });
      if (!r) return;
      FORNOS.forEach(function (F) { out.push({ id: av.id + ':' + F, nome: (av.nome ? av.nome.replace(/^AV(\d)$/, 'AV0$1') + ' - ' : '') + 'Forno 0' + F.slice(1), ref: ficha === 'forno' ? D : r.lote, av: av, fs: fs }); });
    });
    return out;
  }
  function progressoAlvos(alvos, ficha) { return progressoItens(alvos, ficha); }
  function cartaoForno(u, ficha, D, titulo) {
    var itens = itensDa(ficha), alvos = fornosAtivos(u, ficha, D);
    if (!itens.length || !alvos.length) return null;
    var corpo = [], ultAviso = null, pode = alvos.some(function (a) { return editavel(a.id, ficha, a.ref); });
    itens.forEach(function (x) {
      if (x.tipo === 'aviso') {
        if (ultAviso) { ultAviso.appendChild(h('span', { class: 'lin-aviso' }, x.texto)); return; }
        var el = campoItem(u, ficha, D, x, false); ultAviso = el.querySelector('.txt-aviso'); corpo.push(el); return;
      }
      ultAviso = null;
      if (x.tipo === 'check') corpo.push(itemDuplo(alvos, ficha, x));
    });
    var avs = [], sub;
    alvos.forEach(function (a) { if (avs.indexOf(a.av) < 0) avs.push(a.av); });
    if (ficha === 'forno') sub = avs.map(function (av) { var fs = CL.fases(S.boot.lotes, av.id, D); return (av.nome ? av.nome + ' ' : '') + 'dia ' + (CL.diffDays(D, fs.forno.aloj) + 2); }).join(' · ') + ' do aquecimento';
    else sub = 'Uma vez por lote · ' + avs.map(function (av) { var a = alvos.filter(function (x) { return x.av === av; })[0]; return (av.nome ? av.nome + ' ' : '') + 'lote ' + a.ref; }).join(' · ');
    var refConf = ficha === 'forno' ? D : alvos[0].ref;
    var det = cartao(ficha + '@' + D + '@' + u.id, titulo, sub, progressoAlvos(alvos, ficha), pode, corpo, u, ficha, refConf);
    det._m.refs = alvos.map(function (a) { return a.ref; });
    return det;
  }

  function cartaoFicha(u, ficha, ref, titulo, sub) {
    var itens = itensDa(ficha);
    if (!itens.length) return null;
    var pode = editavel(u.id, ficha, ref), corpo = [], secao = null, ultAviso = null;
    var secoes = itens.reduce(function (a, x) { if (a.indexOf(x.secao) < 0) a.push(x.secao); return a; }, []);
    itens.forEach(function (x) {
      if (secoes.length > 1 && x.secao !== secao) { secao = x.secao; ultAviso = null; corpo.push(h('div', { class: 'secao' }, secao)); }
      if (x.tipo === 'aviso' && ultAviso) { ultAviso.appendChild(h('span', { class: 'lin-aviso' }, x.texto)); return; }
      var el = campoItem(u, ficha, ref, x, pode);
      ultAviso = x.tipo === 'aviso' ? el.querySelector('.txt-aviso') : null;
      corpo.push(el);
    });
    return cartao(ficha + '@' + ref + '@' + u.id, titulo, sub, progresso(u.id, ficha, ref), pode, corpo, u, ficha, ref);
  }

  function cartao(id, titulo, sub, p, pode, corpo, u, ficha, ref, textoNum, opc) {
    /* "conferido": um registro por aviário nas fichas de lote juntas (opc.conf), senão um só */
    var confs = (opc && opc.conf) || [{ id: u.id, ref: ref }], conf = null;
    confs.forEach(function (c) { var v = val(c.id, 'conferido', ficha + '@' + c.ref, 'ok'); if (v && (!conf || v.t > conf.t)) conf = v; });
    var conferido = conf && CL.marcado(conf.v);
    function marcarConf(v) { marcarVarios(confs.map(function (c) { return { u: c.id, f: 'conferido', r: ficha + '@' + c.ref, i: 'ok', v: v }; })); }
    var completo = p && p.t && p.f === p.t;
    if (completo && S.completos[id] === false) delete S.abertos[id];   // acabou de completar: recolhe
    S.completos[id] = !!completo;
    var comAnel = p && p.t;
    var det = h('details', { class: 'card ficha-' + ficha + (completo ? ' feito' : ''), open: !!S.abertos[id] },
      h('summary', null,
        h('span', { class: 'ico' }, ic(completo ? 'check' : ICONE_FICHA[ficha] || 'nota')),
        h('span', { class: 'tit' }, h('b', null, titulo), sub ? h('small', null, sub) : null),
        comAnel ? h('span', { class: 'anel' + (completo ? ' ok' : ''), style: '--v:' + Math.floor(100 * p.f / p.t) }, h('b', null, p.f + '/' + p.t))
          : h('span', { class: 'num' }, textoNum || ''),
        ic('seta', 'seta')),
      pode ? null : h('div', { class: 'trava' }, ic('cadeado', 'p'), admin() ? 'Somente leitura — ligue "Corrigir" para alterar.' : gestor() ? 'Somente consulta.' : 'Prazo de ' + CL.PRAZO_H + ' h encerrado — não é possível editar.'),
      corpo,
      gestor() && (admin() || conferido) ? h('div', { class: 'conf' }, conferido
        ? [ic('feitoTudo'), 'Conferido por ' + primeiroNome(conf.por) + ' em ' + dataHora(conf.t), admin() ? h('button', { class: 'btn texto', onclick: function () { marcarConf(0); } }, 'Desfazer') : null]
        : h('button', { class: 'btn texto', onclick: function () { marcarConf(1); } }, ic('feitoTudo'), 'Marcar como conferido')) : null);
    if (comAnel) { det.dataset.f = p.f; det.dataset.t = p.t; det.dataset.ok = p.ok; det.dataset.na = p.na; det.dataset.nf = p.nf; det.dataset.sm = p.sm; }
    det.dataset.id = id; det._m = { titulo: titulo, sub: sub, p: p, ficha: ficha, textoNum: textoNum, uid: u.id, refs: (opc && opc.refs) || [ref], pode: pode };
    if (completo && S.voltarAo === id) { S.voltarAo = null; if (S.ficha === id) setTimeout(function () { if (S.ficha === id) navegar({ ficha: null }); }, 900); }
    if (!completo && S.ficha === id) S.voltarAo = id;
    det.addEventListener('toggle', function () { if (det.open) S.abertos[id] = true; else delete S.abertos[id]; });
    return det;
  }

  function meta(v, semNa) {
    if (!v) return null;
    if (v.pend) return h('span', { class: 'meta pend' }, ic('sync'), 'Aguardando envio' + (CL.naoSeAplica(v.v) ? (semNa ? '' : ' · não se aplica hoje') : CL.naoFeito(v.v) ? ' · não feito' : ''));
    var p = [dataHora(v.t)];
    if (v.por && gestor()) p.push(primeiroNome(v.por));
    if (CL.naoSeAplica(v.v) && !semNa) p.push('não se aplica hoje');
    if (CL.naoFeito(v.v)) p.push('não feito');
    if (v.s === 'atrasado') p.push('enviada depois');
    if (v.s === 'correcao') p.push('correção');
    return h('span', { class: 'meta' }, ic('relogio'), p.join(' · '));
  }

  function campoItem(u, ficha, ref, x, pode, serve) {
    var v = val(u.id, ficha, ref, x.id), atual = v ? v.v : '';
    var salvar = function (novo, adiar) { if (String(novo) !== String(atual)) { atual = novo; marcar(u.id, ficha, ref, x.id, novo, adiar); } };
    if (x.tipo === 'aviso') return h('div', { class: 'aviso' }, ic('alerta'), h('div', { class: 'txt-aviso' }, h('span', { class: 'lin-aviso' }, x.texto)));
    if (x.tipo === 'check') {
      var ok = CL.marcado(atual), naoAplica = CL.naoSeAplica(atual), nfeito = CL.naoFeito(atual);
      /* toque: em branco → feito → não feito → feito … (com "não se aplica": feito → ⛔ → não feito → feito …) */
      var prox = CL.respondido(atual) ? proxValor(proximaSeq(x), String(atual)) : '1';
      return h('div', { class: 'item-campo', 'data-item': x.id },
        h('label', { class: 'item' + (ok ? ' ok' : '') + (nfeito ? ' com-nf' : '') + (pode ? '' : ' bloq') },
          h('input', { type: 'checkbox', checked: ok, disabled: !pode, onchange: function (e) { if (travadoPorMotivo([{ f: ficha, r: ref, i: x.id }])) { e.target.checked = ok; return; } marcar(u.id, ficha, ref, x.id, prox); conferirPend([{ id: u.id, ref: ref }], ficha, x); } }),
          h('span', { class: 'cb' + (naoAplica ? ' na' : nfeito ? ' nf' : '') }, ic(naoAplica ? 'menos' : nfeito ? 'fechar' : 'check')),
          h('span', { class: 'txt' }, x.texto, ok || nfeito || (v && v.pend) ? meta(v) : null)),
        nfeito ? campoMotivo({ id: u.id, ref: ref }, ficha, x, pode) : null);
    }
    var input;
    if (x.tipo === 'texto') input = h('textarea', { class: 'campo', rows: 2, maxlength: 1000, disabled: !pode, placeholder: 'Escreva aqui (opcional)', onchange: function (e) { salvar(e.target.value.trim(), true); } }, atual);
    else if (x.tipo === 'data') input = h('input', { type: 'date', class: 'campo', value: atual, disabled: !pode, onchange: function (e) { salvar(e.target.value); } });
    else if (OPCOES[ficha + '|' + x.id] || x.tipo === 'aviario') {
      // escolha em botões (sem lista suspensa e sem opção vazia)
      var ops = OPCOES[ficha + '|' + x.id] || (u.aviarios || []);
      if (serve) ops = ops.filter(serve);   // aviário em outro lote: a entrega é dele em outro registro
      if (atual && ops.indexOf(atual) < 0) ops = ops.concat([atual]);
      var rot = function (o) { return x.tipo === 'aviario' ? String(o).replace(/^AV(\d)$/, 'AV0$1') : o; };
      input = h('div', { class: 'pavs escolha', role: 'radiogroup' }, ops.map(function (o) {
        var sel = o === atual;
        return h('button', { type: 'button', class: 'pav' + (sel ? ' on' : ''), role: 'radio', 'aria-checked': sel ? 'true' : 'false', disabled: !pode,
          onclick: function () { if (!sel) salvar(o); } }, sel ? ic('check') : null, rot(o));
      }));
    }
    else input = h('input', { type: 'text', class: 'campo', maxlength: 200, value: atual, disabled: !pode, onchange: function (e) { salvar(e.target.value.trim(), true); } });
    var obrig = ficha === 'racao' && OBRIGATORIOS_RACAO.indexOf(x.id) >= 0;
    return h(input.tagName === 'DIV' ? 'div' : 'label', { class: 'campo-wrap' }, h('span', null, x.texto + (obrig ? ' *' : '')), input, v ? meta(v) : null);
  }

  function entregasDo(u, lote) {
    var refs = {}, pref = u + '|racao|' + lote + '#';
    Object.keys(S.estado).concat(Object.keys(S.fila)).forEach(function (k) { if (k.indexOf(pref) === 0) refs[k.split('|')[2]] = 1; });
    return Object.keys(refs).sort(function (a, b) { return parseInt(a.split('#')[1], 36) - parseInt(b.split('#')[1], 36); });
  }

  /* lotesAv = {AV1: '2606', AV2: '2607'}: cada entrega fica no lote do aviário que recebeu a ração */
  function cartaoRacao(u, lotesAv, D) {
    var lotes = Object.keys(lotesAv).map(function (a) { return lotesAv[a]; }).filter(function (l, i, t) { return t.indexOf(l) === i; }), lote = lotes[0];
    var refs = lotes.reduce(function (t, l) { return t.concat(entregasDo(u.id, l)); }, []).sort(function (a, b) { return parseInt(a.split('#')[1], 36) - parseInt(b.split('#')[1], 36); });
    var corpo = [], itens = itensDa('racao'), aberta = false, nConc = 0, nDia = 0, nDiaConc = 0;
    var campoData = (itens.filter(function (x) { return x.tipo === 'data'; })[0] || {}).id;
    var podeCriar = !gestor() || (admin() && S.corrigir);
    if (!refs.length) corpo.push(h('p', { class: 'dica' }, 'Nenhuma entrega registrada ' + (lotes.length > 1 ? 'nestes lotes' : 'neste lote') + '. Preencha na hora da descarga.'));
    refs.forEach(function (ref, n) {
      var pode = editavel(u.id, 'racao', ref), dt = val(u.id, 'racao', ref, campoData), p = progresso(u.id, 'racao', ref), qualAv = val(u.id, 'racao', ref, 'racAV');
      var fim = val(u.id, 'assinatura', ref, 'ok'), concluida = fim && CL.marcado(fim.v);
      if (concluida) nConc++;
      if (dt && dt.v === D) { nDia++; if (concluida) nDiaConc++; }
      if (!concluida && pode && S.versaoServidor >= 2) aberta = true;
      var bloco = h('details', { class: 'entrega', open: !concluida && pode && !S.fechados['ent' + ref] },
        h('summary', null, h('span', null, 'Entrega ' + (n + 1) + (dt && dt.v ? ' · ' + CL.br(dt.v).slice(0, 5) : '') + (qualAv && qualAv.v ? ' · ' + String(qualAv.v).replace(/^AV(\d)$/, 'AV0$1') : '')),
          h('span', { class: 'apoio' }, concluida ? '✓ concluída' : pode ? p.f + '/' + p.t : 'fechada')));
      bloco.addEventListener('toggle', function () { S.fechados['ent' + ref] = !bloco.open; });
      itens.forEach(function (x) { bloco.appendChild(campoItem(u, 'racao', ref, x, pode, x.tipo === 'aviario' ? function (a) { return !lotesAv[a] || lotesAv[a] === ref.split('#')[0]; } : null)); });
      if (pode && podeCriar && S.versaoServidor >= 2) bloco.appendChild(h('div', { class: 'acoes' }, concluida
        ? h('button', { class: 'btn texto', onclick: function () { marcar(u.id, 'assinatura', ref, 'ok', 0); } }, 'Reabrir entrega')
        : h('button', { class: 'btn', onclick: function () {
            var vazios = OBRIGATORIOS_RACAO.map(function (id) { return itens.filter(function (x) { return x.id === id; })[0]; }).filter(function (x) {
              if (!x) return false; var v = val(u.id, 'racao', ref, x.id); return !v || !String(v.v || '').trim();
            });
            if (vazios.length) { dialogo('Falta preencher', 'Para concluir a entrega, preencha: ' + vazios.map(function (x) { return x.texto; }).join(', ') + '.'); return; }
            var falta = p.t - p.f;
            dialogo('Concluir a entrega ' + (n + 1) + '?', falta ? 'Ainda faltam ' + falta + ' item(ns) marcados. Concluir mesmo assim?' : 'A entrega fica registrada como concluída.', null, 'Concluir', function () {
              S.fechados['ent' + ref] = true; marcar(u.id, 'assinatura', ref, 'ok', 1);
            });
          } }, ic('check'), 'Concluir entrega de ração')));
      corpo.push(bloco);
    });
    if (podeCriar && !aberta) corpo.push(h('div', { class: 'acoes' }, h('button', {
      class: 'btn tonal', onclick: function () {
        if (!campoData) return;
        function nova(l, a) {
          var ref = l + '#' + agoraCerta().toString(36), ops = [{ u: u.id, f: 'racao', r: ref, i: campoData, v: D }];
          if (a) ops.push({ u: u.id, f: 'racao', r: ref, i: 'racAV', v: a });
          marcarVarios(ops);
        }
        if (lotes.length < 2) { nova(lote); return; }
        escolher('Ração para qual aviário?', 'Os aviários estão em lotes diferentes.', Object.keys(lotesAv).map(function (a) {
          return { t: String(a).replace(/^AV(\d)$/, 'AV0$1') + ' · lote ' + lotesAv[a], ok: function () { nova(lotesAv[a], a); } };
        }));
      }
    }, ic('mais'), 'Registrar entrega de ração')));
    var det = cartao('racao@' + lote + '@' + u.id, 'Recebimento de ração', lotes.length > 1 ? Object.keys(lotesAv).map(function (a) { return a + ' lote ' + lotesAv[a]; }).join(' · ') : 'Lote ' + lote, null, true, corpo, u, 'racao', lote, refs.length ? refs.length + (refs.length > 1 ? ' entregas' : ' entrega') : '',
      lotes.length > 1 ? { conf: lotes.map(function (l) { return { id: u.id, ref: l }; }) } : null);
    /* bloco da tela inicial: olha só as entregas do dia escolhido */
    if (nDia && nDiaConc === nDia) { det._m.feito = true; det._m.linha = nDia > 1 ? nDia + ' entregas concluídas' : 'Entrega concluída'; }
    else if (nDia) det._m.linha = nDiaConc ? nDiaConc + ' de ' + nDia + ' entregas concluídas' : 'Entrega em aberto';
    else det._m.linha = 'Registrar entrega' + (refs.length ? ' · ' + refs.length + ' no lote' : '');
    return det;
  }

  /* ---------- visitas ---------- */
  /* visitas registradas de um núcleo num dia: [{i, n, e, s, a:[aviários], t, pend}] */
  function visitasDo(uid, D) {
    var pre = uid + '|visitas|' + D + '|', ids = {};
    [S.hist, S.estado, S.fila].forEach(function (o) { Object.keys(o).forEach(function (k) { if (k.indexOf(pre) === 0) ids[k.slice(pre.length)] = 1; }); });
    return Object.keys(ids).map(function (i) {
      var v = val(uid, 'visitas', D, i), x = null;
      try { x = v && v.v && v.v !== '0' ? JSON.parse(v.v) : null; } catch (e) { x = null; }
      return x ? { i: i, n: String(x.n || ''), m: String(x.m || ''), e: String(x.e || ''), s: String(x.s || ''), a: [].concat(x.a || []), t: v.t, pend: v.pend, por: v.por } : null;
    }).filter(Boolean).sort(function (a, b) { return a.e < b.e ? -1 : a.e > b.e ? 1 : a.t - b.t; });
  }
  function novaVisita(u, D, base) {
    base = base || {};
    return { u: u.id, i: base.i || null, d: D, n: base.n || '', m: base.m || '', e: base.e || '', s: base.s || '', a: (base.a || []).slice() };
  }
  function salvarVisita(u, F) {
    var falta = [];
    if (!F.n.trim()) falta.push('nome');
    if (!F.m.trim()) falta.push('motivo da visita');
    if (!F.d) falta.push('dia');
    if (!F.e) falta.push('horário de entrada');
    if (!F.s) falta.push('horário de saída');
    if (!F.a.length) falta.push('aviário visitado');
    if (falta.length) { dialogo('Falta preencher', 'Para registrar a visita, preencha: ' + falta.join(', ') + '.'); return; }
    if (F.d > hoje()) { dialogo('Dia inválido', 'A visita não pode ser num dia que ainda não chegou.'); return; }
    if (F.d === hoje() && F.e > horaAgora()) { dialogo('Horário inválido', 'O horário de entrada ainda não chegou.'); return; }
    if (F.s < F.e) { dialogo('Horário inválido', 'A saída não pode ser antes da entrada.'); return; }
    if (!editavel(u.id, 'visitas', F.d)) { dialogo('Fora do prazo', 'Só dá para registrar visitas de hoje ou de ontem (até 24 h depois do dia).'); return; }
    var id = F.i || 'v' + agoraCerta().toString(36) + Math.random().toString(36).slice(2, 6);
    var valor = JSON.stringify({ n: F.n.trim().slice(0, 120), m: F.m.trim().slice(0, 120), e: F.e, s: F.s, a: F.a });
    if (F.i && F.dOrig && F.dOrig !== F.d) apagarRegistro(u, 'visitas', F.dOrig, F.i);   // mudou o dia: tira do dia antigo
    S.visitaForm = null;
    marcarVarios([{ u: u.id, f: 'visitas', r: F.d, i: id, v: valor }].concat(marcasDaTarefa(u, 'visitas', F.d, '1')));
    if (F.volta) { S.irPara = ITEM_VISITAS; navegar({ ficha: F.volta }); }
  }
  function horaAgora() { var d = new Date(agoraCerta() - 3 * 3600e3); return d.toISOString().slice(11, 16); }

  function cartaoVisitas(u, D) {
    var lista = visitasDo(u.id, D), pode = editavel(u.id, 'visitas', D), corpo = [], F = S.visitaForm && S.visitaForm.u === u.id ? S.visitaForm : null;
    var avs = aviariosDe(u).map(function (av) { return av.nome; }).filter(Boolean); if (!avs.length) avs = [u.nome];
    if (!lista.length && !F) corpo.push(h('p', { class: 'dica' }, 'Nenhuma visita registrada neste dia.'));
    lista.forEach(function (x) {
      corpo.push(h('div', { class: 'visita' },
        h('span', { class: 'circ-v' }, ic('pessoas', 'p')),
        h('div', { class: 'tx' }, h('b', null, x.n), h('small', null, (x.m ? x.m + ' · ' : '') + x.a.join(', ') + ' · ' + x.e + ' às ' + x.s + (x.pend ? ' · aguardando envio' : ''))),
        pode && !F ? h('button', { class: 'btn icone', type: 'button', 'aria-label': 'Editar visita', onclick: function () { S.visitaForm = novaVisita(u, D, x); S.visitaForm.dOrig = D; pintar(); } }, ic('editar')) : null,
        pode && !F ? h('button', { class: 'btn icone', type: 'button', 'aria-label': 'Apagar visita', onclick: function () {
          dialogo('Apagar a visita?', x.n + ' · ' + x.e + ' às ' + x.s, null, 'Apagar', function () { apagarRegistro(u, 'visitas', D, x.i); });
        } }, ic('lixeira')) : null));
    });
    if (F) {
      var campo = function (rot, el) { return h('label', { class: 'campo-v' }, h('span', null, rot + ' *'), el); };
      corpo.push(h('div', { class: 'form-visita' },
        h('b', { class: 'tit-form' }, F.i ? 'Editar visita' : 'Nova visita'),
        campo('Nome do visitante', h('input', { class: 'campo', type: 'text', maxlength: 120, value: F.n, placeholder: 'Nome completo', oninput: function (e) { F.n = e.target.value; } })),
        campo('Motivo da visita', h('input', { class: 'campo', type: 'text', maxlength: 120, value: F.m, placeholder: 'Escreva o motivo', oninput: function (e) { F.m = e.target.value; } })),
        campo('Dia', h('input', { class: 'campo', type: 'date', value: F.d, max: hoje(), min: CL.addDays(hoje(), -1), onchange: function (e) { F.d = e.target.value; } })),
        h('div', { class: 'duas' },
          campo('Entrada', h('input', { class: 'campo', type: 'time', value: F.e, onchange: function (e) { F.e = e.target.value; } })),
          campo('Saída', h('input', { class: 'campo', type: 'time', value: F.s, onchange: function (e) { F.s = e.target.value; } }))),
        h('div', { class: 'campo-v' }, h('span', null, 'Aviário visitado *'),
          h('div', { class: 'pavs' }, avs.map(function (nome) {
            var on = F.a.indexOf(nome) >= 0;
            return h('button', { class: 'pav' + (on ? ' on' : ''), type: 'button', 'aria-pressed': on ? 'true' : 'false', onclick: function () {
              var k = F.a.indexOf(nome); if (k >= 0) F.a.splice(k, 1); else F.a.push(nome);
              F.a.sort(); pintar();
            } }, on ? ic('check') : null, nome);
          }))),
        h('div', { class: 'acoes' },
          h('button', { class: 'btn texto', type: 'button', onclick: function () { var volta = F.volta; S.visitaForm = null; if (volta) { S.irPara = ITEM_VISITAS; navegar({ ficha: volta }); } else pintar(); } }, 'Cancelar'),
          h('button', { class: 'btn', type: 'button', onclick: function () { salvarVisita(u, F); } }, ic('check'), 'Salvar visita'))));
    } else if (pode) corpo.push(h('div', { class: 'acoes' }, h('button', { class: 'btn tonal', type: 'button', onclick: function () { S.visitaForm = novaVisita(u, D); pintar(); } }, ic('mais'), 'Registrar visita')));
    var det = cartao('visitas@' + D + '@' + u.id, 'Visitas', 'Quem entrou no aviário', null, true, corpo, u, 'visitas', D, '');
    det._m.linha = lista.length ? lista.length + (lista.length > 1 ? ' visitas registradas' : ' visita registrada') : 'Registrar visita';
    return det;
  }

  /* ---------- painel ---------- */
  /* ---------- painel (responsável) ----------
     Período escolhido (7, 15, 30 dias ou o lote atual de cada núcleo). Hoje só entra nas contas depois de concluído;
     dias antes do núcleo começar a usar o app não contam. */
  var PERIODOS = [['7', '7 dias'], ['15', '15 dias'], ['30', '30 dias'], ['lote', 'Lote']];
  function nomeCurto(u) { return String(u.nome || u.id).replace(/^Núcleo\s+/i, ''); }
  function inicioPeriodo(u, per, D) {
    var ini;
    if (per === 'lote') {
      ini = D;
      aviariosDe(u).forEach(function (av) {
        var fs = CL.fases(S.boot.lotes, av.id, D), r = fs.alojado || fs.preparacao || fs.apanha;   // lote em andamento (ou o que acabou de sair)
        if (r) { var x = r.prep || r.aloj; if (x && x < ini) ini = x; }
      });
      if (CL.diffDays(D, ini) > 95) ini = CL.addDays(D, -95);              // o celular guarda ~100 dias
    } else ini = CL.addDays(D, -(Number(per) - 1));
    var uso = inicioDoUso(u);
    return uso && uso > ini ? uso : ini;
  }
  function resumoNucleo(u, per, D) {
    var r = { u: u, dias: 0, conc: 0, t: 0, ok: 0, nf: 0, visitas: 0, sem: 0, semOk: 0, racao: 0, nfItens: {}, ini: inicioPeriodo(u, per, D) };
    if (!inicioDoUso(u)) return r;
    for (var d = r.ini; d <= D; d = CL.addDays(d, 1)) {
      var conc = concluidoEm(u, d);
      if (d === D && !conc) continue;                                       // hoje ainda em andamento
      r.dias++; if (conc) r.conc++;
      [['diaria', avsAtivos(u, 'diaria', d)], ['alojamento', avsAtivos(u, 'alojamento', d)], ['forno', fornosAtivos(u, 'forno', d)]].forEach(function (par) {
        var f = par[0], alvos = par[1].map(function (a) { return { id: a.id, ref: d }; }); if (!alvos.length) return;
        itensDa(f).forEach(function (x) {
          if (x.tipo !== 'check') return;
          var al = alvosDo(alvos, x); if (!al.length) return;
          var st = situacao(al, f, x); r.t++;
          if (st.s === 'ok' || st.s === 'na') r.ok++;
          else if (st.s === 'nf') { r.nf++; var k = f + '|' + x.id; r.nfItens[k] = (r.nfItens[k] || 0) + 1; }
        });
      });
      if (CL.weekday(d) === 2) {                                            // quarta: teste de motores da semana
        var ps = progresso(u.id, 'semanal', CL.mondayOf(d)), feito = ps.t && ps.f === ps.t;
        if (feito || CL.diffDays(D, d) >= 2) { r.sem++; if (feito) r.semOk++; }
      }
    }
    var entregas = {};
    Object.keys(S.estado).forEach(function (k) {
      var p = k.split('|'); if (p[0].split(':')[0] !== u.id) return;
      var e = S.estado[k];
      if (p[1] === 'visitas' && p[2] >= r.ini && p[2] <= D && e && e.v && String(e.v) !== '0') r.visitas++;
      if (p[1] === 'racao' && p[2].indexOf('#') > 0) { var dd = CL.entregaDia(p[2]); if (dd && dd >= r.ini && dd <= D) entregas[p[0] + '|' + p[2]] = 1; }
    });
    r.racao = Object.keys(entregas).length;
    return r;
  }
  function ladoAviarios(u, D) {
    return aviariosDe(u).map(function (av) {
      var fs = CL.fases(S.boot.lotes, av.id, D), n = av.nome || '';
      var es = estadoAv(av.id, D);
      return es.t === 'alojado' ? n + ' ' + CL.diffDays(D, es.lote.aloj) + 'º' : es.t === 'apanha' ? n + ' apanha' : es.t === 'vazio' ? n + ' vazio' : es.t === 'preparacao' ? n + ' preparação' : n + ' sem lote';
    }).join(' · ');
  }
  function telaPainel() {
    var D = hoje(), ontem = CL.addDays(D, -1), box = h('div', { class: 'painel' }), per = S.painelPer || '7';
    var fmt = function (n) { return Number(n).toLocaleString('pt-BR'); };
    box.appendChild(h('div', { class: 'per-chips', role: 'tablist', 'aria-label': 'Período' }, PERIODOS.map(function (o) {
      return h('button', { type: 'button', role: 'tab', 'aria-selected': String(per === o[0]), class: 'per' + (per === o[0] ? ' sel' : ''), onclick: function () { S.painelPer = o[0]; pintar(); } }, o[1]);
    })));
    var rs = S.boot.unidades.map(function (u) { return resumoNucleo(u, per, D); });
    var soma = function (c) { return rs.reduce(function (a, r) { return a + r[c]; }, 0); };
    var dias = soma('dias'), conc = soma('conc'), t = soma('t'), ok = soma('ok'), nf = soma('nf'), sem = soma('sem'), semOk = soma('semOk');
    var pct = t ? Math.floor(100 * ok / t) : 0;
    function tile(rot, grande, sub, cor, extra) {
      return h(extra && extra.onclick ? 'button' : 'div', Object.assign({ class: 'kpi' + (cor ? ' k-' + cor : '') + (extra && extra.onclick ? ' clic' : '') }, extra && extra.onclick ? { type: 'button', 'aria-expanded': String(!!S.painelNf), onclick: extra.onclick } : {}),
        h('small', null, rot), h('b', null, grande), h('span', null, sub));
    }
    box.appendChild(h('div', { class: 'kpis' },
      tile('Dias concluídos', conc + '/' + dias, rs.length > 1 ? 'somando os ' + rs.length + ' núcleos' : 'no período', dias && conc < dias ? 'aviso' : 'bom'),
      tile('Tarefas feitas', t ? pct + '%' : '—', t ? fmt(ok) + ' de ' + fmt(t) : 'sem dias no período', t && pct < 95 ? 'aviso' : ''),
      tile('Não feitas', fmt(nf), nf ? (S.painelNf ? 'toque para fechar' : 'toque para ver quais ›') : 'nenhuma no período', nf ? 'aviso' : 'bom', nf ? { onclick: function () { S.painelNf = !S.painelNf; S.painelNfTodas = false; pintar(); } } : null),
      tile('Visitas', fmt(soma('visitas')), 'registradas', ''),
      tile('Teste de motores', sem ? semOk + '/' + sem : '—', sem ? 'semanas feitas' : 'nenhuma quarta no período', sem && semOk < sem ? 'aviso' : ''),
      tile('Ração recebida', fmt(soma('racao')), 'entregas', '')));
    if (S.painelNf && nf) {
      var lista = {};
      rs.forEach(function (r) { Object.keys(r.nfItens).forEach(function (k) { (lista[k] = lista[k] || { k: k, n: 0, por: [] }).n += r.nfItens[k]; lista[k].por.push([nomeCurto(r.u), r.nfItens[k]]); }); });
      var arr = Object.keys(lista).map(function (k) { return lista[k]; }).sort(function (a, b) { return b.n - a.n; });
      var max = arr.length ? arr[0].n : 1, mostra = S.painelNfTodas ? arr : arr.slice(0, 5);
      var textoDe = function (k) { var p = k.split('|'), x = itensDa(p[0]).filter(function (i) { return i.id === p[1]; })[0]; return (x ? x.texto : p[1]) + (p[0] === 'forno' ? ' (forno)' : ''); };
      box.appendChild(h('div', { class: 'painel-card nf-lista' },
        h('h3', null, 'Tarefas que mais ficaram sem fazer'),
        h('p', { class: 'apoio' }, (rs.length > 1 ? 'Todos os núcleos · ' : '') + fmt(nf) + (nf === 1 ? ' vez' : ' vezes') + ' no período'),
        mostra.map(function (o) {
          o.por.sort(function (a, b) { return b[1] - a[1]; });
          return h('div', { class: 'nf-it' },
            h('div', { class: 'nf-tt' }, h('span', null, textoDe(o.k)), h('b', null, o.n + '×')),
            h('div', { class: 'nf-barra' }, h('i', { style: 'width:' + Math.max(4, Math.round(100 * o.n / max)) + '%' })),
            h('div', { class: 'nf-por' }, o.por.map(function (q) { return h('span', null, q[0] + ' ' + q[1] + '×'); })));
        }),
        arr.length > 5 ? h('button', { type: 'button', class: 'btn texto', onclick: function () { S.painelNfTodas = !S.painelNfTodas; pintar(); } }, S.painelNfTodas ? 'Mostrar só as 5 primeiras' : 'Ver todas (' + arr.length + ')') : null));
    }
    /* por núcleo: % feita no período, dias, envio e hoje; toque abre o dia */
    var ocorr = [];
    box.appendChild(h('div', { class: 'painel-card' }, h('h3', null, 'Por núcleo'), rs.map(function (r) {
      var u = r.u, ult = 0, p = r.t ? Math.floor(100 * r.ok / r.t) : 0;
      Object.keys(S.estado).forEach(function (k) {
        if (k.split('|')[0].split(':')[0] !== u.id) return;
        var e = S.estado[k]; if (e.rc > ult && e.s !== 'correcao' && e.por !== S.boot.nome) ult = e.rc;
      });
      [D, ontem, CL.addDays(D, -2)].forEach(function (d) {
        itensDa('diaria').forEach(function (x) { if (x.tipo !== 'texto') return; var v = val(u.id, 'diaria', d, x.id); if (v && v.v) ocorr.push({ n: nomeCurto(u), d: CL.br(d).slice(0, 5), t: v.v }); });
        ['diaria', 'alojamento'].forEach(function (f) {
          var alvos = avsAtivos(u, f, d).map(function (av) { return { id: av.id, ref: d }; }); if (!alvos.length) return;
          itensDa(f).forEach(function (x) {
            var al = alvosDo(alvos, x);
            if (x.tipo !== 'check' || !al.length || situacao(al, f, x).s !== 'nf') return;
            ocorr.push({ n: nomeCurto(u), d: CL.br(d).slice(0, 5), t: 'Não feito — ' + x.texto + ': ' + (motivoDe(al[0], f, x).trim() || '(sem motivo)') });
          });
        });
      });
      var hj = progressoDuplo(u, 'diaria', D), ha = progressoDuplo(u, 'alojamento', D), fo = progressoAlvos(fornosAtivos(u, 'forno', D), 'forno');
      var hf = hj.f + ha.f + fo.f, ht = hj.t + ha.t + fo.t, hc = concluidoEm(u, D);
      return h('button', { type: 'button', class: 'nuc', onclick: function () { if (travadoPorMotivo()) return; S.unidade = u.id; S.dia = D; S.diaAuto = true; navegar({ aba: 'dia', ficha: null }); } },
        h('span', { class: 'anel' + (r.t && p >= 95 ? ' ok' : ''), style: '--v:' + p }, h('b', null, r.t ? p + '%' : '—')),
        h('span', { class: 'nuc-tx' }, h('b', null, u.nome), h('small', null, ladoAviarios(u, D)),
          h('small', null, r.dias ? r.conc + ' de ' + r.dias + ' dias · ' + r.nf + (r.nf === 1 ? ' não feita' : ' não feitas') : 'sem dias no período'),
          h('small', null, ult ? 'Último envio ' + dataHora(ult) : 'Ainda sem envios')),
        h('span', { class: 'nuc-hoje' + (hc ? ' ok' : '') }, hc ? 'hoje ✓' : 'hoje ' + hf + '/' + ht));
    })));
    box.appendChild(h('div', { class: 'painel-card oc' + (S.painelOc ? ' aberto' : '') },
      h('button', { type: 'button', class: 'oc-cab', 'aria-expanded': String(!!S.painelOc), disabled: !ocorr.length, onclick: function () { S.painelOc = !S.painelOc; pintar(); } },
        ic('alerta'), h('b', null, 'Ocorrências'), h('span', { class: 'oc-n' }, String(ocorr.length)), h('small', null, ocorr.length ? (S.painelOc ? 'ocultar' : 'ver · últimos 3 dias') : 'nenhuma nos últimos 3 dias')),
      S.painelOc && ocorr.length ? h('div', { class: 'oc-lista' }, ocorr.map(function (o) { return h('div', null, h('b', null, o.n + ' · ' + o.d + ': '), o.t); })) : null));
    return box;
  }

  /* ---------- lotes ---------- */
  async function salvarLote(u, lote, campos) {
    if (!navigator.onLine) { dialogo('Sem internet', 'Precisa de internet para alterar os lotes.'); return; }
    try {
      var cfg = await Core.get('cfg');
      var r = await fetch(cfg.api, { method: 'POST', body: JSON.stringify({ c: cfg.c, lote: { u: u, lote: lote, campos: campos }, boot: true, desde: (await Core.get('cursor')) || 0 }) });
      var j = await r.json(); if (!j.ok) throw new Error(j.erro);
      await Core.put('boot', j.boot);
      await carregar(); pintar(); return true;
    } catch (e) { dialogo('Não salvou', String(e.message || e)); return false; }
  }

  /* Trocar o número de um lote já cadastrado: o servidor leva junto tudo o que foi marcado nele */
  async function trocarNumero(us, de, para) {
    if (!navigator.onLine) { dialogo('Sem internet', 'Precisa de internet para alterar os lotes.'); return; }
    try {
      await Core.sincronizar();   // envia antes o que estiver esperando neste celular
      var cfg = await Core.get('cfg');
      var r = await fetch(cfg.api, { method: 'POST', body: JSON.stringify({ c: cfg.c, trocaLote: { us: us, de: de, para: para }, desde: (await Core.get('cursor')) || 0 }) });
      var j = await r.json(); if (!j.ok) throw new Error(j.erro);
      await Core.put('boot', j.boot);
      await Core.sincronizar(true);
      await carregar(); pintar();
    } catch (e) { dialogo('Não salvou', String(e.message || e)); }
  }
  function pedirNumero(u, avs, av, l) {
    if (!(S.versaoServidor >= 9)) { dialogo('Falta atualizar a planilha', 'Para trocar o número do lote, cole o código novo no Apps Script da planilha e implante como "Nova versão".'); return; }
    var iguais = avs.filter(function (a) { return a.id !== av.id && CL.lotesDa(S.boot.lotes, a.id).some(function (x) { return x.lote === l.lote; }); });
    dialogo('Número do lote', u.nome + (av.nome ? ' · ' + av.nome : '') + ' — 4 dígitos (ano + sequência). O que já foi marcado neste lote continua nele.',
      { valor: l.lote, inputmode: 'numeric', placeholder: '2701', marca: iguais.length ? 'Trocar também no ' + iguais.map(function (a) { return a.nome; }).join(' e ') : null }, 'Salvar', function (n, todos) {
        if (n === l.lote) return;
        if (!/^\d{4}$/.test(n)) { dialogo('Número inválido', 'Use 4 dígitos, por exemplo 2701.'); return; }
        trocarNumero([av.id].concat(todos ? iguais.map(function (a) { return a.id; }) : []), l.lote, n);
      });
  }

  /* Lotes: um cartão por núcleo (na ordem da aba Unidades); ao abrir, um bloco por aviário com os lotes já abertos, datas em grade */
  function fimVazioDe(rs, i) { return CL.fimVazio(rs, i); }
  function situacaoLote(av, l, D) {
    var fs = CL.fases(S.boot.lotes, av.id, D), rs = CL.lotesDa(S.boot.lotes, av.id), i = -1;
    rs.forEach(function (r, k) { if (r.lote === l.lote) i = k; });
    if (fs.alojado && fs.alojado.lote === l.lote) return { t: idadeLote(D, l.aloj), c: 'ativo' };
    var es = estadoAv(av.id, D);
    if ((es.t === 'apanha' || es.t === 'vazio') && es.lote.lote === l.lote) return { t: es.t === 'apanha' ? 'apanha' : 'vazio sanitário', c: 'ativo' };
    if (fs.preparacao && fs.preparacao.lote === l.lote) return { t: 'preparação', c: 'ativo' };
    if (!l.prep && !l.aloj && !l.apanha) return { t: 'sem datas', c: '' };
    var fv = i >= 0 ? fimVazioDe(rs, i) : null;
    if ((fv && D > fv) || (l.apanha && D >= l.apanha)) return { t: 'encerrado', c: '' };
    return { t: 'próximo', c: '' };
  }
  function telaLotes() {
    var D = hoje();
    var box = h('div', null, h('h2', { class: 'titulo-l' }, 'Datas dos lotes'),
      h('p', { class: 'apoio', style: 'margin:0 0 8px' }, 'As fichas de cada aviário seguem estas datas. Na apanha, coloque o dia e a hora em que o carregamento começa: o app soma 12 h. O vazio sanitário dura 7 dias a partir do fim do carregamento, e a preparação do próximo lote começa no dia seguinte ao fim do vazio.'));
    var campos = [['prep', 'Preparação'], ['aloj', 'Alojamento'], ['fimForno', 'Fim do forno'], ['apanha', 'Apanha'], ['fimVazio', 'Fim do vazio']];
    S.boot.unidades.forEach(function (u) {
      var avs = aviariosDe(u);
      var resumo = avs.map(function (av) {
        var ls = CL.lotesDa(S.boot.lotes, av.id), at = null;
        ls.forEach(function (l) { if (!at && situacaoLote(av, l, D).c) at = l; });   // o lote mais antigo em andamento (apanha/vazio antes da preparação do próximo)
        return (av.nome || 'Aviário') + ' ' + (at ? situacaoLote(av, at, D).t : 'sem lote');
      }).join(' · ');
      var card = h('details', { class: 'painel-card lote-card', 'data-u': u.id, open: !!S.lotesAbertos[u.id] },
        h('summary', null, h('span', { class: 'tl' }, h('b', null, u.nome), h('small', null, resumo)), ic('seta', 'seta')));
      card.addEventListener('toggle', function () {
        if (card.open) {   // um núcleo aberto por vez
          S.lotesAbertos = {}; S.lotesAbertos[u.id] = 1;
          Array.prototype.forEach.call(document.querySelectorAll('.lote-card[open]'), function (o) { if (o !== card) o.open = false; });
        } else delete S.lotesAbertos[u.id];
      });
      var temAuto = false;
      avs.forEach(function (av) {
        var todos = CL.lotesDa(S.boot.lotes, av.id), ls = todos.slice(-2);
        var bloco = h('div', { class: 'av-lotes', 'data-av': av.id }, h('div', { class: 'av-tit' }, h('b', null, av.nome || 'Aviário')));
        ls.forEach(function (l) {
          var st = situacaoLote(av, l, D), k = todos.indexOf(l);
          var grade = h('div', { class: 'datas' });
          campos.forEach(function (c) {
            var auto = c[0] === 'fimForno' && !l.fimForno && l.aloj ? CL.fimForno(l) : c[0] === 'fimVazio' && !l.fimVazio ? fimVazioDe(todos, k) : null;
            if (c[0] === 'prep' && l.prepAuto) auto = l.prep;
            var ap = c[0] === 'apanha';
            var val = c[0] === 'prep' && l.prepAuto ? '' : ap ? l.apanhaIni : l[c[0]], mostra = val ? CL.br(val) : auto ? CL.br(auto) : '—';
            if (!val && auto) temAuto = true;
            var extra = !val && auto ? h('i', { class: 'pt' }, ' •') : null;
            if (ap && val) extra = l.apanhaHora ? h('span', null, ' · ' + l.apanhaHora) : h('span', { class: 'sem-hora' }, ' · sem hora');
            grade.appendChild(h('label', { class: 'dt-campo' + (val || auto ? ' cheio' : '') + (!val && auto ? ' auto' : '') + (ap ? ' largo' : '') }, h('span', null, c[1]),
              h('b', { class: 'val' }, mostra, extra),
              h('input', { type: ap ? 'datetime-local' : 'date', value: val ? (ap ? val + 'T' + (l.apanhaHora || '00:00') : val) : '', 'data-campo': c[0], 'aria-label': c[1],
                onclick: function (e) { try { if (e.target.showPicker && !/Android|iPhone|iPad/i.test(navigator.userAgent)) e.target.showPicker(); } catch (_) {} },
                onchange: async function (e) {
                var v = e.target.value, o = {}, dia = v.slice(0, 10), hora = ap ? v.slice(11, 16) : '';
                if (ap) { o.apanha = dia; o.apanhaHora = hora; } else o[c[0]] = v;
                await salvarLote(av.id, l.lote, o);   // a preparação do próximo lote em branco é calculada (prepAutomatica) e acompanha qualquer mudança
              } })));
          });
          bloco.appendChild(h('div', { class: 'lote-mini', 'data-lote': l.lote },
            h('div', { class: 'cab' }, admin() ? h('button', { class: 'lote-nome', 'aria-label': 'Trocar o número do lote ' + l.lote, onclick: function () { pedirNumero(u, avs, av, l); } }, h('b', null, 'Lote ' + l.lote), ic('editar', 'p')) : h('b', null, 'Lote ' + l.lote), h('span', { class: 'st ' + st.c }, st.t)), grade));
        });
        if (!ls.length) bloco.appendChild(h('p', { class: 'apoio', style: 'margin:6px 0 0' }, 'Nenhum lote cadastrado.'));
        var ult = ls.length ? Number(ls[ls.length - 1].lote) : 0, num = ult ? String(ult + 1) : '';
        bloco.appendChild(h('button', { class: 'btn texto novo-lote', onclick: function () {
          dialogo('Próximo lote', u.nome + (av.nome ? ' · ' + av.nome : '') + ' — número com 4 dígitos (ano + sequência).', { valor: num, inputmode: 'numeric', placeholder: '2607' }, 'Cadastrar', function (n) {
            if (/^\d{4}$/.test(n)) salvarLote(av.id, n, {}); else dialogo('Número inválido', 'Use 4 dígitos, por exemplo 2607.');
          });
        } }, ic('mais', 'p'), 'Cadastrar próximo lote'));
        card.appendChild(bloco);
      });
      if (temAuto) card.appendChild(h('p', { class: 'legenda-auto' }, h('i', { class: 'pt' }, '•'), ' data calculada pelo app; toque nela para trocar.'));
      box.appendChild(card);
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
    if (!porAviario) avs.slice(1).forEach(function (a) { CL.lotesDa(S.boot.lotes, a.id).forEach(function (l) { if (lotes.every(function (x) { return x.lote !== l.lote; })) lotes.push(l); }); });   // ração: lotes dos dois aviários
    if ((!I.lote || lotes.every(function (l) { return l.lote !== I.lote; })) && lotes.length) I.lote = lotes[lotes.length - 1].lote;
    function campo(rot, el) { return h('label', { class: 'campo-wrap', style: 'padding:8px 0' }, h('span', null, rot), el); }
    var form = h('div', { class: 'painel-card noprint' }, h('h3', null, 'Gerar ficha para imprimir'),
      h('p', { class: 'apoio', style: 'margin:2px 0 6px' }, 'Sai no mesmo modelo das fichas de papel, com as marcações feitas no celular.'),
      campo('Núcleo', h('select', { class: 'campo', onchange: function (e) { I.u = e.target.value; I.av = null; I.dados = null; pintar(); } },
        us.map(function (x) { return h('option', { value: x.id, selected: x.id === I.u }, x.nome); }))),
      campo('Ficha', h('select', { class: 'campo', onchange: function (e) { I.tipo = e.target.value; I.dados = null; pintar(); } },
        [['semana', 'Ficha diária da semana (frente e verso)'], ['semanal', 'Teste de motores (9 semanas)'], ['forno', 'Ficha do forno do lote'],
         ['lote', 'Preparação, apanha e vazio do lote'], ['racao', 'Recebimento de ração do lote']].map(function (o) { return h('option', { value: o[0], selected: o[0] === I.tipo }, o[1]); }))),
      porAviario && avs.length > 1 ? campo('Aviário', h('select', { class: 'campo', onchange: function (e) { I.av = e.target.value; I.dados = null; pintar(); } },
        avs.map(function (a) { return h('option', { value: a.id, selected: a.id === I.av }, a.nome); }))) : null,
      precisaLote
        ? campo('Lote', h('select', { class: 'campo', onchange: function (e) { I.lote = e.target.value; I.dados = null; pintar(); } },
          lotes.map(function (l) { return h('option', { value: l.lote, selected: l.lote === I.lote }, l.lote); })))
        : campo('Qualquer dia do período', h('input', { type: 'date', class: 'campo', value: I.data, onchange: function (e) { I.data = e.target.value; I.dados = null; pintar(); } })),
      h('div', { class: 'acoes' },
        h('button', { class: 'btn', disabled: I.carregando, onclick: gerarImpressao }, ic('nota'), I.carregando ? 'Buscando…' : 'Gerar ficha'),
        I.dados ? h('button', { class: 'btn tonal', onclick: function () { window.print(); } }, ic('imprimir'), 'Imprimir / PDF') : null));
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
      if (!L || !L.aloj) { dialogo('Sem data', 'Esse lote ainda não tem data de alojamento.'); return; }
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
    } catch (e) { dialogo('Não consegui buscar os dados', String(e.message || e) + '. Precisa de internet para gerar a ficha.'); }
    I.carregando = false; pintar();
  }

  function semanalFolha(u, D) {
    var un = S.boot.unidades.filter(function (x) { return x.id === u; })[0] || {};
    return CL.semanaDaFicha(un.semanalInicio || SEMANAL_PADRAO, D) || { s: 1, inicioFolha: CL.mondayOf(D), fimFolha: CL.addDays(CL.mondayOf(D), 62) };
  }

  /* Monta as folhas no mesmo modelo das fichas do Word */
  function montarImpressao() {
    var I = S.imp, est = I.dados.est, u = I.u, un = S.boot.unidades.filter(function (x) { return x.id === u; })[0];
    var UK = u, AVN = '';
    var vv = function (f, r, i) { return est[CL.chave(UK, f, r, i)] || null; };
    var sinal = function (v) { return !v ? '' : CL.naoFeito(v.v) ? 'X' : CL.naoSeAplica(v.v) ? 'N/A' : CL.marcado(v.v) ? '✓' : ''; };
    var marca = function (f, r, i) { return sinal(vv(f, r, i)); };
    /* tarefas não feitas, com o motivo (vão no quadro de ocorrências da folha) */
    var motivoEst = function (f, r, i) {
      var fim = '|' + f + '|' + r + '|' + i + '#m', m = null;
      Object.keys(est).forEach(function (k) { if (k.slice(-fim.length) === fim && est[k].v && (!m || est[k].t > m.t)) m = est[k]; });
      return m ? m.v : '';
    };
    function naoFeitos(f, refs, rots, idsDe, prefixo) {
      var out = [];
      refs.forEach(function (r, k) {
        if (r === null || r === undefined) return;
        var ids = idsDe(r); if (!ids.length) return;
        itensDa(f).forEach(function (x) {
          if (x.tipo !== 'check') return;
          if (!ids.some(function (id) { var v = est[CL.chave(id, f, r, x.id)]; return v && CL.naoFeito(v.v); })) return;
          var m = motivoEst(f, r, x.id);
          out.push(h('div', null, h('b', null, rots[k] + ': '), 'Não feito' + (prefixo || '') + ' — ' + x.texto + (m ? '. Motivo: ' + m : '')));
        });
      });
      return out;
    }
    /* visitas registradas na semana (card Visitas do app): vão no mesmo quadro das ocorrências, para a folha caber numa página */
    function linhasVisitas(ds) {
      var linhas = [];
      ds.forEach(function (d, k) {
        var pre = u + '|visitas|' + d + '|', vs = [];
        Object.keys(est).forEach(function (key) {
          if (key.indexOf(pre) !== 0) return; var x = null;
          try { x = est[key].v && est[key].v !== '0' ? JSON.parse(est[key].v) : null; } catch (e) { x = null; }
          if (x) vs.push(x);
        });
        vs.sort(function (a, b) { return String(a.e) < String(b.e) ? -1 : 1; }).forEach(function (x) {
          linhas.push(h('div', null, h('b', null, DIAS[k] + ' ' + CL.br(d).slice(0, 5) + ': '), 'Visita — ' + x.n + ' · ' + (x.m ? x.m + ' · ' : '') + [].concat(x.a || []).join(', ') + ' · ' + x.e + ' às ' + x.s));
        });
      });
      return linhas;
    }
    /* veículos registrados na semana, no mesmo quadro */
    function linhasVeiculos(ds) {
      var linhas = [];
      ds.forEach(function (d, k) {
        var pre = u + '|veiculos|' + d + '|';
        Object.keys(est).filter(function (key) { return key.indexOf(pre) === 0 && est[key].v && est[key].v !== '0'; }).map(function (key) { try { return JSON.parse(est[key].v); } catch (e) { return null; } })
          .filter(Boolean).sort(function (a, b) { return a.e < b.e ? -1 : 1; }).forEach(function (x) {
            linhas.push(h('div', null, h('b', null, DIAS[k] + ' ' + CL.br(d).slice(0, 5) + ': '), 'Veículo — ' + x.p + ' · ' + (x.m ? x.m + ' · ' : '') + [].concat(x.a || []).join(', ') + ' · ' + x.e + ' às ' + x.s));
          });
      });
      return linhas;
    }
    /* faltas de energia registradas na semana, no mesmo quadro */
    function linhasEnergia(ds) {
      var linhas = [];
      ds.forEach(function (d, k) {
        var pre = u + '|energia|' + d + '|';
        Object.keys(est).filter(function (key) { return key.indexOf(pre) === 0 && est[key].v && est[key].v !== '0'; }).map(function (key) { try { return JSON.parse(est[key].v); } catch (e) { return null; } })
          .filter(Boolean).sort(function (a, b) { return a.c < b.c ? -1 : 1; }).forEach(function (x) {
            linhas.push(h('div', null, h('b', null, DIAS[k] + ' ' + CL.br(d).slice(0, 5) + ': '), 'Falta de energia — caiu ' + x.c + ', voltou ' + x.v + (x.v < x.c ? ' (dia seguinte)' : '') + (x.p ? ' · protocolo ' + x.p : '')));
          });
      });
      return linhas;
    }
    function quadroNaoFeitos(linhas) { return linhas.length ? h('div', { class: 'pocorr' }, h('b', null, 'TAREFAS NÃO FEITAS'), linhas) : null; }
    var out = [];
    function quem(fichas) {
      var n = {};
      Object.keys(est).forEach(function (k) { var p = k.split('|'); if (fichas.indexOf(p[1]) >= 0 && p[1] !== 'conferido' && est[k].s !== 'correcao') n[primeiroNome(est[k].por)] = 1; });
      return Object.keys(n).join(', ');
    }
    function cab(titulo, subt, lote, periodo, fichas) {
      return [h('div', { class: 'ptit' }, titulo), subt ? h('div', { class: 'psubt' }, subt) : null, h('hr', { class: 'pregra' }),
        h('table', { class: 'pcab' }, h('tr', null,
          h('td', null, 'Funcionário(a): ', h('span', null, quem(fichas))),
          h('td', null, 'Núcleo: ', h('span', null, un.nome.replace(/^Núcleo /, '') + (AVN ? ' · ' + AVN : ''))),
          h('td', null, 'Lote nº: ', h('span', null, lote || '—')),
          h('td', null, 'Dia: ', h('span', null, periodo || ''))))];
    }
    function assin(rotEsq, rotDir) {
      return h('div', { class: 'passin' }, h('div', null, h('small', null, rotEsq || ''), 'Assinatura do(a) funcionário(a)'), h('div', null, h('small', null, rotDir || ''), 'Conferido pelo responsável'));
    }
    function tabelaDias(f, cols, rot, extras, celula) {
      var itens = itensDa(f).filter(function (x) { return x.tipo === 'check'; }), secao = null;
      var secoes = itens.reduce(function (a, x) { if (a.indexOf(x.secao) < 0) a.push(x.secao); return a; }, []);
      var t = h('table', { class: 'ptab' }, h('tr', null, h('th', null, 'Tarefa'), cols.map(function (c, k) { return h('th', { class: 'c' }, rot[k]); })));
      itens.forEach(function (x) {
        var cel = cols.map(function (c) { return c === null ? '—' : celula ? celula(f, c, x) : marca(f, c, x.id); });
        if (x.dias && cel.every(function (c) { return c === '—'; })) return;   // tarefa de dias do lote que não cai nesta semana
        if (secoes.length > 1 && x.secao !== secao) { secao = x.secao; t.appendChild(h('tr', { class: 'psec' }, h('td', { colspan: cols.length + 1 }, secao))); }
        t.appendChild(h('tr', null, h('td', null, x.texto), cel.map(function (c) { return h('td', { class: 'c' }, c); })));
      });
      (extras || []).forEach(function (tr) { t.appendChild(tr); });
      return t;
    }
    function linhaPor(rotulo, f, cols, i) {
      return h('tr', { class: 'pass' }, h('td', null, rotulo), cols.map(function (c) {
        var v = c && vv(f, c, i); return h('td', { class: 'c' }, v && CL.marcado(v.v) ? [primeiroNome(v.por), h('br'), hora(v.t)] : '');
      }));
    }
    function listaLote(f, ref, titulo) {
      var t = h('table', { class: 'ptab' }, h('tr', null, h('th', { class: 'c' }, '✓'), h('th', null, titulo), h('th', { class: 'c', style: 'width:62px' }, 'Quando'), h('th', { class: 'c', style: 'width:56px' }, 'Quem')));
      itensDa(f).forEach(function (x) {
        var v = vv(f, ref, x.id);
        if (x.tipo === 'aviso') return t.appendChild(h('tr', null, h('td', { colspan: 4, class: 'paviso' }, x.texto)));
        if (x.tipo !== 'check') return;
        var ok = v && CL.respondido(v.v);
        t.appendChild(h('tr', null, h('td', { class: 'c' }, v && opcaoNao(f, x) && CL.naoSeAplica(v.v) ? 'Não' : sinal(v)), h('td', null, x.texto), h('td', { class: 'c', style: 'font-size:7pt;font-weight:400;color:#000' }, ok ? dataHora(v.t) : ''), h('td', { class: 'c', style: 'font-size:7pt;font-weight:400;color:#000' }, ok ? primeiroNome(v.por) : '')));
      });
      return t;
    }
    function conferente(chaves) {
      var c = null; chaves.forEach(function (k) { var v = est[CL.chave(UK, 'conferido', k, 'ok')]; if (v && CL.marcado(v.v) && (!c || v.t > c.t)) c = v; });
      return c ? c.por + ' · ' + dataHora(c.t) : '';
    }
    function textos(f, refs, rots, titulo, min, extra) {
      var linhas = [];
      itensDa(f).filter(function (x) { return x.tipo === 'texto'; }).forEach(function (x) {
        refs.forEach(function (r, k) { var v = vv(f, r, x.id); if (v && v.v) linhas.push(h('div', null, h('b', null, rots[k] + ': '), v.v)); });
      });
      linhas = linhas.concat(extra || []);
      while (linhas.length < (min || 4)) linhas.push(h('div', null, ''));
      return h('div', { class: 'pocorr' }, h('b', null, titulo), linhas);
    }

    function porAviario(f, d, x) {
      var avs = avsAtivos(un, f, d).filter(function (av) { return noPeriodo(av.id, d, x); }); if (!avs.length) return '—';
      var vs = avs.map(function (av) { return est[CL.chave(av.id, f, d, x.id)]; });
      if (opcaoNao(f, x) && vs.every(function (v) { return v && CL.naoSeAplica(v.v); })) return 'Não';   // não entrou veículo / não visitaram / não faltou energia
      return celulaVarios(vs, avs.map(function (av) { return (av.nome || '').replace(/\D/g, ''); }));
    }
    /* uma célula para vários aviários/fornos: ✓ todos feitos · N/A · X todos não feitos · senão "1 X2" (feito no 1, não feito no 2) */
    function celulaVarios(vs, nums) {
      if (vs.every(function (v) { return v && CL.naoSeAplica(v.v); })) return 'N/A';
      if (vs.every(function (v) { return v && CL.naoFeito(v.v); })) return 'X';
      if (vs.every(function (v) { return v && CL.marcado(v.v); })) return '✓';
      return vs.map(function (v, i) { return v && CL.naoFeito(v.v) ? 'X' + nums[i] : v && CL.marcado(v.v) ? nums[i] : ''; }).filter(Boolean).join(' ');
    }
    var usaNa = algumNa() || Object.keys(est).some(function (k) { var p = k.split('|'); return CL.naoSeAplica(est[k].v) && !temOpcao(p[1], p[3]); });
    var usaNao = Object.keys(est).some(function (k) { var p = k.split('|'); return CL.naoSeAplica(est[k].v) && temOpcao(p[1], p[3]); });
    var legenda = '✓ = feito nos dois aviários · 1 ou 2 = feito só no aviário 1 ou 2' + (usaNa ? ' · N/A = não se aplica no dia' : '') + (usaNao ? ' · Não = não aconteceu no dia' : '') + ' · X = não feito';
    if (I.tipo === 'semana') {
      var seg = I.dados.q.de, ds = [], rot = [];
      for (var k = 0; k < 7; k++) { ds.push(CL.addDays(seg, k)); rot.push(DIAS[k]); }
      var periodo = CL.br(seg) + ' até ' + CL.br(ds[6]);
      var avsI = aviariosDe(un), lotesSem = {};
      avsI.forEach(function (av) { ds.forEach(function (d) { var f = CL.fases(S.boot.lotes, av.id, d); if (f.alojado) lotesSem[f.alojado.lote] = 1; }); });
      var concl = ds.map(function (d) { var a = vv('assinatura', d, 'ok'); if (!a || !CL.marcado(a.v)) return ''; var q = quemFezDia([est], u, d); return q.nomes.length ? q.nomes.join(', ') : primeiroNome(a.por); }).filter(Boolean);
      out.push(h('section', { class: 'pfolha' }, cab('FICHA DIÁRIA — MARCAR TODO DIA', legenda, Object.keys(lotesSem).join(' e '), periodo, ['diaria', 'assinatura']),
        tabelaDias('diaria', ds, rot, [linhaPor('Dia concluído', 'assinatura', ds, 'ok')], porAviario),
        textos('diaria', ds, ds.map(function (d, i) { return DIAS[i] + ' ' + CL.br(d).slice(0, 5); }), 'OCORRÊNCIAS, NÃO CONFORMIDADES E VISITAS DA SEMANA', 3,
          naoFeitos('diaria', ds, ds.map(function (d, i) { return DIAS[i] + ' ' + CL.br(d).slice(0, 5); }), function (d) { return avsAtivos(un, 'diaria', d).map(function (av) { return av.id; }); })
            .concat(naoFeitos('alojamento', ds, ds.map(function (d, i) { return DIAS[i] + ' ' + CL.br(d).slice(0, 5); }), function (d) { return avsAtivos(un, 'alojamento', d).map(function (av) { return av.id; }); }, ' (alojamento)'))
            .concat(linhasVisitas(ds), linhasVeiculos(ds), linhasEnergia(ds))),
        assin(Array.from(new Set(concl.join(', ').split(', '))).filter(Boolean).join(', '), conferente(ds.map(function (d) { return 'diaria@' + d; })))));
      var colsA = ds.map(function (d) { return avsAtivos(un, 'alojamento', d).length ? d : null; });
      if (colsA.some(Boolean)) out.push(h('section', { class: 'pfolha' }, cab('FICHA DIÁRIA — MARCAR TODO DIA DURANTE O ALOJAMENTO', legenda, Object.keys(lotesSem).join(' e '), periodo, ['alojamento']),
        tabelaDias('alojamento', colsA, rot, null, porAviario), assin(quem(['alojamento']), conferente(ds.map(function (d) { return 'alojamento@' + d; })))));
    } else if (I.tipo === 'semanal') {
      var sf = semanalFolha(u, I.data), ms = [], rs = [];
      for (var w = 0; w < 9; w++) { ms.push(CL.addDays(sf.inicioFolha, w * 7)); rs.push('S' + (w + 1)); }
      out.push(h('section', { class: 'pfolha' }, cab('TESTE DE MOTORES — MARCAR UMA VEZ POR SEMANA', 'Uma coluna por semana do lote. Uma folha cobre o lote inteiro.', '', CL.br(CL.addDays(ms[0], 2)) + ' até ' + CL.br(CL.addDays(ms[8], 2)), ['semanal']),
        tabelaDias('semanal', ms, rs, [h('tr', { class: 'pass' }, h('td', null, 'Quarta-feira'), ms.map(function (m) { return h('td', { class: 'c' }, CL.br(CL.addDays(m, 2)).slice(0, 5)); }))]),
        itensDa('semanal').filter(function (x) { return x.tipo === 'aviso'; }).map(function (x) { return h('div', { class: 'paviso' }, x.texto); }),
        quadroNaoFeitos(naoFeitos('semanal', ms, rs, function () { return [UK]; })),
        assin(quem(['semanal']), conferente(ms.map(function (m) { return 'semanal@' + m; })))));
    } else if (I.tipo === 'forno') {
      AVN = I.av.split(':')[1] || '';
      var celF = function (f, ref, x) {
        return celulaVarios(FORNOS.map(function (F) { return est[CL.chave(I.av + ':' + F, f, ref, x.id)]; }), FORNOS.map(function (F) { return F.slice(1); }));
      };
      var listaF = function (f, ref, titulo) {
        var t = h('table', { class: 'ptab' }, h('tr', null, h('th', { class: 'c' }, '✓'), h('th', null, titulo), h('th', { class: 'c', style: 'width:62px' }, 'Quando'), h('th', { class: 'c', style: 'width:56px' }, 'Quem')));
        itensDa(f).forEach(function (x) {
          if (x.tipo !== 'check') return;
          var ult = null; FORNOS.forEach(function (F) { var v = est[CL.chave(I.av + ':' + F, f, ref, x.id)]; if (v && CL.respondido(v.v) && (!ult || v.t > ult.t)) ult = v; });
          t.appendChild(h('tr', null, h('td', { class: 'c' }, celF(f, ref, x)), h('td', null, x.texto), h('td', { class: 'c', style: 'font-size:7pt;font-weight:400;color:#000' }, ult ? dataHora(ult.t) : ''), h('td', { class: 'c', style: 'font-size:7pt;font-weight:400;color:#000' }, ult ? primeiroNome(ult.por) : '')));
        });
        return t;
      };
      var L = I.dados.lote, dd = [], rr = [], idsF = function () { return FORNOS.map(function (F) { return I.av + ':' + F; }); };
      for (var d = I.dados.q.de; d <= I.dados.q.ate; d = CL.addDays(d, 1)) { dd.push(d); rr.push(DIAS[CL.weekday(d)].toUpperCase()); }
      out.push(h('section', { class: 'pfolha largo' }, cab('FICHA DO FORNO — FASE DE AQUECIMENTO', 'Usar apenas enquanto o forno estiver em operação.', L.lote, CL.br(dd[0]) + ' até ' + CL.br(dd[dd.length - 1]), ['forno_inicio', 'forno', 'forno_fim']),
        itensDa('forno_inicio').filter(function (x) { return x.tipo === 'aviso'; }).map(function (x) { return h('div', { class: 'paviso' }, x.texto); }),
        h('div', { class: 'psubt' }, '✓ = feito nos dois fornos · 1 ou 2 = feito só no forno 1 ou 2 · X = não feito'),
        h('div', { class: 'ptit', style: 'font-size:9pt;text-align:left;margin-top:8px' }, 'INÍCIO DO AQUECIMENTO'), listaF('forno_inicio', L.lote, 'Tarefa'),
        h('div', { class: 'ptit', style: 'font-size:9pt;text-align:left' }, 'CONTROLE DIÁRIO DO AQUECIMENTO'),
        tabelaDias('forno', dd, rr, [h('tr', { class: 'pass' }, h('td', null, 'Data'), dd.map(function (x) { return h('td', { class: 'c' }, CL.br(x).slice(0, 5)); }))], celF),
        h('div', { class: 'ptit', style: 'font-size:9pt;text-align:left' }, 'AO TERMINAR O AQUECIMENTO'), listaF('forno_fim', L.lote, 'Tarefa'),
        quadroNaoFeitos(naoFeitos('forno_inicio', [L.lote], ['Início'], idsF).concat(naoFeitos('forno', dd, dd.map(function (x) { return CL.br(x).slice(0, 5); }), idsF), naoFeitos('forno_fim', [L.lote], ['Fim'], idsF))),
        assin(quem(['forno_inicio', 'forno', 'forno_fim']), conferente(['forno_inicio@' + L.lote, 'forno_fim@' + L.lote].concat(dd.map(function (x) { return 'forno@' + x; }))))));
    } else if (I.tipo === 'lote') {
      UK = I.av; AVN = I.av.split(':')[1] || '';
      out.push(h('section', { class: 'pfolha' }, cab('FICHA DE PREPARAÇÃO PARA O ALOJAMENTO', 'Uma vez por lote, antes da chegada dos pintinhos.', I.lote, '', ['preparacao']),
        listaLote('preparacao', I.lote, 'PREPARAÇÃO PARA O ALOJAMENTO'), textos('preparacao', [I.lote], ['Pendência'], 'OCORRÊNCIAS / PENDÊNCIAS', 4, naoFeitos('preparacao', [I.lote], ['Preparação'], function () { return [UK]; })),
        assin(quem(['preparacao']), conferente(['preparacao@' + I.lote]))));
      out.push(h('section', { class: 'pfolha' }, cab('FICHA DE APANHA / ABATE E VAZIO SANITÁRIO', 'Uma vez por lote, ao final.', I.lote, '', ['apanha', 'vazio']),
        listaLote('apanha', I.lote, 'APANHA E ABATE (retirada das aves)'), listaLote('vazio', I.lote, 'VAZIO SANITÁRIO (entre lotes)'),
        textos('vazio', [I.lote], ['Registro'], 'OCORRÊNCIAS / QUEBRAS E DANOS', 4, naoFeitos('apanha', [I.lote], ['Apanha'], function () { return [UK]; }).concat(naoFeitos('vazio', [I.lote], ['Vazio'], function () { return [UK]; }))),
        assin(quem(['apanha', 'vazio']), conferente(['apanha@' + I.lote, 'vazio@' + I.lote]))));
    } else if (I.tipo === 'racao') {
      var refs = {}; Object.keys(est).forEach(function (k) { var p = k.split('|'); if (p[1] === 'racao') refs[p[2]] = 1; });
      var lista = Object.keys(refs).sort(function (a, b) { return parseInt(a.split('#')[1], 36) - parseInt(b.split('#')[1], 36); });
      for (var g = 0; g < Math.max(1, lista.length); g += 8) {
        var grupo = lista.slice(g, g + 8), cols = []; for (var c = 0; c < 8; c++) cols.push(grupo[c] || null);
        var t = h('table', { class: 'ptab' }, h('tr', null, h('th', null, 'Entrega →'), cols.map(function (r, k) { return h('th', { class: 'c' }, String(g + k + 1)); })));
        itensDa('racao').forEach(function (x) {
          if (x.tipo === 'texto') return;
          if (x.tipo === 'aviso') return t.appendChild(h('tr', null, h('td', { colspan: 9, class: 'paviso' }, x.texto)));
          t.appendChild(h('tr', null, h('td', null, x.texto), cols.map(function (r) {
            var v = r && vv('racao', r, x.id); if (!v) return h('td', { class: 'c' }, '');
            return h('td', { class: 'c', style: x.tipo === 'check' ? null : 'font-size:7pt;font-weight:400;color:#000' }, x.tipo === 'check' ? sinal(v) : x.tipo === 'data' ? CL.br(v.v).slice(0, 5) : v.v);
          })));
        });
        out.push(h('section', { class: 'pfolha' }, cab('FICHA DE RECEBIMENTO DE RAÇÃO', 'Uma coluna por entrega. Preencher no momento da descarga.', I.lote, '', ['racao']), t,
          textos('racao', grupo, grupo.map(function (r, k) { return 'Entrega ' + (g + k + 1); }), 'OCORRÊNCIAS NO RECEBIMENTO', 4, naoFeitos('racao', grupo, grupo.map(function (r, k) { return 'Entrega ' + (g + k + 1); }), function () { return [UK]; })),
          assin(quem(['racao']), conferente(grupo.map(function (r) { return 'racao@' + r; })))));
      }
    }
    out.push(h('p', { class: 'prodape' }, 'Gerado pelo app em ' + dataHora(Date.now()) + '. ✓ = feito · ' + (usaNa ? 'N/A = não se aplica · ' : '') + 'X = não feito (marcado pelo granjeiro no celular).'));
    return out;
  }

  /* ---------- início ---------- */
  function apiValida(a) {
    a = String(a || '');
    if (/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]{20,}\/exec$/.test(a)) return true;
    return /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && /^http:\/\/(localhost|127\.0\.0\.1):\d+\/exec$/.test(a);   // só nos testes
  }
  /* Só a planilha dos aviários: o endereço do link precisa bater com a impressão digital abaixo (SHA-256 do id da
     implantação). Link falso apontando para outro script do Google é recusado. Implantação nova = trocar aqui. */
  var SERVIDORES = ['df93b2898c4cde78b44c09daf5e18ae4bb400ff8674a290efea362685287aad4'];
  async function apiConfiavel(a) {
    if (!apiValida(a)) return false;
    if (/^http:/.test(a)) return true;                                      // só nos testes (localhost)
    try {
      var id = a.split('/')[5], b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(id));
      var hex = Array.prototype.map.call(new Uint8Array(b), function (x) { return ('0' + x.toString(16)).slice(-2); }).join('');
      return SERVIDORES.indexOf(hex) >= 0;
    } catch (e) { return false; }
  }
  async function entrarCom(codigo, api) {
    codigo = String(codigo || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 20);
    if (!codigo) return;
    if (api && !(await apiConfiavel(api))) {                                // link falso: não muda nada no celular
      dialogo('Link não reconhecido', 'Este link não é da planilha dos aviários e foi ignorado. Use só o link que o responsável mandou pelo WhatsApp. Se recebeu este link de alguém, avise o responsável.');
      await carregar(); pintar(); return;
    }
    var cfg = await Core.get('cfg');
    if (cfg && cfg.c !== codigo) {
      var pend = (await Core.fila()).length;
      if (pend) { try { await Core.sincronizar(false); } catch (e) {} pend = (await Core.fila()).length; }
      if (pend && !(await confirmar('Marcações não enviadas', 'Este celular tem ' + pend + ' marcação(ões) do código anterior (' + cfg.c + ') que ainda não chegaram na planilha. Se entrar com o novo código agora, elas se perdem. Conecte na internet e abra o app antes, ou toque em Entrar mesmo assim.', 'Entrar mesmo assim'))) {
        await carregar(); pintar(); return;
      }
      await Core.limpar(); cfg = null;
    }
    /* só aceita o endereço da planilha no Google (link malicioso não consegue desviar as marcações para outro servidor) */
    var guardado = null; try { guardado = localStorage.getItem('checklist-api'); } catch (e) {}
    var cands = [api, cfg && cfg.api, guardado, API_URL];
    api = null;
    for (var k = 0; k < cands.length && !api; k++) if (await apiConfiavel(cands[k])) api = cands[k];
    if (!api) {
      dialogo('Abra o link do WhatsApp', 'Para entrar pela primeira vez neste celular, abra o link que você recebeu pelo WhatsApp (ele já traz o seu código).');
      await carregar(); pintar(); return;
    }
    try { localStorage.setItem('checklist-api', api); } catch (e) {}
    await Core.put('cfg', { c: codigo, api: api, dev: (cfg && cfg.dev) || uuid() });
    await carregar(); pintar();
    await enviar(true);
  }

  function versaoPagina() { var m = document.querySelector('meta[name="versao-pagina"]'); return m ? m.getAttribute('content') : ''; }
  async function iniciar() {
    /* página (index.html) e programa (app.js) de versões diferentes — acontece logo depois de publicar, enquanto o
       GitHub ainda entrega cópia antiga de um dos arquivos: recarrega uma vez para pegar os dois novos */
    if (versaoPagina() !== VERSAO && navigator.onLine) {
      var tent = Number(sessionStorage.getItem('recarregouVersao') || 0);
      if (tent < 2) { sessionStorage.setItem('recarregouVersao', tent + 1); setTimeout(function () { location.reload(); }, tent ? 4000 : 300); return; }
    } else sessionStorage.removeItem('recarregouVersao');
    var hs = new URLSearchParams(location.hash.slice(1));
    /* iPhone: o app aberto pelo ícone não enxerga o que o Safari guardou. Sem o manifest e com o link no endereço,
       "Adicionar à Tela de Início" guarda o link inteiro no ícone, e o app já abre com o acesso da pessoa. */
    var iosNoSafari = iOS() && !instalado();
    if (iosNoSafari) { var lm = document.querySelector('link[rel="manifest"]'); if (lm) lm.remove(); }
    if (hs.get('c')) {
      if (!iosNoSafari) history.replaceState(null, '', location.pathname);
      await entrarCom(hs.get('c').trim().toUpperCase(), hs.get('api'));
    } else {
      await carregar(); pintar();
      if (S.cfg) enviar(true);
    }
    S.ficha = null; history.replaceState({ nav: 1, aba: S.aba, ficha: null }, '');
    window.addEventListener('online', function () { enviar(!S.boot); });   // ainda não carregou nenhuma vez: carrega tudo
    /* abriu outro link (#c=…) com o app já aberto */
    window.addEventListener('hashchange', async function () {
      var h2 = new URLSearchParams(location.hash.slice(1));
      if (!h2.get('c')) return;
      history.replaceState(null, '', location.pathname);
      await entrarCom(h2.get('c').trim().toUpperCase(), h2.get('api'));
      S.ficha = null; history.replaceState({ nav: 1, aba: S.aba, ficha: null }, '');
    });
    window.addEventListener('offline', function () { pintarStatus(); pintarFaixas(); });
    window.addEventListener('scroll', function () { document.getElementById('appbar').classList.toggle('rolou', window.scrollY > 4); }, { passive: true });
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') enviar(true); });
    document.addEventListener('focusout', function () { setTimeout(function () { if (S.renderPendente) pintar(); }, 50); });
    setInterval(function () {
      if (document.visibilityState !== 'visible') return;
      if (S.diaAuto && S.dia !== hoje()) { S.dia = hoje(); pintar(); }
      if (S.cfg && !S.boot) enviar(true);           // primeira carga falhou: tenta de novo sozinho
      else if (gestor() || S.filaN) enviar(false);
    }, 60000);
    if ('serviceWorker' in navigator) {
      var tinha = !!navigator.serviceWorker.controller, versaoNova = false;
      navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(function (r) {
        if (!r) return;
        S.buscarVersao = function () { r.update().catch(function () {}); };
        document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') r.update().catch(function () {}); });
      }).catch(function () {});
      /* versão nova pronta no celular: recarrega só na tela inicial, sem nada aberto nem sendo digitado */
      var trocar = function () {
        if (!versaoNova || S.ficha || S.visitaForm || S.energiaForm || S.veiculoForm || document.querySelector('#dialogo .dialogo') || /^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName || '')) return;
        versaoNova = false; location.reload();
      };
      S.trocarVersao = trocar;   // também ao voltar para a tela inicial
      navigator.serviceWorker.addEventListener('controllerchange', function () { if (tinha) { versaoNova = true; trocar(); } tinha = true; });
      document.addEventListener('visibilitychange', trocar);
      navigator.serviceWorker.addEventListener('message', async function (e) { if (e.data === 'atualizado') { await carregar(); pintar(); } });
    }
    window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); S.instalar = e; mostrarInstalar(); });
    mostrarInstalar();
    document.getElementById('sair').addEventListener('click', function () {
      if (travadoPorMotivo()) return;
      dialogo('Trocar de código?', S.filaN ? 'Ainda há ' + S.filaN + ' marcação(ões) sem enviar — elas serão perdidas.' : 'Este celular vai sair do código atual.', null, 'Trocar', async function () {
        await Core.limpar(); gravarPend(null); location.hash = ''; location.reload();
      });
    });
  }

  function instalado() { return window.matchMedia('(display-mode: standalone)').matches || !!navigator.standalone; }
  function iOS() { return /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1); }
  function mostrarInstalar() {
    var el = document.getElementById('instalar');
    el.textContent = '';
    if (instalado() || !S.cfg) return;
    if (S.instalar) el.appendChild(h('button', { class: 'btn tonal', onclick: function () { S.instalar.prompt(); S.instalar = null; mostrarInstalar(); } }, ic('baixar'), 'Instalar o app neste celular'));
    else if (iOS()) el.appendChild(h('p', { class: 'apoio' }, 'Para instalar: toque em Compartilhar e em "Adicionar à Tela de Início".'));
    else el.appendChild(h('p', { class: 'apoio' }, 'Dica: no menu do navegador, toque em "Adicionar à tela inicial" para usar sem internet.'));
  }

  iniciar();
})();
