/* ============ Árboles ============ */
const TR = {kind: 'min', H: [], root: null, log: [], hist: []};
const TKIND = {min: 'Montículo ascendente (la cima es el menor)', max: 'Montículo descendente (la cima es el mayor)', bst: 'Árbol binario de búsqueda'};
const parseVals = t => (String(t).match(/-?\d+/g) || []).map(Number);
function hInsert(H, v, mx, log){
  const less = mx ? (a, b) => a > b : (a, b) => a < b;
  H.push(v); let k = H.length - 1; const sw = [];
  while (k > 0 && less(H[k], H[(k - 1) >> 1])){ const p = (k - 1) >> 1; sw.push(`${H[k]}↔${H[p]}`); [H[k], H[p]] = [H[p], H[k]]; k = p; }
  if (log) log.push(`Insertar ${v}: va a la posición ${H.length - 1}${sw.length ? ', sube ' + sw.join(', ') : ''} → [${H.join(', ')}]`);
}
function hPop(H, mx, log){
  if (!H.length) return;
  const less = mx ? (a, b) => a > b : (a, b) => a < b;
  const top = H[0], last = H.pop(); const sw = [];
  if (H.length){
    H[0] = last; let k = 0;
    for (;;){
      const l = 2 * k + 1, r = l + 1; let c = -1;
      if (l < H.length) c = l;
      if (r < H.length && less(H[r], H[l])) c = r;
      if (c < 0 || !less(H[c], H[k])) break;
      sw.push(`${H[k]}↔${H[c]}`); [H[k], H[c]] = [H[c], H[k]]; k = c;
    }
  }
  if (log) log.push(`Sacar cima ${top}${H.length ? `: el ${last} pasa a la cima${sw.length ? ', baja ' + sw.join(', ') : ''}` : ''} → [${H.join(', ')}]`);
}
function bInsert(n, v, log, path = []){
  if (!n){ if (log) log.push(`Insertar ${v}: ${path.length ? path.join(' → ') + ' → aquí' : 'es la raíz'}`); return {v, l: null, r: null}; }
  if (v === n.v){ if (log) log.push(`Insertar ${v}: ya existe, se ignora`); return n; }
  if (v < n.v) n.l = bInsert(n.l, v, log, [...path, `${v} < ${n.v}, izquierda`]);
  else n.r = bInsert(n.r, v, log, [...path, `${v} > ${n.v}, derecha`]);
  return n;
}
function bDelete(n, v, log){
  if (!n){ if (log) log.push(`Borrar ${v}: no está en el árbol`); return null; }
  if (v < n.v){ n.l = bDelete(n.l, v, log); return n; }
  if (v > n.v){ n.r = bDelete(n.r, v, log); return n; }
  if (!n.l || !n.r){ if (log) log.push(`Borrar ${v}: ${!n.l && !n.r ? 'es hoja, se quita' : 'tiene un hijo, el hijo sube a su lugar'}`); return n.l || n.r; }
  let s = n.r; while (s.l) s = s.l;
  if (log) log.push(`Borrar ${v}: tiene dos hijos; lo reemplaza su sucesor ${s.v} (el menor del subárbol derecho)`);
  n.v = s.v; n.r = bDelete(n.r, s.v, null); return n;
}
const heapToTree = (H, k = 0) => k < H.length ? {v: H[k], l: heapToTree(H, 2 * k + 1), r: heapToTree(H, 2 * k + 2)} : null;
function walks(t){
  const pre = [], ino = [], post = [], lev = [];
  (function go(n){ if (!n) return; pre.push(n.v); go(n.l); ino.push(n.v); go(n.r); post.push(n.v); })(t);
  const q = t ? [t] : []; while (q.length){ const n = q.shift(); lev.push(n.v); if (n.l) q.push(n.l); if (n.r) q.push(n.r); }
  return {pre, ino, post, lev};
}
const height = n => n ? 1 + Math.max(height(n.l), height(n.r)) : 0;
function toSlots(t){ const m = {}; (function go(n, k){ if (!n) return; m[k] = n.v; go(n.l, 2 * k + 1); go(n.r, 2 * k + 2); })(t, 0); return m; }
function treeSVG(t, opts = {}){
  if (!t) return `<p class="lab-sub">El árbol está vacío.</p>`;
  const pos = []; let i = 0;
  (function go(n, d, parent){ if (!n) return; const me = {n, d, parent}; go(n.l, d + 1, me); me.x = i++; pos.push(me); go(n.r, d + 1, me); })(t, 0, null);
  const hgt = Math.max(...pos.map(p => p.d)) + 1, gap = 46, W = Math.max(300, i * gap + 20), Ht = hgt * 66 + 20;
  const X = p => 10 + gap / 2 + p.x * gap, Y = p => 30 + p.d * 66;
  const edges = pos.filter(p => p.parent).map(p => `<line x1="${X(p.parent)}" y1="${Y(p.parent)}" x2="${X(p)}" y2="${Y(p)}"/>`).join('');
  const nodes = pos.map(p => `<g class="tn${opts.hl === p.n.v ? ' hl' : ''}"><circle cx="${X(p)}" cy="${Y(p)}" r="19"/><text x="${X(p)}" y="${Y(p) + 5}">${p.n.v}</text></g>`).join('');
  return `<div class="tscroll"><svg class="tsvg" width="${W}" height="${Ht}" viewBox="0 0 ${W} ${Ht}" role="img" aria-label="Árbol dibujado">${edges}${nodes}</svg></div>`;
}
function slotSVG(map, sel, marks, minLevels){
  const keys = Object.keys(map).map(Number);
  let deep = keys.length ? Math.floor(Math.log2(Math.max(...keys) + 1)) : -1;
  const levels = Math.min(5, Math.max(minLevels || 1, deep + 2));
  const leaves = 2 ** (levels - 1), W = Math.max(320, leaves * 48), Ht = levels * 66 + 10;
  const pos = k => { const d = Math.floor(Math.log2(k + 1)), p = k - (2 ** d - 1); return [(p + 0.5) / 2 ** d * W, 30 + d * 66]; };
  let edges = '', nodes = '';
  for (let k = 0; k < 2 ** levels - 1; k++){
    const has = k in map, parentHas = k === 0 || (((k - 1) >> 1) in map);
    if (!has && !parentHas) continue;
    const [x, y] = pos(k);
    if (k > 0){ const [px, py] = pos((k - 1) >> 1); edges += `<line class="${has ? '' : 'ghost'}" x1="${px}" y1="${py}" x2="${x}" y2="${y}"/>`; }
    const cls = ['tn', has ? '' : 'slot', sel === k ? 'sel' : '', marks && marks[k] ? marks[k] : ''].join(' ');
    nodes += `<g class="${cls}" data-slot="${k}" tabindex="0" role="button" aria-label="${has ? 'Nodo ' + map[k] : 'Espacio vacío'}, posición ${k}"><circle cx="${x}" cy="${y}" r="${has ? 19 : 14}"/><text x="${x}" y="${y + 5}">${has ? map[k] : '+'}</text></g>`;
  }
  return `<div class="tscroll"><svg class="tsvg" width="${W}" height="${Ht}" viewBox="0 0 ${W} ${Ht}">${edges}${nodes}</svg></div>`;
}
function ARBOLES(){
  return `<p class="kicker">Práctica</p>${arrTitle('Árboles')}
<p class="lead">Arma montículos y árboles binarios de búsqueda, mira cómo quedan dibujados y practica dibujándolos tú, como en el parcial.</p>
<h2>Simulador</h2>
<div class="lab tlab">
  <div class="ctrl"><label>Tipo <select id="tKind"><option value="min">${TKIND.min}</option><option value="max">${TKIND.max}</option><option value="bst">${TKIND.bst}</option></select></label></div>
  <div class="ctrl"><input id="tVals" placeholder="Valores, ej. 45, 23, 18, 36" aria-label="Valores a insertar"><button class="primary" id="tIns">Insertar</button><button id="tPop">Sacar cima</button><input id="tDel" placeholder="Valor" aria-label="Valor a borrar" class="short" hidden><button id="tDelB" hidden>Borrar</button></div>
  <div class="ctrl"><button id="tEx">Ejemplo de parcial</button><button id="tUndo">Deshacer</button><button id="tClr">Vaciar</button></div>
  <div id="tDraw"></div><div id="tInfo"></div><ol class="tlog" id="tLog"></ol>
</div>
<h2>Dibújalo tú</h2>
<p>Te damos una secuencia. En modo libre pones los nodos donde quieras y los conectas tú; en modo por casillas llenas los espacios <b>+</b> del árbol. Cuando termines, revisa.</p>
<div class="lab tlab">
  <div class="ctrl"><label>Reto <select id="rKind"><option value="min">Montículo ascendente</option><option value="max">Montículo descendente</option><option value="bst">Árbol binario de búsqueda</option><option value="bstdel">Árbol binario de búsqueda con borrado</option></select></label><button class="primary" id="rNew">Nuevo reto</button></div>
  <p class="rq" id="rQ"></p>
  <div class="ctrl modo"><span class="lab-sub">Cómo dibujar:</span><button id="mLibre" class="on" aria-pressed="true">Libre: conecto los nodos yo</button><button id="mSlot" aria-pressed="false">Por casillas</button></div>
  <div id="freeBox">
    <p class="lab-sub">Agrega los valores, arrástralos y conéctalos. Toca un nodo para seleccionarlo, pulsa «Hijo izquierdo» o «Hijo derecho» y toca el nodo que será su hijo.</p>
    <div class="ctrl"><input id="fVal" placeholder="Valor o varios: 5, 9, 12" aria-label="Valor del nodo"><button class="primary" id="fAdd">Agregar nodo</button><button id="fSet">Cambiar valor</button><button id="fLay">Acomodar</button></div>
    <div class="ctrl"><button id="fArmL">Hijo izquierdo</button><button id="fArmR">Hijo derecho</button><button id="fCut">Desconectar del padre</button><button id="fDel">Quitar solo este nodo</button></div>
    <p class="lab-sub" id="fMsg" aria-live="polite"></p>
    <div id="fDraw"></div>
    <div class="ctrl"><button class="primary" id="fCheck">Revisar</button><button id="fClr">Borrar mi dibujo</button></div>
  </div>
  <div id="slotBox" hidden>
  <div id="rDraw"></div>
  <div class="ctrl"><input id="rVal" class="short" placeholder="Valor" aria-label="Valor del nodo seleccionado"><button id="rPut">Poner</button><button id="rDelN">Quitar nodo y sus hijos</button><span class="lab-sub" id="rSel">Selecciona un espacio</span></div>
  <div class="ctrl"><button class="primary" id="rCheck">Revisar</button><button id="rClear">Borrar mi dibujo</button></div>
  </div>
  <div class="ctrl"><button id="rShow">Ver respuesta</button></div>
  <div id="rRes" aria-live="polite"></div>
</div>
<p class="note">En el árbol binario de búsqueda, cuando el nodo borrado tiene dos hijos se usa el <b>sucesor</b> (el menor del subárbol derecho). Si tu profesor usa el predecesor (el mayor del subárbol izquierdo), el resultado cambia.</p>`;
}
const EXSEQ = [[45, 23, 18, 36, 52, 7, 60, 25, 31], [37, 23, 46, 52, 18, 31, 9, 20, 42, 26], [256, 128, 64, 32, 16, 8, 4, 2, 1], [16, 8, 24, 12, 4, 18, 1, 30, 2]];
function initTrees(){
  const $ = id => document.getElementById(id);
  const curTree = () => TR.kind === 'bst' ? TR.root : heapToTree(TR.H);
  const snap = () => { TR.hist.push(JSON.stringify({H: TR.H, root: TR.root, log: TR.log})); if (TR.hist.length > 50) TR.hist.shift(); };
  function draw(hl){
    const t = curTree();
    $('tDraw').innerHTML = treeSVG(t, {hl});
    const w = walks(t), isH = TR.kind !== 'bst';
    $('tInfo').innerHTML = t ? `${isH ? `<div class="cells tarr">${TR.H.map((v, k) => `<span class="cell"><b>${v}</b><i>${k}</i></span>`).join('')}</div>` : ''}
    <table class="twalk"><tr><th>Nodos</th><td>${w.pre.length}</td></tr><tr><th>Altura (niveles)</th><td>${height(t)}</td></tr><tr><th>Preorden</th><td>${w.pre.join(', ')}</td></tr><tr><th>Inorden</th><td>${w.ino.join(', ')}</td></tr><tr><th>Postorden</th><td>${w.post.join(', ')}</td></tr><tr><th>Por niveles</th><td>${w.lev.join(', ')}</td></tr></table>` : '';
    $('tLog').innerHTML = TR.log.slice(-12).map(l => `<li>${esc(l)}</li>`).join('');
    const bst = TR.kind === 'bst';
    $('tPop').hidden = bst; $('tDel').hidden = !bst; $('tDelB').hidden = !bst;
  }
  function insertAll(vals){
    if (!vals.length) return; snap();
    vals.forEach(v => { if (TR.kind === 'bst') TR.root = bInsert(TR.root, v, TR.log); else hInsert(TR.H, v, TR.kind === 'max', TR.log); });
    draw(vals[vals.length - 1]);
  }
  $('tKind').value = TR.kind;
  $('tKind').onchange = () => { TR.kind = $('tKind').value; TR.H = []; TR.root = null; TR.hist = []; TR.log = [`Tipo: ${TKIND[TR.kind]}.`]; draw(); };
  $('tIns').onclick = () => { insertAll(parseVals($('tVals').value)); $('tVals').value = ''; };
  $('tVals').onkeydown = e => { if (e.key === 'Enter') $('tIns').click(); };
  $('tPop').onclick = () => { if (!TR.H.length) return; snap(); hPop(TR.H, TR.kind === 'max', TR.log); draw(TR.H[0]); };
  $('tDelB').onclick = () => { const v = parseVals($('tDel').value)[0]; if (v === undefined) return; snap(); TR.root = bDelete(TR.root, v, TR.log); $('tDel').value = ''; draw(); };
  $('tDel').onkeydown = e => { if (e.key === 'Enter') $('tDelB').click(); };
  $('tUndo').onclick = () => { const s = TR.hist.pop(); if (!s) return; const o = JSON.parse(s); TR.H = o.H; TR.root = o.root; TR.log = o.log; draw(); };
  $('tClr').onclick = () => { snap(); TR.H = []; TR.root = null; TR.log = []; draw(); };
  $('tEx').onclick = () => { snap(); TR.H = []; TR.root = null; const s = EXSEQ[Math.floor(Math.random() * EXSEQ.length)]; TR.log = [`Secuencia de un parcial: ${s.join(', ')}`]; s.forEach(v => TR.kind === 'bst' ? TR.root = bInsert(TR.root, v, TR.log) : hInsert(TR.H, v, TR.kind === 'max', TR.log)); draw(); };
  draw();

  const R = {kind: 'min', target: {}, user: {}, sel: null, marks: null, levels: 1};
  function newChallenge(){
    R.kind = $('rKind').value; R.user = {}; R.marks = null; R.sel = 0; $('rRes').innerHTML = '';
    const pick = n => { const s = new Set(); while (s.size < n) s.add(1 + Math.floor(Math.random() * 99)); return [...s]; };
    let q, t;
    if (R.kind === 'min' || R.kind === 'max'){
      const seq = pick(7 + Math.floor(Math.random() * 4)), pops = Math.floor(Math.random() * 3), H = [];
      seq.forEach(v => hInsert(H, v, R.kind === 'max')); for (let i = 0; i < pops; i++) hPop(H, R.kind === 'max');
      t = heapToTree(H);
      q = `Inserta uno a uno en un montículo ${R.kind === 'min' ? 'ascendente' : 'descendente'}: <b>${seq.join(', ')}</b>${pops ? ` y luego saca la cima ${pops === 1 ? 'una vez' : 'dos veces'}` : ''}. Dibuja cómo queda.`;
    } else {
      let seq, del;
      for (;;){
        seq = pick(7 + Math.floor(Math.random() * 3)); t = null; seq.forEach(v => t = bInsert(t, v));
        if (R.kind === 'bstdel'){ const cand = []; (function go(n){ if (!n) return; if (n.l && n.r) cand.push(n.v); go(n.l); go(n.r); })(t); if (!cand.length) continue; del = cand[Math.floor(Math.random() * cand.length)]; t = bDelete(t, del); }
        if (height(t) <= 5) break;
      }
      q = `Inserta uno a uno en un árbol binario de búsqueda: <b>${seq.join(', ')}</b>${del !== undefined ? ` y luego borra el <b>${del}</b>` : ''}. Dibuja cómo queda.`;
    }
    R.target = toSlots(t); R.levels = 1;
    $('rQ').innerHTML = q; rdraw();
  }
  function rdraw(){
    $('rDraw').innerHTML = slotSVG(R.user, R.sel, R.marks, R.levels);
    $('rSel').textContent = R.sel === null ? 'Selecciona un espacio' : `Posición ${R.sel}${R.sel in R.user ? ', valor ' + R.user[R.sel] : ', vacía'}`;
    $('rDraw').querySelectorAll('[data-slot]').forEach(g => {
      const pick = () => { R.sel = +g.dataset.slot; rdraw(); $('rVal').value = R.sel in R.user ? R.user[R.sel] : ''; $('rVal').focus(); };
      g.addEventListener('click', pick);
      g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' '){ e.preventDefault(); pick(); } });
    });
  }
  function put(){
    const v = parseVals($('rVal').value)[0];
    if (v === undefined || R.sel === null) return;
    R.user[R.sel] = v; R.marks = null;
    const l = 2 * R.sel + 1;
    if (l < 63 && !(l in R.user)) R.sel = l;
    $('rVal').value = ''; rdraw(); $('rVal').focus();
  }
  $('rPut').onclick = put;
  $('rVal').onkeydown = e => { if (e.key === 'Enter') put(); };
  $('rDelN').onclick = () => {
    if (R.sel === null || !(R.sel in R.user)) return;
    (function rm(k){ if (k > 62) return; delete R.user[k]; rm(2 * k + 1); rm(2 * k + 2); })(R.sel);
    R.marks = null; rdraw();
  };
  $('rClear').onclick = () => { R.user = {}; R.sel = 0; R.marks = null; $('rRes').innerHTML = ''; rdraw(); };
  $('rCheck').onclick = () => {
    const keys = new Set([...Object.keys(R.user), ...Object.keys(R.target)].map(Number));
    R.marks = {}; let ok = 0, miss = 0, extra = 0, wrong = 0;
    keys.forEach(k => {
      const u = k in R.user, t = k in R.target;
      if (u && t && R.user[k] === R.target[k]){ R.marks[k] = 'ok'; ok++; }
      else if (u && t){ R.marks[k] = 'bad'; wrong++; }
      else if (u){ R.marks[k] = 'bad'; extra++; }
      else miss++;
    });
    const total = Object.keys(R.target).length;
    const done = ok === total && !extra;
    if (done) saveBest('arb', 100);
    rdraw();
    $('rRes').innerHTML = `<div class="why">${done ? '<b class="ok">Correcto.</b> Todos los nodos están en su lugar.' : `<b class="no">${ok} de ${total} nodos en su lugar.</b> ${wrong ? `${wrong} con el valor equivocado. ` : ''}${extra ? `${extra} sobran. ` : ''}${miss ? `Faltan ${miss}.` : ''} Los rojos están mal.`}</div>`;
  };
  $('rShow').onclick = () => { $('rRes').innerHTML = `<p class="lab-sub">Respuesta:</p>` + slotSVG(R.target, null, null, 1).replace(/tabindex="0" role="button"/g, ''); };
  $('rNew').onclick = newChallenge;
  const FREE = initLibre(() => R.target, () => saveBest('arb', 100));
  const setMode = lib => { $('freeBox').hidden = !lib; $('slotBox').hidden = lib; $('mLibre').classList.toggle('on', lib); $('mSlot').classList.toggle('on', !lib); $('mLibre').setAttribute('aria-pressed', lib); $('mSlot').setAttribute('aria-pressed', !lib); $('rRes').innerHTML = ''; };
  $('mLibre').onclick = () => setMode(true); $('mSlot').onclick = () => setMode(false);
  const nc = newChallenge; newChallenge = function(){ nc(); FREE.reset(); };
  $('rNew').onclick = newChallenge;
  newChallenge();
}

