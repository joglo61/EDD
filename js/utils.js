/* ============ Utilidades ============ */
const store = {
  get(k, d){ try{ const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); }catch(e){ return d; } },
  set(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} }
};
const mem = {};
function best(id){ const s = store.get('edd-best', null); return (s && s[id] !== undefined) ? s[id] : mem[id]; }
function saveBest(id, pct){
  const s = store.get('edd-best', {}) || {};
  if (s[id] === undefined || pct > s[id]) s[id] = pct;
  if (mem[id] === undefined || pct > mem[id]) mem[id] = pct;
  store.set('edd-best', s);
}
function chipClass(t){
  if (/N²|N\^2|N\(N|N\*N/.test(t)) return 'kn2';
  if (/N\s*·?\s*log|N log|Nlog/.test(t)) return 'knlog';
  if (/log/.test(t)) return 'klog';
  if (/N|k/.test(t)) return 'kn';
  if (/1/.test(t)) return 'k1';
  return 'kx';
}
function chips(html){
  return html.replace(/\[\[(.+?)\]\]/g, (m, t) => `<span class="c ${chipClass(t)}">${t}</span>`);
}
function tbl(head, rows){
  return `<div class="tbl"><table><thead><tr>${head.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}
function code(s){ return `<pre class="drac"><code>${hl(s)}</code></pre>`; }
const KEY = `<div class="key">Colores de complejidad: <span class="c k1">O(1)</span><span class="c klog">O(log N)</span><span class="c kn">O(N)</span><span class="c knlog">O(N log N)</span><span class="c kn2">O(N²)</span></div>`;

function arrTitle(t){
  let k = 0;
  const words = t.split(' ').map(w => `<span class="w">${[...w].map(ch => `<span class="ch">${ch}<i>${k++}</i></span>`).join('')}</span>`).join('');
  return `<h1 class="arr" aria-label="${t}">${words.replace(/<span class="w">/g,'<span class="w" aria-hidden="true">')}</h1>`;
}
function scoreBadge(id){ const b = best(id); return `<span class="badge ${b >= 80 ? 'ok' : ''}">${b === undefined ? 'sin hacer' : b + ' %'}</span>`; }
const EXAM_SIZE = 20;
/* ============ Resaltado de código ============ */
const PYK = new Set('def class return if elif else while for in not and or import from as break continue pass lambda with try except finally raise yield global del is'.split(' '));
const PYC = new Set(['True', 'False', 'None', 'null']);
const PYB = new Set('print input int len range list tuple map sorted sum max min str float abs enumerate any all reversed zip set dict append pop popleft appendleft extend insert sort remove heappush heappop heapify bisect_left bisect_right insort deque index split join strip readline read heapq bisect collections sys'.split(' '));
function hl(src){
  const e = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const re = /(#[^\n]*)|('(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*")|(\b\d+(?:\.\d+)?\b)|([A-Za-z_À-ÿ][\wÀ-ÿ]*)|(\/\/|\*\*|[+\-*\/%=<>!]=?|→|≤|≥|≠|←)|([\s\S])/g;
  let out = '', m, prev = '';
  while ((m = re.exec(src))){
    const [t, com, str, num, word, op] = m;
    if (com) out += `<span class="x-c">${e(t)}</span>`;
    else if (str) out += `<span class="x-s">${e(t)}</span>`;
    else if (num) out += `<span class="x-n">${t}</span>`;
    else if (word){
      const call = /^\s*\(/.test(src.slice(re.lastIndex));
      let cls = '';
      if (PYK.has(word)) cls = 'x-k';
      else if (PYC.has(word)) cls = 'x-n';
      else if (word === 'self') cls = 'x-p';
      else if (prev === 'def' || prev === 'class') cls = 'x-f';
      else if (PYB.has(word)) cls = 'x-b';
      else if (call) cls = 'x-f';
      out += cls ? `<span class="${cls}">${e(word)}</span>` : e(word);
    }
    else if (op) out += `<span class="x-o">${e(t)}</span>`;
    else out += e(t);
    if (!/^\s+$/.test(t)) prev = t;
  }
  return out.replace(/^(?: {4}|\t)+/gm, m => m.match(/ {4}|\t/g).map(g => `<span class="ig">${g}</span>`).join(''));
}
const LEGEND = `<div class="legend" aria-label="Qué significa cada color"><span><b class="x-k">def if for</b> palabras reservadas</span><span><b class="x-f">busqueda()</b> funciones que defines o llamas</span><span><b class="x-b">print len deque</b> funciones y tipos de Python</span><span><b class="x-s">'texto'</b> textos</span><span><b class="x-n">42 True None</b> números y constantes</span><span><b class="x-o">= + &lt; //</b> operadores</span><span><b class="x-p">self</b> el objeto actual</span><span><b class="x-c"># nota</b> comentarios</span></div>`;
