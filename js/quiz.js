/* ============ Quiz ============ */
function shuffle(a){ const b = a.slice(); for (let i = b.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; }
function renderQuiz(cfg, mix){
  const box = document.getElementById('quiz');
  let qs = cfg.questions.map(q => ({...q}));
  if (mix){
    qs = shuffle(qs).map(q => { const order = shuffle(q.o.map((t, k) => k)); return {...q, o: order.map(k => q.o[k]), a: order.indexOf(q.a)}; });
  }
  if (cfg.size) qs = qs.slice(0, cfg.size);
  let answered = 0, right = 0;
  const byUnit = {};
  box.innerHTML = `<div class="quiz-head"><h2>${cfg.title}</h2><span class="qscore" id="qscore">0 de ${qs.length} respondidas</span></div>
  <p class="lab-sub">${cfg.sub}</p>
  ${qs.map((q, n) => `<div class="q" data-n="${n}"><p class="q-text"><span class="qn">${n + 1}.</span><span>${q.q}${cfg.showTag ? `<span class="q-tag">Unidad ${q.u.num}: ${q.u.title}</span>` : ''}</span></p><div class="opts">${q.o.map((t, k) => `<button class="opt" data-k="${k}"><span class="l">${'ABCD'[k]}</span><span>${t}</span></button>`).join('')}</div><div class="why-slot"></div></div>`).join('')}
  <div class="result" id="qres" aria-live="polite"></div>`;
  box.querySelectorAll('.q').forEach(el => {
    const q = qs[+el.dataset.n];
    el.querySelectorAll('.opt').forEach(btn => btn.addEventListener('click', () => {
      const k = +btn.dataset.k, ok = k === q.a;
      el.querySelectorAll('.opt').forEach(b => { b.disabled = true; if (+b.dataset.k === q.a) b.classList.add('right'); });
      if (!ok) btn.classList.add('wrong'); else right++;
      answered++;
      if (q.u){ const t = byUnit[q.u.id] || (byUnit[q.u.id] = {u: q.u, n: 0, ok: 0}); t.n++; if (ok) t.ok++; }
      el.querySelector('.why-slot').innerHTML = `<div class="why">${ok ? '<b class="ok">Correcto.</b> ' : '<b class="no">Incorrecto.</b> La respuesta es la ' + 'ABCD'[q.a] + '. '}${q.w}</div>`;
      document.getElementById('qscore').textContent = `${right} correctas de ${answered}, faltan ${qs.length - answered}`;
      if (answered === qs.length){
        const pct = Math.round(right / qs.length * 100);
        saveBest(cfg.id, pct);
        const r = document.getElementById('qres');
        r.classList.add('show');
        let extra = '';
        if (cfg.showTag){
          const rows = Object.values(byUnit).sort((x, y) => x.u.num.localeCompare(y.u.num));
          const weak = rows.filter(t => t.ok / t.n < .8).map(t => `<a href="#${t.u.id}">${t.u.title}</a>`);
          extra = `<div class="breakdown">${rows.map(t => { const p = Math.round(t.ok / t.n * 100); return `<div class="br"><span>U${t.u.num} ${t.u.title}</span><span class="track"><span class="${p < 80 ? 'low' : ''}" style="width:${p}%"></span></span><span class="pct">${t.ok}/${t.n}</span></div>`; }).join('')}</div><p>${weak.length ? 'Repasa: ' + weak.join(', ') + '.' : 'Todas las unidades por encima del 80 %.'}</p>`;
        }
        r.innerHTML = `<strong>${right} de ${qs.length} (${pct} %)</strong><p>${pct >= 80 ? 'Aprobado.' : 'Aún no llegas al 80 %. Revisa las explicaciones y vuelve a intentarlo.'}</p>${extra}<div class="row"><button class="primary" id="qretry">${cfg.retry}</button>${cfg.next || ''}</div>`;
        document.getElementById('qretry').addEventListener('click', () => { renderQuiz(cfg, true); box.scrollIntoView({behavior:'smooth'}); });
        renderNav();
      }
    }));
  });
}
function unitQuiz(u){
  return {id: u.id, title: `Quiz de la unidad ${u.num}`, sub: 'Rellena una burbuja. Verás de inmediato si acertaste y por qué. Apruebas con 80 % o más.', questions: u.quiz, retry: 'Repetir en otro orden', next: nextLink(u)};
}
function examQuiz(){
  const pool = UNITS.flatMap(u => u.quiz.map(q => ({...q, u})));
  return {id: 'final', title: 'Simulacro general', sub: `${EXAM_SIZE} preguntas al azar de las unidades 02 a 06. Al final verás tu resultado por unidad.`, questions: pool, size: EXAM_SIZE, showTag: true, retry: 'Nuevo simulacro'};
}
function nextLink(u){
  const i = UNITS.indexOf(u);
  return i < UNITS.length - 1 ? `<a class="btn" href="#${UNITS[i + 1].id}">Ir a la unidad ${UNITS[i + 1].num}</a>` : `<a class="btn" href="#resumen">Ir al simulacro general</a>`;
}

