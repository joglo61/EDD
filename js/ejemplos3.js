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
