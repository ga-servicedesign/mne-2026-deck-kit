/* December 11 deck kit · kit.js
   Turns a part file (sections with data-type) into a Minerva DS slide deck.
   - Removes any styles or scripts a part file adds, so every part looks the same.
   - Fills in Downe's wording for numbered questions, labels, speaker names and slide numbers.
   - Loads presenter notes from notes.md (or data-notes, after build.py).
   - Keys: → ← move · P presenter view · F fullscreen · N notes · S speakers · R replay video · T walk-in timer · C check panel
   - 1.3.0: points build one by one (data-build), recommendation count (data-count="1/5"), phone videos beside their caption,
     full-bleed video (data-full), diagrams from inline SVG with lit flow paths, distinct data story and closing sections.
   Change the look in kit.css, never in a part file. */
(function(){
'use strict';

const KIT_VERSION = '1.3.3';

/* Lou Downe's 15 principles: Downe's wording and the class's Crnogorski. */
const P = {
  1:['A good service is easy to find','Dobra usluga se lako pronalazi.'],
  2:['A good service clearly explains its purpose','Dobra usluga jasno objašnjava svoju svrhu.'],
  3:['A good service sets the expectations a user has of it','Dobra usluga određuje šta korisnik može da očekuje od nje.'],
  4:['A good service enables a user to complete the outcome they set out to do','Dobra usluga omogućava korisniku da završi ono što je naumio.'],
  5:['A good service works in a way that’s familiar','Dobra usluga radi na poznat način.'],
  6:['A good service requires no prior knowledge to use','Dobra usluga ne zahtijeva prethodno znanje.'],
  7:['A good service is agnostic of organisational structures','Dobra usluga ne zavisi od organizacione strukture.'],
  8:['A good service requires as few steps as possible to complete','Dobra usluga traži što manje koraka.'],
  9:['A good service is consistent throughout','Dobra usluga je dosljedna od početka do kraja.'],
  10:['A good service should have no dead ends','Dobra usluga nema ćorsokake.'],
  11:['A good service is usable by everyone, equally','Dobra usluga je jednako upotrebljiva za sve.'],
  12:['A good service encourages the right behaviours from users and staff','Dobra usluga podstiče ispravno ponašanje korisnika i službenika.'],
  13:['A good service should respond to change quickly','Dobra usluga brzo reaguje na promjene.'],
  14:['A good service clearly explains why a decision has been made','Dobra usluga jasno objašnjava zašto je odluka donesena.'],
  15:['A good service makes it easy to get human assistance','Dobra usluga omogućava da lako dobijete pomoć od stvarne osobe.']
};
const TYPES = ['title','walk-in','timeline','divider','question','own-question','persona','video','statement','then-now','points','diagram','photo','principles','all15','end'];
const LABEL = {question:'', 'own-question':'naše pitanje · our own question', persona:'Persona', video:'', statement:'', 'then-now':'', points:'', diagram:'', photo:'', principles:'', all15:'Svih 15 · All 15'};

const problems = [];
const warn = (i, msg) => problems.push((i != null ? 'Slide ' + (i + 1) + ': ' : '') + msg);
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const take = (s, sel) => s.querySelector(sel);
const ph = (main, small) => el('div', 'k-ph', esc(main) + (small ? '<small>' + esc(small) + '</small>' : ''));
/* A picture that fails shows a placeholder, even if it failed before the kit ran. */
function guardImg(img, box, label){
  const src = img.getAttribute('src');
  const fail = () => { if (!box.contains(img)) return; box.innerHTML = ''; box.append(ph(label, 'not found: ' + src)); };
  img.addEventListener('error', fail);
  if (img.complete && img.naturalWidth === 0) fail();
}
function guardVideo(v, box, label){
  const src = v.getAttribute('src');
  const fail = () => { if (!box.contains(v)) return; box.innerHTML = ''; box.append(ph(label, 'not found: ' + src)); };
  v.addEventListener('error', fail);
  if (v.error) fail();
}

/* ---------- 1. Keep the style locked ---------- */
function lockStyle(deck){
  const isKit = u => /mne-2026-deck-kit|(^|\/)kit\.(css|js)(\?|$)/.test(u || '');
  document.querySelectorAll('style:not([data-kit])').forEach(n => { warn(null, 'removed a <style> block. Styles live in the kit only.'); n.remove(); });
  document.querySelectorAll('link[rel~="stylesheet"]').forEach(n => { if (!isKit(n.getAttribute('href')) && !n.hasAttribute('data-kit')) { warn(null, 'removed a stylesheet link: ' + n.getAttribute('href')); n.remove(); } });
  deck.querySelectorAll('script').forEach(n => { warn(null, 'removed a <script> inside the slides.'); n.remove(); });
  deck.querySelectorAll('[style]').forEach(n => { n.removeAttribute('style'); });
  if (deck.querySelector('[style]') === null && deck.dataset.hadStyle) {}
  deck.querySelectorAll('[class]').forEach(n => {
    const allowed = ['cg','en','accent','kicker','then','now'];
    const bad = [...n.classList].filter(c => !allowed.includes(c) && !c.startsWith('k-') && !c.startsWith('t-') && !['slide','active','step2'].includes(c));
    if (bad.length) { bad.forEach(c => n.classList.remove(c)); n.dataset.hadClass = bad.join(' '); }
  });
}

/* ---------- 2. Notes from notes.md ---------- */
function parseNotes(md){
  const out = []; let cur = null;
  String(md || '').replace(/\r/g, '').split('\n').forEach(line => {
    const m = line.match(/^##\s+(.*)$/);
    if (m) { cur = {head: m[1].trim(), body: []}; out.push(cur); }
    else if (cur && !/^<!--.*-->$/.test(line.trim())) cur.body.push(line);
  });
  return out.map(n => ({head: n.head, text: n.body.join('\n').trim()}));
}

/* ---------- 3. Build each slide from its type ---------- */
function build(s, i, n){
  const type = (s.dataset.type || '').trim();
  const team = s.dataset.team || document.body.dataset.team || '';
  const who = s.dataset.speakers || document.body.dataset.speakers || '';
  const cg = take(s, ':scope > .cg, :scope > p:not(.en):not(.kicker)');
  const en = take(s, ':scope > .en');
  s.classList.add('slide');
  if (!TYPES.includes(type)) {
    warn(i, 'unknown slide type "' + type + '". Use one of: ' + TYPES.join(', ') + '.');
    s.className = 'slide t-unknown'; s.innerHTML = ''; s.append(ph('Ovaj slajd treba popraviti · This slide needs fixing', 'data-type="' + type + '"'));
  } else s.classList.add('t-' + type);

  const label = s.dataset.label != null ? s.dataset.label : null;
  const addLabel = (dflt) => { const t = label != null ? label : [team, dflt].filter(Boolean).join(' · '); if (t) s.prepend(el('div', 'k-label', esc(t))); };
  const pair = (a, b) => { const f = document.createDocumentFragment(); if (a) f.append(a); if (b) f.append(b); return f; };

  switch (type) {
    case 'title': case 'end':
      s.prepend(el('div', 'k-org', 'General Assembly'));
      s.append(el('div', 'k-copy', '©2026 General Assembly'));
      break;
    case 'walk-in': {
      const mins = parseFloat(s.dataset.minutes || '0');
      if (mins) { const t = el('div', 'k-timer', fmt(mins * 60)); t.dataset.seconds = String(Math.round(mins * 60)); s.append(t); }
      break; }
    case 'timeline': {
      const items = [...s.querySelectorAll('li')];
      const head = take(s, 'h2');
      if (items.length < 2) warn(i, 'timeline slide needs at least two <li> milestones.');
      const track = el('div', 'k-track');
      track.append(el('div', 'k-line'));
      items.forEach((li, k) => {
        const pos = items.length > 1 ? k / (items.length - 1) : 0;
        const m = el('div', 'k-ms ' + (k % 2 ? 'below' : 'above') + (k === 0 ? ' first' : '') + (k === items.length - 1 ? ' last' : ''));
        m.style.left = (pos * 100) + '%';
        m.style.animationDelay = (0.25 + k * 0.18) + 's';
        const d = li.dataset.date || '';
        m.innerHTML = '<span class="k-dot"></span><div class="k-mlabel"><b>' + esc(d) + '</b></div>';
        const lab = m.querySelector('.k-mlabel');
        [...li.childNodes].forEach(n => lab.append(n));
        track.append(m);
      });
      const mins = parseFloat(s.dataset.minutes || '0');
      s.innerHTML = '';
      if (head) s.append(head);
      s.append(track);
      if (mins) { const t = el('div', 'k-timer', fmt(mins * 60)); t.dataset.seconds = String(Math.round(mins * 60)); s.append(t); }
      break; }
    case 'divider':
      break;
    case 'question': {
      const num = parseInt(s.dataset.principle, 10);
      if (!P[num]) { warn(i, 'question slide needs data-principle="1" to "15".'); }
      const box = el('div', 'k-layers'), A = el('div', 'k-stA'), B = el('div', 'k-stB');
      if (P[num]) { A.append(el('div', 'k-downe', esc(P[num][0]))); A.append(el('div', 'k-downe-cg', esc(P[num][1]))); }
      if (!cg) warn(i, 'question slide has no question in Crnogorski (<p class="cg">).');
      B.append(pair(cg, en)); box.append(A, B);
      s.innerHTML = ''; s.append(el('div', 'k-pnum', P[num] ? String(num) : '?'), box);
      s.append(el('div', 'k-book'));
      s.classList.add('two'); addLabel('');
      break; }
    case 'principles':
      s.innerHTML = ''; s.append(pair(cg, en), el('div', 'k-book')); addLabel('');
      break;
    case 'own-question':
      s.innerHTML = ''; s.append(pair(cg, en)); addLabel(LABEL[type]);
      break;
    case 'persona': {
      const img = take(s, 'img'), name = take(s, 'h2');
      const grid = el('div', 'k-pgrid'), pic = el('div', 'k-pic'), txt = el('div', 'k-ptext');
      if (img && img.getAttribute('src')) { pic.append(img); img.alt = img.alt || ''; guardImg(img, pic, 'Ilustracija persone · Persona illustration'); }
      else pic.append(ph('Ilustracija persone · Persona illustration', 'persona/[name]-persona_v1-0.png'));
      if (name) txt.append(name); else warn(i, 'persona slide needs the persona’s name in <h2>.');
      txt.append(pair(cg, en)); grid.append(pic, txt);
      s.innerHTML = ''; s.append(grid); addLabel(LABEL[type]);
      if (s.dataset.ink === 'red') s.classList.add('k-ink-red');
      break; }
    case 'video': {
      const v = take(s, 'video'); const cap = el('div', 'k-cap'), box = el('div', 'k-vid');
      cap.append(pair(cg, en));
      if (v && v.getAttribute('src')) {
        v.muted = true; v.playsInline = true; v.preload = 'auto'; v.removeAttribute('controls'); v.removeAttribute('autoplay');
        box.append(v); guardVideo(v, box, '▶ Snimak ekrana · Screen recording');
        /* A phone recording (taller than wide) sits beside its caption: text left, video right. */
        const orient = () => { if (v.videoHeight > v.videoWidth) s.classList.add('k-portrait'); };
        v.addEventListener('loadedmetadata', orient); if (v.readyState >= 1) orient();
        if (s.dataset.orient === 'portrait') s.classList.add('k-portrait');
      } else box.append(ph('▶ Snimak ekrana · Screen recording', 'recordings/[PREFIX]-[n]-[words].mov'));
      s.innerHTML = ''; s.append(cap, box);
      if (s.dataset.full != null) s.classList.add('k-full');
      if (!cg && !en) s.classList.add('k-nocap');
      break; }
    case 'statement': {
      const c = (s.dataset.count || '').split('/').map(x => x.trim());
      if (c[0]) { s.classList.add('k-rec'); s.prepend(el('div', 'k-count', '<b>' + esc(c[0]) + '</b>' + (c[1] ? '<span>/ ' + esc(c[1]) + '</span>' : ''))); }
      addLabel(LABEL[type]);
      break; }
    case 'then-now': {
      const then = take(s, '.then'), now = take(s, '.now');
      if (!then || !now) warn(i, 'then-now slide needs <div class="then"> and <div class="now">.');
      [[then, 'Prije', 'Then'], [now, 'Sada', 'Now']].forEach(([d, a, b]) => { if (d) d.prepend(el('div', 'k-tn-head', esc(a) + ' <span class="en">' + b + '</span>')); });
      addLabel('');
      break; }
    case 'points': {
      const items = s.querySelectorAll('li');
      if (items.length > 5) warn(i, 'points slide has ' + items.length + ' points. Five at most: split it into two slides.');
      if (s.dataset.build != null) { s.classList.add('k-build'); items.forEach(li => li.classList.add('k-bi')); }
      addLabel('');
      break; }
    case 'diagram': {
      const img = take(s, 'img'), head = take(s, 'h2');
      const top = el('div', 'k-dhead'), box = el('div', 'k-dimg');
      if (head) top.append(head); if (en) top.append(en);
      const tpl = take(s, 'template[data-k-svg]');
      if (tpl) { box.append(svgHost(tpl.innerHTML)); }
      else if (img && img.getAttribute('src')) { box.append(img); guardImg(img, box, 'Dijagram · Diagram'); }
      else box.append(ph('Dijagram · Diagram', 'diagrams/[name].svg'));
      s.innerHTML = ''; s.append(top, box); addLabel('');
      break; }
    case 'photo': {
      const img = take(s, 'img'), head = take(s, 'h2');
      const box = el('div', 'k-photo'), cap = el('div', 'k-pcap');
      if (img && img.getAttribute('src')) { box.append(img); img.alt = img.alt || ''; guardImg(img, box, 'Fotografija · Photo'); }
      else box.append(ph('Fotografija · Photo', 'pictures/[name].jpg'));
      if (head) cap.append(head); if (en) cap.append(en);
      s.innerHTML = ''; s.append(box, cap); addLabel('');
      break; }
    case 'all15': {
      const asked = (s.dataset.asked || '').split(/[\s,]+/).map(Number);
      const g = el('div', 'k-grid15');
      for (let k = 1; k <= 15; k++) g.append(el('div', 'k-cell' + (asked.includes(k) ? ' asked' : ''), '<b>' + k + '</b>' + esc(P[k][1])));
      s.innerHTML = ''; s.append(g); addLabel(LABEL[type]);
      break; }
  }
  const tm = (team || '').toLowerCase();
  const sec = /closing|zatvaranje/.test(tm) ? 'closing' : /data story|podacima/.test(tm) ? 'data' : '';
  if (sec) s.classList.add('k-sec-' + sec);
  if (s.dataset.hadClass) warn(i, 'removed classes the kit doesn’t know: ' + s.dataset.hadClass);
  s.querySelectorAll('[data-had-class]').forEach(x => warn(i, 'removed classes the kit doesn’t know: ' + x.dataset.hadClass));
  if (who && !['title', 'walk-in', 'timeline', 'end'].includes(type)) s.append(el('div', 'k-who', esc(who)));
  /* In the joined deck, the corner shows both numbers: the deck's and the part's own (as in the part's notes.md),
     e.g. "52 / 76 · Data story 7", so a change request finds its slide in either place. */
  let sn = (i + 1) + ' / ' + n;
  const part = s.dataset.part;
  if (part) {
    let k = 1; for (let p = s.previousElementSibling; p && p.dataset && p.dataset.part === part; p = p.previousElementSibling) k++;
    sn += ' · ' + (PART_NAMES[part] || part.replace(/-/g, ' ').replace(/^./, c => c.toUpperCase())) + ' ' + k;
  }
  s.append(el('div', 'k-sn', esc(sn)));
}
const PART_NAMES = {'opening': 'Opening', 'move-home': 'Move Home', 'register-rental': 'Register Rental', 'welcome-baby': 'Welcome Baby', 'data': 'Data story', 'closing': 'Closing', 'opening-finale': 'Thank you'};

/* A diagram SVG (inlined by build.py) goes into its own shadow root, so its styles and ids stay its own.
   Every arrow (a line or path with a marker) gets a lit red path of dots running along it while the slide is on screen. */
const FLOW_CSS = ':host{display:flex;width:100%;height:100%;align-items:center;justify-content:center}' +
  'svg{display:block;width:100%;height:100%;max-width:100%;max-height:100%}' +
  '.k-flow{opacity:0;fill:none}' +
  ':host([data-on]) .k-flow{animation:k-fin .5s ease forwards,k-march 1.1s linear infinite}' +
  '@keyframes k-fin{to{opacity:1}}@keyframes k-march{to{stroke-dashoffset:-32}}' +
  '@media (prefers-reduced-motion:reduce){:host([data-on]) .k-flow{animation:k-fin .5s ease forwards}}';
function svgHost(markup){
  const host = el('div', 'k-svghost');
  let root; try { root = host.attachShadow({mode: 'open'}); } catch (e) { root = host; }
  root.innerHTML = '<style>' + FLOW_CSS + '</style>' + markup;
  root.querySelectorAll('script,foreignObject').forEach(n => n.remove());
  const arrows = [...root.querySelectorAll('line,path,polyline')].filter(n => !n.closest('marker,defs') &&
    (n.getAttribute('marker-end') || n.getAttribute('marker-start')));
  arrows.forEach((n, k) => {
    const c = n.cloneNode(false);
    c.removeAttribute('marker-end'); c.removeAttribute('marker-start'); c.removeAttribute('marker-mid'); c.removeAttribute('class'); c.removeAttribute('id');
    const w = parseFloat(n.getAttribute('stroke-width') || (n.parentNode && n.parentNode.getAttribute && n.parentNode.getAttribute('stroke-width')) || '2') || 2;
    c.setAttribute('stroke', '#FF2735'); c.setAttribute('stroke-width', String(Math.max(3, w * 1.7)));
    c.setAttribute('stroke-dasharray', '0.1 16'); c.setAttribute('stroke-linecap', 'round');
    c.setAttribute('class', 'k-flow'); c.style.animationDelay = (0.2 + k * 0.08) + 's, 0s';
    n.after(c);
  });
  return host;
}

function fmt(sec){ sec = Math.max(0, Math.round(sec)); return Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0'); }

/* ---------- 4. The deck engine ---------- */
function init(opts){
  opts = opts || {};
  let deck = document.getElementById('deck') || document.querySelector('main');
  if (!deck) return;
  deck.id = 'deck';
  lockStyle(deck);
  const slides = [...deck.querySelectorAll(':scope > section')];
  deck.querySelectorAll(':scope > :not(section)').forEach(x => { warn(null, 'removed something that isn’t a <section> slide: <' + x.tagName.toLowerCase() + '>'); x.remove(); });
  if (!slides.length) warn(null, 'no slides found. Each slide is a <section data-type="…"> inside <main id="deck">.');

  // notes: data-notes wins; otherwise notes.md, matched in order
  const md = opts.notes != null ? opts.notes : null;
  const apply = list => {
    if (!list) return;
    const notes = parseNotes(list);
    if (notes.length !== slides.length) warn(null, 'notes.md has ' + notes.length + ' slide headings (## …) but the file has ' + slides.length + ' slides. They should match, one heading per slide, in order.');
    slides.forEach((s, k) => {
      if (s.dataset.notes) return;
      const nt = notes[k];
      if (!nt) return;
      const hn = parseInt(nt.head, 10);
      if (!isNaN(hn) && hn !== k + 1) warn(k, 'its notes heading says "' + nt.head + '". Number it ' + (k + 1) + '.');
      s.dataset.notes = nt.text;
      if (!nt.text || /^\[.*\]$/s.test(nt.text)) s.dataset.notesEmpty = '1';
    });
  };
  slides.forEach((s, k) => build(s, k, slides.length));
  if (md != null) apply(md);
  const empty = slides.map((s, k) => s.dataset.notesEmpty ? k + 1 : 0).filter(Boolean);
  if (empty.length) warn(null, 'notes still the placeholder on slide' + (empty.length > 1 ? 's ' : ' ') + empty.join(', ') + '. Write what the speaker says.');

  // UI
  document.body.insertAdjacentHTML('beforeend',
    '<div class="k-notes" id="k-notes"></div>' +
    '<div class="k-hint" id="k-hint">→ next · P presenter view · F fullscreen · S speakers · R replay video</div>' +
    '<div id="k-pv"><div id="k-pvBar"><span class="big" id="k-pvCount"></span><span class="big" id="k-pvTimer">00:00</span>' +
    '<button id="k-pvReset">Reset timer</button><button id="k-pvNames">Show speakers</button><span>← → move · P exits</span></div>' +
    '<div id="k-pvCur"></div><div id="k-pvRight"><div id="k-pvNextWrap"><div class="cap">Next</div><div id="k-pvNext"></div></div><div id="k-pvNotes"></div></div></div>');
  const $ = id => document.getElementById(id);
  const notesEl = $('k-notes'), hint = $('k-hint');
  let cur = 0, nv = false, presenter = false, names = false, t0 = Date.now();
  const KEY = 'deck-sync:' + document.title;
  let bc = null; try { bc = new BroadcastChannel(KEY); } catch (e) {}

  function media(){
    slides.forEach((s, k) => { const v = s.querySelector('.k-vid video'); if (!v) return;
      if (k === cur && !presenter) { try { v.currentTime = 0; v.play().catch(() => {}); } catch (e) {} }
      else if (k === cur && presenter) { try { v.currentTime = 0; v.play().catch(() => {}); } catch (e) {} }
      else { try { v.pause(); } catch (e) {} } });
  }
  function render(){
    slides.forEach((s, k) => { s.classList.toggle('active', k === cur);
      s.querySelectorAll('.k-svghost').forEach(h => { if (k === cur) h.setAttribute('data-on', ''); else h.removeAttribute('data-on'); }); });
    if (nv) notesEl.textContent = slides[cur].dataset.notes || '';
    media();
    if (presenter) renderPV();
  }
  /* Steps inside a slide: a question has two (principle, then question); a build list has one per point. */
  const stepsOf = s => s.classList.contains('two') ? 2 : s.classList.contains('k-build') ? s.querySelectorAll('.k-bi').length + 1 : 1;
  function setStep(s, k){ k = Math.max(0, Math.min(k, stepsOf(s) - 1)); s.dataset.step = String(k);
    if (s.classList.contains('two')) s.classList.toggle('step2', k >= 1);
    if (s.classList.contains('k-build')) s.querySelectorAll('.k-bi').forEach((li, j) => li.classList.toggle('k-on', j < k)); }
  const stepOf = s => parseInt(s.dataset.step || '0', 10);
  slides.forEach(s => setStep(s, 0));
  function sync(){ const st = stepOf(slides[cur]);
    try { bc && bc.postMessage({i: cur, st: st}); } catch (e) {}
    try { localStorage.setItem(KEY, JSON.stringify({i: cur, st: st, t: Date.now()})); } catch (e) {} }
  function next(){
    const s = slides[cur];
    if (stepOf(s) < stepsOf(s) - 1) { setStep(s, stepOf(s) + 1); sync(); if (presenter) renderPV(); return; }
    if (cur + 1 < slides.length) { setStep(slides[cur + 1], 0); show(cur + 1); }
  }
  function prev(){
    const s = slides[cur];
    if (stepOf(s) > 0) { setStep(s, stepOf(s) - 1); sync(); if (presenter) renderPV(); return; }
    if (cur > 0) { const p = slides[cur - 1]; setStep(p, stepsOf(p) - 1); show(cur - 1); }
  }
  const remoteStep = st => typeof st === 'number' ? st : st === true ? 1 : 0;
  function show(i, remote){ cur = Math.max(0, Math.min(i, slides.length - 1)); render(); if (!remote) sync(); try { history.replaceState(null, '', '#' + (cur + 1) + (presenter ? '-presenter' : '')); } catch (e) {} }
  function setNames(on, remote){ names = on; document.body.classList.toggle('names', on); $('k-pvNames').textContent = on ? 'Hide speakers' : 'Show speakers'; if (!remote) { try { bc && bc.postMessage({names: on}); } catch (e) {} } }
  if (bc) bc.onmessage = e => { const d = e.data || {};
    if (typeof d.names === 'boolean' && d.names !== names) setNames(d.names, true);
    if (typeof d.i === 'number') { if (d.i !== cur) show(d.i, true); if (d.st != null) { setStep(slides[cur], remoteStep(d.st)); if (presenter) renderPV(); } } };
  window.addEventListener('storage', e => { if (e.key !== KEY || !e.newValue) return;
    try { const d = JSON.parse(e.newValue); if (d.i !== cur) show(d.i, true); if (d.st != null) setStep(slides[cur], remoteStep(d.st)); } catch (x) {} });

  function fit(node, box){ const r = box.getBoundingClientRect(), sc = Math.min(r.width / 1920, r.height / 1080);
    node.style.transform = 'translate(' + (r.width - 1920 * sc) / 2 + 'px,' + (r.height - 1080 * sc) / 2 + 'px) scale(' + sc + ')'; }
  function renderPV(){
    $('k-pvCount').textContent = (cur + 1) + ' / ' + slides.length;
    $('k-pvNotes').textContent = slides[cur].dataset.notes || '(no notes)';
    const box = $('k-pvNext'); box.innerHTML = '';
    if (cur + 1 < slides.length) { const c = el('div', 'k-clone'); const sl = slides[cur + 1].cloneNode(true); sl.classList.add('active'); sl.querySelectorAll('video').forEach(v => { v.removeAttribute('src'); }); c.append(sl); box.append(c); fit(c, box); }
    else box.innerHTML = '<div style="color:#666;font-size:20px;padding:20px">End</div>';
    fit(deck, $('k-pvCur'));
  }
  function setPV(on){ presenter = on; document.body.classList.toggle('presenter', on);
    if (on) { $('k-pvCur').append(deck); nv = false; notesEl.classList.remove('visible'); renderPV(); }
    else { document.body.insertBefore(deck, notesEl); resize(); } }
  function resize(){ if (presenter) { renderPV(); return; }
    const sc = Math.min(window.innerWidth / 1920, window.innerHeight / 1080); deck.style.transform = 'translate(-50%,-50%) scale(' + sc + ')'; }
  window.addEventListener('resize', resize); resize();

  setInterval(() => { const sec = Math.floor((Date.now() - t0) / 1000); $('k-pvTimer').textContent = String(Math.floor(sec / 60)).padStart(2, '0') + ':' + String(sec % 60).padStart(2, '0'); }, 500);
  $('k-pvReset').addEventListener('click', e => { e.stopPropagation(); t0 = Date.now(); });
  $('k-pvNames').addEventListener('click', e => { e.stopPropagation(); setNames(!names); });

  let walkTimer = null;
  function startWalkTimer(){ const t = slides[cur].querySelector('.k-timer'); if (!t) return;
    if (walkTimer) { clearInterval(walkTimer); walkTimer = null; t.textContent = fmt(+t.dataset.seconds); return; }
    const end = Date.now() + (+t.dataset.seconds) * 1000;
    walkTimer = setInterval(() => { const left = (end - Date.now()) / 1000; t.textContent = fmt(left); if (left <= 0) { clearInterval(walkTimer); walkTimer = null; } }, 250); }

  document.addEventListener('keydown', e => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key;
    if (['ArrowRight', ' ', 'ArrowDown', 'PageDown'].includes(k)) { e.preventDefault(); next(); }
    else if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(k)) { e.preventDefault(); prev(); }
    else if (k === 'Home') { e.preventDefault(); show(0); }
    else if (k === 'End') { e.preventDefault(); show(slides.length - 1); }
    else if (k === 's' || k === 'S') setNames(!names);
    else if (k === 'r' || k === 'R') media();
    else if (k === 't' || k === 'T') startWalkTimer();
    else if (k === 'c' || k === 'C') { const pb = document.querySelector('.k-problems'); if (pb) pb.hidden = !pb.hidden; }
    else if ((k === 'n' || k === 'N') && !presenter) { nv = !nv; notesEl.classList.toggle('visible', nv); if (nv) notesEl.textContent = slides[cur].dataset.notes || ''; }
    else if (k === 'p' || k === 'P') setPV(!presenter);
    else if (k === 'f' || k === 'F') { if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {}); else document.exitFullscreen(); }
    hint.style.display = 'none';
  });
  let tx = 0;
  document.addEventListener('touchstart', e => { tx = e.touches[0].clientX; });
  document.addEventListener('touchend', e => { const dx = e.changedTouches[0].clientX - tx; if (Math.abs(dx) > 50) (dx < 0 ? next : prev)(); });
  document.addEventListener('click', e => { if (e.target.closest('.k-notes,#k-pvRight,#k-pvBar,.k-problems,button,a')) return; next(); });
  setTimeout(() => { hint.style.display = 'none'; }, 6000);

  // problems panel: shown while building, hidden in the final assembled deck (press C)
  if (problems.length) {
    console.warn('[deck kit] ' + problems.length + ' problem(s):\n' + problems.join('\n'));
    const pb = el('div', 'k-problems', '<b>Kit check: ' + problems.length + ' to fix</b> <span>(C hides this)</span><br>' + problems.map(esc).join('<br>') + '<br><button type="button">Hide (C)</button>');
    pb.querySelector('button').addEventListener('click', e => { e.stopPropagation(); pb.hidden = true; });
    if (document.body.dataset.final === '1') pb.hidden = true;
    document.body.append(pb);
  }
  window.DeckKit.problems = problems.slice();

  const h = (location.hash || '').match(/^#(\d+)(-presenter)?/);
  if (h) { cur = Math.min(slides.length - 1, Math.max(0, +h[1] - 1)); }
  render();
  if (h && h[2]) setPV(true);
}

window.DeckKit = { version: KIT_VERSION, principles: P, types: TYPES, parseNotes: parseNotes, init: init, problems: [] };

function auto(){
  if (window.DECK_MANUAL) return;
  const needNotes = [...document.querySelectorAll('#deck > section, main > section')].some(s => !s.dataset.notes);
  if (needNotes && /^https?:/.test(location.protocol)) {
    fetch(document.body.dataset.notesFile || 'notes.md', {cache: 'no-store'}).then(r => r.ok ? r.text() : null).then(t => init({notes: t})).catch(() => init({}));
  } else init({});
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', auto); else auto();
})();
