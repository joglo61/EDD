/* ============ Ejemplos interactivos por tema ============ */
const $e = id => document.getElementById(id);
const exLog = (el, L) => { el.textContent = L.join('\n'); el.scrollTop = 1e6; };
const hex = n => '0x' + n.toString(16).toUpperCase();

/* ---------- U02: arreglo estático en memoria ---------- */
const LAB_ARR = () => `<div class="lab" id="labArr">
  <p class="lab-title">Ejemplo: el arreglo dentro de la memoria</p>
  <p class="lab-sub">10 casillas de memoria contiguas de 4 bytes. El arreglo ocupa un tramo; <code>dir</code> es la dirección de su primer elemento. Indexa, inserta o borra y mira cuántos elementos hay que correr.</p>
  <div class="row"><label class="inl">Índice <input type="number" id="arI" value="2" min="0" class="short" aria-label="Índice"></label><label class="inl">Valor <input type="number" id="arV" value="99" class="short" aria-label="Valor"></label>
  <button class="primary" id="arGet">Indexar</button><button id="arIns">Insertar en el índice</button><button id="arDel">Borrar el índice</button><button id="arReset">Reiniciar</button></div>
  <div class="cells ptrs" id="arCells"></div>
  <div class="stats"><span>size <b id="arSize"></b></span><span>dir <b id="arDir"></b></span><span>Movimientos de la última operación <b id="arMov">0</b></span></div>
  <div class="log" id="arLog"></div>
</div>`;
function initArr(){
  const M = 10, BASE = 0x100;
  let mem, off, size, hl, mv, log;
  const reset = () => { mem = Array(M).fill(null); off = 2; size = 6; [10, 20, 30, 40, 50, 60].forEach((v, i) => mem[off + i] = v); hl = []; mv = []; log = ['Arreglo [10, 20, 30, 40, 50, 60] en las casillas 2 a 7.']; draw(); };
  function draw(){
    $e('arCells').innerHTML = mem.map((v, k) => {
      const i = k - off, inA = i >= 0 && i < size;
      const cls = hl.includes(k) ? 'hl' : mv.includes(k) ? 'mv' : inA ? 'full' : 'empty';
      return `<div class="cell ${cls}">${inA ? v : ''}${inA ? `<em>${i}</em>` : ''}<i>${hex(BASE + 4 * k)}</i></div>`;
    }).join('');
    $e('arSize').textContent = size; $e('arDir').textContent = hex(BASE + 4 * off);
    $e('arMov').textContent = mv.length; exLog($e('arLog'), log);
  }
  const idx = () => parseInt($e('arI').value, 10);
  $e('arGet').onclick = () => {
    const i = idx(); hl = []; mv = [];
    if (isNaN(i) || i < 0 || i >= size){ log.push(`Indexar ${i}: fuera de rango (0 a ${size - 1}).`); return draw(); }
    hl = [off + i];
    log.push(`A[${i}]: dir + ${i}·4 = ${hex(BASE + 4 * off)} + ${4 * i} = ${hex(BASE + 4 * (off + i))} → ${mem[off + i]}. Una cuenta, sin recorrer: O(1).`);
    draw();
  };
  $e('arIns').onclick = () => {
    const i = idx(), v = parseInt($e('arV').value, 10); hl = []; mv = [];
    if (isNaN(i) || i < 0 || i > size || isNaN(v)){ log.push(`Insertar en ${i}: índice válido de 0 a ${size}.`); return draw(); }
    const izq = off > 0, der = off + size < M;
    if (!izq && !der){ log.push(`Insertar en ${i}: no hay casilla libre contigua. Habría que buscar otro tramo de ${size + 1} casillas y mudar los ${size} elementos: O(N).`); return draw(); }
    const corrIzq = i, corrDer = size - i;
    const porIzq = izq && (!der || corrIzq < corrDer);
    if (porIzq){
      for (let k = 0; k < i; k++){ mem[off - 1 + k] = mem[off + k]; mv.push(off - 1 + k); }
      off--; mem[off + i] = v;
      log.push(`Insertar ${v} en ${i}: se corren a la izquierda los ${corrIzq} de antes y dir baja 4 bytes. ${corrIzq} movimiento(s).`);
    } else {
      for (let k = size - 1; k >= i; k--){ mem[off + k + 1] = mem[off + k]; mv.push(off + k + 1); }
      mem[off + i] = v;
      log.push(`Insertar ${v} en ${i}: se corren a la derecha los ${corrDer} de después. ${corrDer} movimiento(s).`);
    }
    size++; hl = [off + i];
    log.push(`  El lado más corto tiene como mucho N/2 elementos: sigue siendo O(N).`);
    draw();
  };
  $e('arDel').onclick = () => {
    const i = idx(); hl = []; mv = [];
    if (isNaN(i) || i < 0 || i >= size){ log.push(`Borrar ${i}: fuera de rango (0 a ${size - 1}).`); return draw(); }
    const v = mem[off + i];
    if (i === 0){
      mem[off] = null; off++;
      log.push(`Borrar el primero (${v}): no se corre nada, solo dir sube 4 bytes. 0 movimientos: O(1).`);
    } else if (i < size - 1 - i){
      for (let k = i - 1; k >= 0; k--){ mem[off + k + 1] = mem[off + k]; mv.push(off + k + 1); }
      mem[off] = null; off++;
      log.push(`Borrar A[${i}] = ${v}: se corren a la derecha los ${i} de antes y dir sube 4 bytes. ${i} movimiento(s).`);
    } else {
      const n = size - 1 - i;
      for (let k = i; k < size - 1; k++){ mem[off + k] = mem[off + k + 1]; mv.push(off + k); }
      mem[off + size - 1] = null;
      log.push(`Borrar A[${i}] = ${v}: se corren a la izquierda los ${n} de después. ${n} movimiento(s).${n === 0 ? ' Borrar el último es O(1).' : ''}`);
    }
    size--; draw();
  };
  $e('arReset').onclick = reset;
  reset();
}

/* ---------- U03: Josephus ---------- */
const LAB_JOS = () => `<div class="lab" id="labJos">
  <p class="lab-title">Ejemplo: Josephus con la solución 2 (calcular el salto)</p>
  <p class="lab-sub">Cada paso calcula el índice a eliminar con módulo y lo borra del arreglo dinámico. El borrado corre a la izquierda los que están después.</p>
  <div class="row"><label class="inl">N <input type="number" id="jsN" value="7" min="2" max="60" class="short" aria-label="Jugadores"></label><label class="inl">k <input type="number" id="jsK" value="3" min="1" class="short" aria-label="Salto k"></label>
  <button id="jsReset">Empezar</button><button class="primary" id="jsStep">Siguiente eliminación</button><button id="jsAll">Hasta el final</button><button id="jsOrig">Original (41, 3)</button></div>
  <svg id="jsSvg" class="jcirc" viewBox="170 0 300 300" role="img" aria-label="Jugadores en círculo"></svg>
  <div class="cells ptrs" id="jsCells"></div>
  <div class="stats"><span>Vivos <b id="jsVivos"></b></span><span>Corrimientos acumulados <b id="jsMov">0</b></span><span>Pasos <b id="jsPasos">0</b></span></div>
  <div class="log" id="jsLog"></div>
</div>`;
function initJos(){
  let N, k, A, pos, dead, last, mov, pasos, log;
  function reset(){
    N = Math.min(60, Math.max(2, parseInt($e('jsN').value, 10) || 7)); k = Math.max(1, parseInt($e('jsK').value, 10) || 3);
    $e('jsN').value = N; $e('jsK').value = k;
    A = Array.from({length: N}, (_, i) => i + 1); pos = 0; dead = []; last = -1; mov = 0; pasos = 0;
    log = [`${N} jugadores, se cuenta de ${k} en ${k}. Empieza a contar el jugador 1 (índice 0).`]; draw();
  }
  function step(){
    if (A.length <= 1) return;
    const vivos = A.length, idx = (pos + k - 1) % vivos, who = A[idx], corr = vivos - 1 - idx;
    log.push(`(${pos} + ${k} − 1) mod ${vivos} = ${idx} → sale el ${who}; se corren ${corr}.`);
    A.splice(idx, 1); dead.push(who); last = who; mov += corr; pasos++;
    pos = idx % A.length;
    if (A.length === 1) log.push(`Queda el ${A[0]}: es el puesto seguro. ${pasos} pasos y ${mov} corrimientos → O(N²) por los borrados.`);
  }
  function draw(){
    const R = 125, cx = 320, cy = 150, r = N > 30 ? 9 : N > 16 ? 12 : 16;
    let g = '';
    for (let j = 1; j <= N; j++){
      const a = -Math.PI / 2 + 2 * Math.PI * (j - 1) / N, x = cx + R * Math.cos(a), y = cy + R * Math.sin(a);
      const d = dead.includes(j), nxt = A.length > 1 && A[pos] === j, win = A.length === 1 && A[0] === j;
      const fill = win ? 'var(--good-soft)' : j === last ? 'var(--marker)' : d ? 'transparent' : 'var(--accent-soft)';
      g += `<g><circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${d ? 'var(--muted)' : 'var(--accent)'}" stroke-width="${nxt ? 3 : 1.5}" ${d ? 'stroke-dasharray="3 3"' : ''}/><text x="${x}" y="${y + 4}" text-anchor="middle" font-size="${N > 30 ? 9 : 12}" fill="${d ? 'var(--muted)' : 'var(--ink)'}">${j}</text></g>`;
    }
    g += `<text x="${cx}" y="${cy - 4}" text-anchor="middle" font-size="13" fill="var(--muted)">${A.length === 1 ? 'Gana el ' + A[0] : 'Cuenta desde el ' + A[pos]}</text>`;
    g += `<text x="${cx}" y="${cy + 14}" text-anchor="middle" font-size="11" fill="var(--muted)">${dead.length ? 'Salieron: ' + dead.slice(-6).join(', ') + (dead.length > 6 ? '…' : '') : ''}</text>`;
    $e('jsSvg').innerHTML = g;
    $e('jsCells').innerHTML = A.map((v, i) => `<div class="cell ${A.length === 1 ? 'done' : i === pos ? 'hl' : 'full'}">${v}${i === pos && A.length > 1 ? '<em>pos</em>' : ''}<i>${i}</i></div>`).join('');
    $e('jsVivos').textContent = A.length; $e('jsMov').textContent = mov; $e('jsPasos').textContent = pasos;
    exLog($e('jsLog'), log);
  }
  $e('jsReset').onclick = reset;
  $e('jsStep').onclick = () => { step(); draw(); };
  $e('jsAll').onclick = () => { while (A.length > 1) step(); draw(); };
  $e('jsOrig').onclick = () => { $e('jsN').value = 41; $e('jsK').value = 3; reset(); };
  reset();
}

/* ---------- U04: búsqueda binaria ---------- */
const LAB_BIN = () => `<div class="lab" id="labBin">
  <p class="lab-title">Ejemplo: búsqueda binaria vuelta por vuelta</p>
  <p class="lab-sub">I = inicio, M = medio, F = fin. Las casillas grises ya se descartaron. Compara las vueltas con las que haría la búsqueda lineal.</p>
  <div class="row"><select id="bnMode" aria-label="Variante"><option value="clase">Buscar e (versión de clase)</option><option value="left">Primer índice con valor ≥ e (bisect_left)</option></select>
  <label class="inl">e <input type="number" id="bnX" value="33" class="short" aria-label="Valor a buscar"></label>
  <button id="bnStart">Empezar</button><button class="primary" id="bnStep">Siguiente vuelta</button><button id="bnRand">Arreglo aleatorio</button></div>
  <div class="cells ptrs" id="bnCells"></div>
  <div class="stats"><span>Vueltas binaria <b id="bnV">0</b></span><span>Comparaciones lineal <b id="bnL">–</b></span><span>N <b id="bnN"></b></span></div>
  <div class="log" id="bnLog"></div>
</div>`;
function initBin(){
  let X = [3, 8, 12, 15, 21, 27, 33, 40, 48], x, mode, lo, hi, m, v, done, found, log;
  function start(){
    x = parseInt($e('bnX').value, 10); if (isNaN(x)) x = 33; mode = $e('bnMode').value;
    lo = 0; hi = mode === 'clase' ? X.length - 1 : X.length; m = -1; v = 0; done = false; found = -1;
    log = [`X = [${X.join(', ')}], buscar ${x}. ${mode === 'clase' ? 'inicio = 0, fin = N − 1 = ' + hi : 'lo = 0, hi = N = ' + hi + ' (hi puede ser N: «después del último»)'}.`];
    draw();
  }
  function step(){
    if (done) return;
    if (mode === 'clase'){
      if (lo > hi){ done = true; log.push(`inicio ${lo} > fin ${hi}: no está → retorna −1.`); return; }
      m = (lo + hi) >> 1; v++;
      if (X[m] === x){ done = true; found = m; log.push(`Vuelta ${v}: medio = (${lo} + ${hi}) // 2 = ${m}, X[${m}] = ${X[m]} = e → retorna ${m}.`); }
      else if (x < X[m]){ log.push(`Vuelta ${v}: medio = ${m}, X[${m}] = ${X[m]} > ${x} → fin = ${m - 1}.`); hi = m - 1; }
      else { log.push(`Vuelta ${v}: medio = ${m}, X[${m}] = ${X[m]} < ${x} → inicio = ${m + 1}.`); lo = m + 1; }
    } else {
      if (lo >= hi){ done = true; found = lo; log.push(`lo = hi = ${lo} → retorna ${lo}. ${lo < X.length && X[lo] === x ? 'Ahí está la primera aparición de ' + x + '.' : x + ' no está: iría en el índice ' + lo + '.'}`); return; }
      m = (lo + hi) >> 1; v++;
      if (X[m] < x){ log.push(`Vuelta ${v}: m = ${m}, X[${m}] = ${X[m]} < ${x} → lo = ${m + 1}.`); lo = m + 1; }
      else { log.push(`Vuelta ${v}: m = ${m}, X[${m}] = ${X[m]} ≥ ${x} → hi = ${m} (podría ser la primera).`); hi = m; }
    }
    if (done){
      const li = X.indexOf(x);
      $e('bnL').textContent = li >= 0 ? li + 1 : X.length;
    }
  }
  function draw(){
    const L = mode === 'clase' ? [lo, hi] : [lo, hi - 1];
    $e('bnCells').innerHTML = X.map((val, i) => {
      const out = !(i >= L[0] && i <= L[1]);
      const cls = done && i === found && X[i] === x ? 'done' : i === m && !done ? 'hl' : out ? 'off' : 'full';
      const tag = [i === lo && !done ? 'I' : '', i === m && !done ? 'M' : '', i === (mode === 'clase' ? hi : hi - 1) && !done ? 'F' : ''].filter(Boolean).join('');
      return `<div class="cell ${cls}">${val}${tag ? `<em>${tag}</em>` : ''}<i>${i}</i></div>`;
    }).join('');
    $e('bnV').textContent = v; $e('bnN').textContent = X.length;
    if (!done) $e('bnL').textContent = '–';
    exLog($e('bnLog'), log);
  }
  $e('bnStart').onclick = start;
  $e('bnMode').onchange = start;
  $e('bnStep').onclick = () => { step(); draw(); };
  $e('bnRand').onclick = () => {
    const n = 15, S = []; let a = Math.floor(Math.random() * 5);
    for (let i = 0; i < n; i++){ a += Math.floor(Math.random() * 6); S.push(a); }
    X = S; $e('bnX').value = X[Math.floor(Math.random() * n)]; start();
  };
  start();
}

/* ---------- U04: ¿ordenar o buscar lineal? ---------- */
const LAB_COST = () => `<div class="lab" id="labCost">
  <p class="lab-title">Ejemplo: ¿cuándo compensa ordenar?</p>
  <p class="lab-sub">Mueve N (datos) y M (búsquedas). Se comparan las fórmulas de arriba con log₂N real.</p>
  <div class="row"><label class="inl wide">N = <b id="ctNv"></b><input type="range" id="ctN" min="1" max="6" step="0.01" value="2" aria-label="N (escala logarítmica)"></label></div>
  <div class="row"><label class="inl wide">M = <b id="ctMv"></b><input type="range" id="ctM" min="0" max="6" step="0.01" value="0" aria-label="M (escala logarítmica)"></label></div>
  <div class="bars" id="ctBars"></div>
  <p class="status" id="ctRes"></p>
</div>`;
function initCost(){
  const f = n => Math.round(n).toLocaleString('es-CO');
  function draw(){
    const N = Math.round(10 ** +$e('ctN').value), M = Math.max(1, Math.round(10 ** +$e('ctM').value)), lg = Math.log2(N);
    const lin = N + M * N, ord = N + N * lg + M * lg, mx = Math.max(lin, ord);
    $e('ctNv').textContent = f(N); $e('ctMv').textContent = f(M);
    const bar = (lab, val, win) => `<div class="bar"><span>${lab}</span><div><i style="width:${Math.max(1, 100 * val / mx)}%" class="${win ? 'win' : ''}"></i></div><b>${f(val)}</b></div>`;
    $e('ctBars').innerHTML = bar('Lineal: N + M·N', lin, lin <= ord) + bar('Ordenar + binaria: N + N·log₂N + M·log₂N', ord, ord < lin);
    const Mc = Math.ceil((N * lg) / Math.max(1e-9, N - lg));
    $e('ctRes').textContent = (lin <= ord ? 'Gana buscar lineal. ' : 'Gana ordenar y buscar binario. ') + (N > lg ? `Con N = ${f(N)}, ordenar compensa desde unas ${f(Mc)} búsquedas.` : '');
  }
  $e('ctN').oninput = draw; $e('ctM').oninput = draw;
  draw();
}

/* ---------- U05: lista doblemente enlazada ---------- */
const LAB_LL = () => `<div class="lab" id="labLL">
  <p class="lab-title">Ejemplo: lista doblemente enlazada</p>
  <p class="lab-sub">Cada caja es un nodo en una dirección de memoria cualquiera. Para llegar a un índice se salta desde el extremo más cercano: los nodos numerados son los saltos.</p>
  <div class="row"><label class="inl">Valor <input type="number" id="llV" value="25" class="short" aria-label="Valor"></label><label class="inl">Índice <input type="number" id="llI" value="2" min="0" class="short" aria-label="Índice"></label></div>
  <div class="row"><button id="llAF">Insertar al inicio</button><button id="llAL">Insertar al final</button><button id="llAI">Insertar en el índice</button></div>
  <div class="row"><button id="llDF">Borrar el primero</button><button id="llDL">Borrar el último</button><button id="llDI">Borrar el índice</button><button class="primary" id="llGet">Indexar</button><button id="llFind">Buscar el valor</button><button id="llReset">Reiniciar</button></div>
  <div class="ll" id="llBox"></div>
  <div class="stats"><span>size <b id="llSize"></b></span><span>Saltos de la última operación <b id="llHops">0</b></span><span>Enlaces cambiados <b id="llLinks">0</b></span></div>
  <div class="log" id="llLog"></div>
</div>`;
function initLL(){
  let L, addr, hops, path, hl, links, log;
  const newAddr = () => { addr = (addr * 37 + 11) % 200 + 16; return addr; };
  const node = v => ({v, a: newAddr()});
  function reset(){ addr = 5; L = [10, 20, 30, 40, 50].map(node); hops = 0; path = []; hl = -1; links = 0; log = ['Lista [10, 20, 30, 40, 50]: first apunta al 10 y last al 50.']; draw(); }
  function walk(i){
    path = [];
    if (i < L.length / 2){ for (let j = 0; j <= i; j++) path.push(j); hops = i; return `desde first, ${i} salto(s) con next`; }
    for (let j = L.length - 1; j >= i; j--) path.push(j); hops = L.length - 1 - i; return `desde last, ${hops} salto(s) con prev`;
  }
  function draw(){
    const n = L.length;
    $e('llBox').innerHTML = n ? L.map((x, i) => {
      const step = path.indexOf(i), cls = i === hl ? 'hl' : step >= 0 ? 'vis' : '';
      return `${i ? '<span class="lk" aria-hidden="true">⇄</span>' : ''}<div class="nd ${cls}">${i === 0 ? '<em>first</em>' : ''}${i === n - 1 ? `<em class="r">last</em>` : ''}${step > 0 ? `<s>${step}</s>` : ''}<b>${x.v}</b><small>${hex(x.a)}</small><span>prev ${i ? hex(L[i - 1].a) : 'null'}</span><span>next ${i < n - 1 ? hex(L[i + 1].a) : 'null'}</span><i>${i}</i></div>`;
    }).join('') : '<p class="lab-sub">Lista vacía: first = last = null.</p>';
    $e('llSize').textContent = n; $e('llHops').textContent = hops; $e('llLinks').textContent = links;
    exLog($e('llLog'), log);
  }
  const val = () => parseInt($e('llV').value, 10), idx = () => parseInt($e('llI').value, 10);
  const pre = () => { hops = 0; path = []; hl = -1; links = 0; };
  const bump = () => { $e('llV').value = val() + 5; };
  $e('llAF').onclick = () => { pre(); const v = val(); if (isNaN(v)) return; L.unshift(node(v)); hl = 0; links = L.length > 1 ? 3 : 2; log.push(`Insertar ${v} al inicio: p.next = first, first.prev = p, first = p. 0 saltos: O(1).`); bump(); draw(); };
  $e('llAL').onclick = () => { pre(); const v = val(); if (isNaN(v)) return; L.push(node(v)); hl = L.length - 1; links = L.length > 1 ? 3 : 2; log.push(`Insertar ${v} al final: last.next = p, p.prev = last, last = p. 0 saltos: O(1).`); bump(); draw(); };
  $e('llAI').onclick = () => {
    pre(); const v = val(), i = idx();
    if (isNaN(v) || isNaN(i) || i < 0 || i > L.length){ log.push(`Insertar en ${i}: índice válido de 0 a ${L.length}.`); return draw(); }
    if (i === 0) return $e('llAF').onclick();
    if (i === L.length) return $e('llAL').onclick();
    const how = walk(i); const q = L[i].v;
    L.splice(i, 0, node(v)); path = path.map(j => j >= i ? j + 1 : j); hl = i; links = 4;
    log.push(`Insertar ${v} en ${i}: llegar al nodo ${q} (${how}), luego p.prev = q.prev, q.prev.next = p, q.prev = p, p.next = q. O(N) por llegar.`);
    bump(); draw();
  };
  $e('llDF').onclick = () => { pre(); if (!L.length){ log.push('Lista vacía.'); return draw(); } const x = L.shift(); links = L.length ? 2 : 2; log.push(`Borrar el primero (${x.v}): first = first.next, first.prev = null. O(1).`); draw(); };
  $e('llDL').onclick = () => { pre(); if (!L.length){ log.push('Lista vacía.'); return draw(); } const x = L.pop(); links = 2; log.push(`Borrar el último (${x.v}): last = last.prev, last.next = null. O(1) gracias a prev.`); draw(); };
  $e('llDI').onclick = () => {
    pre(); const i = idx();
    if (isNaN(i) || i < 0 || i >= L.length){ log.push(`Borrar ${i}: fuera de rango (0 a ${L.length - 1}).`); return draw(); }
    if (i === 0) return $e('llDF').onclick();
    if (i === L.length - 1) return $e('llDL').onclick();
    const how = walk(i), x = L[i];
    L.splice(i, 1); path = path.filter(j => j !== i).map(j => j > i ? j - 1 : j); links = 2;
    log.push(`Borrar el índice ${i} (${x.v}): llegar (${how}), luego anterior.next = siguiente y siguiente.prev = anterior. O(N) por llegar.`);
    draw();
  };
  $e('llGet').onclick = () => {
    pre(); const i = idx();
    if (isNaN(i) || i < 0 || i >= L.length){ log.push(`Indexar ${i}: fuera de rango (0 a ${L.length - 1}).`); return draw(); }
    const how = walk(i); hl = i;
    log.push(`L[${i}] = ${L[i].v}: ${how}. Sin dirección calculable: peor caso N/2 saltos, O(N).`);
    draw();
  };
  $e('llFind').onclick = () => {
    pre(); const v = val(); const k = L.findIndex(x => x.v === v);
    path = Array.from({length: k >= 0 ? k + 1 : L.length}, (_, j) => j); hops = path.length - 1; hl = k;
    log.push(k >= 0 ? `Buscar ${v}: desde first revisando nodo por nodo, está en el índice ${k} (${k + 1} comparación${k ? 'es' : ''}). O(N).` : `Buscar ${v}: se revisaron los ${L.length} nodos hasta next = null. No está. O(N).`);
    draw();
  };
  $e('llReset').onclick = reset;
  reset();
}

/* ---------- U06: HeapSort paso a paso ---------- */
const LAB_HS = () => `<div class="lab" id="labHS">
  <p class="lab-title">Ejemplo: HeapSort paso a paso</p>
  <p class="lab-sub">Fase 1: cada elemento de A entra al montículo ascendente B. Fase 2: se saca la cima de B y se escribe en A desde el índice 0.</p>
  <div class="row"><button class="primary" id="hsStep">Siguiente paso</button><button id="hsAll">Hasta el final</button><button id="hsReset">Reiniciar</button><button id="hsRand">Arreglo aleatorio</button></div>
  <div class="lane-label">A</div><div class="cells" id="hsA"></div>
  <div class="lane-label">B (montículo)</div>
  <div style="overflow-x:auto"><svg id="hsSvg" viewBox="0 0 640 200" width="100%" role="img" aria-label="Árbol del montículo B"></svg></div>
  <div class="cells" id="hsB"></div>
  <div class="stats"><span>Fase <b id="hsF"></b></span><span>Intercambios <b id="hsSw">0</b></span><span>N·log₂N ≈ <b id="hsNL"></b></span></div>
  <div class="log" id="hsLog"></div>
</div>`;
function drawTreeSVG(svg, H, hl){
  const n = H.length, levels = n ? Math.floor(Math.log2(n)) + 1 : 1, h = Math.max(90, levels * 52 + 16);
  svg.setAttribute('viewBox', `0 0 640 ${h}`);
  let lines = '', nodes = '';
  const xy = i => { const d = Math.floor(Math.log2(i + 1)), p = i + 1 - 2 ** d; return [(p + .5) * 640 / 2 ** d, 26 + d * 52]; };
  H.forEach((v, i) => {
    const [x, y] = xy(i);
    if (i > 0){ const [px, py] = xy((i - 1) >> 1); lines += `<line x1="${px}" y1="${py}" x2="${x}" y2="${y}" stroke="var(--line)" stroke-width="1.5"/>`; }
    nodes += `<g><circle cx="${x}" cy="${y}" r="17" fill="${i === hl ? 'var(--marker)' : 'var(--accent-soft)'}" stroke="var(--accent)" stroke-width="1.5"/><text x="${x}" y="${y + 4.5}" text-anchor="middle" font-size="13" fill="${i === hl ? '#13233f' : 'var(--ink)'}">${v}</text><text x="${x + 21}" y="${y - 11}" font-size="10" fill="var(--muted)">${i}</text></g>`;
  });
  svg.innerHTML = n ? lines + nodes : `<text x="320" y="50" text-anchor="middle" font-size="13" fill="var(--muted)">B vacío</text>`;
}
function initHS(){
  let base = [41, 23, 8, 37, 5, 10, 2], A, B, ph, i, sw, hlA, hlB, log;
  function reset(){ A = base.slice(); B = []; ph = 1; i = 0; sw = 0; hlA = -1; hlB = -1; log = [`A = [${A.join(', ')}], B vacío.`]; draw(); }
  function step(){
    const N = A.length;
    if (ph === 1){
      const v = A[i]; B.push(v); let k = B.length - 1; const s = [];
      while (k > 0 && B[k] < B[(k - 1) >> 1]){ const p = (k - 1) >> 1; s.push(`${B[k]}↔${B[p]}`); [B[k], B[p]] = [B[p], B[k]]; k = p; }
      sw += s.length; hlA = i; hlB = k;
      log.push(`B.add(A[${i}] = ${v}): ${s.length ? 'sube ' + s.join(', ') : 'no sube'} → B = [${B.join(', ')}]`);
      A[i] = null; i++;
      if (i === N){ ph = 2; i = 0; log.push('Fase 2: sacar la cima N veces.'); }
    } else if (ph === 2){
      const top = B[0], last = B.pop(); const s = [];
      if (B.length){
        B[0] = last; let k = 0;
        while (true){
          const l = 2 * k + 1, r = l + 1; let c = -1;
          if (l < B.length) c = l;
          if (r < B.length && B[r] < B[l]) c = r;
          if (c < 0 || B[c] >= B[k]) break;
          s.push(`${B[k]}↔${B[c]}`); [B[k], B[c]] = [B[c], B[k]]; k = c;
        }
        hlB = k;
      } else hlB = -1;
      sw += s.length; A[i] = top; hlA = i;
      log.push(`A[${i}] = B.pop() = ${top}${B.length ? `; el ${last} sube a la cima${s.length ? ' y baja ' + s.join(', ') : ''}` : ''} → B = [${B.join(', ')}]`);
      i++;
      if (i === N){ ph = 3; log.push(`Ordenado: [${A.join(', ')}]. ${sw} intercambios; cada add y pop cuesta como mucho log₂N → O(N log N).`); }
    }
  }
  function draw(){
    $e('hsA').innerHTML = A.map((v, k) => `<div class="cell ${v === null ? 'empty' : ph >= 2 && k < i ? 'done' : k === hlA ? 'hl' : 'full'}">${v === null ? '' : v}<i>${k}</i></div>`).join('');
    $e('hsB').innerHTML = B.length ? B.map((v, k) => `<div class="cell ${k === hlB ? 'hl' : 'full'}">${v}<i>${k}</i></div>`).join('') : '<span class="lab-sub">vacío</span>';
    drawTreeSVG($e('hsSvg'), B, hlB);
    $e('hsF').textContent = ph === 1 ? '1 · insertar' : ph === 2 ? '2 · sacar' : 'terminado';
    $e('hsSw').textContent = sw; $e('hsNL').textContent = Math.round(A.length * Math.log2(A.length));
    exLog($e('hsLog'), log);
  }
  $e('hsStep').onclick = () => { if (ph < 3) step(); draw(); };
  $e('hsAll').onclick = () => { while (ph < 3) step(); draw(); };
  $e('hsReset').onclick = reset;
  $e('hsRand').onclick = () => { base = Array.from({length: 8}, () => Math.floor(Math.random() * 90) + 10); reset(); };
  reset();
}

function initExamples(id){
  const run = {u02: [initArr], u03: [initJos], u04: [initBin, initCost], u05: [initLL], u06: [initHS], u07: [initBst], u08: [initAvl], u09: [initHash, initBday, initSets], u10: [initPairs, initDict, initRango], u11: [initGrafo], u12: [initTrie]}[id] || [];
  run.forEach(f => f());
}
