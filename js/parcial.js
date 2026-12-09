/* ============ Modo parcial ============
   Simulacro con condiciones de examen: preguntas y problemas al azar,
   cronómetro, sin ayudas y sin ejecutar el código hasta entregar. */
const PCFG = {min: 120, nCode: 2, nQ: 10, wCode: 35, wQ: 30};
const PKEY = 'edd-parcial', PHIST = 'edd-parcial-hist';
let PTIMER = null;

function newParcial(corte = 1){
  const us = UNITS.filter(u => (u.corte || 1) === corte);
  const pool = us.flatMap(u => u.quiz.map((q, i) => ({u: u.id, i})));
  const qs = shuffle(pool).slice(0, PCFG.nQ).map(x => ({...x, order: shuffle(UNITS.find(u => u.id === x.u).quiz[x.i].o.map((_, k) => k)), pick: null}));
  const codes = shuffle(CODE.P.filter(c => (c.corte || 1) === corte).map(c => c.id)).slice(0, PCFG.nCode).map(id => ({id, code: ''}));
  const now = Date.now();
  return {start: now, end: now + PCFG.min * 60000, corte, qs, codes, result: null};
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
<li><b>${PCFG.nCode} problemas de código</b> al azar entre los del corte que elijas: ${CODE.P.filter(c => (c.corte || 1) === 1).length} del primero o ${CODE.P.filter(c => c.corte === 2).length} del segundo (${PCFG.wCode} % cada uno).</li>
<li><b>${PCFG.nQ} preguntas de teoría</b> al azar entre las de las unidades del corte (${[1, 2].map(k => UNITS.filter(u => (u.corte || 1) === k).reduce((n, u) => n + u.quiz.length, 0)).join(' y ')} en total), con las opciones en otro orden (${PCFG.wQ} %).</li>
<li><b>${PCFG.min} minutos.</b> Al acabarse el tiempo se entrega solo.</li>
<li><b>Sin ayudas:</b> el editor es texto plano, sin colores ni cierre automático. No hay pistas, ni «Estoy atascado», ni ejecución del código. Escribe todo, incluida la lectura de la entrada, como en la hoja.</li>
<li>Al entregar se califica igual que los retos (60 % salida correcta, 40 % eficiencia) y ves tu nota sobre 5,0.</li>
<li>Si cierras la página, el parcial sigue corriendo y tus respuestas quedan guardadas.</li>
</ul>
<div class="row"><button class="primary" id="pStart1">Parcial del primer corte (02 a 06)</button><button class="primary" id="pStart2">Parcial del segundo corte (07 a 11)</button></div>
</div>
${H.length ? `<h2>Tus intentos</h2><table class="phist"><thead><tr><th>Fecha</th><th>Corte</th><th>Nota</th><th>Teoría</th><th>Código</th><th>Tiempo</th></tr></thead><tbody>${H.slice().reverse().map(h => `<tr><td>${new Date(h.at).toLocaleString('es-CO', {dateStyle: 'medium', timeStyle: 'short'})}</td><td>${h.corte || 1}</td><td class="${h.pct >= 60 ? 'ok' : 'no'}"><b>${nota5(h.pct)}</b></td><td>${h.q}/${PCFG.nQ}</td><td>${h.codes.join(' · ')}</td><td>${h.mins} min</td></tr>`).join('')}</tbody></table>` : ''}
</div>`;
  [1, 2].forEach(k => { document.getElementById('pStart' + k).onclick = () => { store.set(PKEY, newParcial(k)); renderParcial(); window.scrollTo(0, 0); }; });
}

function parcialExam(v, P){
  const save = () => store.set(PKEY, P);
  const answered = () => P.qs.filter(x => x.pick !== null).length;
  v.innerHTML = `<div class="pbar" id="pbar"><span class="ptime" id="ptime" aria-live="off"></span><span class="pprog" id="pprog"></span><span class="pjump"><a href="#" data-to="pT">Teoría</a>${P.codes.map((_, k) => `<a href="#" data-to="pC${k}">Problema ${k + 1}</a>`).join('')}</span><button class="primary" id="pSend">Entregar</button></div>
<div class="pconfirm" id="pConf" hidden><span id="pConfTxt"></span><button class="primary" id="pYes">Sí, entregar</button><button id="pNo">Seguir respondiendo</button></div>
<div class="page pexam">
<p class="kicker">Modo parcial, ${P.corte === 2 ? "segundo" : "primer"} corte</p>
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
      if (!pc.code.trim()){ codes.push({id: pc.id, score: 0, msg: 'En blanco.', passed: 0, total: c.tests.length, an: null, ft: null}); continue; }
      const g = await gradeCore(c, pc.code, t => st.textContent = `Problema ${k + 1}: ${t}`);
      st.textContent = `Problema ${k + 1}: preparando la retroalimentación…`;
      let an = null, ft = null;
      try { an = await pcall({cmd: 'analyze', spec: specOf(c), code: pc.code}, 15000); ft = await pcall({cmd: 'features', spec: specOf(c), code: pc.code}, 15000); } catch (e) {}
      codes.push({id: pc.id, score: g.score, msg: g.msg, passed: g.passed, total: g.total, fail: g.fail || null, big: g.big || null, timeout: !!g.timeout, an, ft});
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
  H.push({at: P.sent, corte: P.corte || 1, pct, q: qOk, codes: codes.map(c => c.score + ' %'), mins: Math.max(1, Math.round((P.sent - P.start) / 60000))});
  store.set(PHIST, H.slice(-20));
  parcialResult(v, P);
}

function parcialResult(v, P){
  const R = P.result;
  v.innerHTML = `<div class="page"><p class="kicker">Modo parcial</p>${arrTitle('Resultado')}
<div class="pscore ${R.pct >= 60 ? 'ok' : 'no'}"><div class="pnota">${nota5(R.pct)}</div><div><b>${R.pct >= 60 ? 'Aprobado' : 'No aprobado'}</b><span>${R.pct} % · ${Math.max(1, Math.round((P.sent - P.start) / 60000))} de ${PCFG.min} minutos${R.auto ? ' · se acabó el tiempo' : ''}</span></div></div>
<table class="pbreak"><tbody>
<tr><td>Teoría</td><td>${R.qOk} de ${PCFG.nQ} correctas</td><td>${(R.qOk / PCFG.nQ * PCFG.wQ).toFixed(1).replace('.', ',')} / ${PCFG.wQ}</td></tr>
${R.codes.map((c, k) => `<tr><td>Problema ${k + 1}</td><td>${CODE.P.find(x => x.id === c.id).title}: ${c.score} %</td><td>${(c.score * PCFG.wCode / 100).toFixed(1).replace('.', ',')} / ${PCFG.wCode}</td></tr>`).join('')}
</tbody></table>
${topicsHTML(P, R)}
<h2>Problemas de código</h2>
${R.codes.map((c, k) => { const p = CODE.P.find(x => x.id === c.id); const src = P.codes[k].code; return `<div class="pres"><h3>Problema ${k + 1}: ${p.title} <span class="pchip">${c.score} %</span></h3>${c.ft !== undefined ? codeFeedback(p, src, c) : `<p>${c.msg}</p>`}<details${src.trim() ? '' : ' hidden'}><summary>Tu código</summary><pre class="drac">${src.trim() ? hl(src) : ''}</pre></details><details><summary>Una forma de resolverlo (no es la única, ${p.tlabel})</summary><pre class="drac">${hl(p.ref)}</pre><p>${p.why}</p></details><p class="sk-more">Para seguir practicándolo con pistas y «Estoy atascado»: <a href="#${p.unit || p.id}">abrir el problema</a>.</p></div>`; }).join('')}
<h2>Preguntas de teoría</h2>
${P.qs.map((x, n) => { const q = pq(x), ok = x.pick === q.a, L = k => 'ABCD'[x.order.indexOf(k)]; return `<div class="q pq ${ok ? 'good' : 'bad'}"><p class="q-text"><span class="qn">${n + 1}.</span><span>${q.q}<span class="q-tag">Unidad ${pUnit(x).num}</span></span></p><p class="pans">${ok ? '<b class="ok">Correcta.</b>' : `<b class="no">${x.pick === null ? 'Sin responder.' : 'Incorrecta.'}</b>`} ${x.pick !== null && !ok ? `Marcaste la ${L(x.pick)}: ${q.o[x.pick]}. ` : ''}La respuesta es la ${L(q.a)}: ${q.o[q.a]}.</p><div class="why">${q.w}</div></div>`; }).join('')}
<div class="row"><button class="primary" id="pNew">Nuevo parcial</button><button id="pHome">Ver mis intentos</button></div>
</div>`;
  document.getElementById('pNew').onclick = () => { store.set(PKEY, newParcial(P.corte || 1)); renderParcial(); window.scrollTo(0, 0); };
  document.getElementById('pHome').onclick = () => { store.set(PKEY, null); renderParcial(); window.scrollTo(0, 0); };
}

/* ---------- Retroalimentación por reglas ---------- */
const SEEN = {
  binaria: f => f.halving && f.nwhile > 0,
  bisect: f => f.imports.includes('bisect') || f.calls.some(x => x.startsWith('bisect')),
  dos_punteros: f => f.twoptr,
  acumulado: f => f.aug > 0 && f.nfor + f.nwhile > 0,
  extremos: f => f.strs.includes('inf') || (f.calls.includes('max') && f.calls.includes('min')),
  estado: f => f.aug > 0,
  pila: f => f.stacks.length > 0,
  deque: f => f.calls.includes('deque') || f.attrs.includes('popleft'),
  monotona: f => f.stacks.length > 0 && f.nwhile > 0,
  heap: f => f.imports.includes('heapq') || f.calls.some(x => x.startsWith('heap')),
  conjunto: f => f.usesset,
  diccionario: f => f.usesset,
  tupla_hash: f => f.usesset && f.calls.includes('tuple'),
  abb: f => f.tree,
  abb_sucesor: f => f.imports.includes('bisect') || f.calls.some(x => x.startsWith('bisect')) || f.tree,
  hash: f => f.usesset || f.calls.includes('range'),
};
const SEEN_TXT = {
  binaria: 'Usas búsqueda binaria (partir el rango a la mitad), la idea clave de este problema.',
  bisect: 'Usas bisect sobre una lista ordenada, la herramienta indicada aquí.',
  dos_punteros: 'Usas dos índices que se mueven hacia el centro: buena idea para este problema.',
  acumulado: 'Llevas un acumulado en vez de volver a sumar todo en cada vuelta.',
  extremos: 'Guardas los extremos (mayor y menor) mientras recorres.',
  estado: 'Guardas el resultado en una variable que actualizas, en vez de recalcularlo.',
  pila: 'Usas una pila (append y pop al final), la estructura que pide este problema.',
  deque: 'Usas deque, que saca y mete por los dos extremos en O(1).',
  monotona: 'Usas un while que saca de la pila mientras se cumple la condición: es el patrón de pila monótona.',
  heap: 'Usas heapq (montículo), la estructura indicada para este problema.',
  conjunto: 'Usas un conjunto o diccionario: pertenencia en O(1) en vez de recorrer una lista.',
  diccionario: 'Usas un diccionario para contar por clave en O(1).',
  tupla_hash: 'Conviertes las filas en tuplas para poder guardarlas en un conjunto.',
  abb: 'Construyes el árbol con nodos que tienen left y right.',
  abb_sucesor: 'Buscas el siguiente mayor con una búsqueda ordenada, no recorriendo todo.',
  hash: 'Usas una posición x % M, la idea de la tabla hash.',
};
function codeFeedback(c, src, r){
  const nd = NEEDS[c.id] || {con: [], edge: '', tgt: [1, 0]};
  const ft = r.ft && r.ft.ok ? r.ft : null, an = r.an;
  const blank = !src.trim();
  const good = [], fix = [], tips = [];
  const li = (t) => `<li>${t}</li>`;
  const tk = nd.tgt[0], ek = an && !an.syntax ? an.est[0] : null;
  const stopper = (c.starter.match(/== "([A-Z])"/) || [])[1];
  if (blank){
    fix.push('<li>Quedó en blanco. En el parcial, aunque no sepas terminarlo, escribe la lectura de la entrada y la idea en comentarios: eso puede dar puntos parciales.</li>');
  } else {
    if (ft){
      if (ft.lines >= 2) good.push('Python válido: no hay errores de escritura.');
      if (c.mode === 'stdin'){
        if (ft.calls.includes('input')) good.push('Lees la entrada' + (ft.attrs.includes('split') && (ft.calls.includes('map') || ft.calls.includes('int')) ? ' y conviertes los números con int().' : '.'));
      } else if (ft.funcs[c.fname] !== undefined){
        const want = ((c.ref.match(new RegExp('def ' + c.fname + '\\(([^)]*)\\)')) || [])[1] || '').split(',').filter(x => x.trim()).length;
        good.push(`Definiste ${c.fname}()` + (ft.funcs[c.fname] === want ? ` con los ${want} parámetros que pide el enunciado.` : '.'));
      }
      if (stopper && ft.strs.includes(stopper)) good.push(`Paras la lectura en «${stopper}», como pide el enunciado.`);
      if (nd.cases && /for\s+\w+\s+in\s+range\(\s*\w+\s*\)/.test(src)) good.push('Recorres los casos uno por uno.');
      nd.con.filter(k => k !== 'lectura' && SEEN[k] && SEEN[k](ft)).forEach(k => good.push(SEEN_TXT[k]));
      if (ft.brk && !stopper) good.push('Usas break para parar en cuanto tienes la respuesta.');
      if (ft.comments > 0) good.push('Dejaste comentarios con tu idea: en el parcial eso ayuda a que entiendan tu enfoque.');
    }
    if (!ft){
      if (/input\(/.test(src)) good.push('Empezaste por leer la entrada, que es lo primero.');
      if (/\bdef\s+/.test(src) && c.mode === 'func') good.push(`Empezaste a definir ${c.fname}().`);
      const re = {bisect: /bisect/, heap: /heapq/, deque: /deque/, pila: /\.append\([\s\S]*\.pop\(\s*\)/};
      nd.con.filter(k => re[k] && re[k].test(src)).forEach(k => good.push(SEEN_TXT[k]));
    }
    if ((nd.con.includes('dos_punteros') || nd.con.includes('bisect')) && /sorted\(|\.sort\(/.test(src)) good.push('Ordenas primero: es el paso inicial correcto para este problema.');
    if (r.passed === r.total && r.total) good.push(`Imprime lo correcto en las ${r.total} pruebas.`);
    else if (r.passed > 0) good.push(`Ya da la salida correcta en ${r.passed} de ${r.total} pruebas: la base funciona.`);
    else if (ft && ft.calls.includes('print')) good.push('Ya imprimes un resultado; falta que sea el correcto.');
    if (ek !== null && ek <= tk && ft && ft.lines >= 3 && (r.passed > 0 || r.score >= 60)) good.push(`Tu enfoque tiene la complejidad de la meta (${c.tlabel}).`);

    if (an && an.syntax) fix.push(`<li>${errBlock(an.syntax, src)}</li>`);
    else if (r.timeout) fix.push('<li>Con las entradas pequeñas no terminó en 20 s. Busca un while cuya condición nunca cambia, o una lectura con input() que pide más líneas de las que hay.</li>');
    else if (r.fail && r.fail.err) fix.push(`<li>${errBlock(r.fail.err, src)}<p class="sk-case">Ocurrió con la prueba ${r.fail.k + 1}.</p></li>`);
    else if (r.fail){
      const E = r.fail.exp.trimEnd().split('\n'), G = r.fail.got.trimEnd().split('\n');
      let d = 0; while (d < E.length && d < G.length && E[d].trim() === G[d].trim()) d++;
      const why = !r.fail.got.trim() ? 'No imprimió nada con esa entrada. ¿Falta el print() o está dentro de un if que no se cumple?'
        : G.length !== E.length && d >= Math.min(E.length, G.length) ? `Imprime ${G.length} líneas y se esperaban ${E.length}.`
        : `Primera diferencia en la línea ${d + 1} de la salida: se esperaba <code>${esc(E[d] ?? '')}</code> y salió <code>${esc(G[d] ?? '')}</code>.`;
      const inp = c.tests[r.fail.k];
      fix.push(`<li><b>Prueba ${r.fail.k + 1}.</b> ${why}<div class="sk-cols">${c.mode === 'stdin' ? `<div><p>Entrada</p><pre>${esc(inp.length > 200 ? inp.slice(0, 200) + '…' : inp)}</pre></div>` : `<div><p>Llamada</p><pre>${esc(c.fname + '(' + inp.slice(2, -2) + ')')}</pre></div>`}<div><p>Esperado</p><pre>${esc(r.fail.exp) || '(nada)'}</pre></div><div><p>Tu salida</p><pre>${esc(r.fail.got) || '(nada)'}</pre></div></div></li>`);
    }
    if (r.big) fix.push(`<li>Pasa las pruebas pequeñas pero falla con una entrada grande aleatoria (N = ${fmtN(r.big.n)}).${r.big.err ? ' ' + explainErr(r.big.err).msg : ' La salida no coincide: suele ser un caso especial (empates, repetidos, el primero o el último elemento).'}</li>`);
    if (an && !an.syntax){
      an.notes.forEach(n => fix.push(li((n.line ? `Línea ${n.line}: ` : '') + n.msg)));
      if (ek !== null && ek > tk){
        fix.push(li(`Tu código parece <b>${fmtO(an.est[0], an.est[1])}${nd.cases ? ' por caso' : /por operación/.test(c.tlabel) ? ' en total' : ''}</b> y la meta es <b>${c.tlabel}</b>.`));
        const seen = new Set();
        an.items.filter(x => x.kind !== 'log' && x.kind !== 'ok').forEach(x => { if (seen.has(x.line)) return; seen.add(x.line); fix.push(`<li><span class="sk-ln">Línea ${x.line}</span>${code(lineOf(src, x.line).trim())}<p>${x.msg}</p></li>`); });
      }
    }
  }
  const slow = ek !== null ? ek > tk : r.score > 60 && r.score < 100;
  if (blank || r.score < 60 || slow){
    tips.push(`<b>Una idea para resolverlo${slow ? ' dentro de la meta' : ''}:</b> ${c.hints.slice(1).join(' ')}`);
  }
  if (!blank && (r.passed < r.total || r.big)) tips.push(`<b>Casos especiales para probar a mano:</b> ${nd.edge}`);
  if (ft && ft.comments === 0 && ft.lines >= 3 && r.score < 100) tips.push('En el parcial, escribe en un comentario la idea y la complejidad (ej. <code># recorro una vez guardando el máximo: O(N)</code>). Si el código tiene un error, el enfoque igual se puede evaluar.');
  if (r.score === 100) tips.push('Está completo. Compáralo con la forma de abajo: si la tuya es distinta, también es válida mientras dé lo correcto y cumpla la meta.');
  const cards = (blank || r.score < 100) && nd.con.length ? `<p class="sk-sub">Conceptos de este problema</p>${conceptCards(nd.con, false)}` : '';
  const state = blank ? 'Quedó en blanco.' : an && an.syntax ? 'Tiene un error de escritura que impide ejecutarlo.' : r.score === 100 ? 'Completo: correcto y dentro de la meta.' : r.score >= 60 ? 'Correcto, pero más lento que la meta.' : r.passed > 0 ? 'Funciona en parte: hay casos que todavía fallan.' : 'Todavía no da la salida correcta.';
  return `<p class="fb-state">${state}</p>
${good.length ? `<div class="fb fb-good"><p class="fb-h">Lo que está bien</p><ul>${good.map(li).join('')}</ul></div>` : ''}
${fix.length ? `<div class="fb fb-fix"><p class="fb-h">Qué revisar</p><ul>${fix.join('')}</ul></div>` : ''}
${tips.length || cards ? `<div class="fb fb-tip"><p class="fb-h">Cómo mejorarlo</p><ul>${tips.map(li).join('')}</ul>${cards}</div>` : ''}`;
}
function topicsHTML(P, R){
  const byU = {};
  P.qs.forEach(x => { const t = byU[x.u] || (byU[x.u] = {u: pUnit(x), n: 0, ok: 0}); t.n++; if (x.pick === pq(x).a) t.ok++; });
  const rows = Object.values(byU).sort((a, b) => a.u.num.localeCompare(b.u.num));
  const weakT = rows.filter(t => t.ok < t.n);
  const weakC = [...new Set(R.codes.filter(c => c.score < 100).flatMap(c => (NEEDS[c.id] || {con: []}).con).filter(k => k !== 'lectura'))];
  return `<h2>Temas</h2>
<table class="ptopics"><tbody>${rows.map(t => `<tr class="${t.ok === t.n ? 'ok' : 'no'}"><td><a href="#${t.u.id}">Unidad ${t.u.num}: ${t.u.title}</a></td><td>${t.ok} de ${t.n}</td><td><span class="track"><span style="width:${Math.round(t.ok / t.n * 100)}%"></span></span></td></tr>`).join('')}</tbody></table>
${weakT.length || weakC.length ? `<p><b>Para repasar:</b> ${[...weakT.map(t => `teoría de <a href="#${t.u.id}">${t.u.title.toLowerCase()}</a>`), ...weakC.map(k => CONCEPTS[k].t.charAt(0).toLowerCase() + CONCEPTS[k].t.slice(1))].join('; ')}.</p>` : '<p>Sin fallas en teoría ni en código. Prueba otro intento: las preguntas cambian.</p>'}`;
}
