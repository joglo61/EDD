/* ============ Navegación ============ */
function corteOf(id){
  const u = UNITS.find(x => x.id === id); if (u) return u.corte || 1;
  if (['resumen', 'p1', 'p2'].includes(id)) return 1;
  if (['resumen2', 'q1', 'q2'].includes(id)) return 2;
  const c = CODE.P.find(x => x.id === id); if (c) return c.corte || 1;
  return null;
}
function renderNav(){
  const cur = location.hash.slice(1) || 'inicio';
  const found = corteOf(cur);
  if (found) store.set('edd-corte', found);
  const cc = (cur === 'inicio' || cur === 'curso') ? null : (found || store.get('edd-corte', 1));
  const link = (id, num, kick, label, badge) => `<a href="#${id}" class="${cur === id ? 'on' : ''}"${cur === id ? ' aria-current="page"' : ''}><span class="num">${num}</span><span class="nlbl"><span class="kick">${kick}</span><span class="ttl">${label}</span></span>${badge || ''}</a>`;
  const sw = `<div class="cutsw" role="group" aria-label="Corte">${[1, 2].map(c => `<a href="#${cutUnits(c)[0].id}" class="${cc === c ? 'on' : ''}"${cc === c ? ' aria-current="true"' : ''}><b>${c === 1 ? 'Primer' : 'Segundo'} corte</b><small>Unidades ${CUT[c].range}</small></a>`).join('')}</div>`;
  const cutLinks = c => cutUnits(c).map(u => link(u.id, u.num, 'Unidad ' + u.num, u.short, scoreBadge(u.id))).join('') +
    '<div class="sep"></div>' +
    link(CUT[c].hash, 'Σ', 'Simulacro', 'Resumen y simulacro', scoreBadge(CUT[c].fin)) +
    link(c === 1 ? 'p1' : 'q1', 'N1', 'Nivel 1', '¿Qué imprime? Opciones', scoreBadge(c === 1 ? 'p1' : 'q1')) +
    link(c === 1 ? 'p2' : 'q2', 'N2', 'Nivel 2', 'Respuesta abierta', scoreBadge(c === 1 ? 'p2' : 'q2'));
  document.getElementById('nav').innerHTML = link('inicio', '~', 'Inicio', 'Elegir corte', '<span></span>') + link('curso', 'Σ', 'Todo el curso', 'Resumen del curso', '<span></span>') + sw +
    (cc ? '<div class="grp">' + (cc === 1 ? 'Primer' : 'Segundo') + ' corte</div>' + cutLinks(cc) : '') +
    '<div class="sep"></div><div class="grp">Práctica</div>' +
    link('practica', 'P', 'Parciales', 'Ejercicios de parciales', '<span></span>') +
    link('codigo', '{}', 'Código', 'Punto de código', '<span></span>') +
    link('parcial', 'MP', 'Examen', 'Modo parcial', '<span></span>') +
    link('arboles', 'Á', 'Diseñador', 'Árboles binarios', '<span></span>');
  const ids = [...UNITS.map(u => u.id), 'final', 'final2', 'p1', 'p2', 'q1', 'q2'];
  const passed = ids.filter(id => best(id) >= 80).length;
  document.getElementById('progTxt').textContent = `${passed} de ${ids.length} pruebas aprobadas`;
  document.getElementById('meter').innerHTML = ids.map(id => `<span class="${best(id) >= 80 ? 'on' : ''}"></span>`).join('');
}
let LASTID = '';
function route(){
  if (PTIMER){ clearInterval(PTIMER); PTIMER = null; }
  let id = location.hash.slice(1) || 'inicio';
  if (id === 'quiz'){ const q = document.getElementById('quiz'); if (q){ q.scrollIntoView({behavior:'smooth'}); history.replaceState(null, '', '#' + (LASTID || 'resumen')); return; } id = 'resumen'; }
  const v = document.getElementById('view');
  const u = UNITS.find(x => x.id === id);
  if (u){
    v.innerHTML = `<div class="page">` + chips(`<p class="kicker">Unidad ${u.num} · ${u.corte === 1 ? 'Primer' : 'Segundo'} corte</p>${arrTitle(u.title)}<p class="lead">${u.lead}</p>${KEY}${u.body()}`) + linesHTML(u) + `<section class="quiz" id="quiz"></section><section class="reto" id="retoBox"></section><p class="foot">Guía basada en el material de clase de Estructuras de Datos, unidad ${u.num}.</p></div>`;
    renderQuiz(unitQuiz(u), false);
    const rc = CODE.P.find(c => c.unit === u.id);
    if (rc) renderCode(rc, document.getElementById('retoBox')); else document.getElementById('retoBox').remove();
    if (u.id === 'u03') initDyn();
    if (u.id === 'u04') initSort();
    if (u.id === 'u05') initQS();
    if (u.id === 'u06') initHeap();
    initExamples(u.id);
  } else if (id === 'resumen'){
    v.innerHTML = `<div class="page">` + chips(SUMMARY()) + `<section class="quiz" id="quiz"></section></div>`;
    renderQuiz(examQuiz(), true);
  } else if (id === 'resumen2'){
    v.innerHTML = `<div class="page">` + chips(SUMMARY2()) + `<section class="quiz" id="quiz"></section></div>`;
    renderQuiz(examQuiz(2), true);
  } else if (id === 'curso'){
    v.innerHTML = `<div class="page">` + chips(CURSO()) + `</div>`;
  } else if (id === 'practica'){
    v.innerHTML = `<div class="page">` + chips(PRACTICA()) + `</div>`;
  } else if (id === 'arboles'){
    v.innerHTML = `<div class="page">` + chips(ARBOLES()) + `</div>`;
    initTrees();
  } else if (id === 'codigo'){
    v.innerHTML = `<div class="page">` + chips(CODIGO()) + `</div>`;
  } else if (CODE.P.some(c => c.id === id)){
    renderCode(CODE.P.find(c => c.id === id));
  } else if (id === 'parcial'){
    renderParcial();
  } else if (id === 'p1'){
    renderP1();
  } else if (id === 'p2'){
    renderP2();
  } else if (id === 'q1'){
    renderP1(2);
  } else if (id === 'q2'){
    renderP2(2);
  } else {
    v.innerHTML = `<div class="page">` + chips(HOME()) + `</div>`;
  }
  LASTID = id;
  renderNav();
  window.scrollTo(0, 0);
}
(function(){
  const b = document.getElementById('themeBtn');
  const root = document.documentElement;
  const moon = '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>';
  const sun = '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>';
  const paint = () => { const light = root.dataset.theme === 'light'; b.querySelector('svg').innerHTML = light ? moon : sun; b.setAttribute('aria-label', light ? 'Cambiar a tema oscuro' : 'Cambiar a tema claro'); document.querySelector('meta[name=theme-color]').content = light ? '#ffffff' : '#000000'; };
  b.addEventListener('click', () => { const t = root.dataset.theme === 'light' ? 'dark' : 'light'; root.dataset.theme = t; try { localStorage.setItem('edd-theme', t); } catch (e) {} paint(); });
  paint();
})();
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
