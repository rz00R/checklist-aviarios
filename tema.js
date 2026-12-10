/* Modo noite (carrega antes da página aparecer, para não piscar) */
(function () {
  var escolha = null; try { escolha = localStorage.getItem('tema'); } catch (e) {}
  function aplicar() {
    var escuro = escolha === 'escuro';   // padrão: claro; só muda quando a pessoa toca no botão
    document.documentElement.setAttribute('data-tema', escuro ? 'escuro' : 'claro');
    var heroi = document.body && document.body.classList.contains('heroi');
    var m = document.getElementById('cor-tema'); if (m) m.setAttribute('content', heroi ? (escuro ? '#1A263D' : '#22324F') : escuro ? '#0E1320' : '#F3F5F9');
    var b = document.getElementById('tema');
    if (b) { b.setAttribute('aria-pressed', escuro ? 'true' : 'false'); b.title = escuro ? 'Modo noite ligado — tocar para modo dia' : 'Modo dia — tocar para ligar o modo noite'; }
  }
  window.aplicarTema = aplicar;
  window.trocarTema = function () {
    escolha = document.documentElement.getAttribute('data-tema') === 'escuro' ? 'claro' : 'escuro';
    try { localStorage.setItem('tema', escolha); } catch (e) {}
    aplicar();
  };
  aplicar();
  document.addEventListener('DOMContentLoaded', function () {
    aplicar();
    var b = document.getElementById('tema'); if (b) b.addEventListener('click', window.trocarTema);
  });
})();
