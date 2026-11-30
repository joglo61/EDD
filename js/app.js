/* ============ Navegación ============ */
function renderNav(){
  const cur = location.hash.slice(1) || 'inicio';
  const link = (id, num, label, badge) => `<a href="#${id}" class="${cur === id ? 'on' : ''}"><span class="num">${num}</span><span>${label}</span>${badge}</a>`;
  document.getElementById('nav').innerHTML = link('inicio', '—', 'Inicio', '<span></span>') +
    '<div class="sep"></div><div class="grp">Teoría</div>' +
    UNITS.map(u => link(u.id, u.num, u.short, scoreBadge(u.id))).join('') +
    link('resumen', 'Σ', 'Resumen y simulacro', scoreBadge('final')) +
    '<div class="sep"></div><div class="grp">Práctica</div>' +
    link('practica', 'P', 'Parciales', '<span></span>') +
    link('p1', 'N1', 'Nivel 1: opciones', scoreBadge('p1')) +
    link('p2', 'N2', 'Nivel 2: abierto', scoreBadge('p2')) +
    link('codigo', 'C', 'Punto de código', '<span></span>') +
    link('arboles', 'Á', 'Árboles binarios', '<span></span>');
  const ids = [...UNITS.map(u => u.id), 'final', 'p1', 'p2'];
  const passed = ids.filter(id => best(id) >= 80).length;
  document.getElementById('progTxt').textContent = `${passed} de ${ids.length} pruebas aprobadas`;
  document.getElementById('meter').innerHTML = ids.map(id => `<span class="${best(id) >= 80 ? 'on' : ''}"></span>`).join('');
}
function route(){
  let id = location.hash.slice(1) || 'inicio';
  if (id === 'quiz'){ const q = document.getElementById('quiz'); if (q){ q.scrollIntoView({behavior:'smooth'}); history.replaceState(null, '', '#resumen'); return; } id = 'resumen'; }
  const v = document.getElementById('view');
  const u = UNITS.find(x => x.id === id);
  if (u){
    v.innerHTML = `<div class="page">` + chips(`<p class="kicker">Unidad ${u.num} de 06</p>${arrTitle(u.title)}<p class="lead">${u.lead}</p>${KEY}${u.body()}`) + linesHTML(u) + `<section class="quiz" id="quiz"></section><section class="reto" id="retoBox"></section><p class="foot">Guía basada en el material de clase de Estructuras de Datos, unidad ${u.num}.</p></div>`;
    renderQuiz(unitQuiz(u), false);
    const rc = CODE.P.find(c => c.unit === u.id);
    if (rc) renderCode(rc, document.getElementById('retoBox')); else document.getElementById('retoBox').remove();
    if (u.id === 'u03') initDyn();
    if (u.id === 'u04') initSort();
    if (u.id === 'u05') initQS();
    if (u.id === 'u06') initHeap();
  } else if (id === 'resumen'){
    v.innerHTML = `<div class="page">` + chips(SUMMARY()) + `<section class="quiz" id="quiz"></section></div>`;
    renderQuiz(examQuiz(), true);
  } else if (id === 'practica'){
    v.innerHTML = `<div class="page">` + chips(PRACTICA()) + `</div>`;
  } else if (id === 'arboles'){
    v.innerHTML = `<div class="page">` + chips(ARBOLES()) + `</div>`;
    initTrees();
  } else if (id === 'codigo'){
    v.innerHTML = `<div class="page">` + chips(CODIGO()) + `</div>`;
  } else if (CODE.P.some(c => c.id === id)){
    renderCode(CODE.P.find(c => c.id === id));
  } else if (id === 'p1'){
    renderP1();
  } else if (id === 'p2'){
    renderP2();
  } else {
    v.innerHTML = `<div class="page">` + chips(HOME()) + `</div>`;
  }
  renderNav();
  window.scrollTo(0, 0);
}
(function(){
  const btn = document.getElementById('fsBtn');
  const el = document.documentElement;
  const req = el.requestFullscreen || el.webkitRequestFullscreen;
  const fsEl = () => document.fullscreenElement || document.webkitFullscreenElement;
  if (!req || document.fullscreenEnabled === false) return;
  btn.hidden = false;
  const label = () => { btn.querySelector('span').textContent = fsEl() ? 'Salir de pantalla completa' : 'Pantalla completa'; };
  btn.addEventListener('click', async () => {
    try {
      if (fsEl()) await (document.exitFullscreen || document.webkitExitFullscreen).call(document);
      else await req.call(el);
    } catch (e) {
      btn.querySelector('span').textContent = 'Usa F11 para pantalla completa';
    }
  });
  document.addEventListener('fullscreenchange', label);
  document.addEventListener('webkitfullscreenchange', label);
})();
window.addEventListener('hashchange', route);
route();
