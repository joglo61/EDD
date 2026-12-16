/* ============ Unidad 10: simuladores ============ */
const esc3 = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/* ---------- Suma S con conjunto ---------- */
const LAB_PAIRS = () => `<div class="lab" id="labPairs">
  <p class="lab-title">Simulador: suma S con un conjunto</p>
  <p class="lab-sub">Para cada x se busca S − x en el conjunto B = set(A). Cambia A y S para ver qué elementos se descartan y por qué se divide entre 2.</p>
  <div class="row"><label class="inl wide">A <input type="text" id="psA" value="4, 2, 8, 1, 9, 6, 7, 3, 5" aria-label="Arreglo A" style="flex:1"></label><label class="inl">S <input type="number" id="psS" value="10" class="short" aria-label="Valor S"></label></div>
  <div class="tbl"><table><thead><tr><th>x</th><th>S − x</th><th>¿Cuenta?</th></tr></thead><tbody id="psBody"></tbody></table></div>
  <div class="stats"><span>Vueltas que cuentan c <b id="psC">0</b></span><span>Parejas c // 2 <b id="psP">0</b></span></div>
  <div class="log" id="psLog"></div>
</div>`;
function initPairs(){
  const upd = () => {
    const A = parseNums($e('psA').value), S = parseInt($e('psS').value, 10);
    if (isNaN(S)){ $e('psBody').innerHTML = ''; return; }
    const B = new Set(A); let c = 0; const pairs = [];
    $e('psBody').innerHTML = A.map(x => {
      let why;
      if (2 * x === S) why = 'No: 2·x = S, sería pareja de sí mismo';
      else if (B.has(S - x)){ c++; why = 'Sí: ' + (S - x) + ' está en B'; if (x < S - x) pairs.push(x + ' + ' + (S - x)); }
      else why = 'No: ' + (S - x) + ' no está en B';
      return `<tr><td class="mono">${x}</td><td class="mono">${S - x}</td><td>${why}</td></tr>`;
    }).join('');
    $e('psC').textContent = c; $e('psP').textContent = Math.floor(c / 2);
    exLog($e('psLog'), [pairs.length ? 'Parejas: ' + pairs.join(', ') : 'No hay parejas.', 'Cada pareja se cuenta dos veces (una desde cada extremo), por eso se devuelve c // 2.', 'Con N elementos son N búsquedas de O(1): O(N). Con dos ciclos serían N(N−1)/2 sumas: O(N²).']);
  };
  ['psA', 'psS'].forEach(id => $e(id).addEventListener('input', upd)); upd();
}

/* ---------- Diccionario: conteo de ocurrencias ---------- */
const LAB_DICT = () => `<div class="lab" id="labDict">
  <p class="lab-title">Simulador: conteo de ocurrencias con un diccionario</p>
  <p class="lab-sub">Escribe un texto. Se cuentan las letras (se ignoran los espacios, las comas y los puntos), como en el ejemplo de la clase. Las claves quedan en el orden de su primera aparición.</p>
  <div class="row"><label class="inl wide">Texto <input type="text" id="dcT" value="lorem ipsum dolor sit amet" aria-label="Texto" style="flex:1"></label></div>
  <div class="tbl"><table><thead><tr><th>Clave</th><th>Valor</th><th>¿Máximo?</th></tr></thead><tbody id="dcBody"></tbody></table></div>
  <div class="stats"><span>Letras leídas <b id="dcN">0</b></span><span>Claves distintas <b id="dcK">0</b></span><span>Mayor frecuencia <b id="dcM">0</b></span></div>
  <div class="log" id="dcLog"></div>
</div>`;
function initDict(){
  const upd = () => {
    const d = new Map(); let n = 0, mayor = 1;
    for (const ch of $e('dcT').value){
      if (' .,'.includes(ch)) continue;
      n++; d.set(ch, (d.get(ch) || 0) + 1); if (d.get(ch) > mayor) mayor = d.get(ch);
    }
    $e('dcBody').innerHTML = [...d].map(([k, v]) => `<tr><td class="mono">${esc3(k)}</td><td class="mono">${v}</td><td>${n && v === mayor ? 'Sí' : ''}</td></tr>`).join('');
    $e('dcN').textContent = n; $e('dcK').textContent = d.size; $e('dcM').textContent = n ? mayor : 0;
    const top = [...d].filter(([, v]) => v === mayor).map(([k]) => k);
    exLog($e('dcLog'), [n ? 'Imprime: ' + top.map(k => `${k} ${mayor}`).join('; ') : 'Escribe algún texto.', 'Una pasada de N letras (cada una O(1) amortizado) y otra por las claves distintas: O(N).']);
  };
  $e('dcT').addEventListener('input', upd); upd();
}

/* ---------- Rango suma S ---------- */
const LAB_RANGO = () => `<div class="lab" id="labRango">
  <p class="lab-title">Simulador: rango suma S con acumulados</p>
  <p class="lab-sub">En cada vuelta se suma A[k] y se pregunta si <code>suma − S</code> ya es una clave del diccionario. Si está, el rango empieza justo después de ese acumulado.</p>
  <div class="row"><label class="inl wide">A <input type="text" id="rgA" value="1, 2, 3, 5, 8, 13" aria-label="Arreglo A" style="flex:1"></label><label class="inl">S <input type="number" id="rgS" value="16" class="short" aria-label="Valor S"></label></div>
  <div class="tbl"><table><thead><tr><th>k</th><th>A[k]</th><th>suma</th><th>suma − S</th><th>¿Está?</th><th>acumulado</th></tr></thead><tbody id="rgBody"></tbody></table></div>
  <div class="log" id="rgLog"></div>
</div>`;
function initRango(){
  const upd = () => {
    const A = parseNums($e('rgA').value), S = parseInt($e('rgS').value, 10);
    if (isNaN(S) || !A.length){ $e('rgBody').innerHTML = ''; return; }
    const ac = new Map([[0, -1]]); let suma = 0, res = null; const rows = [];
    for (let k = 0; k < A.length && !res; k++){
      suma += A[k]; const need = suma - S, hit = ac.has(need);
      rows.push(`<tr${hit ? ' class="ok"' : ''}><td class="mono">${k}</td><td class="mono">${A[k]}</td><td class="mono">${suma}</td><td class="mono">${need}</td><td>${hit ? 'Sí (k = ' + ac.get(need) + ')' : 'No'}</td><td class="mono">{${[...ac].map(([a, i]) => a + ': ' + i).join(', ')}}</td></tr>`);
      if (hit) res = [ac.get(need) + 1, k]; else ac.set(suma, k);
    }
    $e('rgBody').innerHTML = rows.join('');
    const sum = res ? A.slice(res[0], res[1] + 1).reduce((x, y) => x + y, 0) : 0;
    exLog($e('rgLog'), [res ? `Imprime: ${res[0]} ${res[1]}  (A[${res[0]}..${res[1]}] suma ${sum})` : 'Imprime: no existe', 'Una sola pasada con búsquedas de O(1): O(N). Probando todos los inicios serían N(N−1)/2 sumas: O(N²).', 'Con valores negativos puede haber varios rangos: esta solución devuelve el que termina primero.']);
  };
  ['rgA', 'rgS'].forEach(id => $e(id).addEventListener('input', upd)); upd();
}

/* ---------- Unidad 11: grafos ---------- */
const LAB_GRAFO = () => `<div class="lab" id="labGrafo">
  <p class="lab-title">Simulador: BFS, DFS, saltos y componentes</p>
  <p class="lab-sub">Escribe las aristas como <code>A-C, A-H, ...</code> (grafo no dirigido) y el nodo de partida. Los vecinos se visitan en orden alfabético.</p>
  <div class="row"><label class="inl wide">Aristas <input type="text" id="grE" value="A-C, A-H, C-F, C-H, C-S, F-S, H-S, X-Y" aria-label="Aristas" style="flex:1"></label><label class="inl">Inicio <input type="text" id="grS" value="A" class="short" aria-label="Nodo de partida"></label></div>
  <div class="tbl"><table><thead><tr><th>Paso</th><th>Sale u</th><th>Cola (BFS)</th><th>hops</th></tr></thead><tbody id="grBfs"></tbody></table></div>
  <div class="tbl"><table><thead><tr><th>Paso</th><th>Sale u</th><th>¿Nuevo?</th><th>Pila (DFS) después</th></tr></thead><tbody id="grDfs"></tbody></table></div>
  <div class="stats"><span>N (nodos) <b id="grN">0</b></span><span>M (aristas) <b id="grM">0</b></span><span>Componentes <b id="grC">0</b></span></div>
  <div class="log" id="grLog"></div>
</div>`;
function initGrafo(){
  const upd = () => {
    const e = new Map();
    const add = (a, b) => { if (!e.has(a)) e.set(a, new Set()); e.get(a).add(b); };
    let M = 0;
    $e('grE').value.split(',').forEach(t => {
      const p = t.trim().split(/\s*-\s*/);
      if (p.length === 2 && p[0] && p[1]){ add(p[0], p[1]); add(p[1], p[0]); M++; }
    });
    const s = $e('grS').value.trim(), nb = u => [...(e.get(u) || [])].sort();
    $e('grN').textContent = e.size; $e('grM').textContent = M;
    if (!e.has(s)){ $e('grBfs').innerHTML = $e('grDfs').innerHTML = ''; $e('grC').textContent = '–'; exLog($e('grLog'), ['El nodo de partida no está en el grafo.']); return; }
    // BFS con saltos
    const hops = new Map([[s, 0]]); let q = [s], paso = 0, rows = [], orden = [];
    while (q.length){
      const u = q.shift(); orden.push(u);
      nb(u).forEach(v => { if (!hops.has(v)){ hops.set(v, hops.get(u) + 1); q.push(v); } });
      rows.push(`<tr><td>${++paso}</td><td class="mono">${esc3(u)}</td><td class="mono">[${q.map(esc3).join(', ')}]</td><td class="mono">${[...hops].map(([k, h]) => esc3(k) + ':' + h).join(' ')}</td></tr>`);
    }
    $e('grBfs').innerHTML = rows.join('');
    // DFS
    const vis = new Set(); let st = [s], od = []; rows = []; paso = 0;
    while (st.length){
      const u = st.pop(); const nuevo = !vis.has(u);
      if (nuevo){ vis.add(u); od.push(u); nb(u).forEach(v => { if (!vis.has(v)) st.push(v); }); }
      rows.push(`<tr><td>${++paso}</td><td class="mono">${esc3(u)}</td><td>${nuevo ? 'Sí' : 'No, ya visitado'}</td><td class="mono">[${st.map(esc3).join(', ')}]</td></tr>`);
    }
    $e('grDfs').innerHTML = rows.join('');
    // componentes
    const seen = new Set(); let c = 0;
    for (const a of e.keys()){
      if (seen.has(a)) continue; c++; const t = [a];
      while (t.length){ const u = t.pop(); if (seen.has(u)) continue; seen.add(u); nb(u).forEach(v => { if (!seen.has(v)) t.push(v); }); }
    }
    $e('grC').textContent = c;
    const fuera = [...e.keys()].filter(k => !hops.has(k));
    exLog($e('grLog'), ['Orden BFS: ' + orden.join(' → '), 'Orden DFS: ' + od.join(' → '), fuera.length ? 'Inalcanzables desde ' + s + ': ' + fuera.join(', ') + ' (no aparecen en hops).' : 'Todos los nodos son alcanzables desde ' + s + '.', 'Cada nodo se procesa una vez y cada arista dos: O(N + M).']);
  };
  ['grE', 'grS'].forEach(id => $e(id).addEventListener('input', upd)); upd();
}

/* ---------- Unidad 12: árboles de prefijos ---------- */
const LAB_TRIE = () => `<div class="lab" id="labTrie">
  <p class="lab-title">Simulador: árbol de prefijos</p>
  <p class="lab-sub">Inserta, busca y borra palabras (minúsculas) y mira cómo cambia el árbol. El punto verde marca <code>end = True</code>. El camino de la última operación queda resaltado.</p>
  <div class="row"><label class="inl wide">Palabra <input type="text" id="trW" value="peso" aria-label="Palabra o prefijo" style="flex:1" autocomplete="off"></label></div>
  <div class="row"><button class="primary" id="trIns">Insertar</button><button id="trSea">Buscar</button><button id="trPre">Prefijo</button><button id="trDel">Borrar</button><button id="trRes">Reiniciar</button></div>
  <div class="trie" id="trTree"></div>
  <div class="stats"><span>Palabras (count) <b id="trCnt">0</b></span><span>Nodos <b id="trNod">0</b></span></div>
  <div class="log" id="trLog"></div>
</div>`;
function initTrie(){
  const mk = () => ({ ch: new Map(), end: false });
  const BASE = ['paz', 'pera', 'pan', 'pero', 'pez', 'pana'];
  let root, count, path = [];
  const ins = w => { let n = root; for (const c of w){ if (!n.ch.has(c)) n.ch.set(c, mk()); n = n.ch.get(c); } if (!n.end){ n.end = true; count++; } };
  const walk = w => { let n = root; const p = [root]; for (const c of w){ if (!n.ch.has(c)) return { n: null, p, miss: c }; n = n.ch.get(c); p.push(n); } return { n, p }; };
  const nodes = n => [...n.ch.values()].reduce((s, h) => s + 1 + nodes(h), 0);
  const draw = () => {
    const hot = new Set(path);
    const rec = (n, c) => `<li><span class="tn${hot.has(n) ? ' hot' : ''}">${c || '·'}${n.end ? '<i class="ed"></i>' : ''}</span>${n.ch.size ? '<ul>' + [...n.ch].map(([k, h]) => rec(h, k)).join('') + '</ul>' : ''}</li>`;
    $e('trTree').innerHTML = '<ul class="trie-root">' + rec(root, '') + '</ul>';
    $e('trCnt').textContent = count; $e('trNod').textContent = nodes(root);
  };
  const reset = () => { root = mk(); count = 0; path = []; BASE.forEach(ins); draw(); exLog($e('trLog'), ['Árbol inicial: ' + BASE.join(', ') + '.', 'Raíz vacía (·). Cada letra es un nodo y cada palabra es un camino.']); };
  const val = () => $e('trW').value.trim().toLowerCase().replace(/[^a-zñ]/g, '');
  const listar = (n, cur, out) => { if (n.end) out.push(cur); n.ch.forEach((h, k) => listar(h, cur + k, out)); };
  $e('trIns').onclick = () => { const w = val(); if (!w) return; const antes = nodes(root); ins(w); path = walk(w).p; draw(); exLog($e('trLog'), ['Insertar ' + w + ': ' + (nodes(root) - antes) + ' nodo(s) nuevo(s).', 'Cuesta O(L), con L = ' + w.length + ' letras.']); };
  $e('trSea').onclick = () => { const w = val(); if (!w) return; const r = walk(w); path = r.p; draw(); exLog($e('trLog'), [r.n ? 'search(' + w + ') = ' + (r.n.end ? 'True' : 'False') : 'search(' + w + ') = False: ' + r.miss + ' no es hija.', r.n && !r.n.end ? 'El camino existe pero end = False: es solo un prefijo.' : '', 'Cuesta O(L) = ' + w.length + ' pasos como máximo.'].filter(Boolean)); };
  $e('trPre').onclick = () => { const w = val(); const r = walk(w); path = r.p; draw(); if (!r.n){ exLog($e('trLog'), ['Ninguna palabra empieza con «' + w + '».']); return; } const out = []; listar(r.n, w, out); exLog($e('trLog'), ['Palabras con prefijo «' + w + '»: ' + (out.join(', ') || 'ninguna') + '.', 'DFS desde el nodo del prefijo: O(L + E), con E = ' + out.length + '.']); };
  $e('trDel').onclick = () => {
    const w = val(); if (!w) return; const r = walk(w);
    if (!r.n || !r.n.end){ path = r.p; draw(); exLog($e('trLog'), ['Caso 1: «' + w + '» no está en el árbol. No se modifica nada.']); return; }
    if (r.n.ch.size){ r.n.end = false; count--; path = r.p; draw(); exLog($e('trLog'), ['Caso 2: «' + w + '» es prefijo de otras palabras. Solo end pasa a False.', 'Nota: el código de la clase no resta de count en este caso; este simulador sí.']); return; }
    let k = w.length, quitados = 0; const p = r.p;
    while (k > 0){ p[k - 1].ch.delete(w[k - 1]); quitados++; k--; if (p[k].end || p[k].ch.size) break; }
    count--; path = []; draw(); exLog($e('trLog'), ['Caso 3: se borran ' + quitados + ' nodo(s) desde la última letra hacia atrás.', 'Se detuvo en un nodo que es terminal o tiene otros hijos.']);
  };
  $e('trRes').onclick = reset; reset();
}
