/* ============ Modo parcial ============
   Simulacro con condiciones de examen: preguntas y problemas al azar,
   cronómetro, sin ayudas y sin ejecutar el código hasta entregar. */
const PCFG = {min: 120, nCode: 2, nQ: 10, wCode: 35, wQ: 30};
const PKEY = 'edd-parcial', PHIST = 'edd-parcial-hist';
let PTIMER = null;

function newParcial(){
  const pool = UNITS.flatMap(u => u.quiz.map((q, i) => ({u: u.id, i})));
  const qs = shuffle(pool).slice(0, PCFG.nQ).map(x => ({...x, order: shuffle(UNITS.find(u => u.id === x.u).quiz[x.i].o.map((_, k) => k)), pick: null}));
  const codes = shuffle(CODE.P.map(c => c.id)).slice(0, PCFG.nCode).map(id => ({id, code: ''}));
  const now = Date.now();
  return {start: now, end: now + PCFG.min * 60000, qs, codes, result: null};
}
const pq = x => UNITS.find(u => u.id === x.u).quiz[x.i];
const pUnit = x => UNITS.find(u => u.id === x.u);
const nota5 = pct => (Math.round(pct * 5) / 100).toFixed(1).replace('.', ',');
const mmss = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), ss = s % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(ss).padStart(2, '0'); };
const pStmt = c => c.stmt.replace(/<p class="note">Reto que crece[\s\S]*?<\/p>/, '');

function renderParcial(){
  const v = document.getElementById('view');
  const P = store.get(PKEY, null);
  if (!P) return parcialHome(v);
  if (P.result) return parcialResult(v, P);
  if (Date.now() >= P.end) return parcialGrade(v, P, true);
  parcialExam(v, P);
}

function parcialHome(v){
  const H = store.get(PHIST, []);
  v.innerHTML = `<div class="page"><p class="kicker">Práctica</p>${arrTitle('Modo parcial')}
<p class="lead">Un simulacro con las condiciones del examen. Cada intento es distinto: todo sale al azar.</p>
<div class="pcard">
<ul class="prules">
<li><b>${PCFG.nCode} problemas de código</b> al azar entre los ${CODE.P.length} de la guía (${PCFG.wCode} % cada uno).</li>
<li><b>${PCFG.nQ} preguntas de teoría</b> al azar entre las ${UNITS.reduce((n, u) => n + u.quiz.length, 0)} de las unidades, con las opciones en otro orden (${PCFG.wQ} %).</li>
<li><b>${PCFG.min} minutos.</b> Al acabarse el tiempo se entrega solo.</li>
<li><b>Sin ayudas:</b> el editor es texto plano, sin colores ni cierre automático. No hay pistas, ni «Estoy atascado», ni ejecución del código. Escribe todo, incluida la lectura de la entrada, como en la hoja.</li>
<li>Al entregar se califica igual que los retos (60 % salida correcta, 40 % eficiencia) y ves tu nota sobre 5,0.</li>
<li>Si cierras la página, el parcial sigue corriendo y tus respuestas quedan guardadas.</li>
</ul>
<button class="primary" id="pStart">Empezar parcial</button>
</div>
${H.length ? `<h2>Tus intentos</h2><table class="phist"><thead><tr><th>Fecha</th><th>Nota</th><th>Teoría</th><th>Código</th><th>Tiempo</th></tr></thead><tbody>${H.slice().reverse().map(h => `<tr><td>${new Date(h.at).toLocaleString('es-CO', {dateStyle: 'medium', timeStyle: 'short'})}</td><td class="${h.pct >= 60 ? 'ok' : 'no'}"><b>${nota5(h.pct)}</b></td><td>${h.q}/${PCFG.nQ}</td><td>${h.codes.join(' · ')}</td><td>${h.mins} min</td></tr>`).join('')}</tbody></table>` : ''}
</div>`;
  document.getElementById('pStart').onclick = () => { store.set(PKEY, newParcial()); renderParcial(); window.scrollTo(0, 0); };
}

function parcialExam(v, P){
  const save = () => store.set(PKEY, P);
  const answered = () => P.qs.filter(x => x.pick !== null).length;
  v.innerHTML = `<div class="pbar" id="pbar"><span class="ptime" id="ptime" aria-live="off"></span><span class="pprog" id="pprog"></span><span class="pjump"><a href="#" data-to="pT">Teoría</a>${P.codes.map((_, k) => `<a href="#" data-to="pC${k}">Problema ${k + 1}</a>`).join('')}</span><button class="primary" id="pSend">Entregar</button></div>
<div class="pconfirm" id="pConf" hidden><span id="pConfTxt"></span><button class="primary" id="pYes">Sí, entregar</button><button id="pNo">Seguir respondiendo</button></div>
<div class="page pexam">
<p class="kicker">Modo parcial</p>
<section id="pT"><h2>Parte 1: teoría <small>${PCFG.wQ} %</small></h2><p class="lab-sub">Elige una opción por pregunta. Puedes cambiarla hasta entregar.</p>
${P.qs.map((x, n) => { const q = pq(x); return `<div class="q" data-n="${n}"><p class="q-text"><span class="qn">${n + 1}.</span><span>${q.q}</span></p><div class="opts">${x.order.map((k, j) => `<button class="opt${x.pick === k ? ' sel' : ''}" data-k="${k}" aria-pressed="${x.pick === k}"><span class="l">${'ABCD'[j]}</span><span>${q.o[k]}</span></button>`).join('')}</div></div>`; }).join('')}
</section>
${P.codes.map((pc, k) => { const c = CODE.P.find(x => x.id === pc.id); return `<section class="pcode" id="pC${k}"><h2>Parte ${k + 2}: problema ${k + 1} <small>${PCFG.wCode} %</small></h2><h3 class="rtitle">${c.title}</h3><div class="stmt">${pStmt(c)}</div>
<div class="ex"><div><p>Ejemplo de entrada</p><pre>${esc(c.example_in)}</pre></div><div><p>Ejemplo de salida</p><pre>${esc(c.example_out)}</pre></div></div>
<span class="goal">Meta: ${c.tlabel}</span>
<textarea class="peditor" data-k="${k}" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" aria-label="Tu solución al problema ${k + 1}" placeholder="${c.mode === 'func' ? 'def ' + c.fname + '(...):' : 'Escribe aquí tu solución completa en Python'}">${esc(pc.code)}</textarea></section>`; }).join('')}
<div class="row"><button class="primary" id="pSend2">Entregar parcial</button></div>
</div>`;
  const prog = () => { document.getElementById('pprog').textContent = `${answered()}/${PCFG.nQ} preguntas`; };
  v.querySelectorAll('#pT .q').forEach(el => {
    const x = P.qs[+el.dataset.n];
    el.querySelectorAll('.opt').forEach(b => b.addEventListener('click', () => {
      x.pick = +b.dataset.k; save(); prog();
      el.querySelectorAll('.opt').forEach(o => { const on = o === b; o.classList.toggle('sel', on); o.setAttribute('aria-pressed', on); });
    }));
  });
  v.querySelectorAll('.peditor').forEach(t => {
    const k = +t.dataset.k;
    t.addEventListener('input', () => { P.codes[k].code = t.value; save(); });
    t.addEventListener('keydown', e => {
      if (e.key !== 'Tab') return;
      e.preventDefault();
      const a = t.selectionStart;
      if (!document.execCommand('insertText', false, '    ')) { t.setRangeText('    ', a, t.selectionEnd, 'end'); }
      P.codes[k].code = t.value; save();
    });
  });
  v.querySelectorAll('.pjump a').forEach(a => a.addEventListener('click', e => { e.preventDefault(); document.getElementById(a.dataset.to).scrollIntoView({behavior: 'smooth', block: 'start'}); }));
  const conf = document.getElementById('pConf');
  const ask = () => {
    const left = P.end - Date.now(), blank = P.codes.filter(c => !c.code.trim()).length, nq = PCFG.nQ - answered();
    document.getElementById('pConfTxt').textContent = `¿Entregar? Te quedan ${mmss(left)}.` + (nq ? ` ${nq} pregunta${nq > 1 ? 's' : ''} sin responder.` : '') + (blank ? ` ${blank} problema${blank > 1 ? 's' : ''} en blanco.` : '');
    conf.hidden = false;
  };
  document.getElementById('pSend').onclick = ask;
  document.getElementById('pSend2').onclick = () => { ask(); window.scrollTo({top: 0, behavior: 'smooth'}); };
  document.getElementById('pNo').onclick = () => conf.hidden = true;
  document.getElementById('pYes').onclick = () => parcialGrade(v, P, false);
  const tm = document.getElementById('ptime');
  const tick = () => {
    const left = P.end - Date.now();
    tm.textContent = mmss(left);
    tm.classList.toggle('warn', left <= 10 * 60000);
    tm.classList.toggle('crit', left <= 60000);
    if (left <= 0){ clearInterval(PTIMER); PTIMER = null; parcialGrade(v, P, true); }
  };
  prog(); tick();
  PTIMER = setInterval(tick, 1000);
}

async function parcialGrade(v, P, auto){
  if (PTIMER){ clearInterval(PTIMER); PTIMER = null; }
  P.sent = Math.min(Date.now(), P.end); store.set(PKEY, P);
  v.innerHTML = `<div class="page"><p class="kicker">Modo parcial</p>${arrTitle(auto ? 'Se acabó el tiempo' : 'Parcial entregado')}<p class="lead">${auto ? 'Tus respuestas se entregaron solas.' : 'Calificando tus respuestas.'}</p><div class="status" id="pst" aria-live="polite"></div><div id="pErr"></div></div>`;
  const st = document.getElementById('pst');
  const qOk = P.qs.filter(x => x.pick === pq(x).a).length;
  const codes = [];
  try {
    if (P.codes.some(c => c.code.trim())){
      st.textContent = PW ? 'Preparando…' : 'Cargando Python (solo tarda la primera vez)…';
      await pcall({cmd: 'ping'}, 120000);
    }
    for (let k = 0; k < P.codes.length; k++){
      const pc = P.codes[k], c = CODE.P.find(x => x.id === pc.id);
      if (!pc.code.trim()){ codes.push({id: pc.id, score: 0, msg: 'En blanco.'}); continue; }
      const g = await gradeCore(c, pc.code, t => st.textContent = `Problema ${k + 1}: ${t}`);
      codes.push({id: pc.id, score: g.score, msg: g.msg});
    }
  } catch (e){
    st.textContent = '';
    document.getElementById('pErr').innerHTML = `<p class="tfail">No se pudo calificar el código: ${e.message === 'LOAD' ? 'Python no cargó en este navegador. Revisa tu conexión.' : esc(e.message)} Tus respuestas siguen guardadas.</p><div class="row"><button class="primary" id="pRetry">Intentar de nuevo</button></div>`;
    document.getElementById('pRetry').onclick = () => parcialGrade(v, P, auto);
    return;
  }
  const pctQ = qOk / PCFG.nQ * 100;
  const pct = Math.round((pctQ * PCFG.wQ + codes.reduce((s, c) => s + c.score * PCFG.wCode, 0)) / 100);
  P.result = {pct, qOk, codes, auto};
  store.set(PKEY, P);
  const H = store.get(PHIST, []);
  H.push({at: P.sent, pct, q: qOk, codes: codes.map(c => c.score + ' %'), mins: Math.max(1, Math.round((P.sent - P.start) / 60000))});
  store.set(PHIST, H.slice(-20));
  parcialResult(v, P);
}

function parcialResult(v, P){
  const R = P.result;
  const wrongUnits = [...new Set(P.qs.filter(x => x.pick !== pq(x).a).map(x => x.u))].map(id => UNITS.find(u => u.id === id));
  const weakCode = R.codes.filter(c => c.score < 100).map(c => CODE.P.find(x => x.id === c.id));
  v.innerHTML = `<div class="page"><p class="kicker">Modo parcial</p>${arrTitle('Resultado')}
<div class="pscore ${R.pct >= 60 ? 'ok' : 'no'}"><div class="pnota">${nota5(R.pct)}</div><div><b>${R.pct >= 60 ? 'Aprobado' : 'No aprobado'}</b><span>${R.pct} % · ${Math.max(1, Math.round((P.sent - P.start) / 60000))} de ${PCFG.min} minutos${R.auto ? ' · se acabó el tiempo' : ''}</span></div></div>
<table class="pbreak"><tbody>
<tr><td>Teoría</td><td>${R.qOk} de ${PCFG.nQ} correctas</td><td>${(R.qOk / PCFG.nQ * PCFG.wQ).toFixed(1).replace('.', ',')} / ${PCFG.wQ}</td></tr>
${R.codes.map((c, k) => `<tr><td>Problema ${k + 1}</td><td>${CODE.P.find(x => x.id === c.id).title}: ${c.score} %</td><td>${(c.score * PCFG.wCode / 100).toFixed(1).replace('.', ',')} / ${PCFG.wCode}</td></tr>`).join('')}
</tbody></table>
${wrongUnits.length || weakCode.length ? `<h2>Qué repasar</h2><ul>${wrongUnits.map(u => `<li>Teoría: <a href="#${u.id}">Unidad ${u.num}, ${u.title}</a></li>`).join('')}${weakCode.map(c => `<li>Código: <a href="#${c.unit || c.id}">${c.title}</a> (ahí tienes pistas, «Estoy atascado» y la solución)</li>`).join('')}</ul>` : '<p>Todo correcto. Prueba otro intento: las preguntas cambian.</p>'}
<h2>Problemas de código</h2>
${R.codes.map((c, k) => { const p = CODE.P.find(x => x.id === c.id); return `<div class="pres"><h3>Problema ${k + 1}: ${p.title} <span class="pchip">${c.score} %</span></h3><p>${c.msg}</p><details><summary>Tu código</summary><pre class="drac">${P.codes[k].code.trim() ? hl(P.codes[k].code) : '(en blanco)'}</pre></details><details><summary>Solución de referencia (${p.tlabel})</summary><pre class="drac">${hl(p.ref)}</pre><p>${p.why}</p></details></div>`; }).join('')}
<h2>Preguntas de teoría</h2>
${P.qs.map((x, n) => { const q = pq(x), ok = x.pick === q.a, L = k => 'ABCD'[x.order.indexOf(k)]; return `<div class="q pq ${ok ? 'good' : 'bad'}"><p class="q-text"><span class="qn">${n + 1}.</span><span>${q.q}<span class="q-tag">Unidad ${pUnit(x).num}</span></span></p><p class="pans">${ok ? '<b class="ok">Correcta.</b>' : `<b class="no">${x.pick === null ? 'Sin responder.' : 'Incorrecta.'}</b>`} ${x.pick !== null && !ok ? `Marcaste la ${L(x.pick)}: ${q.o[x.pick]}. ` : ''}La respuesta es la ${L(q.a)}: ${q.o[q.a]}.</p><div class="why">${q.w}</div></div>`; }).join('')}
<div class="row"><button class="primary" id="pNew">Nuevo parcial</button><button id="pHome">Ver mis intentos</button></div>
</div>`;
  document.getElementById('pNew').onclick = () => { store.set(PKEY, newParcial()); renderParcial(); window.scrollTo(0, 0); };
  document.getElementById('pHome').onclick = () => { store.set(PKEY, null); renderParcial(); window.scrollTo(0, 0); };
}
