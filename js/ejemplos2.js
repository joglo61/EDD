/* ============ Ejemplos interactivos del segundo corte (u07 a u09) ============ */

/* ---------- Árboles: modelo y dibujo compartidos por el ABB y el AVL ---------- */
const tN = k => ({k, l: null, r: null, h: 1});
const tH = n => n ? n.h : 0;
const tBal = n => tH(n.l) - tH(n.r);
function tFix(n){ if (!n) return 0; n.h = 1 + Math.max(tFix(n.l), tFix(n.r)); return n.h; }
function tSize(n){ return n ? 1 + tSize(n.l) + tSize(n.r) : 0; }
function tClone(n){ return n ? {k: n.k, l: tClone(n.l), r: tClone(n.r), h: n.h} : null; }
function tTrav(n, kind, out){
  if (!n) return out;
  if (kind === 'pre') out.push(n.k);
  tTrav(n.l, kind, out);
  if (kind === 'in') out.push(n.k);
  tTrav(n.r, kind, out);
  if (kind === 'pos') out.push(n.k);
  return out;
}
/* inserta k; devuelve la raíz nueva, o null si ya estaba. path = claves comparadas */
function bstInsert(root, k, path){
  if (!root) return tN(k);
  let q = root;
  while (true){
    path.push(q.k);
    if (k === q.k) return null;
    if (k < q.k){ if (!q.l){ q.l = tN(k); break; } q = q.l; }
    else { if (!q.r){ q.r = tN(k); break; } q = q.r; }
  }
  return root;
}
function bstFind(root, k, path){
  let q = root;
  while (q){ path.push(q.k); if (k === q.k) return true; q = k < q.k ? q.l : q.r; }
  return false;
}
/* borra k usando el menor de los mayores; info: path, found, kase, succ */
function bstDelete(n, k, info){
  if (!n) return null;
  info.path.push(n.k);
  if (k < n.k){ n.l = bstDelete(n.l, k, info); }
  else if (k > n.k){ n.r = bstDelete(n.r, k, info); }
  else {
    info.found = true;
    if (!n.l){ info.kase = n.r ? 3 : 2; return n.r; }
    if (!n.r){ info.kase = 3; return n.l; }
    let m = n.r; while (m.l) m = m.l;
    info.kase = 4; info.succ = m.k;
    n.k = m.k; n.r = bstDelete(n.r, m.k, {path: []});
  }
  return n;
}
function drawBT(svg, root, o = {}){
  const pos = new Map(); let i = 0, maxd = 0;
  (function go(n, d){ if (!n) return; go(n.l, d + 1); pos.set(n, {x: i++, d}); maxd = Math.max(maxd, d); go(n.r, d + 1); })(root, 0);
  const DX = 40, DY = 56, W = Math.max(300, i * DX + 24), Hh = (maxd + 1) * DY + 16;
  svg.setAttribute('viewBox', `0 0 ${W} ${Hh}`);
  svg.style.width = W + 'px'; svg.style.maxWidth = W > 560 ? 'none' : '100%';
  if (!root){ svg.innerHTML = `<text x="${W / 2}" y="40" text-anchor="middle" font-size="13" fill="var(--muted)">Árbol vacío</text>`; return; }
  const xy = n => { const p = pos.get(n); return [12 + p.x * DX + DX / 2 + (W - 24 - i * DX) / 2, 26 + p.d * DY]; };
  let lines = '', nodes = '';
  (function go(n){
    if (!n) return;
    const [x, y] = xy(n);
    [n.l, n.r].forEach(c => { if (c){ const [cx, cy] = xy(c); lines += `<line x1="${x}" y1="${y}" x2="${cx}" y2="${cy}"/>`; go(c); } });
    const cls = o.bad === n.k ? 'bad' : (o.good && o.good.has(n.k)) ? 'ok' : (o.hl && o.hl.has(n.k)) ? 'hl' : '';
    const lab = o.info ? o.info(n) : '';
    nodes += `<g class="tn ${cls}"><circle cx="${x}" cy="${y}" r="16"/><text x="${x}" y="${y + 5}">${n.k}</text>${lab ? `<text x="${x + 19}" y="${y - 12}" style="font-size:10px;text-anchor:start;fill:var(--muted)">${lab}</text>` : ''}</g>`;
  })(root);
  svg.innerHTML = lines + nodes;
}
const sgn = n => (n < 0 ? '−' : '') + Math.abs(n);
const seqTxt = a => a.length ? a.join(' ') : '(vacío)';
const parseNums = s => String(s).split(/[\s,;]+/).filter(Boolean).map(Number).filter(x => Number.isFinite(x));

/* ---------- U07: árbol binario de búsqueda ---------- */
const LAB_BST = () => `<div class="lab" id="labBst">
  <p class="lab-title">Simulador: árbol binario de búsqueda</p>
  <p class="lab-sub">Inserta, busca y borra. Se cuenta cada comparación. El borrado de un nodo con dos hijos usa el menor de los mayores. Los recorridos se marcan nodo por nodo.</p>
  <div class="row"><label class="inl">Valor <input type="number" id="bsV" value="25" class="short" aria-label="Valor"></label>
  <button class="primary" id="bsIns">Insertar</button><button id="bsFind">Buscar</button><button id="bsDel">Borrar</button></div>
  <div class="row"><button id="bsPre">Pre-orden</button><button id="bsIn">En-orden</button><button id="bsPos">Pos-orden</button></div>
  <div class="row"><button id="bsEx1">Ejemplo 1: 30, 20, 40, 10, 50, 25, 35</button><button id="bsEx2">Ejemplo 2: 50, 40, 35, 30, 25, 20, 10</button><button id="bsReset">Vaciar</button></div>
  <div class="tscroll"><svg class="tsvg" id="bsSvg" role="img" aria-label="Árbol binario de búsqueda"></svg></div>
  <div class="stats"><span>Elementos <b id="bsN">0</b></span><span>Altura <b id="bsH">0</b></span><span>Comparaciones de la última operación <b id="bsC">0</b></span></div>
  <div class="log" id="bsLog"></div>
</div>`;
function initBst(){
  let root = null, log = [], hl = new Set(), good = new Set(), timer = null;
  const stop = () => { if (timer){ clearInterval(timer); timer = null; } };
  const draw = () => {
    tFix(root);
    drawBT($e('bsSvg'), root, {hl, good});
    $e('bsN').textContent = tSize(root); $e('bsH').textContent = tH(root);
    exLog($e('bsLog'), log);
  };
  const val = () => { const v = parseInt($e('bsV').value, 10); return isNaN(v) ? null : v; };
  const setC = n => { $e('bsC').textContent = n; };
  const reset = () => { stop(); root = null; hl = new Set(); good = new Set(); log = ['Árbol vacío.']; setC(0); draw(); };
  const load = arr => {
    stop(); root = null; hl = new Set(); good = new Set();
    arr.forEach(k => { const r = bstInsert(root, k, []); if (r) root = r; });
    log = [`Se insertaron, uno a uno y en ese orden: ${arr.join(', ')}.`]; setC(0); draw();
    log.push(`Altura ${tH(root)} con ${tSize(root)} elementos. ${tH(root) === tSize(root) ? 'Quedó en fila: es una lista enlazada y cada operación cuesta O(N).' : `Lo mejor posible con ${tSize(root)} elementos sería ${Math.floor(Math.log2(tSize(root))) + 1}.`}`);
    draw();
  };
  $e('bsIns').onclick = () => {
    stop(); const v = val(); hl = new Set(); good = new Set(); if (v === null) return;
    const path = [], r = bstInsert(root, v, path);
    if (r === null){ log.push(`Insertar ${v}: ya existe (se compara con ${path.join(' → ')}). Un ABB no guarda repetidos: no cambia nada.`); setC(path.length); return draw(); }
    root = r; hl.add(v);
    log.push(`Insertar ${v}: ${path.length ? 'compara con ' + path.join(' → ') + '; ' : 'el árbol estaba vacío, '}queda como ${path.length ? (v < path[path.length - 1] ? 'hijo izquierdo' : 'hijo derecho') + ' de ' + path[path.length - 1] : 'raíz'}. ${path.length} comparación(es), a lo sumo la altura.`);
    setC(path.length); draw();
  };
  $e('bsFind').onclick = () => {
    stop(); const v = val(); hl = new Set(); good = new Set(); if (v === null) return;
    const path = [], ok = bstFind(root, v, path);
    path.forEach(k => hl.add(k));
    log.push(`Buscar ${v}: ${path.length ? 'recorre ' + path.join(' → ') : 'el árbol está vacío'}. ${ok ? 'Encontrado.' : 'No está.'} ${path.length} comparación(es): solo se baja por una rama.`);
    setC(path.length); draw();
  };
  $e('bsDel').onclick = () => {
    stop(); const v = val(); hl = new Set(); good = new Set(); if (v === null) return;
    const info = {path: [], found: false};
    root = bstDelete(root, v, info);
    if (!info.found){ log.push(`Borrar ${v}: no está (caso 1). Se recorrió ${seqTxt(info.path)}.`); setC(info.path.length); return draw(); }
    const txt = {2: 'es una hoja (caso 2): se quita la referencia del padre.', 3: 'tiene un solo hijo (caso 3): ese hijo ocupa su lugar.', 4: `tiene dos hijos (caso 4): se reemplaza por ${info.succ}, el menor de su subárbol derecho, y ese nodo se borra de abajo.`}[info.kase];
    if (info.kase === 4) good.add(info.succ);
    log.push(`Borrar ${v}: ${txt}`); setC(info.path.length); draw();
  };
  const trav = kind => {
    stop(); hl = new Set(); good = new Set(); draw();
    const seq = tTrav(root, kind, []);
    const nm = {pre: 'Pre-orden (raíz, izquierdo, derecho)', in: 'En-orden (izquierdo, raíz, derecho)', pos: 'Pos-orden (izquierdo, derecho, raíz)'}[kind];
    if (!seq.length){ log.push(`${nm}: el árbol está vacío.`); return draw(); }
    let i = 0, shown = [];
    timer = setInterval(() => {
      if (!document.body.contains($e('bsSvg'))){ stop(); return; }
      hl = new Set([seq[i]]); good = new Set(shown); shown.push(seq[i]); i++;
      drawBT($e('bsSvg'), root, {hl, good});
      if (i === seq.length){ stop(); hl = new Set(); good = new Set(seq); drawBT($e('bsSvg'), root, {hl, good}); log.push(`${nm}: ${seq.join(' ')}${kind === 'in' ? '. Sale ordenado de menor a mayor.' : ''}`); exLog($e('bsLog'), log); }
    }, 420);
  };
  $e('bsPre').onclick = () => trav('pre'); $e('bsIn').onclick = () => trav('in'); $e('bsPos').onclick = () => trav('pos');
  $e('bsEx1').onclick = () => load([30, 20, 40, 10, 50, 25, 35]);
  $e('bsEx2').onclick = () => load([50, 40, 35, 30, 25, 20, 10]);
  $e('bsReset').onclick = reset;
  load([30, 20, 40, 10, 50, 25, 35]);
}

/* ---------- U08: árbol AVL con rotaciones ---------- */
const LAB_AVL = () => `<div class="lab" id="labAvl">
  <p class="lab-title">Simulador: árbol AVL</p>
  <p class="lab-sub">Cada nodo muestra su altura <code>h</code> y su factor de equilibrio <code>f</code> = altura(izq) − altura(der), como en el código de la práctica. Si <code>|f| &gt; 1</code> el nodo se marca en rojo y debes aplicar la rotación (o activar la automática).</p>
  <div class="row"><label class="inl">Valor <input type="number" id="avV" value="35" class="short" aria-label="Valor"></label>
  <button class="primary" id="avIns">Insertar</button><button id="avDel">Borrar</button><button id="avRot" disabled>Aplicar la rotación</button>
  <label class="inl"><input type="checkbox" id="avAuto"> Rotar automáticamente</label></div>
  <div class="row"><button id="avEx">Ejemplo de clase: 14, 6, 24, 35, 59, 17, 21, 32, 4, 7</button><button id="avInc">Insertar 1 a 15 en orden</button><button id="avReset">Vaciar</button></div>
  <div class="tscroll"><svg class="tsvg" id="avSvg" role="img" aria-label="Árbol AVL"></svg></div>
  <div class="stats"><span>Elementos <b id="avN">0</b></span><span>Altura del AVL <b id="avH">0</b></span><span>Altura si fuera un ABB sin equilibrar <b id="avB">0</b></span><span>Giros (la doble cuenta 2) <b id="avR">0</b></span></div>
  <div class="log" id="avLog"></div>
</div>`;
function initAvl(){
  let root = null, plain = null, log = [], rots = 0, pend = null, good = new Set();
  const classify = n => {
    const f = tBal(n);
    if (f > 1) return tBal(n.l) >= 0 ? 'LL' : 'LR';
    if (f < -1) return tBal(n.r) <= 0 ? 'RR' : 'RL';
    return null;
  };
  const NAME = {LL: 'izquierda-izquierda: rotación simple a la derecha', RR: 'derecha-derecha: rotación simple a la izquierda', LR: 'izquierda-derecha: rotación doble (primero a la izquierda sobre el hijo izquierdo, luego a la derecha)', RL: 'derecha-izquierda: rotación doble (primero a la derecha sobre el hijo derecho, luego a la izquierda)'};
  const rotR = z => { const y = z.l; z.l = y.r; y.r = z; return y; };
  const rotL = z => { const y = z.r; z.r = y.l; y.l = z; return y; };
  const findBad = n => { if (!n) return null; return findBad(n.l) || findBad(n.r) || (Math.abs(tBal(n)) > 1 ? n : null); };
  const swap = (n, m) => { if (n === root) root = m; else (function go(p){ if (!p) return; if (p.l === n){ p.l = m; return; } if (p.r === n){ p.r = m; return; } go(p.l); go(p.r); })(root); };
  const draw = () => {
    tFix(root); tFix(plain);
    drawBT($e('avSvg'), root, {bad: pend ? pend.k : null, good, info: n => `h${n.h} f${tBal(n) > 0 ? '+' : ''}${sgn(tBal(n))}`});
    $e('avN').textContent = tSize(root); $e('avH').textContent = tH(root); $e('avB').textContent = tH(plain); $e('avR').textContent = rots;
    $e('avRot').disabled = !pend; $e('avIns').disabled = !!pend; $e('avDel').disabled = !!pend;
    exLog($e('avLog'), log);
  };
  const check = () => {
    tFix(root);
    const b = findBad(root);
    if (!b){ pend = null; return; }
    const c = classify(b);
    pend = {k: b.k, c};
    log.push(`Desequilibrio en ${b.k}: f = ${tH(b.l)} − ${tH(b.r)} = ${sgn(tBal(b))}. Caso ${NAME[c]}.`);
    if ($e('avAuto').checked) apply();
  };
  function apply(){
    if (!pend) return;
    const find = (p, k) => !p ? null : p.k === k ? p : (k < p.k ? find(p.l, k) : find(p.r, k));
    const n = find(root, pend.k);
    const c = pend.c; let m;
    if (c === 'LL') m = rotR(n);
    else if (c === 'RR') m = rotL(n);
    else if (c === 'LR'){ n.l = rotL(n.l); m = rotR(n); }
    else { n.r = rotR(n.r); m = rotL(n); }
    swap(n, m); rots += c.length === 2 && c[0] === c[1] ? 1 : 2;
    log.push(`Rotación aplicada: ${m.k} queda como raíz de ese subárbol. Las rotaciones son O(1): solo cambian referencias.`);
    good = new Set([m.k]); pend = null; tFix(root); check(); draw();
  }
  const val = () => { const v = parseInt($e('avV').value, 10); return isNaN(v) ? null : v; };
  const insert = v => {
    const path = [], r = bstInsert(root, v, path);
    if (r === null){ log.push(`Insertar ${v}: ya existe, no cambia nada.`); return; }
    root = r; const p2 = bstInsert(plain, v, []); plain = p2 || plain || tN(v);
    log.push(`Insertar ${v}: baja por ${path.length ? path.join(' → ') : 'la raíz'} y se actualizan h y f de ese camino hacia arriba.`);
    check();
  };
  const reset = () => { root = null; plain = null; log = ['Árbol vacío.']; rots = 0; pend = null; good = new Set(); draw(); };
  $e('avIns').onclick = () => { const v = val(); if (v === null) return; good = new Set(); insert(v); draw(); };
  $e('avDel').onclick = () => {
    const v = val(); if (v === null) return; good = new Set();
    const info = {path: [], found: false};
    root = bstDelete(root, v, info); plain = bstDelete(plain, v, {path: []});
    if (!info.found){ log.push(`Borrar ${v}: no está.`); return draw(); }
    log.push(`Borrar ${v}: ${info.kase === 4 ? `se reemplaza por su sucesor ${info.succ}` : info.kase === 3 ? 'un hijo ocupa su lugar' : 'era una hoja'}. Se recalculan h y f hacia la raíz.`);
    check(); draw();
  };
  $e('avRot').onclick = apply;
  $e('avAuto').onchange = () => { if ($e('avAuto').checked && pend) apply(); };
  $e('avEx').onclick = () => {
    reset(); const auto = $e('avAuto').checked; $e('avAuto').checked = true;
    [14, 6, 24, 35, 59, 17, 21, 32, 4, 7].forEach(insert);
    $e('avAuto').checked = auto; log.push(`Terminó: altura ${tH(root)} con ${tSize(root)} elementos y ${rots} giro(s); una rotación doble cuenta como 2 giros.`); draw();
  };
  $e('avInc').onclick = () => {
    reset(); const auto = $e('avAuto').checked; $e('avAuto').checked = true;
    for (let i = 1; i <= 15; i++) insert(i);
    $e('avAuto').checked = auto; log.push(`Insertar 1 a 15 en orden: el ABB quedaría de altura 15; el AVL quedó de altura ${tH(root)} (el mínimo posible).`); draw();
  };
  $e('avReset').onclick = reset;
  reset();
}

/* ---------- U09: tabla hash con encadenamiento ---------- */
const LAB_HASH = () => `<div class="lab" id="labHash">
  <p class="lab-title">Simulador: tabla hash con encadenamiento</p>
  <p class="lab-sub">La función es <code>h(x) = x % M</code>. Cada posición guarda una lista; un elemento nuevo va al final de su lista. Cambia M para ver cómo se redistribuye.</p>
  <div class="row"><label class="inl">M <input type="number" id="hsM" value="7" min="2" max="16" class="short" aria-label="Tamaño M"></label><button id="hsSetM">Cambiar M</button>
  <label class="inl">Valor <input type="number" id="hhV" value="22" class="short" aria-label="Valor"></label>
  <button class="primary" id="hhIns">Insertar</button><button id="hhFind">Buscar</button><button id="hhDel">Borrar</button></div>
  <div class="row"><button id="hhEx">Ejemplo de clase: 8, 14, 19, 3, 10, 9, 12, 1, 6, 15</button><button id="hhMul">Múltiplos de 4 (del 4 al 40)</button><button id="hhReset">Vaciar</button></div>
  <div class="hbox" id="hhTab"></div>
  <div class="stats"><span>Elementos n <b id="hhN">0</b></span><span>Posiciones M <b id="hhMM">7</b></span><span>Factor de carga n/M <b id="hhA">0</b></span><span>Lista más larga <b id="hhL">0</b></span><span>Comparaciones de la última operación <b id="hhC">0</b></span></div>
  <div class="log" id="hhLog"></div>
</div>`;
function initHash(){
  let M = 7, order = [], T, log = [], hlSlot = -1, hlKey = null;
  const build = () => { T = Array.from({length: M}, () => []); order.forEach(k => T[((k % M) + M) % M].push(k)); };
  const slot = k => ((k % M) + M) % M;
  const draw = () => {
    $e('hhTab').innerHTML = T.map((ch, i) => `<div class="hrow${i === hlSlot ? ' cur' : ''}"><span class="hidx">${i}</span>${ch.length ? ch.map(k => `<span class="hnode${k === hlKey ? ' hit' : ''}">${k}</span>`).join('<span class="harr">→</span>') : '<span class="hnil">∅</span>'}</div>`).join('');
    const L = Math.max(0, ...T.map(c => c.length));
    $e('hhN').textContent = order.length; $e('hhMM').textContent = M; $e('hhA').textContent = (order.length / M).toFixed(2).replace('.', ','); $e('hhL').textContent = L;
    exLog($e('hhLog'), log);
  };
  const val = () => { const v = parseInt($e('hhV').value, 10); return isNaN(v) ? null : v; };
  const ins = v => {
    const s = slot(v); hlSlot = s; hlKey = null;
    if (T[s].includes(v)){ log.push(`Insertar ${v}: h = ${v} % ${M} = ${s}. Ya estaba en la lista (${T[s].indexOf(v) + 1} comparación(es)). Un conjunto no guarda repetidos.`); $e('hhC').textContent = T[s].indexOf(v) + 1; hlKey = v; return; }
    const col = T[s].length;
    T[s].push(v); order.push(v); hlKey = v;
    log.push(`Insertar ${v}: h = ${v} % ${M} = ${s}. ${col ? `Colisión con ${T[s].slice(0, -1).join(', ')}: se encadena al final de la lista.` : 'La posición estaba libre.'}`);
    $e('hhC').textContent = col;
  };
  $e('hhIns').onclick = () => { const v = val(); if (v === null) return; ins(v); draw(); };
  $e('hhFind').onclick = () => {
    const v = val(); if (v === null) return; const s = slot(v), i = T[s].indexOf(v);
    hlSlot = s; hlKey = i >= 0 ? v : null; const c = i >= 0 ? i + 1 : T[s].length;
    log.push(`Buscar ${v}: h = ${v} % ${M} = ${s}. Solo se mira esa lista (${T[s].length} elemento(s)): ${i >= 0 ? 'encontrado' : 'no está'} con ${c} comparación(es).`);
    $e('hhC').textContent = c; draw();
  };
  $e('hhDel').onclick = () => {
    const v = val(); if (v === null) return; const s = slot(v), i = T[s].indexOf(v);
    hlSlot = s; hlKey = null;
    if (i < 0){ log.push(`Borrar ${v}: h = ${s}; no está en esa lista.`); $e('hhC').textContent = T[s].length; return draw(); }
    T[s].splice(i, 1); order.splice(order.indexOf(v), 1);
    log.push(`Borrar ${v}: h = ${s}; se busca en su lista y se quita (${i + 1} comparación(es)).`); $e('hhC').textContent = i + 1; draw();
  };
  const loadList = (m, arr, msg) => { M = m; $e('hsM').value = m; order = []; build(); log = []; hlSlot = -1; hlKey = null; arr.forEach(ins); hlSlot = -1; hlKey = null; log.push(msg); $e('hhC').textContent = 0; draw(); };
  $e('hhEx').onclick = () => loadList(7, [8, 14, 19, 3, 10, 9, 12, 1, 6, 15], 'Con M = 7 (primo) los 10 elementos quedan repartidos: la lista más larga tiene 3.');
  $e('hhMul').onclick = () => loadList(+$e('hsM').value || 8, [4, 8, 12, 16, 20, 24, 28, 32, 36, 40], 'Prueba con M = 8 y luego con M = 7 usando «Cambiar M»: con M = 8 todos los múltiplos de 4 caen en solo dos posiciones.');
  $e('hsSetM').onclick = () => {
    const m = parseInt($e('hsM').value, 10); if (isNaN(m) || m < 2 || m > 16) return;
    M = m; build(); hlSlot = -1; hlKey = null;
    log.push(`M = ${M}: se recalcula h de los ${order.length} elementos y se reubican. ${[2, 3, 5, 7, 11, 13].includes(M) ? 'M es primo.' : 'M no es primo: los patrones de los datos pueden amontonarse.'}`); draw();
  };
  $e('hhReset').onclick = () => { order = []; build(); log = ['Tabla vacía.']; hlSlot = -1; hlKey = null; $e('hhC').textContent = 0; draw(); };
  build(); log = ['Tabla vacía. Inserta valores o carga el ejemplo de clase.']; draw();
}

/* ---------- U09: la paradoja del cumpleaños ---------- */
const LAB_BDAY = () => `<div class="lab" id="labBday">
  <p class="lab-title">Ejemplo: ¿cuántas personas hacen falta para una colisión?</p>
  <p class="lab-sub">Se reparten N personas al azar entre 365 días (la «tabla» tiene M = 365 posiciones). Mira cuánto crece la probabilidad de que dos caigan en la misma posición.</p>
  <div class="row"><label class="inl wide">N personas <input type="range" id="bdN" min="2" max="80" value="23" aria-label="Personas"><b id="bdNv">23</b></label></div>
  <div class="stats"><span>Parejas N(N−1)/2 <b id="bdP">0</b></span><span>Probabilidad exacta de colisión <b id="bdE">0</b></span><span>Cuenta de la clase: parejas ÷ 365 <b id="bdA">0</b></span></div>
  <div class="log" id="bdLog"></div>
</div>`;
function initBday(){
  const exact = n => { let p = 1; for (let i = 0; i < n; i++) p *= (365 - i) / 365; return 1 - p; };
  const pct = x => (Math.round(x * 1000) / 10).toString().replace('.', ',') + ' %';
  const upd = () => {
    const n = +$e('bdN').value; $e('bdNv').textContent = n;
    $e('bdP').textContent = n * (n - 1) / 2; $e('bdE').textContent = pct(exact(n)); $e('bdA').textContent = pct(Math.min(1, n * (n - 1) / 2 / 365));
    const k = [10, 20, 23, 30, 40, 50, 70].map(m => `N = ${m}: ${pct(exact(m))}`);
    exLog($e('bdLog'), ['Probabilidad exacta de colisión:', ...k, '', 'Con ~23 personas ya pasa del 50 %. La cuenta de la clase (parejas / 365) es una aproximación que da cerca de 20; la fórmula exacta da 23.', 'Conclusión: las colisiones aparecen mucho antes de llenar la tabla, así que hay que manejarlas.']);
  };
  $e('bdN').oninput = upd; upd();
}

/* ---------- U09: operaciones de conjuntos ---------- */
const LAB_SETS = () => `<div class="lab" id="labSets">
  <p class="lab-title">Ejemplo: operaciones entre conjuntos</p>
  <p class="lab-sub">Escribe los elementos de A y de B separados por comas. Los repetidos desaparecen. En Python el orden al imprimir un conjunto no está garantizado; aquí se muestran ordenados para leerlos mejor.</p>
  <div class="row"><label class="inl wide">A <input type="text" id="stA" value="0, 1, 1, 2, 3, 5, 8, 13, 21" aria-label="Conjunto A" style="flex:1"></label></div>
  <div class="row"><label class="inl wide">B <input type="text" id="stB" value="2, 3, 5, 7, 11, 13, 17, 19" aria-label="Conjunto B" style="flex:1"></label></div>
  <div class="row"><label class="inl">¿x en A? <input type="number" id="stX" value="8" class="short" aria-label="Valor x"></label></div>
  <div class="tbl"><table><thead><tr><th>Python</th><th>Resultado</th><th>Costo</th></tr></thead><tbody id="stBody"></tbody></table></div>
</div>`;
function initSets(){
  const show = s => '{' + [...s].sort((a, b) => a - b).join(', ') + '}';
  const upd = () => {
    const A = new Set(parseNums($e('stA').value)), B = new Set(parseNums($e('stB').value)), x = parseInt($e('stX').value, 10);
    const inter = new Set([...A].filter(v => B.has(v))), uni = new Set([...A, ...B]), dif = new Set([...A].filter(v => !B.has(v))), sim = new Set([...uni].filter(v => !inter.has(v)));
    const sub = (X, Y) => [...X].every(v => Y.has(v));
    const eq = A.size === B.size && sub(A, B);
    const rows = [
      ['len(A)', A.size, 'O(1)'], [`${isNaN(x) ? 'x' : x} in A`, isNaN(x) ? '—' : (A.has(x) ? 'True' : 'False'), 'O(1)'],
      ['A &amp; B', show(inter), 'O(M + N)'], ['A | B', show(uni), 'O(M + N)'], ['A - B', show(dif), 'O(M + N)'], ['A ^ B', show(sim), 'O(M + N)'],
      ['A &lt;= B', sub(A, B) ? 'True' : 'False', 'O(M + N)'], ['B &lt;= A', sub(B, A) ? 'True' : 'False', 'O(M + N)'], ['A == B', eq ? 'True' : 'False', 'O(M + N)']
    ];
    $e('stBody').innerHTML = rows.map(r => `<tr><td class="mono">${r[0]}</td><td class="mono">${r[1]}</td><td>${chips('[[' + r[2] + ']]')}</td></tr>`).join('');
  };
  ['stA', 'stB', 'stX'].forEach(id => $e(id).addEventListener('input', upd)); upd();
}
