/* GeneZoom · pilares: página inicial com quiz, O Básico, glossário com tooltips,
   tradutor de ADN, Mito ou Facto, Vida Real, Laboratório, Ética, Carreiras.
   Expõe window.GZP = { route(hash) -> id da vista ou null, glossify(el), search(texto), geneLinks(símbolo) } */
(() => {
const C = window.GZC, $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const DRAFT = '<span class="draft" title="Texto científico ainda por rever">Rascunho · em revisão</span>';
const draft = o => o && o.rev ? '' : DRAFT;
const R = n => `assets/renders/${n}.jpg`;

/* ================= glossário ================= */
const GL = C.GLOS.map(g => ({...g, re: new RegExp('(?<![\\p{L}\\p{N}])(' + g.f + ')(?![\\p{L}\\p{N}])', 'iu')}));
const GLM = Object.fromEntries(GL.map(g => [g.id, g]));
const SKIP = 'a,button,h1,h2,h3,h4,.gl,.nogl,code,.tag,.draft,label,select,input,textarea';
function glossify(root, only) {
  if (!root) return;
  for (const g of GL) {
    if (only && !only.includes(g.id)) continue;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {acceptNode: n => n.parentElement.closest(SKIP) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT});
    let n;
    while ((n = w.nextNode())) {
      const m = g.re.exec(n.data);
      if (!m) continue;
      const r = n.splitText(m.index); r.splitText(m[0].length);
      const s = document.createElement('span');
      s.className = 'gl'; s.dataset.t = g.id; s.tabIndex = 0; s.setAttribute('role', 'button'); s.setAttribute('aria-describedby', 'gltip');
      s.textContent = r.data; r.replaceWith(s);
      break;
    }
  }
}
const tip = document.createElement('div');
tip.id = 'gltip'; tip.setAttribute('role', 'tooltip'); tip.hidden = true;
document.body.appendChild(tip);
let tipEl = null, pinned = false, hideT = 0;
function showTip(el, pin) {
  const g = GLM[el.dataset.t]; if (!g) return;
  clearTimeout(hideT);
  if (tipEl && tipEl !== el) tipEl.classList.remove('on');
  tipEl = el; pinned = !!pin; el.classList.add('on');
  tip.innerHTML = `<b>${esc(g.t)}</b><p>${esc(g.d)}</p><a href="#glossario/${g.id}">Ver no glossário</a>${g.rev ? '' : '<span class="draft">Rascunho</span>'}`;
  tip.hidden = false; tip.classList.remove('in');
  const r = el.getBoundingClientRect(), vw = innerWidth, vh = innerHeight;
  const w = Math.min(320, vw - 24); tip.style.width = w + 'px';
  const h = tip.offsetHeight;
  let x = Math.max(12, Math.min(vw - w - 12, r.left + r.width / 2 - w / 2));
  let y = r.bottom + 10, up = false;
  if (y + h > vh - 12 && r.top - h - 10 > 12) { y = r.top - h - 10; up = true }
  tip.style.left = x + 'px'; tip.style.top = y + 'px'; tip.classList.toggle('up', up);
  requestAnimationFrame(() => tip.classList.add('in'));
}
function hideTip() { if (tipEl) tipEl.classList.remove('on'); tipEl = null; pinned = false; tip.classList.remove('in'); tip.hidden = true }
document.addEventListener('pointerover', e => { if (e.pointerType !== 'mouse') return; const el = e.target.closest('.gl'); if (el) { if (!pinned || tipEl !== el) showTip(el, false) } else if (e.target.closest('#gltip')) clearTimeout(hideT) });
document.addEventListener('pointerout', e => { if (e.pointerType !== 'mouse' || pinned) return; if (e.target.closest('.gl,#gltip')) { clearTimeout(hideT); hideT = setTimeout(hideTip, 220) } });
document.addEventListener('click', e => {
  const el = e.target.closest('.gl');
  if (el) { e.preventDefault(); if (pinned && tipEl === el) hideTip(); else showTip(el, true); return }
  if (e.target.closest('#gltip a')) { hideTip(); return }
  if (!e.target.closest('#gltip')) hideTip();
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && tipEl) { const el = tipEl; hideTip(); el.focus() }
  if ((e.key === 'Enter' || e.key === ' ') && document.activeElement && document.activeElement.classList.contains('gl')) { e.preventDefault(); showTip(document.activeElement, true) }
});
document.addEventListener('focusin', e => { if (e.target.classList && e.target.classList.contains('gl')) showTip(e.target, false) });
document.addEventListener('scroll', () => { if (tipEl) hideTip() }, true);
addEventListener('resize', () => { if (tipEl) hideTip() });

/* ================= utilitários de página ================= */
const footer = () => `<footer class="pfoot"><a href="#sobre">Sobre o GeneZoom</a><a href="#glossario">Glossário</a><span>Educação, não aconselhamento: para interpretar um resultado genético, fala com um médico geneticista ou um aconselhador genético.</span></footer>`;
const card = (href, title, text, opt = {}) => `<a class="pcard${opt.cls ? ' ' + opt.cls : ''}" href="${href}">${opt.img ? `<span class="pimg"><img src="${R(opt.img)}" alt="" loading="lazy"></span>` : opt.vis ? `<span class="pimg vis">${VIS[opt.vis] || ''}</span>` : ''}<span class="pbody">${opt.k ? `<span class="k">${esc(opt.k)}</span>` : ''}<h3>${esc(title)}</h3><p>${text}</p>${opt.go ? `<span class="go">${esc(opt.go)} →</span>` : ''}</span></a>`;
const soon = (title, text) => `<div class="pcard soon"><span class="pbody"><span class="k">Em preparação</span><h3>${esc(title)}</h3><p>${esc(text)}</p></span></div>`;

/* ilustrações simples em SVG para tópicos sem render */
const VIS = {
  gene: `<svg viewBox="0 0 320 200" aria-hidden="true"><defs><linearGradient id="vg1" x1="0" x2="1"><stop offset="0" stop-color="#3be3d0"/><stop offset="1" stop-color="#7aa2ff"/></linearGradient></defs><line x1="20" y1="100" x2="300" y2="100" stroke="#3a4a80" stroke-width="6" stroke-linecap="round"/><rect x="30" y="86" width="26" height="28" rx="5" fill="#ffc75a"/><rect x="70" y="78" width="46" height="44" rx="8" fill="url(#vg1)"/><rect x="150" y="78" width="30" height="44" rx="8" fill="url(#vg1)"/><rect x="212" y="78" width="58" height="44" rx="8" fill="url(#vg1)"/><text x="43" y="150" fill="#a3aed0" font-size="13" text-anchor="middle" font-family="Inter">promotor</text><text x="93" y="66" fill="#a3aed0" font-size="13" text-anchor="middle" font-family="Inter">exão</text><text x="133" y="150" fill="#a3aed0" font-size="13" text-anchor="middle" font-family="Inter">intrão</text></svg>`,
  codon: `<svg viewBox="0 0 320 200" aria-hidden="true"><g font-family="Sora" font-weight="700" font-size="22" text-anchor="middle">${['AUG','GUG','CAU','CUG'].map((c, i) => `<rect x="${22 + i * 72}" y="44" width="62" height="40" rx="10" fill="#0d1326" stroke="#2a3866"/><text x="${53 + i * 72}" y="72" fill="${['#3be3d0','#7aa2ff','#ffc75a','#ff5c9f'][i]}">${c}</text><line x1="${53 + i * 72}" y1="90" x2="${53 + i * 72}" y2="116" stroke="#3a4a80" stroke-width="2"/><circle cx="${53 + i * 72}" cy="140" r="22" fill="${['#3be3d0','#7aa2ff','#ffc75a','#ff5c9f'][i]}" opacity=".9"/><text x="${53 + i * 72}" y="147" fill="#070b17" font-size="15">${['Met','Val','His','Leu'][i]}</text>`).join('')}</g></svg>`,
  mut: `<svg viewBox="0 0 320 200" aria-hidden="true"><g font-family="Sora" font-weight="700" font-size="26" text-anchor="middle">${'CCTGAGGAG'.split('').map((b, i) => `<text x="${34 + i * 32}" y="88" fill="${i === 4 ? '#ff5c9f' : '#a3aed0'}">${i === 4 ? 'T' : b}</text>`).join('')}<path d="M162 40 v14" stroke="#ff5c9f" stroke-width="3"/><text x="162" y="34" fill="#ff5c9f" font-size="14" font-family="Inter" font-weight="600">A → T</text>${['Pro','Val','Glu'].map((a, i) => `<circle cx="${66 + i * 96}" cy="146" r="26" fill="${i === 1 ? '#ff5c9f' : '#3be3d0'}" opacity=".9"/><text x="${66 + i * 96}" y="153" fill="#070b17" font-size="16">${a}</text>`).join('')}</g></svg>`,
  tree: `<svg viewBox="0 0 320 200" aria-hidden="true"><g stroke="#a3aed0" stroke-width="2.5" fill="#0d1326"><line x1="110" y1="52" x2="210" y2="52"/><line x1="160" y1="52" x2="160" y2="96"/><line x1="70" y1="96" x2="250" y2="96"/><line x1="70" y1="96" x2="70" y2="124"/><line x1="130" y1="96" x2="130" y2="124"/><line x1="190" y1="96" x2="190" y2="124"/><line x1="250" y1="96" x2="250" y2="124"/><rect x="88" y="32" width="40" height="40" rx="3"/><path d="M88 32h20v40h-20z" fill="#3be3d0" stroke="none" opacity=".85"/><circle cx="210" cy="52" r="20"/><path d="M210 32a20 20 0 0 0 0 40z" fill="#3be3d0" stroke="none" opacity=".85"/><rect x="52" y="124" width="36" height="36" rx="3" fill="#ff5c9f"/><circle cx="130" cy="142" r="18"/><path d="M130 124a18 18 0 0 0 0 36z" fill="#3be3d0" stroke="none" opacity=".85"/><rect x="172" y="124" width="36" height="36" rx="3"/><path d="M172 124h18v36h-18z" fill="#3be3d0" stroke="none" opacity=".85"/><circle cx="250" cy="142" r="18"/></g></svg>`,
  ring: `<svg viewBox="0 0 320 200" aria-hidden="true"><g fill="none" stroke-width="12">${Array.from({length: 12}, (_, i) => { const a0 = i / 12 * Math.PI * 2 + .04, a1 = (i + 1) / 12 * Math.PI * 2 - .04, r = 70; return `<path d="M${160 + r * Math.cos(a0)} ${100 + r * Math.sin(a0)} A${r} ${r} 0 0 1 ${160 + r * Math.cos(a1)} ${100 + r * Math.sin(a1)}" stroke="${i % 3 ? '#5266b8' : '#3be3d0'}"/>` }).join('')}<path d="M${160 + 52 * Math.cos(.6)} ${100 + 52 * Math.sin(.6)} Q160 100 ${160 + 52 * Math.cos(3.6)} ${100 + 52 * Math.sin(3.6)}" stroke="#ffc75a" stroke-width="2.5"/><path d="M${160 + 52 * Math.cos(1.4)} ${100 + 52 * Math.sin(1.4)} Q160 100 ${160 + 52 * Math.cos(5.1)} ${100 + 52 * Math.sin(5.1)}" stroke="#ffc75a" stroke-width="2.5"/></g></svg>`
};

/* ================= página inicial e quiz ================= */
let quiz = {i: 0, ok: 0, done: false};
function renderHome() {
  const v = $('#v-home');
  v.innerHTML = `<div class="hero">
   <img class="herobg" src="${R('helix')}" alt="">
   <div class="hin">
    <div class="hcopy"><p class="eyebrow">GeneZoom · genética para quem quer perceber a sério</p>
     <h1>Quanto do teu ADN partilhas com uma banana?</h1>
     <p class="lead">E o que é que isso quer dizer, de facto? Três perguntas, um minuto.</p></div>
    <div class="quiz" id="quiz" aria-live="polite"></div>
   </div></div>
   <div class="in">
    <h2 class="sec">Por onde queres começar?</h2>
    <div class="pgrid five">
     ${card('#basico', 'O Básico', 'ADN, cromossomas, genes, mutações e hereditariedade. Em 1 minuto ou a fundo.', {img: 'helix', k: 'Pilar 1', go: 'Aprender'})}
     ${card('#vida-real', 'Genética na vida real', 'Cor dos olhos, grupos sanguíneos, doenças raras, e porque risco não é destino.', {img: 'cell', k: 'Pilar 2', go: 'Explorar temas'})}
     ${card('#laboratorio', 'Laboratório', 'Navega pelo genoma humano, viaja da célula à proteína e mexe no ADN.', {img: 'chromosome', k: 'Pilar 3', go: 'Experimentar'})}
     ${card('#etica', 'Ética, mitos e futuro', '“O gene da inteligência”, testes comprados online, CRISPR. O que é verdade?', {img: 'nucleosome', k: 'Pilar 4', go: 'Mito ou Facto'})}
     ${card('#carreiras', 'Carreiras', 'Quem trabalha em genética e o que faz no dia a dia.', {vis: 'tree', k: 'Pilar 5', go: 'Ver profissões'})}
    </div>
    <a class="band" href="#explorar"><img src="${R('chromosome')}" alt="" loading="lazy"><span><span class="k">Laboratório</span><h2>Entra no genoma humano</h2><p>24 cromossomas, mais de 30 000 genes, do cariótipo até à letra. Aproxima-te com dois dedos.</p><span class="go">Abrir o explorador →</span></span></a>
    ${footer()}
   </div>`;
  drawQuiz(false);
}
function drawQuiz(anim) {
  const box = $('#quiz'); if (!box) return;
  const Q = C.QUIZ, n = Q.length;
  const dots = Q.map((_, i) => `<i class="${i < quiz.i || quiz.done ? 'd' : i === quiz.i ? 'c' : ''}"></i>`).join('');
  let html;
  if (quiz.done) {
    const msg = quiz.ok === n ? 'Três em três. Já separas bem os números das manchetes.' : quiz.ok === 2 ? 'Dois em três. Quase lá: a genética está cheia de números que parecem simples e não são.' : quiz.ok === 1 ? 'Um em três. Normal: estas ideias circulam muito nas redes. É por isso que este site existe.' : 'Zero em três. Ótimo ponto de partida: vais aprender mais do que quem acertou tudo.';
    html = `<div class="qhead"><span class="dots">${dots}</span><span>Resultado</span></div><p class="qbig">${quiz.ok}/${n}</p><p>${msg}</p>
     <div class="qacts"><a class="btn pri" href="#basico">Começar pelo Básico</a><a class="btn" href="#etica">Mais Mito ou Facto</a><button class="btn ghost" data-q="again">Repetir</button></div>`;
  } else {
    const q = Q[quiz.i], ans = quiz.ans;
    html = `<div class="qhead"><span class="dots">${dots}</span><span>Pergunta ${quiz.i + 1} de ${n}</span>${draft(q)}</div><h2>${esc(q.q)}</h2>
     <div class="opts">${q.o.map((o, k) => `<button class="opt${ans != null ? (k === q.a ? ' ok' : k === ans ? ' no' : ' off') : ''}" data-k="${k}" ${ans != null ? 'disabled' : ''}>${esc(o)}</button>`).join('')}</div>
     ${ans != null ? `<div class="qexp"><b>${ans === q.a ? 'Certo.' : 'Não é bem assim.'}</b> <span class="gtxt">${esc(q.e)}</span></div><div class="qacts"><button class="btn pri" data-q="next">${quiz.i + 1 < n ? 'Pergunta seguinte' : 'Ver resultado'}</button></div>` : ''}`;
  }
  const swap = () => { box.innerHTML = html; glossify(box.querySelector('.qexp')); if (anim) { box.classList.remove('out'); box.classList.add('in'); setTimeout(() => box.classList.remove('in'), 400) } };
  if (anim && !reduce) { box.classList.add('out'); setTimeout(swap, 180) } else swap();
}
document.addEventListener('click', e => {
  const o = e.target.closest('#quiz .opt'); const b = e.target.closest('#quiz [data-q]');
  if (o && quiz.ans == null) { quiz.ans = +o.dataset.k; if (quiz.ans === C.QUIZ[quiz.i].a) quiz.ok++; drawQuiz(false); const x = $('#quiz .qexp'); if (x && !reduce) x.classList.add('rise') }
  if (b) { if (b.dataset.q === 'next') { quiz.ans = null; if (++quiz.i >= C.QUIZ.length) quiz.done = true } else quiz = {i: 0, ok: 0, done: false}; drawQuiz(true) }
});

/* ================= O Básico ================= */
let level = 'min';
function renderBasicoIndex() {
  return `<div class="in"><p class="eyebrow">Pilar 1</p><h1>O Básico</h1><p class="lead">Os fundamentos, sem complicações. Cada tema tem uma versão de 1 minuto e outra para quem quer saber mais.</p>
   <div class="pgrid">${C.BASICO.map((t, i) => card('#basico/' + t.id, t.t, esc(t.k), {img: t.img, vis: t.vis, k: String(i + 1).padStart(2, '0'), go: 'Ler'})).join('')}</div>
   <h2 class="sec">Glossário</h2><p class="lead">As palavras sublinhadas nos textos mostram uma definição curta quando lhes tocas. Estão todas reunidas no <a href="#glossario">glossário</a>.</p>${footer()}</div>`;
}
function renderTopic(t) {
  const i = C.BASICO.indexOf(t), prev = C.BASICO[i - 1], next = C.BASICO[i + 1];
  return `<article class="topic">
   <div class="thero">${t.img ? `<img src="${R(t.img)}" alt="">` : `<span class="vis">${VIS[t.vis] || ''}</span>`}
    <div class="tin"><a class="crumb" href="#basico">← O Básico</a><p class="eyebrow">${esc(t.k)}</p><h1>${esc(t.t)}</h1></div></div>
   <div class="in narrow">
    <div class="seg" role="tablist" aria-label="Nível de profundidade">
     <button role="tab" data-l="min" aria-selected="${level === 'min'}">Em 1 minuto</button>
     <button role="tab" data-l="mais" aria-selected="${level === 'mais'}">Quero saber mais</button>
    </div>
    <div class="fact"><span class="n">${esc(t.num[0])}</span><span>${esc(t.num[1])}</span></div>
    <div class="levels" data-l="${level}">
     <div class="lv lv-min prose">${t.min}</div>
     <div class="lv lv-mais prose">${t.mais}</div>
    </div>
    ${draft(t)}
    ${t.tenta && t.tenta.length ? `<div class="tenta"><h3>Experimenta</h3>${t.tenta.map(([h, l]) => `<a href="#${h}">${esc(l)} →</a>`).join('')}</div>` : ''}
    <nav class="pn" aria-label="Temas do Básico">${prev ? `<a href="#basico/${prev.id}"><small>Anterior</small>${esc(prev.t)}</a>` : '<span></span>'}${next ? `<a class="r" href="#basico/${next.id}"><small>Seguinte</small>${esc(next.t)}</a>` : '<span></span>'}</nav>
    ${footer()}
   </div></article>`;
}
function setLevel(l) {
  level = l;
  document.querySelectorAll('.seg [data-l]').forEach(b => b.setAttribute('aria-selected', b.dataset.l === l));
  const box = $('.levels'); if (!box) return;
  const from = box.offsetHeight; box.dataset.l = l;
  if (reduce) return;
  const to = box.querySelector('.lv-' + l).offsetHeight;
  box.style.height = from + 'px'; box.offsetHeight; box.style.height = to + 'px';
  setTimeout(() => box.style.height = '', 420);
}
document.addEventListener('click', e => { const b = e.target.closest('.seg [data-l]'); if (b) setLevel(b.dataset.l) });

/* ================= Glossário ================= */
function renderGlossario() {
  const s = [...GL].sort((a, b) => a.t.localeCompare(b.t, 'pt'));
  return `<div class="in narrow"><p class="eyebrow">Apoio</p><h1>Glossário</h1><p class="lead">${s.length} termos, explicados de forma curta. Nos textos do site, estas palavras aparecem sublinhadas.</p>${DRAFT}
   <dl class="glos">${s.map(g => `<div id="gl-${g.id}"><dt>${esc(g.t)}</dt><dd>${esc(g.d)}</dd></div>`).join('')}</dl>${footer()}</div>`;
}

/* ================= Tradutor de ADN ================= */
const CODE = {}; (() => { const b = 'TCAG', aa = 'FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG'; let k = 0; for (const x of b) for (const y of b) for (const z of b) CODE[x + y + z] = aa[k++] })();
const AA = {A:['Ala','alanina','h'],R:['Arg','arginina','p'],N:['Asn','asparagina','o'],D:['Asp','ácido aspártico','n'],C:['Cys','cisteína','s'],Q:['Gln','glutamina','o'],E:['Glu','ácido glutâmico','n'],G:['Gly','glicina','s'],H:['His','histidina','p'],I:['Ile','isoleucina','h'],L:['Leu','leucina','h'],K:['Lys','lisina','p'],M:['Met','metionina','h'],F:['Phe','fenilalanina','h'],P:['Pro','prolina','s'],S:['Ser','serina','o'],T:['Thr','treonina','o'],W:['Trp','triptofano','h'],Y:['Tyr','tirosina','o'],V:['Val','valina','h'],'*':['Stop','codão de paragem','x']};
const AAK = {h: 'Hidrofóbico', o: 'Polar', p: 'Carga positiva', n: 'Carga negativa', s: 'Especial', x: 'Paragem'};
const T = {ref: C.HBB, seq: C.HBB, sel: null, name: 'HBB', cen: null};
const prot = s => { let p = ''; for (let i = 0; i + 2 < s.length; i += 3) { const a = CODE[s.slice(i, i + 3)] || '?'; if (a === '*') return {p, stop: true, n: i / 3}; p += a } return {p, stop: false} };
function classify() {
  const r = prot(T.ref), m = prot(T.seq), dl = T.seq.length - T.ref.length;
  const nm = k => `${AA[k][1]} (${AA[k][0]})`;
  if (T.seq === T.ref) return {k: 'orig', t: 'Sequência original', d: `O gene ${esc(T.name)} produz uma proteína com ${r.p.length} aminoácidos. Toca numa letra do ADN para a mudar e vê o que acontece à proteína.`};
  if (T.seq.slice(0, 3) !== 'ATG' && T.ref.slice(0, 3) === 'ATG') return {k: 'bad', t: 'Sem codão de início', d: 'O primeiro codão deixou de ser ATG (AUG no ARN mensageiro). Sem este sinal, o ribossoma não sabe onde começar, e a proteína pode não ser feita.'};
  let f = 0; while (f < Math.min(r.p.length, m.p.length) && r.p[f] === m.p[f]) f++;
  if (dl % 3 !== 0) return {k: 'bad', t: 'Deslocamento da grelha de leitura', d: `Uma ${dl > 0 ? 'inserção' : 'deleção'} de ${Math.abs(dl)} letra${Math.abs(dl) > 1 ? 's' : ''} desloca a grelha de leitura. A partir do aminoácido ${f + 1}, todos os codões mudam${m.stop ? ` e aparece um codão de paragem: a proteína fica com ${m.p.length} aminoácidos em vez de ${r.p.length}` : ' e o codão de paragem original perde-se'}. Na maior parte dos casos, a proteína deixa de funcionar.`};
  if (dl !== 0) return {k: 'mid', t: `${dl > 0 ? 'Inserção' : 'Deleção'} sem deslocar a grelha`, d: `${Math.abs(dl) / 3} codão${Math.abs(dl) > 3 ? 'ões' : ''} ${dl > 0 ? 'a mais' : 'a menos'}: a proteína fica com ${m.p.length} aminoácidos em vez de ${r.p.length}, mas o resto da sequência mantém-se. A fibrose quística F508del é um exemplo deste tipo: perde-se um só aminoácido.`};
  if (m.p === r.p && m.stop) return {k: 'ok', t: 'Mudança silenciosa', d: 'O ADN mudou, mas o codão novo dá o mesmo aminoácido. A proteína fica igual. O código genético é redundante: vários codões dão o mesmo aminoácido.'};
  if (m.stop && m.p.length < r.p.length && r.p.startsWith(m.p)) { const a = r.p[m.p.length], note = C.NOTAS[`${m.p.length + 1}:${a}>*`]; return {k: 'bad', t: 'Paragem prematura', d: `O codão ${m.p.length + 1}, que dava ${nm(a)}, passou a ser um codão de paragem. A proteína fica com ${m.p.length} aminoácidos em vez de ${r.p.length}. Na célula, um ARN mensageiro com uma paragem prematura costuma até ser destruído antes de ser lido.`, note}}
  if (!m.stop) return {k: 'bad', t: 'Codão de paragem perdido', d: 'O sinal de paragem desapareceu. O ribossoma continua a ler para além do fim do gene e a proteína fica com aminoácidos a mais.'};
  const diffs = []; for (let i = 0; i < r.p.length; i++) if (r.p[i] !== m.p[i]) diffs.push(i);
  if (diffs.length === 1) { const i = diffs[0], a = r.p[i], b = m.p[i], note = C.NOTAS[`${i + 1}:${a}>${b}`]; const same = AA[a][2] === AA[b][2];
    return {k: 'mid', t: 'Troca de aminoácido', d: `Na posição ${i + 1}, ${nm(a)} passa a ${nm(b)}. ${same ? 'Os dois têm propriedades parecidas, por isso o efeito pode ser pequeno.' : `As propriedades mudam (${AAK[AA[a][2]].toLowerCase()} → ${AAK[AA[b][2]].toLowerCase()}), o que pode alterar a forma da proteína.`} O efeito real depende de onde a troca cai na proteína.`, note} }
  return {k: 'mid', t: `${diffs.length} aminoácidos diferentes`, d: 'Várias trocas ao mesmo tempo. Volta ao original e muda uma letra de cada vez para perceber o efeito de cada uma.'};
}
function renderTradutorShell() {
  return `<div class="in wide"><a class="crumb" href="#laboratorio">← Laboratório</a><p class="eyebrow">Laboratório · tradutor de ADN</p><h1>Muda uma letra. Vê o que acontece.</h1>
   <p class="lead">Este é o início real do gene HBB, que faz a cadeia beta da hemoglobina. Toca numa letra do ADN para a trocar, apagar ou inserir uma nova. O ribossoma lê o ARN mensageiro de três em três letras.</p>
   <div class="cen" id="tcen" role="group" aria-label="Cenários"><span>Experimenta:</span>${C.CENARIOS.map(c => `<button class="chip" data-c="${c.id}">${esc(c.t)}</button>`).join('')}<button class="chip ghost" data-c="reset">Original</button></div>
   <div class="strip-wrap"><div class="rowlab" aria-hidden="true"><span>ADN</span><span>ARNm</span><span>Aminoácido</span></div><div class="strip" id="strip" tabindex="0" aria-label="Sequência, codão a codão"></div></div>
   <div class="edit" id="tedit" hidden></div>
   <div class="tres" id="tres" aria-live="polite"></div>
   <div class="tlegend">${Object.entries(AAK).map(([k, v]) => `<span><i class="aa-${k}"></i>${v}</span>`).join('')}</div>
   <div class="tprot" id="tprot"></div>
   <details class="own"><summary>Usar outra sequência</summary><p class="note">Cola uma sequência codificante (só A, C, G e T; o U é convertido). A leitura começa na primeira letra.</p><textarea id="town" rows="3" spellcheck="false" placeholder="ATGGCC…"></textarea><div class="qacts"><button class="btn" id="townb">Traduzir</button><button class="btn ghost" id="thbb">Voltar ao HBB</button></div></details>
   ${DRAFT}${footer()}</div>`;
}
function drawTradutor(scrollTo) {
  const s = T.seq, nC = Math.ceil(s.length / 3), m = prot(s), r = prot(T.ref);
  const stopAt = m.stop ? m.n : Infinity;
  // posições alteradas (ADN): até ao primeiro ponto onde as sequências divergem, e depois por alinhamento simples quando o comprimento é igual
  const chg = new Set(); if (s.length === T.ref.length) { for (let i = 0; i < s.length; i++) if (s[i] !== T.ref[i]) chg.add(i) } else { let i = 0; while (i < s.length && s[i] === T.ref[i]) i++; chg.add(i) }
  let h = '';
  for (let c = 0; c < nC; c++) {
    const cod = s.slice(c * 3, c * 3 + 3), a = cod.length === 3 ? CODE[cod] : null, out = c > stopAt;
    const ra = r.p[c] ?? (c === r.p.length ? '*' : null), diff = a && a !== ra;
    h += `<div class="cod${out ? ' out' : ''}${c === stopAt ? ' stp' : ''}"><span class="n">${c + 1}</span><span class="dna">${[...cod].map((b, k) => { const i = c * 3 + k; return `<button class="b b${b}${T.sel === i ? ' sel' : ''}${chg.has(i) ? ' chg' : ''}" data-i="${i}" aria-label="Posição ${i + 1}: ${b}">${b}</button>` }).join('')}</span><span class="rna">${cod.replace(/T/g, 'U')}</span>${a ? `<span class="aa aa-${AA[a][2]}${diff ? ' diff' : ''}" title="${AA[a][1]}">${AA[a][0]}</span>` : '<span class="aa none">·</span>'}</div>`;
  }
  $('#strip').innerHTML = h;
  const res = classify();
  $('#tres').className = 'tres ' + res.k;
  $('#tres').innerHTML = `<h2>${esc(res.t)}</h2><p>${res.d}</p>${res.note ? `<p class="note2">${esc(res.note)}</p>` : ''}`;
  glossify($('#tres'));
  const rp = r.p, mp = m.p;
  $('#tprot').innerHTML = `<h3>Proteína: ${mp.length} aminoácidos${mp.length !== rp.length ? ` <small>(original: ${rp.length})</small>` : ''}</h3><p class="seq">${[...mp].map((a, i) => a !== rp[i] ? `<b>${a}</b>` : a).join('')}${m.stop ? '<em>■</em>' : '…'}</p><p class="note">Uma letra por aminoácido. A rosa, o que mudou.</p>`;
  const ed = $('#tedit');
  if (T.sel != null && T.sel < s.length) {
    const b = s[T.sel];
    ed.hidden = false;
    ed.innerHTML = `<span>Letra ${T.sel + 1} (c.${T.sel + 1}): <b class="b${b}">${b}</b></span><span class="grp">Trocar por ${'ACGT'.split('').filter(x => x !== b).map(x => `<button class="b b${x}" data-op="s" data-b="${x}">${x}</button>`).join('')}</span><span class="grp"><button class="btn sm" data-op="d">Apagar</button><button class="btn sm" data-op="i">Inserir letra antes</button><button class="btn sm ghost" data-op="x" aria-label="Fechar">×</button></span>`;
  } else ed.hidden = true;
  if (scrollTo != null) { const el = $('#strip').children[Math.floor(scrollTo / 3)]; if (el) { const st = $('#strip'); st.scrollTo({left: Math.max(0, el.offsetLeft - st.clientWidth / 2 + el.offsetWidth / 2), behavior: reduce ? 'auto' : 'smooth'}) } }
}
function applyCen(id) {
  T.seq = T.ref; T.sel = null; T.cen = id;
  const c = C.CENARIOS.find(x => x.id === id);
  if (c && T.name === 'HBB') { if (c.op === 's') T.seq = T.ref.slice(0, c.i) + c.b + T.ref.slice(c.i + 1); else T.seq = T.ref.slice(0, c.i) + T.ref.slice(c.i + 1); T.sel = c.i }
  document.querySelectorAll('#tcen .chip').forEach(b => b.classList.toggle('on', b.dataset.c === id));
  drawTradutor(c ? c.i : 0);
}
document.addEventListener('click', e => {
  if (!e.target.closest('#v-trad')) return;
  const b = e.target.closest('#strip .b'); if (b) { const i = +b.dataset.i; T.sel = T.sel === i ? null : i; drawTradutor(); return }
  const o = e.target.closest('#tedit [data-op]');
  if (o) { const i = T.sel, s = T.seq, op = o.dataset.op;
    if (op === 's') T.seq = s.slice(0, i) + o.dataset.b + s.slice(i + 1);
    else if (op === 'd') { T.seq = s.slice(0, i) + s.slice(i + 1); T.sel = Math.min(i, T.seq.length - 1) }
    else if (op === 'i') T.seq = s.slice(0, i) + 'A' + s.slice(i);
    else T.sel = null;
    document.querySelectorAll('#tcen .chip').forEach(b => b.classList.remove('on'));
    drawTradutor(); return }
  const c = e.target.closest('#tcen .chip'); if (c) { if (c.dataset.c === 'reset') applyCen(null); else location.hash = 'tradutor/' + c.dataset.c; return }
  if (e.target.id === 'townb') { const v = $('#town').value.toUpperCase().replace(/U/g, 'T').replace(/[^ACGT]/g, ''); if (v.length >= 3) { T.ref = T.seq = v; T.name = 'da tua sequência'; T.sel = null; document.querySelectorAll('#tcen .chip').forEach(b => b.classList.remove('on')); drawTradutor(0) } return }
  if (e.target.id === 'thbb') { T.ref = T.seq = C.HBB; T.name = 'HBB'; T.sel = null; applyCen(null) }
});

/* ================= Mito ou Facto ================= */
const MF = {};
function renderEtica() {
  return `<div class="in"><p class="eyebrow">Pilar 4</p><h1>Ética, mitos e futuro</h1><p class="lead">O que circula nas redes sobre genética nem sempre é verdade. Primeiro, testa-te. Depois, pensa nas perguntas que não têm uma resposta só.</p>
   <div class="mfhead"><h2 class="sec">Mito ou Facto?</h2><span class="score" id="mfscore"></span></div>
   <div class="mfgrid">${C.MITOS.map(m => `<div class="mf" id="mf-${m.id}" data-id="${m.id}"><div class="mfi">
     <div class="face front"><span class="k">Mito ou facto?</span><p class="st">${esc(m.s)}</p><div class="mfb"><button class="btn" data-a="mito">Mito</button><button class="btn" data-a="facto">Facto</button></div></div>
     <div class="face back" aria-hidden="true"><span class="verd v-${m.v}">${m.v === 'mito' ? 'Mito' : m.v === 'facto' ? 'Facto' : 'Mais ou menos'}</span><span class="you"></span><p class="st sm">${esc(m.s)}</p><p class="ex">${esc(m.a)}</p>
      <p class="src">${m.u ? `<a href="${esc(m.u)}" target="_blank" rel="noopener">${esc(m.src)}</a>` : esc(m.src)}</p>${m.g ? `<a class="glink" href="#gene-${m.g}">Ver o gene ${esc(m.g)} no mapa →</a>` : ''}${draft(m)}<button class="btn sm ghost flipb">Voltar à pergunta</button></div>
    </div></div>`).join('')}</div>
   <h2 class="sec">Debates</h2><p class="lead">Perguntas sem resposta única, com argumentos a favor e contra. Para pensar sozinho ou discutir na turma.</p>
   <div class="pgrid">${C.DEBATES.map(d => soon(d, 'Argumentos a favor e contra, com casos reais.')).join('')}</div>
   <h2 class="sec">Para ler com espírito crítico</h2>
   <div class="pgrid">${soon('Edição genética e CRISPR', 'O que já se faz, o que ainda não se sabe, e onde estão os limites.')}${soon('Testes diretos ao consumidor', 'O que um teste comprado online consegue e não consegue dizer.')}${soon('Privacidade dos dados genéticos', 'O teu ADN também diz coisas sobre a tua família.')}${soon('Notícias sensacionalistas', 'Como ler uma manchete sobre “o gene de…”.')}</div>
   ${footer()}</div>`;
}
function fitMf(el, back) { const i = el.querySelector('.mfi'), fr = el.querySelector('.front'), bk = el.querySelector('.back'); i.style.height = i.offsetHeight + 'px'; i.offsetHeight; i.style.height = (back ? Math.max(fr.offsetHeight, bk.offsetHeight) : fr.offsetHeight) + 'px'; clearTimeout(el._t); el._t = setTimeout(() => { if (!back) i.style.height = '' }, 650) }
addEventListener('resize', () => document.querySelectorAll('.mf.flip').forEach(el => { const i = el.querySelector('.mfi'); i.style.height = ''; i.style.height = Math.max(el.querySelector('.front').offsetHeight, el.querySelector('.back').offsetHeight) + 'px' }));
function mfScore() { const v = Object.values(MF), ok = v.reduce((s, x) => s + x, 0); $('#mfscore').textContent = v.length ? `${String(ok).replace('.', ',')} de ${v.length} certas` : `${C.MITOS.length} cartões` }
document.addEventListener('click', e => {
  const a = e.target.closest('.mf [data-a]');
  if (a) { const el = a.closest('.mf'), m = C.MITOS.find(x => x.id === el.dataset.id), r = a.dataset.a;
    const pts = m.v === 'quase' ? .5 : r === m.v ? 1 : 0; MF[m.id] = pts;
    el.querySelector('.you').textContent = m.v === 'quase' ? 'Meio certo, nem uma coisa nem outra' : pts ? 'Acertaste' : 'Não foi desta';
    el.querySelector('.you').className = 'you ' + (pts === 1 ? 'ok' : pts ? 'mid' : 'no');
    fitMf(el, true); el.classList.add('flip'); el.querySelector('.back').setAttribute('aria-hidden', 'false'); el.querySelector('.front').setAttribute('aria-hidden', 'true');
    const ex = el.querySelector('.ex'); if (!ex.dataset.g) { ex.dataset.g = 1; glossify(ex) }
    mfScore(); setTimeout(() => el.querySelector('.flipb').focus({preventScroll: true}), reduce ? 0 : 500); return }
  const f = e.target.closest('.mf .flipb');
  if (f) { const el = f.closest('.mf'); fitMf(el, false); el.classList.remove('flip'); el.querySelector('.back').setAttribute('aria-hidden', 'true'); el.querySelector('.front').setAttribute('aria-hidden', 'false') }
});

/* ================= Vida real, Laboratório, Carreiras ================= */
function renderLab() {
  return `<div class="in"><p class="eyebrow">Pilar 3</p><h1>Laboratório</h1><p class="lead">Aqui não se lê: mexe-se. Navega pelo genoma humano com zoom, viaja da célula à proteína e muda o ADN para ver o efeito.</p>
   <div class="pgrid">
    ${card('#explorar', 'Explorador do genoma', 'Os 24 cromossomas com as bandas e mais de 30 000 genes. Aproxima-te até ao gene e abre a ficha com dados reais.', {img: 'chromosome', k: 'Mapa com zoom', go: 'Abrir'})}
    ${card('#percurso', 'Do ADN à proteína, em 3D', 'Uma viagem em sete escalas: célula, núcleo, cromossoma, cromatina, nucleossoma, dupla hélice e proteína.', {img: 'cell', k: 'Percurso guiado', go: 'Começar a viagem'})}
    ${card('#tradutor', 'Tradutor de ADN', 'Troca uma letra no gene da hemoglobina e vê a proteína mudar, ou não.', {img: 'helix', k: 'Simulador', go: 'Experimentar'})}
    ${card('#circular', 'Genoma circular', 'Todo o genoma num círculo, com as variantes clínicas e os genes que trabalham em conjunto.', {vis: 'ring', k: 'Vista alternativa', go: 'Abrir'})}
    ${soon('Construtor de árvores genealógicas', 'Monta uma família e testa padrões de hereditariedade.')}
    ${soon('Decide tu', 'Casos curtos em que fazes de aconselhador genético.')}
   </div>${footer()}</div>`;
}
function renderVidaExtras() {
  $('#vbreve').innerHTML = C.VIDA_BREVE.map(([t, d, live]) => live ? `<div class="pcard"><span class="pbody"><span class="k">Ideia-chave</span><h3>${esc(t)}</h3><p class="gtxt">${esc(d)}</p>${DRAFT}</span></div>` : soon(t, d)).join('');
  glossify($('#vbreve'));
}
function renderCarreiras() {
  return `<div class="in"><p class="eyebrow">Pilar 5</p><h1>Carreiras e apoio</h1><p class="lead">Quem trabalha em genética, o que faz no dia a dia e que caminho seguiu. Em breve, com testemunhos e recursos para professores.</p>
   <div class="pgrid">${C.CARREIRAS.map(([t, d]) => soon(t, d)).join('')}</div>
   <h2 class="sec">Para professores</h2><div class="pgrid">${soon('Recursos para a sala de aula', 'Fichas, guiões de debate e atividades com o explorador, para descarregar.')}</div>${footer()}</div>`;
}

/* desloca só a vista que contém o elemento, nunca o documento */
function center(el) { const v = el.closest('.view'); if (!v) return; const r = el.getBoundingClientRect(), vr = v.getBoundingClientRect(); v.scrollTo({top: v.scrollTop + r.top - vr.top - (vr.height - r.height) / 2, behavior: reduce ? 'auto' : 'smooth'}) }

/* ================= encaminhamento ================= */
const done = {};
function once(id, f) { if (!done[id]) { f(); done[id] = 1 } }
function route(h) {
  if (h === '' || h === 'inicio') { once('home', renderHome); return 'home' }
  if (h === 'basico' || h.startsWith('basico/')) {
    const t = C.BASICO.find(x => x.id === h.slice(7)), v = $('#v-basico');
    if (v.dataset.on !== h) { v.innerHTML = t ? renderTopic(t) : renderBasicoIndex(); v.dataset.on = h; if (t) glossify(v.querySelector('.levels')); v.scrollTop = 0 }
    return 'basico'
  }
  if (h === 'vida-real' || h === 'temas') { once('vida', renderVidaExtras); return 'vida' }
  if (h === 'laboratorio') { once('lab', () => $('#v-lab').innerHTML = renderLab()); return 'lab' }
  if (h === 'tradutor' || h.startsWith('tradutor/')) {
    once('trad', () => { $('#v-trad').innerHTML = renderTradutorShell() });
    const id = h.slice(9) || null;
    if (T.name !== 'HBB') { T.ref = C.HBB; T.name = 'HBB' }
    applyCen(C.CENARIOS.some(c => c.id === id) ? id : null);
    return 'trad'
  }
  if (h === 'etica' || h.startsWith('etica/')) {
    once('etica', () => { $('#v-etica').innerHTML = renderEtica(); mfScore() });
    const id = h.slice(6);
    if (id) setTimeout(() => { const el = $('#mf-' + id); if (el) { center(el); el.classList.add('hl'); setTimeout(() => el.classList.remove('hl'), 1600) } }, 380);
    return 'etica'
  }
  if (h === 'carreiras') { once('carr', () => $('#v-carr').innerHTML = renderCarreiras()); return 'carr' }
  if (h === 'glossario' || h.startsWith('glossario/')) {
    once('glos', () => $('#v-glos').innerHTML = renderGlossario());
    const id = h.slice(10);
    setTimeout(() => { const el = id && $('#gl-' + id); if (el) { center(el); el.classList.add('hl'); setTimeout(() => el.classList.remove('hl'), 1600) } }, 380);
    return 'glos'
  }
  if (h === 'sobre') return 'sobre';
  return null;
}

/* sugestões de pesquisa: temas do Básico e glossário */
function search(v) {
  const n = norm(v); if (n.length < 3) return [];
  const out = [];
  for (const t of C.BASICO) if (norm(t.t + ' ' + t.k).includes(n)) out.push({link: 'basico/' + t.id, label: 'O Básico: ' + t.t, sub: t.k});
  for (const g of GL) if (norm(g.t).includes(n)) out.push({link: 'glossario/' + g.id, label: 'Conceito: ' + g.t, sub: g.d});
  return out.slice(0, 3);
}
const geneLinks = sym => (C.GENE_LINKS[sym] || []);

window.GZP = {route, glossify, search, geneLinks};
})();
