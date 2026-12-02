/* Dibujo libre de árboles: agrega nodos, muévelos y conéctalos tú. */
function initLibre(getTarget, onDone){
  const $ = id => document.getElementById(id);
  const F = {nodes: [], l: {}, r: {}, sel: null, arm: null, next: 1, marks: null};
  const W = 720, H = 380, byId = id => F.nodes.find(n => n.id === id);
  const parentOf = id => { for (const n of F.nodes){ if (F.l[n.id] === id) return {p: n.id, s: 'l'}; if (F.r[n.id] === id) return {p: n.id, s: 'r'}; } return null; };
  const isAnc = (a, b) => { for (let c = parentOf(b); c; c = parentOf(c.p)) if (c.p === a) return true; return b === a; };
  const say = t => { $('fMsg').textContent = t; };
  function tray(){ const i = F.nodes.filter(n => !parentOf(n.id) && !F.l[n.id] && !F.r[n.id]).length; return {x: 40 + (i % 14) * 48, y: H - 34 - Math.floor(i / 14) * 44}; }
  function draw(){
    let e = '', n = '';
    F.nodes.forEach(a => ['l', 'r'].forEach(s => {
      const c = F[s][a.id] && byId(F[s][a.id]); if (!c) return;
      e += `<line x1="${a.x}" y1="${a.y}" x2="${c.x}" y2="${c.y}"/><text class="et" x="${(a.x + c.x) / 2 + (s === 'l' ? -9 : 9)}" y="${(a.y + c.y) / 2 - 3}">${s === 'l' ? 'i' : 'd'}</text>`;
    }));
    F.nodes.forEach(a => {
      const m = F.marks && F.marks[a.id] || '';
      n += `<g class="tn ${F.sel === a.id ? 'sel' : ''} ${m}" data-id="${a.id}" tabindex="0" role="button" aria-label="Nodo ${a.v}"><circle cx="${a.x}" cy="${a.y}" r="19"/><text x="${a.x}" y="${a.y + 5}">${a.v}</text></g>`;
    });
    $('fDraw').innerHTML = `<div class="tscroll"><svg class="tsvg libre" id="fSvg" viewBox="0 0 ${W} ${H}" width="100%" style="min-width:${W}px;touch-action:none">${e}${n}</svg></div>`;
    $('fArmL').classList.toggle('on', F.arm === 'l'); $('fArmR').classList.toggle('on', F.arm === 'r');
    const has = F.sel !== null;
    ['fArmL', 'fArmR', 'fCut', 'fDel', 'fSet'].forEach(id => $(id).disabled = !has);
    bind();
  }
  function pt(ev){ const s = $('fSvg'), r = s.getBoundingClientRect(); return [(ev.clientX - r.left) * W / r.width, (ev.clientY - r.top) * H / r.height]; }
  function bind(){
    $('fSvg').querySelectorAll('[data-id]').forEach(g => {
      const id = +g.dataset.id; let moved = false;
      g.addEventListener('pointerdown', ev => {
        ev.preventDefault(); g.setPointerCapture(ev.pointerId); moved = false;
        const a = byId(id), [x0, y0] = pt(ev), ox = a.x, oy = a.y;
        const mv = e2 => { const [x, y] = pt(e2); if (Math.abs(x - x0) + Math.abs(y - y0) > 4) moved = true; if (!moved) return; a.x = Math.min(W - 20, Math.max(20, ox + x - x0)); a.y = Math.min(H - 20, Math.max(24, oy + y - y0)); draw2(); };
        const up = () => { g.removeEventListener('pointermove', mv); g.removeEventListener('pointerup', up); if (!moved) click(id); };
        g.addEventListener('pointermove', mv); g.addEventListener('pointerup', up);
      });
      g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' '){ e.preventDefault(); click(id); } });
    });
  }
  function draw2(){ // mientras arrastras: solo mueve, sin rehacer los eventos
    $('fSvg').querySelectorAll('line,.et').forEach(x => x.remove());
    let e = '';
    F.nodes.forEach(a => ['l', 'r'].forEach(s => { const c = F[s][a.id] && byId(F[s][a.id]); if (c) e += `<line x1="${a.x}" y1="${a.y}" x2="${c.x}" y2="${c.y}"/><text class="et" x="${(a.x + c.x) / 2 + (s === 'l' ? -9 : 9)}" y="${(a.y + c.y) / 2 - 3}">${s === 'l' ? 'i' : 'd'}</text>`; }));
    $('fSvg').insertAdjacentHTML('afterbegin', e);
    F.nodes.forEach(a => { const g = $('fSvg').querySelector(`[data-id="${a.id}"]`); g.querySelector('circle').setAttribute('cx', a.x); g.querySelector('circle').setAttribute('cy', a.y); const t = g.querySelector('text'); t.setAttribute('x', a.x); t.setAttribute('y', a.y + 5); });
  }
  function click(id){
    F.marks = null;
    if (F.arm && F.sel !== null && id !== F.sel){
      const p = F.sel, s = F.arm;
      if (isAnc(id, p)){ say('Eso crearía un ciclo: un nodo no puede ser hijo de su propio descendiente.'); return; }
      const old = parentOf(id); if (old) delete F[old.s][old.p];
      F[s][p] = id; F.arm = null; F.sel = id;
      say(`Conectado: ${byId(p).v} → ${s === 'l' ? 'hijo izquierdo' : 'hijo derecho'} ${byId(id).v}.`);
    } else { F.sel = id; F.arm = null; say(`Nodo ${byId(id).v} seleccionado.`); }
    draw();
  }
  function add(){
    const v = (String($('fVal').value).match(/-?\d+/g) || []).map(Number);
    if (!v.length) return;
    v.forEach(x => { const t = tray(); F.nodes.push({id: F.next++, v: x, x: t.x, y: t.y}); });
    $('fVal').value = ''; F.marks = null; say(`${v.length === 1 ? 'Nodo agregado' : v.length + ' nodos agregados'} abajo. Arrástralos y conéctalos.`); draw(); $('fVal').focus();
  }
  function arm(s){ if (F.sel === null) return; F.arm = F.arm === s ? null : s; say(F.arm ? `Ahora toca el nodo que será el hijo ${s === 'l' ? 'izquierdo' : 'derecho'} de ${byId(F.sel).v}.` : 'Conexión cancelada.'); draw(); }
  function layout(){
    const roots = F.nodes.filter(n => !parentOf(n.id)); let x = 0, maxd = 0; const pos = {};
    const go = (id, d) => { const n = byId(id); if (F.l[id]) go(F.l[id], d + 1); pos[id] = {x: x++, d}; maxd = Math.max(maxd, d); if (F.r[id]) go(F.r[id], d + 1); };
    roots.forEach(r => go(r.id, 0));
    const gap = Math.min(52, (W - 60) / Math.max(1, x)), dy = Math.min(62, (H - 70) / Math.max(1, maxd + 1));
    F.nodes.forEach(n => { n.x = 30 + pos[n.id].x * gap; n.y = 30 + pos[n.id].d * dy; });
    F.marks = null; say('Acomodado. Los nodos sueltos quedan en fila de izquierda a derecha.'); draw();
  }
  function check(){
    if (!F.nodes.length){ say('Agrega nodos primero.'); return; }
    const roots = F.nodes.filter(n => !parentOf(n.id));
    const T = getTarget(), total = Object.keys(T).length;
    if (roots.length > 1){ $('rRes').innerHTML = `<div class="why"><b class="no">Hay ${roots.length} árboles separados.</b> Conecta todo a una sola raíz. Raíces ahora: ${roots.map(r => r.v).join(', ')}.</div>`; return; }
    const slot = {}, mk = {};
    (function go(id, k){ if (!id) return; slot[k] = byId(id).v; mk[id] = k; go(F.l[id], 2 * k + 1); go(F.r[id], 2 * k + 2); })(roots[0].id, 0);
    F.marks = {}; let ok = 0, wrong = 0;
    Object.entries(mk).forEach(([id, k]) => { if (T[k] === slot[k]){ F.marks[id] = 'ok'; ok++; } else { F.marks[id] = 'bad'; wrong++; } });
    const miss = total - ok, done = ok === total && wrong === 0;
    if (done) onDone();
    $('rRes').innerHTML = `<div class="why">${done ? '<b class="ok">Correcto.</b> El árbol coincide con la respuesta.' : `<b class="no">${ok} de ${total} nodos en su lugar.</b> ${wrong ? wrong + ' en el lugar o con el valor equivocado (en rojo). ' : ''}${miss > 0 && !wrong ? 'Faltan nodos. ' : ''}Revisa cada hijo izquierdo (menor) y derecho.`}</div>`;
    draw();
  }
  $('fAdd').onclick = add; $('fVal').onkeydown = e => { if (e.key === 'Enter') add(); };
  $('fArmL').onclick = () => arm('l'); $('fArmR').onclick = () => arm('r');
  $('fCut').onclick = () => { const o = parentOf(F.sel); if (!o){ say('Ese nodo no tiene padre.'); return; } delete F[o.s][o.p]; F.marks = null; say('Desconectado del padre.'); draw(); };
  $('fDel').onclick = () => { const id = F.sel, o = parentOf(id); if (o) delete F[o.s][o.p]; delete F.l[id]; delete F.r[id]; F.nodes = F.nodes.filter(n => n.id !== id); F.sel = null; F.arm = null; F.marks = null; say('Nodo quitado. Sus hijos quedaron sueltos.'); draw(); };
  $('fSet').onclick = () => { const v = (String($('fVal').value).match(/-?\d+/g) || []).map(Number)[0]; if (v === undefined){ say('Escribe el nuevo valor.'); return; } byId(F.sel).v = v; $('fVal').value = ''; F.marks = null; draw(); };
  $('fLay').onclick = layout; $('fCheck').onclick = check;
  const reset = () => { F.nodes = []; F.l = {}; F.r = {}; F.sel = null; F.arm = null; F.marks = null; F.next = 1; say('Escribe un valor y pulsa Agregar nodo.'); draw(); };
  $('fClr').onclick = () => { reset(); $('rRes').innerHTML = ''; };
  reset();
  return {reset};
}
