/* ============ Simuladores ============ */
function initDyn(){
  let arr = [], cap = 2, copies = 0, ins = 0, hl = [];
  const log = [];
  const $ = id => document.getElementById(id);
  function draw(){
    $('dynCells').innerHTML = Array.from({length: cap}, (_, i) => `<div class="cell ${i < arr.length ? (hl.includes(i) ? 'hl' : 'full') : 'empty'}">${i < arr.length ? arr[i] : ''}<i>${i}</i></div>`).join('');
    $('dynSize').textContent = arr.length; $('dynCap').textContent = cap; $('dynCopies').textContent = copies; $('dynIns').textContent = ins;
    $('dynLog').textContent = log.length ? log.slice(-8).join('\n') : 'Listo. Inserta 9 elementos para reproducir el ejemplo del profesor.';
  }
  $('dynAdd').onclick = () => {
    const v = (arr.length + 1) * 10;
    hl = [];
    if (arr.length === cap){
      const n = arr.length; cap *= 2; copies += n; hl = Array.from({length: n}, (_, i) => i);
      log.push(`Insertar ${v}: no hay espacio → capacidad ${cap}, se copian ${n} elementos.`);
    } else log.push(`Insertar ${v}: hay espacio, O(1).`);
    arr.push(v); ins++; draw();
  };
  $('dynDel').onclick = () => {
    hl = [];
    if (!arr.length){ log.push('El arreglo está vacío.'); return draw(); }
    const v = arr.pop();
    if (arr.length < cap / 2 && cap > 1){ cap = Math.max(1, cap / 2); log.push(`Borrar ${v}: tamaño ${arr.length} < ${cap * 2}/2 → capacidad baja a ${cap}.`); }
    else log.push(`Borrar ${v}: tamaño ${arr.length}, capacidad se mantiene en ${cap}.`);
    draw();
  };
  $('dynReset').onclick = () => { arr = []; cap = 2; copies = 0; ins = 0; hl = []; log.length = 0; draw(); };
  draw();
}

function initSort(){
  const $ = id => document.getElementById(id);
  let base = [5, 2, 4, 1, 3], A, pass, moved, doneSet, finished, log;
  function reset(){ A = base.slice(); pass = 0; moved = []; doneSet = new Set(); finished = false; log = [`Inicial: [${A.join(', ')}]`]; draw(); }
  function draw(){
    $('sortCells').innerHTML = A.map((v, i) => `<div class="cell ${doneSet.has(i) ? 'done' : moved.includes(i) ? 'hl' : 'full'}">${v}<i>${i}</i></div>`).join('');
    $('sortLog').textContent = log.join('\n');
    $('sortLog').scrollTop = 1e6;
  }
  function step(){
    if (finished) return;
    const alg = $('sortAlg').value, N = A.length, before = A.slice();
    pass++;
    if (alg === 'select'){
      const i = pass - 1, m = A.slice(i).reduce((mi, v, j) => v < A[mi] ? i + j : mi, i);
      [A[i], A[m]] = [A[m], A[i]];
      for (let k = 0; k <= i; k++) doneSet.add(k);
      if (pass === N - 1) { doneSet.add(N - 1); finished = true; }
      log.push(`Pasada ${pass}: el menor de X[${i}..${N - 1}] es ${A[i]} → intercambia índices ${i} y ${m}. [${A.join(', ')}]`);
    } else if (alg === 'insert'){
      let j = pass, swaps = 0;
      while (j > 0 && A[j - 1] > A[j]){ [A[j - 1], A[j]] = [A[j], A[j - 1]]; j--; swaps++; }
      if (pass === N - 1) { finished = true; for (let k = 0; k < N; k++) doneSet.add(k); }
      log.push(`Pasada ${pass}: el ${A[j]} baja ${swaps} posición(es). Ordenado entre sí: X[0..${pass}]. [${A.join(', ')}]`);
    } else {
      let swaps = 0;
      for (let j = 0; j <= N - pass - 1; j++) if (A[j] > A[j + 1]){ [A[j], A[j + 1]] = [A[j + 1], A[j]]; swaps++; }
      doneSet.add(N - pass);
      if (pass === N - 1) { finished = true; doneSet.add(0); }
      log.push(`Pasada ${pass}: ${swaps} intercambio(s); el ${A[N - pass]} queda fijo al final. [${A.join(', ')}]`);
    }
    moved = A.map((v, i) => v !== before[i] ? i : -1).filter(i => i >= 0);
    if (finished) log.push('Terminado.');
    draw();
  }
  $('sortStep').onclick = step;
  $('sortReset').onclick = reset;
  $('sortAlg').onchange = reset;
  $('sortRand').onclick = () => { base = Array.from({length: 7}, () => Math.floor(Math.random() * 90) + 10); reset(); };
  reset();
}

function initQS(){
  const $ = id => document.getElementById(id);
  let q = [], s = [], log = [];
  function draw(){
    $('qCells').innerHTML = q.length ? q.map(v => `<div class="cell full">${v}</div>`).join('') : '<span class="lab-sub">vacía</span>';
    $('sCells').innerHTML = s.length ? s.map(v => `<div class="cell full">${v}</div>`).join('') : '<span class="lab-sub">vacía</span>';
    $('qsLog').textContent = log.length ? log.join('\n') : 'Cola y pila vacías.';
    $('qsLog').scrollTop = 1e6;
  }
  function push(v){ q.push(v); s.push(v); log.push(`push ${v}`); }
  function pop(){ if (!q.length){ log.push('pop: vacías'); return; } log.push(`pop → cola imprime ${q.shift()}, pila imprime ${s.pop()}`); }
  function peek(){ if (!q.length){ log.push('peek: vacías'); return; } log.push(`peek → cola imprime ${q[0]}, pila imprime ${s[s.length - 1]}`); }
  $('qsPush').onclick = () => { const v = parseInt($('qsVal').value, 10); if (isNaN(v)) return; push(v); $('qsVal').value = v + 5; draw(); };
  $('qsPop').onclick = () => { pop(); draw(); };
  $('qsPeek').onclick = () => { peek(); draw(); };
  $('qsReset').onclick = () => { q = []; s = []; log = []; draw(); };
  $('qsDemo').onclick = () => { q = []; s = []; log = []; push(10); push(25); push(18); pop(); push(34); peek(); push(27); pop(); peek(); pop(); draw(); };
  draw();
}

function initHeap(){
  const $ = id => document.getElementById(id);
  let H = [], log = [], hl = -1;
  const less = (a, b) => $('heapType').value === 'min' ? a < b : a > b;
  function draw(){
    const svg = $('heapSvg'), n = H.length;
    const levels = n ? Math.floor(Math.log2(n)) + 1 : 1, h = Math.max(110, levels * 56 + 20);
    svg.setAttribute('viewBox', `0 0 640 ${h}`);
    let lines = '', nodes = '';
    H.forEach((v, i) => {
      const d = Math.floor(Math.log2(i + 1)), pos = i + 1 - 2 ** d, x = (pos + .5) * 640 / 2 ** d, y = 30 + d * 56;
      if (i > 0){ const p = (i - 1) >> 1, pd = Math.floor(Math.log2(p + 1)), px = (p + 1 - 2 ** pd + .5) * 640 / 2 ** pd, py = 30 + pd * 56; lines += `<line x1="${px}" y1="${py}" x2="${x}" y2="${y}" stroke="var(--line)" stroke-width="1.5"/>`; }
      nodes += `<g><circle cx="${x}" cy="${y}" r="18" fill="${i === hl ? 'var(--accent)' : 'var(--accent-soft)'}" stroke="var(--accent)" stroke-width="1.5"/><text x="${x}" y="${y + 4.5}" text-anchor="middle" font-size="13" fill="${i === hl ? '#fff' : 'var(--ink)'}">${v}</text><text x="${x + 22}" y="${y - 12}" font-size="10" fill="var(--muted)">${i}</text></g>`;
    });
    svg.innerHTML = n ? lines + nodes : `<text x="320" y="60" text-anchor="middle" font-size="13" fill="var(--muted)">Montículo vacío</text>`;
    $('heapCells').innerHTML = H.map((v, i) => `<div class="cell ${i === hl ? 'hl' : 'full'}">${v}<i>${i}</i></div>`).join('');
    $('heapLog').textContent = log.length ? log.join('\n') : 'Inserta valores o carga el ejemplo del profesor.';
    $('heapLog').scrollTop = 1e6;
  }
  function insert(v){
    H.push(v); let k = H.length - 1; const sw = [];
    while (k > 0 && less(H[k], H[(k - 1) >> 1])){ const p = (k - 1) >> 1; sw.push(`${H[k]}↔${H[p]}`); [H[k], H[p]] = [H[p], H[k]]; k = p; }
    hl = k; log.push(`Insertar ${v}: ${sw.length ? 'sube ' + sw.join(', ') : 'no sube'} → [${H.join(', ')}]`);
  }
  function pop(){
    if (!H.length){ log.push('Montículo vacío.'); return; }
    const top = H[0], last = H.pop();
    if (!H.length){ hl = -1; log.push(`Sacar cima: ${top} → []`); return; }
    H[0] = last; let k = 0; const sw = [];
    while (true){
      const l = 2 * k + 1, r = 2 * k + 2; let c = -1;
      if (l < H.length) c = l;
      if (r < H.length && less(H[r], H[l])) c = r;
      if (c < 0 || !less(H[c], H[k])) break;
      sw.push(`${H[k]}↔${H[c]}`); [H[k], H[c]] = [H[c], H[k]]; k = c;
    }
    hl = k; log.push(`Sacar cima ${top}: el ${last} pasa a la cima${sw.length ? ', baja ' + sw.join(', ') : ''} → [${H.join(', ')}]`);
  }
  $('heapIns').onclick = () => { const v = parseInt($('heapVal').value, 10); if (isNaN(v)) return; insert(v); draw(); };
  $('heapPop').onclick = () => { pop(); draw(); };
  $('heapReset').onclick = () => { H = []; log = []; hl = -1; draw(); };
  $('heapType').onchange = () => { H = []; log = [`Tipo cambiado a ${$('heapType').value === 'min' ? 'ascendente' : 'descendente'}; montículo vaciado.`]; hl = -1; draw(); };
  $('heapDemo').onclick = () => { $('heapType').value = 'max'; H = []; log = ['Ejemplo del profesor (descendente):']; [10, 23, 8, 37, 5, 41, 2].forEach(insert); pop(); pop(); draw(); };
  draw();
}



