'use strict';
// Primtalsjakten – primes and divisibility for the most able pupils in åk 7–9.
// core.js (stations, stars, sound, result) stays as it is. This file holds the content: a task engine with
// levels (Nivå 1–3 and Kluring), hints in three steps, repetition of missed tasks, and a model to explore
// per station. Every number shown is computed here, so the answers and the explanations agree.

// ---------- numbers ----------
const isPrime = (n) => { if (!Number.isInteger(n) || n < 2) return false; if (n % 2 === 0) return n === 2; for (let d = 3; d * d <= n; d += 2) if (n % d === 0) return false; return true; };
const spf = (n) => { if (n % 2 === 0) return 2; for (let d = 3; d * d <= n; d += 2) if (n % d === 0) return d; return n; };
const factor = (n) => { const f = []; let m = n; for (let d = 2; d * d <= m; d++) { let e = 0; while (m % d === 0) { m /= d; e++; } if (e) f.push([d, e]); } if (m > 1) f.push([m, 1]); return f; };
const flat = (n) => factor(n).flatMap(([p, e]) => Array(e).fill(p));
const powStr = (f) => f.map(([p, e]) => (e > 1 ? `${p}<sup>${e}</sup>` : `${p}`)).join(' · ');
const fstr = (n) => powStr(factor(n));
const fval = (f) => f.reduce((s, [p, e]) => s * p ** e, 1);
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
const lcm = (a, b) => (a / gcd(a, b)) * b;
const ndiv = (n) => factor(n).reduce((s, [, e]) => s * (e + 1), 1);
const divisors = (n) => { const d = []; for (let k = 1; k <= n; k++) if (n % k === 0) d.push(k); return d; };
const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const nf = (x) => (Math.abs(x) >= 10000 ? fmt(x) : String(x));
const dec = (x) => { const r = Math.round(x * 100) / 100; return Number.isInteger(r) ? nf(r) : String(r).replace('.', ','); };
const PR = []; for (let k = 2; k < 3000; k++) if (isPrime(k)) PR.push(k);
const primesUpTo = (m) => PR.filter((p) => p <= m);
const digitSum = (n) => String(n).split('').reduce((s, c) => s + +c, 0);
const altSum = (n) => String(n).split('').reverse().reduce((s, c, i) => s + (i % 2 ? -1 : 1) * +c, 0);
const prod = (l) => l.reduce((a, b) => a * b, 1);
const euclidRows = (a, b) => { const rows = []; while (b) { const q = Math.floor(a / b), r = a % b; rows.push({ a, b, q, r }); a = b; b = r; } return rows; };
const rowText = ({ a, b, q, r }) => `${nf(a)} = ${q} · ${nf(b)} + ${nf(r)}`;
const isComposite = (n) => n > 3 && !isPrime(n);

// ---------- levels ----------
const LV = [null, ['Nivå 1', 'åk 7'], ['Nivå 2', 'åk 8'], ['Nivå 3', 'åk 9'], ['Kluring', 'gymnasiet']];
const lvName = (l) => `${LV[l][0]} · ${LV[l][1]}`;

// ---------- the number pad (touch first; digits, Backspace and Enter work on a keyboard too) ----------
let activePad = null;
document.addEventListener('keydown', (e) => {
  if (!activePad || activePad.off || !activePad.host.isConnected) return;
  if (/^[0-9]$/.test(e.key)) activePad.press(e.key);
  else if (e.key === 'Backspace') activePad.press('del');
  else if (e.key === 'Enter') { e.preventDefault(); activePad.press('ok'); }
});
function numpad(host, { onSubmit, prime = false, maxLen = 7 }) {
  let val = '';
  host.innerHTML = `<div class="pad"><div class="padrow"><output class="padout">?</output>${prime ? '<button type="button" class="primebtn" data-k="prime">Det är ett primtal</button>' : ''}</div>
    <div class="keys">${['1', '2', '3', '4', '5', 'del', '6', '7', '8', '9', '0', 'ok'].map((k) => `<button type="button" class="key${k === 'ok' ? ' ok' : ''}" data-k="${k}" aria-label="${k === 'del' ? 'Sudda' : k === 'ok' ? 'Svara' : k}">${k === 'del' ? '⌫' : k === 'ok' ? 'Svara' : k}</button>`).join('')}</div></div>`;
  const out = host.querySelector('.padout');
  const show = () => { out.textContent = val ? nf(+val) : '?'; };
  const pad = { host, off: false,
    press(k) {
      if (pad.off) return;
      if (k === 'del') val = val.slice(0, -1);
      else if (k === 'ok') { if (val !== '') onSubmit(+val); return; }
      else if (k === 'prime') { onSubmit('prime'); return; }
      else if (maxLen === 1) val = k;
      else if (val.length < maxLen) val = (val === '0' ? '' : val) + k;
      show();
    },
    clear() { val = ''; show(); },
    lock() { pad.off = true; host.querySelectorAll('button').forEach((b) => { b.disabled = true; }); },
  };
  host.querySelector('.pad').addEventListener('click', (e) => { const b = e.target.closest('[data-k]'); if (b) pad.press(b.dataset.k); });
  activePad = pad; show();
  return pad;
}

// ---------- screens and models ----------
const reached = makeStore('primtalsjakten:').get('reached', {});
const klar = makeStore('primtalsjakten:').get('klar', {});
const myStore = makeStore('primtalsjakten:');
for (const s of document.querySelectorAll('section.st')) {
  s.innerHTML = `<div class="head"><h2>${s.dataset.title}</h2><span class="lvl" id="${s.id}-lvl"></span></div>
    <div class="prog" id="${s.id}-prog"></div>
    <div class="split"><div class="taskbox card" id="${s.id}-task"></div>${s.classList.contains('nomodel') ? '' : `<div class="model card" id="${s.id}-model"></div>`}</div>`;
}
function showReach() {
  for (const id of ['sall', 'trad', 'siffra', 'rekt', 'bevis', 'quiz']) {
    const el = $('reach-' + id); if (!el) continue;
    el.textContent = reached[id] ? `Högsta nivå: ${LV[reached[id]][0]}${klar[id] ? ' · klar ✓' : ''}` : '';
  }
}

// ---------- the round: explore first, then six tasks that climb ----------
function round({ sid, gens, n = 6, model = null, explore = null, learned = '' }) {
  const box = $(sid + '-task'), prog = $(sid + '-prog'), badge = $(sid + '-lvl');
  const startLevel = Math.max(1, Math.min(3, (reached[sid] || 1) - 1));
  let level = sid === 'quiz' ? Math.max(2, startLevel) : startLevel;
  let top = level, got = 0, hintsAll = 0, streak = 0, bestStreak = 0, idx = 0, extras = 0, lastGen = null, alive = true;
  const plan = Array.from({ length: n }, () => ({ scored: true, res: null }));
  G.cleanups.push(() => { alive = false; activePad = null; });
  const setBadge = (l) => { badge.textContent = lvName(l); badge.classList.toggle('kluring', l === 4); };
  function drawProg() {
    const sym = { first: '✓', late: '↻', shown: '–' };
    prog.innerHTML = plan.map((s, k) => {
      const cls = s.res || (k === idx ? 'cur' : 'todo');
      const label = `${s.scored ? 'Uppgift' : 'Repetition'} ${k + 1}: ${s.res === 'first' ? 'rätt på första försöket' : s.res === 'late' ? 'rätt efter flera försök' : s.res === 'shown' ? 'lösningen visades' : k === idx ? 'nu' : 'kommer'}`;
      return `<span class="dot ${cls}${s.scored ? '' : ' rep'}" role="img" aria-label="${label}">${s.res ? sym[s.res] : k === idx ? '▸' : '·'}</span>`;
    }).join('') + (streak >= 2 ? `<span class="streak">🔥 ${streak} i rad</span>` : '');
  }
  function pickGen(lv) { const list = gens[lv]; let g = pick(list); if (list.length > 1 && g === lastGen) g = pick(list.filter((x) => x !== lastGen)); return g; }

  function showTask() {
    if (!alive) return;
    const slot = plan[idx];
    if (!slot.level) slot.level = level;
    if (!slot.gen) slot.gen = pickGen(slot.level);
    lastGen = slot.gen;
    const lv = slot.level; const t = slot.gen(lv);
    if (window.__pjDebug) window.__pjDebug.t = t;   // read only by the automated test run
    top = Math.max(top, lv); setBadge(lv); drawProg();
    if (model) { if (t.model) t.model(model); else model.idle(); }
    const no = plan.slice(0, idx + 1).filter((s) => s.scored).length;
    box.innerHTML = `<p class="kicker">${slot.scored ? `Uppgift ${no} av ${n}` : '↻ Repetition: en liknande uppgift igen (räknas inte)'}${lv === 4 ? ' · <span class="klu">Kluring</span>' : ''}</p>
      <div class="prompt">${t.prompt}</div><div class="answer"></div><div class="hints"></div>
      <p class="feedback" aria-live="polite"></p>
      <div class="row actions"><button type="button" class="ghost hintbtn"></button><button type="button" class="primary next" hidden>Nästa</button></div>`;
    const ans = box.querySelector('.answer'), fb = box.querySelector('.feedback'), hb = box.querySelector('.hintbtn'), nx = box.querySelector('.next'), hl = box.querySelector('.hints');
    let attempts = 0, hints = 0, over = false, pad = null;
    const H = (h) => (typeof h === 'function' ? h() : h);
    const hintLabel = () => { hb.textContent = `💡 Ledtråd ${hints + 1} av ${t.hints.length}`; hb.hidden = hints >= t.hints.length; };
    hintLabel();
    hb.onclick = () => { if (over) return; hl.insertAdjacentHTML('beforeend', `<p class="hint"><b>Ledtråd ${hints + 1}:</b> ${H(t.hints[hints])}</p>`); hints++; hintsAll++; sk('hint'); hintLabel(); };
    function lockAll() { over = true; hb.hidden = true; pad?.lock(); ans.querySelectorAll('button').forEach((b) => { b.disabled = true; }); }
    function right() { if (over) return; lockAll(); G.feedback(fb, true, `<b>✓ Rätt!</b> ${H(t.why)}`); end(attempts === 0 ? 'first' : 'late'); }
    function wrong(msg) {
      if (over) return; attempts++; sk('hint');
      if (attempts >= 2 && !t.multi) {
        lockAll(); t.reveal?.(ans);
        G.feedback(fb, false, `<b>✗ ${msg || 'Inte riktigt.'}</b><br><b>Lösning:</b> ${H(t.solution) || ''} ${H(t.why)}`);
        end('shown');
      } else G.feedback(fb, false, `<b>✗ ${msg || 'Inte riktigt.'}</b> ${t.multi ? '' : 'Prova igen – eller ta en ledtråd.'}`);
      pad?.clear();
    }
    function end(res) {
      slot.res = res;
      if (slot.scored && res === 'first') got++;
      if (res === 'first') { streak++; bestStreak = Math.max(bestStreak, streak); } else streak = 0;
      if (res === 'first' && hints <= 1) level = Math.min(4, lv + 1);
      else if (res === 'shown' || attempts >= 2) level = Math.max(1, lv - 1);
      else level = lv;
      if (slot.scored && res !== 'first' && extras < 2) { plan.push({ scored: false, level: lv, gen: slot.gen, res: null }); extras++; }
      drawProg();
      nx.hidden = false; nx.textContent = idx < plan.length - 1 ? 'Nästa uppgift →' : 'Se resultatet';
      nx.onclick = () => { idx++; if (idx < plan.length) showTask(); else done(); };
    }
    const checkNum = (v) => {
      if (typeof v === 'number' && v < (t.min ?? 1)) return wrong(`Svara med ett tal som är minst ${t.min ?? 1}.`);
      const r = t.check(v); return r === true ? right() : wrong(r);
    };
    if (t.kind === 'num') pad = numpad(ans, { prime: t.prime, maxLen: t.maxLen || 7, onSubmit: checkNum });
    else if (t.kind === 'choice') {
      ans.innerHTML = '<div class="choices"></div>'; const c = ans.firstChild;
      const opts = t.options.map((o, k) => ({ ...(typeof o === 'string' ? { t: o } : o), ok: k === 0 }));
      for (const o of shuffle(opts)) {
        const b = document.createElement('button'); b.type = 'button'; b.innerHTML = o.t; b.dataset.ok = o.ok ? '1' : '';
        b.onclick = () => {
          if (over || b.classList.contains('wrong')) return;
          if (o.ok) { b.classList.add('right'); right(); } else { b.classList.add('wrong'); wrong(o.miss); if (over) c.querySelector('[data-ok="1"]').classList.add('right'); }
        };
        c.append(b);
      }
    } else if (t.kind === 'chips') {
      ans.innerHTML = `<div class="chips">${t.items.map((x, k) => `<button type="button" class="chip tog" data-k="${k}" aria-pressed="false">${x}</button>`).join('')}</div><button type="button" class="primary submit">Svara</button>`;
      ans.querySelectorAll('.tog').forEach((b) => { b.onclick = () => { if (!over) b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true')); }; });
      ans.querySelector('.submit').onclick = () => {
        const sel = [...ans.querySelectorAll('.tog[aria-pressed="true"]')].map((b) => t.items[+b.dataset.k]);
        if (!sel.length) { G.feedback(fb, false, 'Markera minst ett tal först.'); return; }
        const r = t.check(sel); r === true ? right() : wrong(r);
      };
      t.reveal = () => ans.querySelectorAll('.tog').forEach((b) => b.setAttribute('aria-pressed', String(t.right.includes(t.items[+b.dataset.k]))));
    } else if (t.kind === 'live') {
      ans.innerHTML = `<p class="tip">${t.tip}</p>`;
      t.setup(model, { right, wrong });
    } else if (t.kind === 'steps') {
      let k = 0, miss = 0, helped = false; t._k = 0;
      ans.innerHTML = '<div class="lines"></div><div class="steppad"></div>';
      const lines = ans.querySelector('.lines');
      const draw = () => { lines.innerHTML = t.steps.map((s, j) => (j < k ? `<p class="line done">✓ ${s.done}</p>` : j === k ? `<p class="line cur">${s.ask}</p>` : '')).join(''); };
      const step = () => {
        k++; miss = 0; t._k = k; draw(); if (model) t.onStep?.(k, model); pad.clear();
        if (k < t.steps.length) return;
        if (helped) { lockAll(); G.feedback(fb, false, `<b>Klart – men några steg fick du hjälp med.</b> ${H(t.why)}`); end('shown'); } else right();
      };
      draw();
      pad = numpad(ans.querySelector('.steppad'), { maxLen: 6, onSubmit: (v) => {
        if (over) return; const s = t.steps[k];
        if (v === s.answer) { fb.className = 'feedback'; fb.innerHTML = ''; G.tone(700, 0.1, 0.12); step(); return; }
        attempts++; miss++; sk('hint');
        if (miss >= 2) { helped = true; G.feedback(fb, false, `<b>✗ ${s.miss(v)}</b> Rätt svar är ${nf(s.answer)} – vi fortsätter.`); step(); } else { G.feedback(fb, false, `<b>✗ ${s.miss(v)}</b> Prova igen.`); pad.clear(); }
      } });
    }
  }

  function done() {
    const bonus = hintsAll === 0 && got >= n - 2 ? 1 : 0;
    reached[sid] = Math.max(reached[sid] || 0, top); myStore.set('reached', reached);
    if (bestStreak >= 4) { klar[sid] = true; myStore.set('klar', klar); }
    badge.textContent = `Högsta nivå: ${LV[top][0]}`; drawProg();
    model?.free();
    G.finish(sid, got + bonus, n + 1, box, `stjärnor<br><span class="sub">${got} av ${n} rätt på första försöket${bonus ? ' + 1 ⭐ för att du klarade dig utan ledtrådar' : hintsAll ? ` · ${hintsAll} ${hintsAll === 1 ? 'ledtråd' : 'ledtrådar'}` : ''}. Högsta nivå: <b>${lvName(top)}</b>.${bestStreak >= 4 ? ' Stationen är klar ✓ (minst fyra rätt i rad).' : ' Fyra rätt i rad gör stationen klar.'}</span>
      <p class="learned"><b>Det här kan du nu:</b> ${learned}</p>`);
    showReach();
  }

  function startExplore() {
    model.free(); badge.textContent = 'Utforska'; badge.classList.remove('kluring'); prog.innerHTML = '';
    box.innerHTML = `<p class="kicker">Utforska först</p><div class="prompt">${explore.text}</div>
      <div class="predict"><p class="pq"><b>Förutsäg:</b> ${explore.q}</p><div class="choices"></div><p class="feedback" aria-live="polite"></p></div>
      <button type="button" class="primary go">Starta utmaningen →</button>`;
    const c = box.querySelector('.choices'), fb = box.querySelector('.feedback'); let said = false;
    explore.options.forEach((o, k) => {
      const b = document.createElement('button'); b.type = 'button'; b.innerHTML = o; b.dataset.ok = k ? '' : '1';
      b.onclick = () => {
        if (said) return; said = true;
        c.querySelectorAll('button').forEach((x) => { x.disabled = true; if (x.dataset.ok) x.classList.add('right'); });
        if (k) b.classList.add('wrong');
        fb.className = 'feedback ' + (k ? 'no' : 'ok');
        fb.innerHTML = `${k ? '<b>Inte riktigt – men bra att du gissade först.</b>' : '<b>✓ Bra förutsägelse!</b>'} ${explore.why}`;
      };
      c.append(b);
    });
    shuffle([...c.children]).forEach((b) => c.append(b));
    box.querySelector('.go').onclick = () => showTask();
  }
  if (explore && model) startExplore(); else showTask();
}

// ---------- model: the sieve (1–100) ----------
function SieveModel(el) {
  el.innerHTML = `<div class="sieve" role="img" aria-label="Talen 1 till 100"></div>
    <div class="row tools"><span class="tlabel">Sålla med</span>${[2, 3, 5, 7, 11].map((p) => `<button type="button" class="chip" data-p="${p}" aria-label="Sålla med ${p}">${p}</button>`).join('')}<button type="button" class="chip ghost" data-reset aria-label="Börja om">↺</button></div>
    <p class="mnote" aria-live="polite"></p>`;
  const grid = el.querySelector('.sieve'), note = el.querySelector('.mnote'), tools = el.querySelector('.tools');
  const cells = [null];
  for (let k = 1; k <= 100; k++) { const c = document.createElement('span'); c.className = 'cell' + (k === 1 ? ' one' : ''); c.textContent = k; grid.append(c); cells.push(c); }
  let crossed = new Set(), circled = new Set(), used = [];
  function paint(fresh = []) {
    for (let k = 2; k <= 100; k++) { cells[k].classList.toggle('x', crossed.has(k)); cells[k].classList.toggle('p', circled.has(k)); cells[k].classList.remove('fresh', 'first'); }
    fresh.forEach((m, j) => cells[m].classList.add(j ? 'fresh' : 'first'));
  }
  function sieve(p, quiet) {
    if (crossed.has(p)) { note.innerHTML = `${p} är redan struket – ${p} = ${spf(p)} · ${p / spf(p)}.`; return; }
    if (used.includes(p)) { note.textContent = `Du har redan sållat med ${p}.`; return; }
    used.push(p); circled.add(p);
    const fresh = []; for (let m = 2 * p; m <= 100; m += p) if (!crossed.has(m)) { crossed.add(m); fresh.push(m); }
    if (!fresh.length && !quiet) {
      for (let k = 2; k <= 100; k++) if (!crossed.has(k)) circled.add(k);
      note.innerHTML = `Inget nytt stryks: ${p} · ${p} = ${p * p} > 100. Alla tal som är kvar är primtal – de är inringade nu. Det är ${circled.size} stycken.`;
    } else if (!quiet) note.innerHTML = `Med ${p}: <b>${fresh.length}</b> nya strukna. Det första nya är <b>${fresh[0]}</b> = ${p} · ${fresh[0] / p} (markerat).`;
    paint(quiet ? [] : fresh);
    if (!quiet) G.tone(300 + p * 40, 0.08, 0.12);
  }
  function reset() { crossed = new Set(); circled = new Set(); used = []; paint(); }
  tools.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; if (b.hasAttribute('data-reset')) { reset(); note.textContent = 'Börja med 2: alla multipler av 2 utom 2 själv stryks.'; } else sieve(+b.dataset.p); });
  return {
    free() { tools.hidden = false; reset(); note.textContent = 'Börja med 2: alla multipler av 2 utom 2 själv stryks.'; },
    idle() { tools.hidden = true; reset(); note.textContent = 'Talen 1–100.'; },
    state(ps) { tools.hidden = true; reset(); ps.forEach((p) => sieve(p, true)); note.innerHTML = `Sållat med ${ps.join(', ')}: inringade tal är primtal, överstrukna är sammansatta.`; },
    full() { tools.hidden = true; reset(); [2, 3, 5, 7].forEach((p) => sieve(p, true)); for (let k = 2; k <= 100; k++) if (!crossed.has(k)) circled.add(k); paint(); note.textContent = 'Färdigsållat: alla 25 primtal upp till 100 är inringade.'; },
  };
}

// ---------- model: the factor tree ----------
function TreeModel(el) {
  const PRE = [360, 840, 1001, 2310, 97];
  el.innerHTML = `<div class="row presets"><span class="tlabel">Välj tal</span>${PRE.map((v) => `<button type="button" class="chip" data-n="${v}">${v}</button>`).join('')}<button type="button" class="chip" data-rand aria-label="Slumpa ett tal">🎲</button></div>
    <div class="treewrap"><svg class="tree" role="group" aria-label="Faktorträd"></svg></div>
    <div class="divbox"><p class="tlabel dl"></p><div class="divkeys">${[2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].map((d) => `<button type="button" class="key" data-d="${d}" aria-label="Dela med ${d}">${d}</button>`).join('')}</div></div>
    <p class="mnote" aria-live="polite"></p>`;
  const svg = el.querySelector('svg'), note = el.querySelector('.mnote'), divbox = el.querySelector('.divbox'), dl = el.querySelector('.dl'), presets = el.querySelector('.presets');
  let root = null, sel = null, api = null, nodes = [];
  const leaves = (nd, out = []) => { if (!nd.kids) out.push(nd); else nd.kids.forEach((k) => leaves(k, out)); return out; };
  const nextOpen = () => leaves(root).find((l) => !isPrime(l.v)) || null;
  function render() {
    nodes = []; let li = 0, maxD = 0;
    const lay = (nd, d) => { nd.d = d; maxD = Math.max(maxD, d); if (!nd.kids) nd.x = li++; else { nd.kids.forEach((k) => lay(k, d + 1)); nd.x = (nd.kids[0].x + nd.kids[1].x) / 2; } nodes.push(nd); };
    lay(root, 0);
    const U = 62, V = 68, R = 25, W = Math.max(li, 2) * U, Hh = (maxD + 1) * V;
    svg.setAttribute('viewBox', `0 0 ${W} ${Hh}`); svg.style.maxWidth = `${Math.round(W * 1.2)}px`;
    const off = (W - li * U) / 2, X = (nd) => (nd.x + 0.5) * U + off, Y = (nd) => nd.d * V + R + 8;
    let s = '';
    for (const nd of nodes) if (nd.kids) for (const k of nd.kids) s += `<line class="edge" x1="${X(nd)}" y1="${Y(nd)}" x2="${X(k)}" y2="${Y(k)}"/>`;
    nodes.forEach((nd, i) => {
      const leaf = !nd.kids, pr = leaf && isPrime(nd.v), open = leaf && !pr;
      s += `<g class="nd${pr ? ' prime' : ''}${open ? ' open' : ''}${nd === sel ? ' sel' : ''}" data-i="${i}"${leaf ? ' role="button" tabindex="0"' : ''} aria-label="${nd.v}${pr ? ', primtal' : open ? ', tryck för att dela' : ''}">
        <circle class="hit" cx="${X(nd)}" cy="${Y(nd)}" r="${R + 7}"/><circle class="c" cx="${X(nd)}" cy="${Y(nd)}" r="${R}"/>${pr ? `<circle class="c2" cx="${X(nd)}" cy="${Y(nd)}" r="${R - 5}"/>` : ''}<text x="${X(nd)}" y="${Y(nd)}" dy=".36em">${nd.v}</text></g>`;
    });
    svg.innerHTML = s;
    divbox.hidden = !sel; if (sel) dl.textContent = `Dela ${sel.v} med:`;
  }
  function finished() { const fl = leaves(root).map((l) => l.v).sort((a, b) => a - b); note.innerHTML = `✓ ${root.v} = ${fl.join(' · ')}${fl.length > 1 ? ` = ${fstr(root.v)}` : ''}`; }
  function load(N, a, showPresets) {
    api = a; root = { v: N, kids: null }; sel = nextOpen(); presets.hidden = !showPresets; el.classList.remove('idle'); render();
    note.innerHTML = sel ? 'Tryck på ett tal med streckad ring och välj vad du delar med.' : `${N} är ett primtal – det går inte att dela.`;
  }
  function split(d) {
    if (!sel) return; const v = sel.v;
    if (d >= v || v % d) {
      const m = d >= v ? `${d} är inte mindre än ${v}.` : `${v} / ${d} = ${dec(v / d)} – det går inte jämnt ut.`;
      note.innerHTML = '✗ ' + m; if (api) api.wrong(m); else G.wrong(); return;
    }
    sel.kids = [{ v: d, kids: null }, { v: v / d, kids: null }]; G.tone(520, 0.08, 0.08);
    sel = nextOpen(); render();
    if (sel) { note.innerHTML = `${v} = ${d} · ${v / d}`; return; }
    finished(); if (api) { const a = api; api = null; a.right(); }
  }
  svg.addEventListener('click', (e) => {
    const g = e.target.closest('.nd'); if (!g) return; const nd = nodes[+g.dataset.i]; if (nd.kids) return;
    if (isPrime(nd.v)) { note.textContent = `${nd.v} är ett primtal – den grenen är klar.`; return; }
    sel = nd; render();
  });
  svg.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.target.closest('.nd')?.dispatchEvent(new MouseEvent('click', { bubbles: true })); } });
  divbox.addEventListener('click', (e) => { const b = e.target.closest('[data-d]'); if (b) split(+b.dataset.d); });
  presets.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; load(b.hasAttribute('data-rand') ? randN([2, 3, 5, 7, 11, 13], 3, 6, 3000) : +b.dataset.n, null, true); });
  return {
    free() { load(360, null, true); },
    idle() { el.classList.add('idle'); presets.hidden = true; divbox.hidden = true; svg.innerHTML = ''; note.textContent = 'Här bygger du faktorträd när en uppgift behöver det.'; },
    tool(N) { load(N, null, false); note.innerHTML = `Ditt kladdpapper: bygg trädet för ${nf(N)} om du vill.`; },
    live(N, a) { load(N, a, false); },
  };
}
function randN(ps, kmin, kmax, nmax, needRepeat = false) {
  for (;;) {
    const f = Array.from({ length: ri(kmin, kmax) }, () => pick(ps)); const v = prod(f);
    if (v > nmax || new Set(f).size < 2) continue;
    if (needRepeat && factor(v).every(([, e]) => e < 2)) continue;
    return v;
  }
}

// ---------- model: the digit machine (divisibility rules and why they work) ----------
const RULE = {
  2: 'Slutsiffran är jämn (10 är delbart med 2).', 3: 'Siffersumman är delbar med 3 (10 = 9 + 1, 100 = 99 + 1 …).',
  4: 'De två sista siffrorna bildar ett tal som är delbart med 4 (100 = 4 · 25).', 5: 'Slutsiffran är 0 eller 5.',
  6: 'Talet är delbart med både 2 och 3.', 8: 'De tre sista siffrorna bildar ett tal som är delbart med 8 (1000 = 8 · 125).',
  9: 'Siffersumman är delbar med 9.', 10: 'Slutsiffran är 0.',
  11: 'Den alternerande summan (ental − tiotal + hundratal − …) är delbar med 11.',
};
const reasonOf = {
  2: (N) => `slutsiffran ${N % 10} är ${N % 2 ? 'udda' : 'jämn'}`, 3: (N) => `siffersumman är ${digitSum(N)}`,
  4: (N) => `de två sista siffrorna bildar ${String(N % 100).padStart(2, '0')}`, 5: (N) => `slutsiffran är ${N % 10}`,
  6: (N) => `talet är ${N % 2 ? 'udda' : 'jämnt'} och siffersumman är ${digitSum(N)}`, 8: (N) => `de tre sista siffrorna bildar ${String(N % 1000).padStart(3, '0')}`,
  9: (N) => `siffersumman är ${digitSum(N)}`, 10: (N) => `slutsiffran är ${N % 10}`, 11: (N) => `den alternerande summan är ${altSum(N)}`,
};
function DigitModel(el) {
  el.innerHTML = `<div class="wheels">${[0, 1, 2, 3].map((i) => `<div class="wheel"><button type="button" class="key" data-i="${i}" data-s="1" aria-label="Öka siffra ${i + 1}">▲</button><span class="dig"></span><button type="button" class="key" data-i="${i}" data-s="-1" aria-label="Minska siffra ${i + 1}">▼</button></div>`).join('')}</div>
    <div class="dchips">${[2, 3, 4, 5, 6, 8, 9, 10, 11].map((d) => `<button type="button" class="dchip" data-d="${d}" aria-pressed="false"></button>`).join('')}</div>
    <div class="why" aria-live="polite"></div>`;
  const wheels = el.querySelector('.wheels'), why = el.querySelector('.why');
  let digits = [4, 7, 2, 5], sel = 9, blind = false;
  const N = () => +digits.join('');
  function explain(n, d) {
    const [a, b, c, e] = String(n).padStart(4, '0').split('').map(Number); const ok = n % d === 0;
    const verdict = `<p class="verdict">${ok ? '✓' : '✗'} ${nf(n)} ${ok ? 'är' : 'är inte'} delbart med ${d}.</p>`;
    if (d === 2 || d === 5 || d === 10) return `<p>${n} = 10 · ${Math.floor(n / 10)} + <b>${e}</b></p><p>10 är delbart med ${d}, så bara slutsiffran avgör.</p>${verdict}`;
    if (d === 4) return `<p>${n} = 100 · ${Math.floor(n / 100)} + <b>${n % 100}</b></p><p>100 = 4 · 25, så bara de två sista siffrorna avgör.</p>${verdict}`;
    if (d === 8) return `<p>${n} = 1000 · ${a} + <b>${n % 1000}</b></p><p>1000 = 8 · 125, så bara de tre sista siffrorna avgör.</p>${verdict}`;
    if (d === 3 || d === 9) return `<p>${n} = ${a}·999 + ${b}·99 + ${c}·9 + <b>(${a} + ${b} + ${c} + ${e})</b></p><p>999, 99 och 9 är delbara med 9 (och 3). Kvar är siffersumman <b>${a + b + c + e}</b>.</p>${verdict}`;
    if (d === 6) return `<p>6 = 2 · 3, och 2 och 3 har ingen gemensam faktor.</p><p>Delbart med 2: ${n % 2 ? '✗' : '✓'} · med 3: ${n % 3 ? '✗' : '✓'}</p>${verdict}`;
    return `<p>1000 = 1001 − 1, 100 = 99 + 1, 10 = 11 − 1, och 1001, 99, 11 är delbara med 11.</p><p>${n} = ${a}·1001 + ${b}·99 + ${c}·11 + <b>(${e} − ${c} + ${b} − ${a})</b></p><p>Den alternerande summan är <b>${e - c + b - a}</b>.</p>${verdict}`;
  }
  function render() {
    wheels.hidden = blind;
    wheels.querySelectorAll('.dig').forEach((s, i) => { s.textContent = digits[i]; s.classList.toggle('lead', digits.slice(0, i + 1).every((x) => x === 0) && i < 3); });
    el.querySelectorAll('.dchip').forEach((b) => {
      const d = +b.dataset.d, ok = N() % d === 0;
      b.innerHTML = blind ? `÷${d}` : `÷${d} <b>${ok ? '✓' : '✗'}</b>`;
      b.setAttribute('aria-label', blind ? `Regeln för ${d}` : `${d}: ${ok ? 'går jämnt upp' : 'går inte jämnt upp'}`);
      b.setAttribute('aria-pressed', String(d === sel));
    });
    why.innerHTML = blind ? `<p class="tlabel">Regeln för ${sel}</p><p>${RULE[sel]}</p>` : explain(N(), sel);
  }
  wheels.addEventListener('click', (e) => { const b = e.target.closest('[data-i]'); if (!b) return; const i = +b.dataset.i; digits[i] = (digits[i] + +b.dataset.s + 10) % 10; G.tone(440 + digits[i] * 30, 0.05, 0.06); render(); });
  el.querySelector('.dchips').addEventListener('click', (e) => { const b = e.target.closest('[data-d]'); if (b) { sel = +b.dataset.d; render(); } });
  return { free() { blind = false; render(); }, idle() { blind = true; render(); } };
}

// ---------- model: the rectangle (tiles, Euclid's squares, two rhythms) ----------
function RectModel(el) {
  el.innerHTML = `<div class="tabs" role="tablist">${[['kakel', 'Kakel'], ['euklid', 'Euklides'], ['mgm', 'MGM']].map(([m, t]) => `<button type="button" class="tab" role="tab" data-m="${m}">${t}</button>`).join('')}</div>
    <div class="sliders"><label class="sl"><span>a = <b class="va"></b></span><input type="range" class="ra" min="2" max="60" aria-label="Talet a"></label>
      <label class="sl"><span>b = <b class="vb"></b></span><input type="range" class="rb" min="2" max="60" aria-label="Talet b"></label></div>
    <svg class="rect" viewBox="0 0 340 230" role="img" aria-label="Rektangel"></svg>
    <div class="rtools"><label class="sl ss"><span>Plattans sida: <b class="vs"></b></span><input type="range" class="rs" min="1" max="12" aria-label="Plattans sida"></label>
      <div class="row eb"><button type="button" class="secondary cut">✂ Klipp bort kvadrater</button><button type="button" class="ghost undo" aria-label="Börja om">↺</button></div></div>
    <div class="rnote" aria-live="polite"></div>`;
  const q = (s) => el.querySelector(s);
  const svg = q('svg'), note = q('.rnote'), ra = q('.ra'), rb = q('.rb'), rs = q('.rs'), sliders = q('.sliders'), tabs = q('.tabs'), rtools = q('.rtools');
  let a = 12, b = 18, s = 3, mode = 'kakel', tools = true, k = 0;
  const FILL = ['#ffd8a8', '#bfe3d0', '#cfe0ff', '#f3d1f4', '#fff0a8', '#cdeff0', '#ffd0d0'];
  const defs = '<defs><pattern id="hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="8" height="8" fill="#fbe9e4"/><line x1="0" y1="0" x2="0" y2="8" stroke="#c0502a" stroke-width="2.5"/></pattern></defs>';
  function kakel() {
    const sc = Math.min(290 / a, 170 / b), W = a * sc, H = b * sc, x0 = 30 + (290 - W) / 2, y0 = 30;
    const cols = Math.floor(a / s), rows = Math.floor(b / s); let g = defs;
    if (tools) for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) g += `<rect x="${x0 + i * s * sc}" y="${y0 + j * s * sc}" width="${s * sc}" height="${s * sc}" fill="${(i + j) % 2 ? '#d7e6ff' : '#eef4ff'}" stroke="#1d4e5f" stroke-width=".6"/>`;
    if (tools && a % s) g += `<rect x="${x0 + cols * s * sc}" y="${y0}" width="${W - cols * s * sc}" height="${H}" fill="url(#hatch)"/>`;
    if (tools && b % s) g += `<rect x="${x0}" y="${y0 + rows * s * sc}" width="${cols * s * sc}" height="${H - rows * s * sc}" fill="url(#hatch)"/>`;
    g += `<rect x="${x0}" y="${y0}" width="${W}" height="${H}" fill="${tools ? 'none' : '#eef4ff'}" stroke="#1b2a33" stroke-width="2.5"/>
      <text class="lab" x="${x0 + W / 2}" y="${y0 - 9}" text-anchor="middle">${nf(a)}</text><text class="lab" x="${x0 - 8}" y="${y0 + H / 2}" text-anchor="end" dy=".35em">${nf(b)}</text>`;
    svg.innerHTML = g;
    if (!tools) { note.innerHTML = ''; return; }
    const ok = !(a % s) && !(b % s);
    note.innerHTML = `<p>${a % s ? '✗' : '✓'} ${a} / ${s} = ${dec(a / s)} · ${b % s ? '✗' : '✓'} ${b} / ${s} = ${dec(b / s)}</p><p>${ok ? `<b>✓ Går jämnt ut:</b> ${a / s} · ${b / s} = ${(a / s) * (b / s)} plattor. ${s === gcd(a, b) ? `Det är den största plattan som går: SGD(${a}, ${b}) = ${s}.` : 'Finns det en större platta som också går?'}` : '<b>✗ Rest</b> (randig yta): plattan går inte jämnt ut åt båda hållen.'}</p>`;
  }
  function euklid() {
    const A = Math.max(a, b), B = Math.min(a, b), rows = euclidRows(A, B);
    const sc = Math.min(290 / A, 170 / B), x0 = 30 + (290 - A * sc) / 2, y0 = 30; let g = defs;
    g += `<rect x="${x0}" y="${y0}" width="${A * sc}" height="${B * sc}" fill="#fff" stroke="#1b2a33" stroke-width="2.5"/>`;
    let x = 0, y = 0, w = A, h = B;
    for (let j = 0; j < Math.min(k, rows.length); j++) {
      const { q: qq } = rows[j], side = Math.min(w, h);
      for (let i = 0; i < qq; i++) {
        const sx = w >= h ? x + i * side : x, sy = w >= h ? y : y + i * side;
        g += `<rect x="${x0 + sx * sc}" y="${y0 + sy * sc}" width="${side * sc}" height="${side * sc}" fill="${FILL[j % FILL.length]}" stroke="#1b2a33" stroke-width="1.2"/>`;
        if (i === 0 && side * sc >= 22) g += `<text class="lab small" x="${x0 + (sx + side / 2) * sc}" y="${y0 + (sy + side / 2) * sc}" text-anchor="middle" dy=".35em">${side}</text>`;
      }
      if (w >= h) { x += qq * side; w -= qq * side; } else { y += qq * side; h -= qq * side; }
    }
    if (k < rows.length && w > 0 && h > 0) g += `<rect x="${x0 + x * sc}" y="${y0 + y * sc}" width="${w * sc}" height="${h * sc}" fill="none" stroke="#c0502a" stroke-width="2" stroke-dasharray="5 4"/>`;
    g += `<text class="lab" x="${x0 + (A * sc) / 2}" y="${y0 - 9}" text-anchor="middle">${nf(A)}</text><text class="lab" x="${x0 - 8}" y="${y0 + (B * sc) / 2}" text-anchor="end" dy=".35em">${nf(B)}</text>`;
    svg.innerHTML = g;
    const shown = rows.slice(0, k).map((r) => `<p>${rowText(r)}</p>`).join('');
    note.innerHTML = shown + (k >= rows.length ? `<p><b>✓ Resten är 0.</b> Den sista kvadraten är ${rows[rows.length - 1].b} × ${rows[rows.length - 1].b}: SGD(${nf(A)}, ${nf(B)}) = <b>${rows[rows.length - 1].b}</b>. Den går jämnt upp i alla de andra kvadraterna – och därmed i hela rektangeln.</p>` : tools ? '<p>Klipp bort så många kvadrater som möjligt med sidan lika med den kortare sidan. Gör sedan samma sak med resten.</p>' : '');
    q('.cut').disabled = k >= rows.length;
  }
  function mgm() {
    const L = lcm(a, b), end = tools ? L : Math.min(a * b, Math.max(L * 2, L)), x0 = 24, x1 = 318, X = (v) => x0 + ((x1 - x0) * v) / end;
    let g = '';
    for (const [val, y, name] of [[a, 70, 'a'], [b, 160, 'b']]) {
      g += `<line x1="${x0}" y1="${y}" x2="${x1}" y2="${y}" stroke="#1b2a33" stroke-width="2"/><text class="lab" x="${x0}" y="${y - 22}">${name} = ${val}</text>`;
      for (let m = 0; m <= end; m += val) {
        const common = m % a === 0 && m % b === 0 && m > 0;
        g += `<circle cx="${X(m)}" cy="${y}" r="${common && tools ? 7 : 4.5}" fill="${common && tools ? '#e0731c' : '#1d4e5f'}"/>`;
      }
      g += `<text class="lab small" x="${X(val)}" y="${y + 22}" text-anchor="middle">${val}</text>`;
    }
    if (tools) g += `<line x1="${X(L)}" y1="40" x2="${X(L)}" y2="190" stroke="#e0731c" stroke-width="2.5" stroke-dasharray="6 4"/><text class="lab" x="${X(L) - 4}" y="215" text-anchor="end">MGM = ${L} ◆</text>`;
    svg.innerHTML = g;
    note.innerHTML = tools ? `<p>Multipler av ${a}: ${[1, 2, 3, 4].map((i) => a * i).join(', ')} …</p><p>Multipler av ${b}: ${[1, 2, 3, 4].map((i) => b * i).join(', ')} …</p><p><b>Första gemensamma: ${L}</b> = MGM(${a}, ${b}). ${a} · ${b} = ${a * b}${a * b === L ? ' – samma, eftersom talen saknar gemensam faktor.' : ` – större, eftersom ${a} och ${b} delar faktorn ${gcd(a, b)}.`}</p>` : '<p>Prickarna visar multiplerna. Var möts de?</p>';
  }
  function draw() {
    tabs.querySelectorAll('.tab').forEach((t) => t.setAttribute('aria-selected', String(t.dataset.m === mode)));
    tabs.hidden = !tools; sliders.hidden = !tools; rtools.hidden = !tools || mode === 'mgm';
    q('.ss').hidden = mode !== 'kakel'; q('.eb').hidden = mode !== 'euklid';
    q('.va').textContent = a; q('.vb').textContent = b; rs.max = Math.min(a, b); s = Math.min(s, Math.min(a, b)); rs.value = s; q('.vs').textContent = `${s} × ${s}`;
    el.classList.remove('idle');
    ({ kakel, euklid, mgm })[mode]();
  }
  tabs.addEventListener('click', (e) => { const t = e.target.closest('.tab'); if (t) { mode = t.dataset.m; k = 0; draw(); } });
  ra.addEventListener('input', () => { a = +ra.value; k = 0; draw(); });
  rb.addEventListener('input', () => { b = +rb.value; k = 0; draw(); });
  rs.addEventListener('input', () => { s = +rs.value; draw(); });
  q('.cut').addEventListener('click', () => { k++; G.tone(500 + k * 60, 0.08, 0.1); draw(); });
  q('.undo').addEventListener('click', () => { k = 0; draw(); });
  return {
    free() { tools = true; a = 12; b = 18; s = 3; k = 0; mode = 'kakel'; ra.value = a; rb.value = b; draw(); },
    idle() { el.classList.add('idle'); tabs.hidden = sliders.hidden = rtools.hidden = true; svg.innerHTML = ''; note.innerHTML = '<p>Modellen används i vissa uppgifter. Ett samband som alltid gäller: <b>SGD(a, b) · MGM(a, b) = a · b</b>.</p>'; },
    set(na, nb, m, t) { a = na; b = nb; mode = m; tools = t; k = 0; s = 1; if (t) { ra.value = a; rb.value = b; } draw(); },
    euclid(n) { k = n; draw(); },
  };
}

// ---------- model: Euclid's proof ----------
function ProofModel(el) {
  el.innerHTML = `<p class="tlabel">Anta att det här är <b>alla</b> primtal:</p>
    <div class="pchips">${[2, 3, 5, 7, 11, 13, 17, 19].map((p) => `<button type="button" class="chip tog" data-p="${p}" aria-pressed="false">${p}</button>`).join('')}</div>
    <div class="proof" aria-live="polite"></div>`;
  const chips = el.querySelector('.pchips'), proof = el.querySelector('.proof');
  let sel = new Set([2, 3, 5]), mode = 'free';
  function render() {
    chips.hidden = mode === 'idle';
    chips.querySelectorAll('.tog').forEach((b) => { b.setAttribute('aria-pressed', String(sel.has(+b.dataset.p))); b.disabled = mode !== 'free'; });
    if (mode === 'idle') {
      proof.innerHTML = `<p class="tlabel">Euklides bevis (cirka 300 f.Kr.)</p><ol class="steps"><li>Anta att p<sub>1</sub>, p<sub>2</sub>, …, p<sub>k</sub> är <b>alla</b> primtal.</li><li>Bilda N = p<sub>1</sub> · p<sub>2</sub> · … · p<sub>k</sub> + 1.</li><li>Delar du N med något p<sub>i</sub> blir resten 1.</li><li>N har ändå en primfaktor (eller är själv ett primtal) – och den finns inte i listan.</li><li>Listan var alltså inte alla primtal. Det går aldrig att göra en komplett lista.</li></ol>`;
      return;
    }
    const list = [...sel].sort((x, y) => x - y);
    if (!list.length) { proof.innerHTML = '<p>Välj minst ett primtal.</p>'; return; }
    const P = prod(list), N = P + 1, f = factor(N);
    if (mode === 'blind') { proof.innerHTML = `<p class="pl">P = ${list.join(' · ')} = ?</p><p class="pl">N = P + 1 = ?</p><p>Vad händer när du delar N med primtalen i listan?</p>`; return; }
    const fresh = f.map(([p]) => p).filter((p) => !sel.has(p));
    proof.innerHTML = `<p class="pl">P = ${list.join(' · ')} = ${nf(P)}</p><p class="pl">N = P + 1 = <b>${nf(N)}</b></p>
      <p class="rests">${list.map((p) => `<span>N ÷ ${p} → rest 1</span>`).join('')}</p>
      <p class="pl">${isPrime(N) ? `${nf(N)} är ett primtal.` : `${nf(N)} = ${powStr(f)} – inget primtal.`}</p>
      <p class="concl">✓ ${fresh.length === 1 ? 'Primtalet' : 'Primtalen'} <b>${fresh.map(nf).join(' och ')}</b> saknas i listan. Listan var inte komplett – och så blir det med varje lista du väljer.</p>`;
  }
  chips.addEventListener('click', (e) => { const b = e.target.closest('.tog'); if (!b || mode !== 'free') return; const p = +b.dataset.p; sel.has(p) ? sel.delete(p) : sel.add(p); G.tone(380 + p * 20, 0.06, 0.08); render(); });
  return { free() { mode = 'free'; sel = new Set([2, 3, 5]); render(); }, idle() { mode = 'idle'; render(); }, show(list) { mode = 'blind'; sel = new Set(list); render(); } };
}

// ---------- generic multiple-choice task from a bank item ----------
const mc = (item) => ({ kind: 'choice', prompt: item.q, options: item.o, hints: item.h, why: item.why, solution: '' });

// =========================================================================================
// Station 1: Sållet
// =========================================================================================
const TRICKY = [9, 15, 21, 25, 27, 33, 35, 39, 49, 51, 55, 57, 63, 69, 77, 81, 85, 87, 91, 93, 95, 99];
function gPrimeChips() {
  const np = ri(3, 4);
  const pool = [...shuffle(primesUpTo(97).filter((p) => p > 10)).slice(0, np), ...shuffle(TRICKY).slice(0, 7 - np)];
  if (Math.random() < 0.5) pool[pool.length - 1] = 1;
  const items = pool.sort((x, y) => x - y), right = items.filter(isPrime), comp = items.filter((x) => !isPrime(x));
  return { kind: 'chips', items, right,
    prompt: 'Vilka av talen är <b>primtal</b>? Markera alla och tryck Svara.',
    check(sel) {
      const bad = sel.filter((x) => !isPrime(x));
      if (bad.length) { const x = bad[0]; return x === 1 ? '1 är inget primtal – det har bara en delare.' : `${x} är inget primtal: ${x} = ${spf(x)} · ${x / spf(x)}.`; }
      const miss = right.length - sel.length; return miss ? `${miss === 1 ? 'Ett primtal' : `${miss} primtal`} saknas.` : true;
    },
    hints: ['Ett primtal har exakt två delare: 1 och sig självt. Därför räknas inte 1.', 'Under 100 räcker det att testa 2, 3, 5 och 7 – eftersom 11 · 11 = 121 är större än 100.',
      `De sammansatta: ${comp.map((c) => (c === 1 ? '1 (bara en delare)' : `${c} = ${spf(c)} · ${c / spf(c)}`)).join(', ')}.`],
    solution: `Primtalen är ${right.join(', ')}.`,
    why: `Primtalen är ${right.join(', ')}.${comp.some((c) => c > 1) ? ` ${comp.filter((c) => c > 1).join(', ')} har en faktor bland 2, 3, 5 och 7.` : ''}` };
}
function gSpf(lv) {
  let N;
  if (lv <= 1) N = pick(Math.random() < 0.5 ? primesUpTo(97).filter((p) => p > 30) : [39, 49, 51, 57, 63, 69, 77, 81, 87, 91, 93]);
  else if (lv <= 3) { do N = ri(101, 300); while (N % 2 === 0 || N % 3 === 0 || N % 5 === 0); }
  else { const hard = []; for (let k = 121; k < 1000; k++) if (!isPrime(k) && spf(k) >= 11) hard.push(k); N = Math.random() < 0.6 ? pick(hard) : pick(PR.filter((p) => p > 200 && p < 1000)); }
  const s = spf(N), prime = s === N, root = Math.sqrt(N), tests = primesUpTo(Math.floor(root));
  return { kind: 'num', prime: true, min: 1,
    prompt: `Vilket är det minsta primtal som går jämnt upp i <b>${N}</b>? Om ${N} själv är ett primtal: tryck <b>Det är ett primtal</b>.`,
    check(v) {
      if (v === 'prime') return prime || `${N} är inget primtal – det har en delare som är högst √${N} ≈ ${dec(root)}.`;
      if (prime) return v === N || `${N} / ${v} = ${dec(N / v)} – det går inte jämnt ut.`;
      if (v === s) return true;
      if (v === 1) return '1 är inget primtal.';
      if (N % v === 0) return isPrime(v) ? `${v} går jämnt upp – men det finns ett mindre primtal som också gör det.` : `${v} går jämnt upp, men ${v} är inget primtal.`;
      return `${N} / ${v} = ${dec(N / v)} – det går inte jämnt ut.`;
    },
    hints: ['Testa primtalen i tur och ordning: 2, 3, 5, 7, 11 … Sluta när primtalet i kvadrat blir större än talet.',
      `√${N} ≈ ${dec(root)}. Du behöver bara testa ${tests.join(', ')}.`,
      prime ? `Inget av ${tests.join(', ')} går jämnt upp. Vad betyder det?` : `Prova i tur och ordning: ${tests.filter((p) => p < s).map((p) => `${p} nej`).join(', ')}${tests.some((p) => p < s) ? ', ' : ''}${s} …`],
    solution: prime ? `${N} är ett primtal.` : `${N} = ${s} · ${N / s}.`,
    why: prime ? `${N} är ett primtal: inget primtal upp till √${N} ≈ ${dec(root)} går jämnt upp. Hade ${N} = a · b med a ≤ b, så vore a ≤ √${N}.` : `${N} = ${s} · ${N / s}, och inget mindre primtal går jämnt upp.` };
}
function gFirstNew() {
  const p = pick([3, 5, 7]), prev = primesUpTo(p - 1);
  return { kind: 'num', min: 2, model: (m) => m.state(prev),
    prompt: `Rutnätet är redan sållat med ${prev.join(', ')}. Nu sållar du med <b>${p}</b>. Vilket är det första tal som stryks <b>för första gången</b>?`,
    check(v) {
      if (v === p * p) return true; if (v % p) return `${v} är ingen multipel av ${p}.`; if (v === p) return `${p} själv stryks inte – det är ett primtal.`;
      if (v < p * p) return `${v} = ${spf(v)} · ${v / spf(v)} – det är redan struket.`; return `${v} stryks nu, men det finns ett mindre.`;
    },
    hints: [`Titta i rutnätet: vilka multipler av ${p} är redan strukna?`, `${p}·2, ${p}·3, …, ${p}·${p - 1}: var och en har en faktor som är mindre än ${p}, så de ströks tidigare.`, `Första multipeln där båda faktorerna är minst ${p}: ${p} · ${p}.`],
    solution: `${p} · ${p} = ${p * p}.`,
    why: `Multiplerna ${p} · k med k < ${p} har redan strukits av ett mindre primtal. Det första nya är ${p}² = ${p * p} – därför kan man börja sålla med p på p².` };
}
function gCountNew(lv) {
  const p = lv >= 3 ? pick([3, 11]) : pick([5, 7]), prev = primesUpTo(p - 1);
  const fresh = []; for (let m = 2 * p; m <= 100; m += p) if (spf(m) === p) fresh.push(m);
  return { kind: 'num', min: 0, model: (m) => m.state(prev),
    prompt: `Rutnätet är sållat med ${prev.join(', ')}. Hur många tal stryks <b>för första gången</b> när du sållar med <b>${p}</b>?`,
    check: (v) => v === fresh.length || (v > fresh.length ? 'För många – några av dem är redan strukna.' : 'För få – räkna igen.'),
    hints: [`Ett tal som stryks för första gången av ${p} har ingen primfaktor som är mindre än ${p}.`, `Talen är ${p} · k där k ≤ ${Math.floor(100 / p)} och k saknar primfaktorer mindre än ${p}.`,
      fresh.length ? `Möjliga k: ${fresh.map((m) => m / p).join(', ')}.` : `Minsta möjliga k är ${p} – men ${p} · ${p} = ${p * p}.`],
    solution: `${fresh.length} stycken.`,
    why: fresh.length ? `De nya är ${fresh.join(', ')} – alltså ${fresh.length} stycken. Alla andra multipler av ${p} hade redan en mindre faktor.` : `Inga alls: ${p}² = ${p * p} > 100. Alla tal som är kvar i rutnätet är redan primtal.` };
}
function gSieveLimit() {
  const N = ri(80, 999), ans = primesUpTo(Math.floor(Math.sqrt(N))).pop(), nxt = PR.find((p) => p > ans);
  return { kind: 'num', min: 2, model: (m) => m.full(),
    prompt: `Du vill hitta alla primtal upp till <b>${N}</b> med Eratosthenes såll. Vilket är det <b>största</b> primtal du behöver sålla med?`,
    check(v) { if (!isPrime(v)) return `${v} är inget primtal.`; if (v * v > N) return `${v}² = ${v * v} > ${N}. Alla multipler av ${v} upp till ${N} har redan en mindre faktor.`; if (v < ans) return `Det finns ett större primtal vars kvadrat är högst ${N}.`; return true; },
    hints: ['Sållet med p börjar på p². Behövs p om p² är större än N?', `√${N} ≈ ${dec(Math.sqrt(N))}.`, `${ans}² = ${ans * ans} och ${nxt}² = ${nxt * nxt}.`],
    solution: `${ans}.`,
    why: `${ans}² = ${ans * ans} ≤ ${N} men ${nxt}² = ${nxt * nxt} > ${N}. Ett sammansatt tal ≤ ${N} har alltid en primfaktor ≤ √${N}, så det räcker att sålla med primtalen till och med ${ans}.` };
}
const SIEVE_MC = [
  { q: 'Kalle säger: "91 är ett primtal – det är udda, slutar inte på 5 och siffersumman 10 är inte delbar med 3." Vad har han missat?',
    o: ['Han har inte testat 7: 91 = 7 · 13.', { t: 'Inget – 91 är ett primtal.', miss: '7 · 13 = 91.' }, { t: 'Att siffersumman ska vara 9.', miss: 'Siffersumman av 91 är 9 + 1 = 10.' }, { t: 'Att udda tal inte kan vara primtal.', miss: '3, 5, 7 och 11 är udda primtal.' }],
    h: ['Vilka primtal behöver man testa under 100?', '2, 3, 5 och 7. Har han testat alla?'], why: 'Under 100 måste man testa 2, 3, 5 och 7. Reglerna för 2, 3 och 5 räcker inte – för 7 finns ingen enkel regel, så räkna: 91 = 7 · 13.' },
  { q: 'Varför räcker det att testa primtal upp till √N för att avgöra om N är ett primtal?',
    o: ['Om N = a · b och både a och b vore större än √N, så skulle a · b bli större än N.', { t: 'Därför att alla primtal är udda.', miss: '2 är ett jämnt primtal – och udda tal kan vara sammansatta (9 = 3 · 3).' }, { t: 'Därför att √N alltid är ett primtal.', miss: '√50 ≈ 7,07 är inte ens ett heltal.' }, { t: 'Det räcker inte – man måste testa alla tal upp till N/2.', miss: 'Det fungerar, men det är onödigt mycket arbete. Tänk på faktorer i par: a · b = N.' }],
    h: ['Faktorer kommer i par: om a går jämnt upp i N så är N = a · b.', 'Kan båda faktorerna i ett par vara större än √N?'], why: 'Faktorerna kommer i par a · b = N, och den mindre i paret är högst √N. Finns ingen delare upp till √N, finns ingen alls.' },
  { q: 'Alla primtal större än 3 ligger precis bredvid en multipel av 6 (t.ex. 29 = 30 − 1, 37 = 36 + 1). Varför?',
    o: ['Talen 6k, 6k + 2, 6k + 3 och 6k + 4 är alltid delbara med 2 eller 3.', { t: 'Därför att 6 är ett perfekt tal.', miss: '6 är perfekt (1 + 2 + 3 = 6), men det förklarar inget här.' }, { t: 'Det är en slump som bara gäller små tal.', miss: 'Det gäller alla tal – varje heltal har en av formerna 6k, 6k + 1, …, 6k + 5.' }, { t: 'Därför att alla primtal slutar på 1, 3, 7 eller 9.', miss: 'Det stämmer för primtal över 5, men förklarar inte multiplerna av 6.' }],
    h: ['Varje heltal har en av formerna 6k, 6k + 1, 6k + 2, 6k + 3, 6k + 4, 6k + 5.', 'Vilka av de formerna är alltid delbara med 2? Med 3?'], why: 'Av de sex formerna är 6k, 6k + 2 och 6k + 4 jämna och 6k + 3 delbar med 3. Kvar blir 6k + 1 och 6k + 5 = 6(k + 1) − 1. Men omvänt gäller inte: 25 = 24 + 1 är inget primtal.' },
];

// =========================================================================================
// Station 2: Faktorträdet
// =========================================================================================
function chainHint(N) { const st = []; let m = N; while (!isPrime(m)) { const p = spf(m); st.push(`${m} = ${p} · ${m / p}`); m /= p; } return st.join(', '); }
function gTreeLive(lv) {
  const N = lv <= 1 ? randN([2, 3, 5, 7], 3, 4, 250) : randN([2, 3, 5, 7, 11, 13], 4, 6, 2500);
  return { kind: 'live', multi: true, tip: 'Bygg i trädet: tryck på ett tal och välj en delare.', setup: (m, api) => m.live(N, api),
    prompt: `Bygg faktorträdet för <b>${nf(N)}</b> – tills bara primtal (dubbel ring) är kvar.`,
    hints: ['Börja med det du ser direkt: är talet jämnt? Slutar det på 0 eller 5? Är siffersumman delbar med 3?', 'En gren är klar när talet är ett primtal.', `En väg: ${chainHint(N)}.`],
    why: `${nf(N)} = ${flat(N).join(' · ')} = ${fstr(N)}. Hur du än delar får du samma primtal – det kallas aritmetikens fundamentalsats.` };
}
function gFactChoice(lv) {
  for (;;) {
    const N = randN([2, 3, 5, 7], 4, lv >= 2 ? 6 : 5, lv >= 2 ? 3000 : 600, true), f = factor(N);
    const j = f.findIndex(([, e]) => e >= 2), [p, e] = f[j];
    const g1 = f.map((x) => [...x]); g1[j][1] = e - 2; g1.push([p * p, 1]);
    const g1s = g1.filter(([, ee]) => ee > 0).sort((x, y) => x[0] - y[0]);
    const k = ri(0, f.length - 1), g2 = f.map((x) => [...x]); g2[k][1] += 1;
    const k2 = (k + 1) % f.length, g3 = f.map((x) => [...x]); if (g3[k2][1] > 1) g3[k2][1] -= 1; else g3[k2][0] = PR[PR.indexOf(g3[k2][0]) + 1];
    const opts = [{ t: powStr(f) }, { t: powStr(g1s), miss: `Värdet stämmer, men ${p * p} är inget primtal: ${p * p} = ${p} · ${p}.` },
      { t: powStr(g2), miss: `Det blir ${nf(fval(g2))}, inte ${nf(N)}.` }, { t: powStr(g3), miss: `Det blir ${nf(fval(g3))}, inte ${nf(N)}.` }];
    if (new Set(opts.map((o) => o.t)).size < 4 || fval(g3) === N || new Set(g3.map((x) => x[0])).size < g3.length) continue;
    return { kind: 'choice', options: opts, model: (m) => m.tool(N),
      prompt: `Vilken är primtalsfaktoriseringen av <b>${nf(N)}</b>?`,
      hints: ['I en primtalsfaktorisering får bara primtal stå som baser.', 'Bygg trädet i modellen – eller dela med 2 så länge det går, sedan med 3, 5 och 7.', `${chainHint(N)}.`],
      solution: `${nf(N)} = ${powStr(f)}.`, why: `${nf(N)} = ${flat(N).join(' · ')} = ${powStr(f)}.` };
  }
}
function gFactValue(lv) {
  let f, N;
  for (;;) {
    f = (lv >= 3 ? [2, 3, 5, 7] : [2, 3, 5]).map((p) => [p, ri(0, p === 2 ? 4 : 2)]).filter(([, e]) => e > 0); N = fval(f);
    if (f.length >= 2 && N <= (lv >= 3 ? 6000 : 1500) && f.some(([, e]) => e > 1)) break;
  }
  const [bp, be] = f.find(([, e]) => e > 1);
  return { kind: 'num',
    prompt: `Vilket tal är <b>${powStr(f)}</b>?`,
    check(v) {
      if (v === N) return true;
      if (v === f.reduce((s, [p, e]) => s * p * e, 1)) return `${bp}<sup>${be}</sup> betyder ${Array(be).fill(bp).join(' · ')} = ${bp ** be}, inte ${bp} · ${be}.`;
      return `${powStr(f)} är inte ${nf(v)}. Räkna faktor för faktor.`;
    },
    hints: ['Exponenten säger hur många gånger basen multipliceras med sig själv.', `${f.map(([p, e]) => (e > 1 ? `${p}<sup>${e}</sup> = ${p ** e}` : `${p}`)).join(', ')}.`, `Multiplicera: ${f.map(([p, e]) => p ** e).join(' · ')} = ?`],
    solution: `${nf(N)}.`, why: `${powStr(f)} = ${f.map(([p, e]) => p ** e).join(' · ')} = ${nf(N)}.` };
}
function gPowerFill(lv, cube) {
  const k = cube ? 3 : 2; let f, N, ans;
  for (;;) {
    f = shuffle([2, 3, 5, 7]).slice(0, ri(2, 3)).sort((x, y) => x - y).map((p) => [p, ri(1, 4)]); N = fval(f);
    if (N > 3000 || N < 24) continue; ans = f.reduce((s, [p, e]) => s * p ** ((k - (e % k)) % k), 1); if (ans > 1) break;
  }
  const sup = cube ? '³' : '²', root = Math.round((N * ans) ** (1 / k));
  return { kind: 'num', model: (m) => m.tool(N),
    prompt: cube ? `Vilket är det minsta positiva heltal k som gör ${nf(N)} · k till en <b>kub</b> (ett tal som 216 = 6³)?` : `Vilket är det minsta positiva heltal k som gör ${nf(N)} · k till en <b>kvadrat</b> (ett tal som 144 = 12²)?`,
    check(v) {
      const P = N * v, r = Math.round(P ** (1 / k));
      if (r ** k === P) return v === ans || `${nf(N)} · ${nf(v)} = ${nf(P)} = ${r}${sup} – men det finns ett mindre k.`;
      return `${nf(N)} · ${nf(v)} = ${nf(P)} är ingen ${cube ? 'kub' : 'kvadrat'}.`;
    },
    hints: ['Faktorisera talet i primtal – bygg gärna trädet i modellen.', cube ? 'I en kub är varje exponent delbar med 3: 216 = 2³ · 3³.' : 'I en kvadrat är varje exponent jämn: 144 = 2⁴ · 3².', `${nf(N)} = ${powStr(f)}. Vilka exponenter behöver fyllas på?`],
    solution: `k = ${nf(ans)}.`,
    why: `${nf(N)} = ${powStr(f)}. Fyll på exponenterna till ${cube ? 'multipler av 3' : 'jämna tal'}: k = ${fstr(ans)}${factor(ans).length > 1 || factor(ans)[0][1] > 1 ? ` = ${nf(ans)}` : ''}, och ${nf(N)} · ${nf(ans)} = ${nf(N * ans)} = ${root}${sup}.` };
}
function gDivCount() {
  let f, N;
  for (;;) { f = shuffle([2, 3, 5, 7]).slice(0, ri(2, 3)).sort((x, y) => x - y).map((p) => [p, ri(1, p === 2 ? 4 : 3)]); N = fval(f); if (N <= 5000 && N >= 30) break; }
  const ans = divisors(N).length;
  return { kind: 'num', model: (m) => m.tool(N),
    prompt: `Hur många positiva delare har <b>${nf(N)}</b>? (1 och ${nf(N)} räknas med.)`,
    check(v) {
      if (v === ans) return true;
      if (v === f.reduce((s, [, e]) => s * e, 1)) return 'Glöm inte att en delare kan ha exponenten 0 – till exempel 2⁰ = 1.';
      if (v === f.reduce((s, [, e]) => s + e + 1, 0)) return 'Valen ska multipliceras, inte adderas: varje val för ett primtal kan kombineras med varje val för de andra.';
      return `${nf(N)} har inte ${v} delare.`;
    },
    hints: ['Faktorisera talet i primtal.', `${nf(N)} = ${powStr(f)}. En delare är ${f.map(([p]) => `${p}<sup>?</sup>`).join(' · ')}, där varje exponent kan vara 0, 1, … upp till exponenten i ${nf(N)}.`, `Antal val: ${f.map(([p, e]) => `${e + 1} för ${p}`).join(', ')}.`],
    solution: `${ans} delare.`, why: `${nf(N)} = ${powStr(f)}. Antal delare: ${f.map(([, e]) => `(${e} + 1)`).join(' · ')} = ${ans}.` };
}
const KFORM = { 6: ['6 = 3 · 2', '2⁵ = 32'], 8: ['8 = 4 · 2 = 2 · 2 · 2', '2 · 3 · 5 = 30'], 10: ['10 = 5 · 2', '2⁹ = 512'], 12: ['12 = 6 · 2 = 4 · 3 = 3 · 2 · 2', '2³ · 3² = 72'] };
function gMinWithK() {
  const k = pick([6, 8, 10, 12]); let ans = 1; while (ndiv(ans) !== k) ans++;
  return { kind: 'num',
    prompt: `<b>Utmaning:</b> Vilket är det minsta positiva heltal som har exakt <b>${k}</b> positiva delare?`,
    check(v) { const d = ndiv(v); if (d !== k) return `${nf(v)}${v > 1 ? ` = ${fstr(v)}` : ''} har ${d} ${d === 1 ? 'delare' : 'delare'}, inte ${k}.`; return v === ans || `${nf(v)} har ${k} delare – men det finns ett mindre tal med ${k}.`; },
    hints: ['Antalet delare till p<sup>a</sup> · q<sup>b</sup> är (a + 1)(b + 1).', `Skriv ${k} som en produkt: ${KFORM[k][0]}. Varje sätt ger en form på talet.`, 'Ge de största exponenterna till de minsta primtalen: 2 först, sedan 3, sedan 5.'],
    solution: `${ans} = ${fstr(ans)}.`,
    why: `${ans} = ${fstr(ans)} har ${factor(ans).map(([, e]) => `(${e} + 1)`).join(' · ')} = ${k} delare. Andra former ger större tal, till exempel ${KFORM[k][1]}. Det finns alltså flera vägar – men bara ett minsta tal.` };
}

// =========================================================================================
// Station 3: Siffermaskinen
// =========================================================================================
const PARTS = { 6: [2, 3], 12: [3, 4], 15: [3, 5], 18: [2, 9], 36: [4, 9] };
function divWhy(M, d) {
  if (PARTS[d]) return PARTS[d].map((q) => `${q} ${M % q ? '✗' : '✓'} (${reasonOf[q](M)})`).join(', ');
  return reasonOf[d](M);
}
function gDivChips(lv) {
  const DS = [2, 3, 4, 5, 6, 9, 10]; let N, right;
  for (;;) { N = ri(lv >= 2 ? 1000 : 100, 9999); right = DS.filter((d) => N % d === 0); if (right.length >= 2 && right.length <= 5) break; }
  return { kind: 'chips', items: DS, right,
    prompt: `Vilka av talen 2, 3, 4, 5, 6, 9 och 10 går jämnt upp i <b>${N}</b>? Markera alla.`,
    check(sel) {
      const bad = sel.find((d) => N % d); if (bad) return `${N} är inte delbart med ${bad}: ${divWhy(N, bad)}.`;
      const miss = right.filter((d) => !sel.includes(d)).length; return miss ? `${miss === 1 ? 'Ett tal' : `${miss} tal`} till går jämnt upp.` : true;
    },
    hints: ['Använd reglerna: slutsiffran (2, 5, 10), de två sista siffrorna (4), siffersumman (3, 9).', `Siffersumman är ${String(N).split('').join(' + ')} = ${digitSum(N)}. De två sista siffrorna bildar ${String(N % 100).padStart(2, '0')}.`, '6 kräver både 2 och 3. 9 kräver en siffersumma som är delbar med 9.'],
    solution: `${right.join(', ')}.`,
    why: `${N}: ${DS.map((d) => `${d} ${N % d ? '✗' : '✓'}`).join(' · ')}. Siffersumman är ${digitSum(N)} och de två sista siffrorna bildar ${String(N % 100).padStart(2, '0')}.` };
}
function gMissingDigit(lv) {
  const d = lv <= 1 ? pick([3, 9, 4]) : lv === 2 ? pick([3, 9, 4, 6]) : lv === 3 ? pick([6, 12, 15, 18, 36]) : 11;
  let digs, pos, valid;
  for (;;) {
    const len = lv >= 3 ? ri(4, 5) : 4;
    digs = Array.from({ length: len }, (_, i) => (i === 0 ? ri(1, 9) : ri(0, 9)));
    pos = d === 4 ? pick([len - 2, len - 1]) : ri(0, len - 1);
    valid = []; for (let x = pos === 0 ? 1 : 0; x <= 9; x++) { const t = [...digs]; t[pos] = x; if (+t.join('') % d === 0) valid.push(x); }
    if (valid.length && valid.length <= 4) break;
  }
  const make = (x) => { const t = [...digs]; t[pos] = x; return +t.join(''); };
  const show = digs.map((x, i) => (i === pos ? '<span class="box">□</span>' : x)).join('');
  const s0 = digitSum(make(0)), alt0 = altSum(make(0)), plus = (digs.length - 1 - pos) % 2 === 0;
  const sumRule = [3, 6, 9, 12, 15, 18, 36].includes(d);
  const H1 = { 3: 'Ett tal är delbart med 3 om siffersumman är det.', 9: 'Ett tal är delbart med 9 om siffersumman är det.', 4: 'Ett tal är delbart med 4 om de två sista siffrorna bildar ett tal som är delbart med 4.',
    6: '6 = 2 · 3: talet måste vara jämnt och ha en siffersumma som är delbar med 3.', 12: '12 = 3 · 4, och 3 och 4 har ingen gemensam faktor. Båda reglerna måste gälla.',
    15: '15 = 3 · 5: siffersumman delbar med 3 och slutsiffran 0 eller 5.', 18: '18 = 2 · 9: jämnt tal och siffersumma delbar med 9.', 36: '36 = 4 · 9: de två sista siffrorna delbara med 4 och siffersumman delbar med 9.',
    11: 'Ta siffrorna växelvis med plus och minus, från entalet: ental − tiotal + hundratal − … Summan ska vara delbar med 11 (0 räknas).' };
  return { kind: 'num', min: 0, maxLen: 1,
    prompt: `Vilken siffra kan stå i rutan så att <b class="num">${show}</b> blir delbart med <b>${d}</b>?`,
    check(v) { if (valid.includes(v)) return true; if (pos === 0 && v === 0) return 'Ett tal börjar inte med 0.'; const M = make(v); return `${nf(M)} är inte delbart med ${d}: ${divWhy(M, d)}.`; },
    hints: [H1[d], d === 11 ? `Med 0 i rutan blir den alternerande summan ${alt0}. Rutan räknas med ${plus ? 'plus' : 'minus'}.` : sumRule ? `Siffersumman utan rutan är ${s0}.${[4, 12, 36].includes(d) ? ' Glöm inte de två sista siffrorna.' : ''}` : 'Titta bara på de två sista siffrorna.',
      d === 11 ? `${alt0} ${plus ? '+' : '−'} □ ska bli 0, 11, −11 … Vilken siffra ger det?` : sumRule ? `${s0} + □ ska bli delbart med ${[9, 18, 36].includes(d) ? 9 : 3}. Kontrollera sedan ${d === 6 || d === 18 ? 'att talet är jämnt' : d === 15 ? 'slutsiffran' : d === 12 || d === 36 ? 'regeln för 4' : 'talet'}.` : 'Prova siffrorna 0–9 i tur och ordning med regeln.'],
    solution: `${valid.join(' eller ')} – till exempel ${nf(make(valid[0]))} = ${d} · ${nf(make(valid[0]) / d)}.`,
    why: `${valid.length > 1 ? `Siffrorna ${valid.join(', ')} fungerar alla` : `Bara ${valid[0]} fungerar`}: ${nf(make(valid[0]))} = ${d} · ${nf(make(valid[0]) / d)} (${divWhy(make(valid[0]), d)}).` };
}
function gDivPick() {
  const d = pick([12, 18, 15, 36]), [a, b] = PARTS[d];
  const mk = (cond, not = []) => { for (;;) { const x = ri(100, 9999); if (cond(x) && !not.includes(x)) return x; } };
  const r = mk((x) => x % d === 0), w1 = mk((x) => x % a === 0 && x % b !== 0), w2 = mk((x) => x % b === 0 && x % a !== 0, [w1]);
  const half = d === 15 ? 5 : d / 2, w3 = mk((x) => x % half === 0 && x % d !== 0, [w1, w2]);
  const miss = (x) => `${nf(x)}: ${a} ${x % a ? '✗' : '✓'}, ${b} ${x % b ? '✗' : '✓'}. Båda behövs.${d === 12 && x % 6 === 0 ? ' Delbart med 2 och 6 räcker inte – 2 och 6 delar faktorn 2.' : ''}`;
  return { kind: 'choice', model: (m) => m.idle(),
    prompt: `Vilket av talen är delbart med <b>${d}</b>?`,
    options: [{ t: String(r) }, { t: String(w1), miss: miss(w1) }, { t: String(w2), miss: miss(w2) }, { t: String(w3), miss: miss(w3) }],
    hints: [`${d} = ${a} · ${b}, och ${a} och ${b} har ingen gemensam faktor. Talet måste klara båda reglerna.`, `Regeln för ${a}: ${RULE[a]} Regeln för ${b}: ${RULE[b]}`, 'Kontrollera varje alternativ med båda reglerna – bara ett klarar dem.'],
    solution: `${r}.`, why: `${r} klarar både ${a} (${reasonOf[a](r)}) och ${b} (${reasonOf[b](r)}). Eftersom ${a} och ${b} saknar gemensam faktor är talet då delbart med ${a} · ${b} = ${d}.` };
}
const ALWAYS = [
  { q: 'Sant eller falskt? "Om siffersumman är delbar med 6, så är talet delbart med 6."',
    o: ['Falskt – 15 har siffersumman 6 men 15 / 6 = 2,5.', { t: 'Sant – det är samma regel som för 3 och 9.', miss: 'Regeln för 3 och 9 bygger på att 10 = 9 + 1. För 6 gäller inte det: 10 = 6 + 4.' }, { t: 'Falskt – inget tal med siffersumman 6 är delbart med 6.', miss: '24 har siffersumman 6 och 24 = 4 · 6.' }],
    h: ['Ett enda motexempel räcker för att visa att något inte alltid gäller.', 'Leta bland tal med siffersumman 6: 15, 24, 33, 42 …'], why: 'Siffersumman avslöjar resten vid division med 3 och 9 eftersom 10, 100, 1000 … ger rest 1 vid division med dem. Vid division med 6 ger 10 rest 4, så regeln fungerar inte. Ett motexempel (15) räcker.' },
  { q: 'Sant eller falskt? "Om ett tal är delbart med 4 och med 6, så är det delbart med 24."',
    o: ['Falskt – 12 är delbart med 4 och 6 men inte med 24.', { t: 'Sant – 4 · 6 = 24.', miss: '12 är ett motexempel. 4 och 6 delar faktorn 2, så det som krävs är MGM(4, 6) = 12.' }, { t: 'Sant – för alla tal utom 12.', miss: '36 är också delbart med 4 och 6 men inte med 24.' }],
    h: ['Prova små tal som är delbara med både 4 och 6.', 'Vad är MGM(4, 6)?'], why: 'Delbart med 4 och 6 betyder delbart med MGM(4, 6) = 12 – inte med 24. Att multiplicera reglerna fungerar bara när talen saknar gemensam faktor (som 3 och 4 för 12).' },
  { q: 'Sant eller falskt? "Ett tal av formen abab (t.ex. 3737) är alltid delbart med 101."',
    o: ['Sant – abab = ab · 101.', { t: 'Falskt – bara när a = b.', miss: '3737 = 37 · 101, och där är a ≠ b.' }, { t: 'Falskt – 101 är ett primtal och delar nästan inga tal.', miss: 'Att 101 är ett primtal hindrar inte att det delar 3737 = 37 · 101.' }],
    h: ['Skriv 3737 som 3700 + 37.', '3700 = 37 · 100.'], why: 'abab = ab · 100 + ab = ab · 101. Exempel: 3737 = 37 · 101.' },
  { q: 'Sant eller falskt? "Ett sexsiffrigt tal av formen abcabc (t.ex. 482482) är alltid delbart med 7, 11 och 13."',
    o: ['Sant – abcabc = abc · 1001, och 1001 = 7 · 11 · 13.', { t: 'Falskt – det beror på siffrorna.', miss: 'Prova: 482482 = 482 · 1001.' }, { t: 'Sant – alla sexsiffriga tal är det.', miss: '100000 är sexsiffrigt men inte delbart med 7.' }],
    h: ['Skriv 482482 som 482000 + 482.', '482000 + 482 = 482 · 1001. Faktorisera 1001.'], why: 'abcabc = abc · 1000 + abc = abc · 1001 = abc · 7 · 11 · 13.' },
  { q: 'Sant eller falskt? "Summan av fyra heltal i följd är alltid delbar med 4."',
    o: ['Falskt – den blir 4n + 2, som aldrig är delbar med 4.', { t: 'Sant – det är fyra tal.', miss: '1 + 2 + 3 + 4 = 10, som inte är delbart med 4.' }, { t: 'Sant – men bara om det första talet är jämnt.', miss: '2 + 3 + 4 + 5 = 14, som inte är delbart med 4.' }],
    h: ['Prova med 1, 2, 3, 4.', 'Kalla talen n − 1, n, n + 1, n + 2 och förenkla summan.'], why: '(n − 1) + n + (n + 1) + (n + 2) = 4n + 2. Resten vid division med 4 blir alltid 2. (För tre tal i följd blir summan 3n – alltid delbar med 3.)' },
  { q: 'Sant eller falskt? "Produkten av tre heltal i följd är alltid delbar med 6."',
    o: ['Sant – bland tre tal i följd finns alltid ett jämnt och ett delbart med 3.', { t: 'Falskt – 1 · 2 · 3 = 6 men 2 · 3 · 4 = 24 är inte delbart med 6.', miss: '24 = 4 · 6, alltså delbart med 6.' }, { t: 'Sant – men bara om det första talet är jämnt.', miss: '3 · 4 · 5 = 60 = 6 · 10, där det första talet är udda.' }],
    h: ['Bland två tal i följd är ett jämnt. Bland tre i följd …?', 'Varje tredje tal är delbart med 3.'], why: 'Bland tre tal i följd finns minst ett jämnt tal och precis ett som är delbart med 3. Eftersom 2 och 3 saknar gemensam faktor är produkten delbar med 6.' },
  { q: 'Sant eller falskt? "Kvadraten på ett udda tal ger alltid resten 1 vid division med 8."',
    o: ['Sant – (2k + 1)² = 4k(k + 1) + 1, och k(k + 1) är jämnt.', { t: 'Falskt – 9² = 81 ger rest 1, men 3² = 9 ger rest 3.', miss: '9 = 8 + 1, så resten är 1.' }, { t: 'Sant – men bara för primtal.', miss: '9² = 81 = 10 · 8 + 1, och 9 är inget primtal.' }],
    h: ['Testa: 1² = 1, 3² = 9, 5² = 25, 7² = 49. Vilka rester får du vid division med 8?', 'Skriv det udda talet som 2k + 1 och utveckla kvadraten.'], why: '(2k + 1)² = 4k² + 4k + 1 = 4k(k + 1) + 1. Ett av k och k + 1 är jämnt, så 4k(k + 1) är delbart med 8. Resten blir 1.' },
  { q: 'Sant eller falskt? "Ett tal med siffersumman 10 kan vara delbart med 3."',
    o: ['Falskt – talet ger samma rest som 10 vid division med 3, alltså 1.', { t: 'Sant – till exempel 37.', miss: '37 = 12 · 3 + 1. Det ger rest 1.' }, { t: 'Sant – om talet är jämnt.', miss: '28 är jämnt med siffersumman 10, men 28 = 9 · 3 + 1.' }],
    h: ['Ett tal och dess siffersumma ger samma rest vid division med 3.', 'Vilken rest ger 10 vid division med 3?'], why: 'Talet = (en multipel av 9) + siffersumman, så det ger samma rest som 10 vid division med 3 – alltså 1. Inget sådant tal är delbart med 3.' },
];

// =========================================================================================
// Station 4: SGD och MGM
// =========================================================================================
function coprimePair(lo, hi) { for (;;) { const m = ri(lo, hi), n = ri(lo, hi); if (m !== n && gcd(m, n) === 1) return [m, n]; } }
function gGcdCtx(lv) {
  let a, b, g;
  for (;;) { g = ri(2, lv >= 2 ? 15 : 12); const [m, n] = coprimePair(1, 7); a = g * m; b = g * n; if (Math.max(a, b) <= (lv >= 2 ? 120 : 60) && Math.min(a, b) >= 4) break; }
  const floor = Math.random() < 0.5;
  return { kind: 'num', model: (m) => m.set(a, b, 'kakel', Math.max(a, b) <= 60),
    prompt: floor ? `Ett golv är <b>${a} dm × ${b} dm</b>. Det ska täckas med så stora kvadratiska plattor som möjligt, utan att någon platta sågas. Hur lång blir plattans sida i dm?`
      : `<b>${a} kakor och ${b} bullar</b> ska delas upp i påsar. Alla påsar ska innehålla lika många kakor och lika många bullar, och inget får bli över. Hur många påsar kan du som mest göra?`,
    check(v) { if (a % v === 0 && b % v === 0) return v === g || `${v} går jämnt upp i både ${a} och ${b} – men det går med ett större tal.`; return `${a % v ? `${a} / ${v} = ${dec(a / v)}` : `${b} / ${v} = ${dec(b / v)}`} – då blir det rest.`; },
    hints: [floor ? 'Plattans sida måste gå jämnt upp i både längden och bredden.' : 'Antalet påsar måste gå jämnt upp i både antalet kakor och antalet bullar.', `Delare till ${a}: ${divisors(a).join(', ')}. Delare till ${b}: ${divisors(b).join(', ')}.`, `Gemensamma delare: ${divisors(g).join(', ')}. Vilken är störst?`],
    solution: `SGD(${a}, ${b}) = ${g}.`,
    why: `Svaret är SGD(${a}, ${b}) = ${g}: ${a} = ${g} · ${a / g} och ${b} = ${g} · ${b / g}, och ${a / g} och ${b / g} har ingen gemensam faktor.${floor ? '' : ` Varje påse får ${a / g} kakor och ${b / g} bullar.`}` };
}
function lcmCheck(a, b, L) {
  return (v) => {
    if (v % a === 0 && v % b === 0) return v === L || (v === a * b ? `${a} · ${b} = ${v} fungerar – men det är inte den minsta gemensamma multipeln.` : `${v} fungerar – men det finns ett mindre.`);
    return `${v} är ingen multipel av ${v % a ? a : b}.`;
  };
}
function gLcmCtx(lv) {
  let a, b, L;
  for (;;) { a = ri(3, 15); b = ri(3, 15); if (a === b || a % b === 0 || b % a === 0) continue; L = lcm(a, b); if (L > (lv >= 2 ? 180 : 120)) continue; if (gcd(a, b) === 1 && Math.random() < 0.6) continue; break; }
  const ctx = pick([
    `Två lampor blinkar samtidigt. Den ena blinkar var ${a}:e sekund och den andra var ${b}:e. Om hur många sekunder blinkar de samtidigt nästa gång?`,
    `Två bussar går från samma hållplats kl. 8.00. Linje 1 går var ${a}:e minut och linje 2 var ${b}:e. Om hur många minuter går de samtidigt igen?`,
    `Korv säljs i paket om ${a} och bröd i paket om ${b}. Du vill ha lika många korvar som bröd och inget över. Hur många korvar blir det som minst?`]);
  return { kind: 'num', model: (m) => m.set(a, b, 'mgm', false), prompt: ctx, check: lcmCheck(a, b, L),
    hints: ['Svaret måste vara en multipel av båda talen.', `Multipler av ${a}: ${[1, 2, 3, 4, 5, 6].map((i) => a * i).join(', ')} … Multipler av ${b}: ${[1, 2, 3, 4, 5, 6].map((i) => b * i).join(', ')} …`, 'Vilket är det första tal som finns i båda listorna? Fortsätt listorna om det behövs.'],
    solution: `MGM(${a}, ${b}) = ${L}.`,
    why: `MGM(${a}, ${b}) = ${L}. ${gcd(a, b) === 1 ? `${a} och ${b} har ingen gemensam faktor, så MGM = ${a} · ${b}.` : `${a} · ${b} = ${a * b} är också gemensam, men ${a} och ${b} delar faktorn ${gcd(a, b)}, så det räcker med ${a * b} / ${gcd(a, b)} = ${L}.`}` };
}
function gGcdFact() {
  let a, b, g;
  for (;;) { g = pick([6, 12, 14, 15, 18, 21, 24, 28, 30, 36]); const [m, n] = coprimePair(2, 9); a = g * m; b = g * n; if (Math.max(a, b) <= 400) break; }
  return { kind: 'num', model: (m) => m.set(a, b, 'kakel', false),
    prompt: `Bestäm <b>SGD(${a}, ${b})</b> – den största gemensamma delaren.`,
    check(v) { if (a % v === 0 && b % v === 0) return v === g || `${v} delar båda – men det finns en större gemensam delare.`; return `${v} går inte jämnt upp i ${a % v ? a : b}.`; },
    hints: ['Faktorisera båda talen i primtal.', `${a} = ${fstr(a)} och ${b} = ${fstr(b)}.`, 'Ta med varje primtal som finns i båda, med den minsta exponenten.'],
    solution: `${fstr(g)} = ${g}.`, why: `${a} = ${fstr(a)} och ${b} = ${fstr(b)}. Det gemensamma är ${fstr(g)} = ${g}.` };
}
function gLcmFact() {
  let a, b, L;
  for (;;) { a = ri(8, 60); b = ri(8, 60); L = lcm(a, b); if (a !== b && gcd(a, b) > 1 && a % b && b % a && L <= 600) break; }
  return { kind: 'num', model: (m) => m.set(a, b, 'mgm', false),
    prompt: `Bestäm <b>MGM(${a}, ${b})</b> – den minsta gemensamma multipeln.`, check: lcmCheck(a, b, L),
    hints: ['Faktorisera båda talen i primtal.', `${a} = ${fstr(a)} och ${b} = ${fstr(b)}.`, 'Ta med varje primtal som finns i något av talen, med den största exponenten.'],
    solution: `${fstr(L)} = ${L}.`, why: `${a} = ${fstr(a)} och ${b} = ${fstr(b)}. MGM = ${fstr(L)} = ${L}.` };
}
function gEuclid() {
  let a, b, g, rows;
  for (;;) { g = ri(2, 30); const m = ri(5, 60), n = ri(3, 40); if (m <= n || gcd(m, n) !== 1) continue; a = g * m; b = g * n; if (a > 999 || b < 20) continue; rows = euclidRows(a, b); if (rows.length >= 3 && rows.length <= 5) break; }
  const steps = rows.map((r) => ({ ask: `${r.a} = ${r.q} · ${r.b} + <span class="box">?</span>`, done: rowText(r), answer: r.r,
    miss: (v) => (v === r.q ? 'Det där är kvoten – svara med resten.' : v >= r.b ? `Resten måste vara mindre än ${r.b}.` : `${r.q} · ${r.b} = ${r.q * r.b}. Vad är ${r.a} − ${r.q * r.b}?`) }));
  steps.push({ ask: `Resten blev 0. SGD(${a}, ${b}) = <span class="box">?</span>`, done: `SGD(${a}, ${b}) = ${g}`, answer: g, miss: () => 'Titta på raden där resten blev 0: SGD är talet du delade med där.' });
  const t = { kind: 'steps', steps, model: (m) => m.set(a, b, 'euklid', false), onStep: (k, m) => m.euclid(Math.min(k, rows.length)),
    prompt: `<b>Euklides algoritm</b> för SGD(${a}, ${b}): dela det större talet med det mindre, och fortsätt sedan med det mindre talet och resten. Fyll i resterna.`,
    hints: ['Resten är det som blir över: a − kvot · b.', 'På nästa rad delar du det gamla mindre talet med resten.', () => { const r = rows[Math.min(t._k, rows.length - 1)]; return `${r.q} · ${r.b} = ${r.q * r.b}. Resten är ${r.a} − ${r.q * r.b}.`; }],
    why: `SGD(${a}, ${b}) = ${g}. Varför fungerar det? Ett tal som delar både a och b delar också resten a − q · b. Varje rad har därför samma gemensamma delare som raden innan – tills resten blir 0.` };
  return t;
}
function gRelation() {
  let a, b, g;
  for (;;) { g = ri(2, 12); const [m, n] = coprimePair(2, 9); a = g * m; b = g * n; if (a <= 100 && b <= 100) break; }
  const L = lcm(a, b);
  return { kind: 'num',
    prompt: `SGD(${a}, ${b}) = ${g}. Vad är <b>MGM(${a}, ${b})</b>? Det finns en genväg.`,
    check: (v) => (v === a * b ? `${a} · ${b} = ${a * b} är en gemensam multipel, men den räknar faktorn ${g} två gånger.` : lcmCheck(a, b, L)(v)),
    hints: ['För två positiva heltal gäller alltid: SGD · MGM = a · b.', `${a} · ${b} = ${a * b}.`, `MGM = ${a * b} / ${g}.`],
    solution: `${a * b} / ${g} = ${L}.`,
    why: `${a} · ${b} = ${a * b} = SGD · MGM, så MGM = ${a * b} / ${g} = ${L}. I primtalsfaktorerna tar SGD de minsta exponenterna och MGM de största – tillsammans blir det precis a · b.` };
}
function gLcm3() {
  const [a, b, c] = pick([[4, 6, 10], [6, 8, 9], [6, 10, 15], [8, 12, 18], [4, 6, 9], [10, 12, 15], [3, 4, 10], [5, 6, 8], [6, 9, 15]]);
  const L = lcm(lcm(a, b), c);
  return { kind: 'num',
    prompt: `Tre lampor blinkar samtidigt. De blinkar var ${a}:e, var ${b}:e och var ${c}:e sekund. Efter hur många sekunder blinkar alla tre samtidigt igen?`,
    check(v) { const bad = [a, b, c].find((x) => v % x); if (bad) return `${v} är ingen multipel av ${bad}.`; return v === L || (v === a * b * c ? `${a} · ${b} · ${c} = ${v} fungerar men är inte minst – talen delar faktorer.` : `${v} fungerar – men det finns ett mindre.`); },
    hints: ['Svaret är en multipel av alla tre talen.', `${a} = ${fstr(a)}, ${b} = ${fstr(b)}, ${c} = ${fstr(c)}.`, 'Ta med varje primtal med den största exponenten som finns i något av talen.'],
    solution: `MGM = ${fstr(L)} = ${L}.`, why: `MGM(${a}, ${b}, ${c}) = ${fstr(L)} = ${L}. Produkten ${a} · ${b} · ${c} = ${a * b * c} fungerar också, men den är onödigt stor.` };
}
function gHidden() {
  const BIG = [11, 13, 17, 19, 23, 29, 31, 37]; const [p, q, r] = shuffle(BIG).slice(0, 3); const a = p * r, b = q * r;
  const rows = euclidRows(Math.max(a, b), Math.min(a, b)), frac = Math.random() < 0.5;
  return { kind: 'num',
    prompt: frac ? `Förkorta bråket <b>${a}/${b}</b> så långt det går. Vad blir <b>nämnaren</b>?` : `Bestäm <b>SGD(${a}, ${b})</b>. Det syns inte direkt – men det finns en algoritm.`,
    check(v) {
      if (frac) { if (v === q) return true; if (b % v === 0 && (a * v) % b === 0) return 'Det går att förkorta mer.'; return `${a}/${b} kan inte skrivas med nämnaren ${v}.`; }
      if (a % v === 0 && b % v === 0) return v === r || 'Den går jämnt upp i båda – men det finns en större.'; return `${v} går inte jämnt upp i ${a % v ? a : b}.`;
    },
    hints: [frac ? 'Dela täljare och nämnare med SGD. Använd Euklides algoritm för att hitta den.' : 'Euklides algoritm: dela det större talet med det mindre och fortsätt med resten.', `Första steget: ${rowText(rows[0])}.`, `Alla steg: ${rows.map(rowText).join('; ')}.`],
    solution: frac ? `${a}/${b} = ${p}/${q}.` : `SGD = ${r}.`,
    why: `${rows.map(rowText).join('; ')}. Sista divisorn är SGD = ${r}: ${a} = ${p} · ${r} och ${b} = ${q} · ${r}${frac ? `, så ${a}/${b} = ${p}/${q}` : ''}.` };
}
function gSecond() {
  const g = ri(2, 12), [m, n] = coprimePair(2, 9), a = g * m, b = g * n, L = g * m * n;
  return { kind: 'num',
    prompt: `<b>Utmaning:</b> Två positiva heltal har SGD <b>${g}</b> och MGM <b>${L}</b>. Det ena talet är <b>${a}</b>. Vilket är det andra?`,
    check: (v) => v === b || `SGD(${a}, ${v}) = ${gcd(a, v)} och MGM(${a}, ${v}) = ${lcm(a, v)}.`,
    hints: ['Det finns ett samband mellan SGD, MGM och de två talen.', 'a · b = SGD · MGM.', `${a} · b = ${g} · ${L} = ${g * L}.`],
    solution: `${b}.`,
    why: `b = ${g} · ${L} / ${a} = ${b}. Kontroll: SGD(${a}, ${b}) = ${g} och MGM(${a}, ${b}) = ${L}. Ett annat sätt: ${a} = ${fstr(a)} och ${L} = ${fstr(L)} – b måste ha de primfaktorer som ${a} saknar, och SGD:s faktorer.` };
}

// =========================================================================================
// Station 5: Oändligt många
// =========================================================================================
function gRest() {
  const list = shuffle([2, 3, 5, 7, 11]).slice(0, ri(3, 4)).sort((x, y) => x - y), P = prod(list), p = pick(list);
  return { kind: 'num', min: 0, model: (m) => m.show(list),
    prompt: `Låt N = ${list.join(' · ')} + 1. Vilken <b>rest</b> får du när du delar N med <b>${p}</b>?`,
    check: (v) => v === 1 || (v === 0 ? `${list.join(' · ')} är delbart med ${p} – men N är 1 mer än det.` : `Tänk på att ${list.join(' · ')} = ${p} · ${P / p}.`),
    hints: [`Produkten ${list.join(' · ')} innehåller faktorn ${p}.`, `En multipel av ${p}, plus 1 …`, `N = ${p} · ${P / p} + 1.`],
    solution: 'Resten är 1.', why: `N = ${P} + 1 = ${p} · ${P / p} + 1, så resten blir 1. Samma sak gäller för <b>varje</b> primtal i listan – inget av dem går jämnt upp i N.` };
}
function gListFactor(lv) {
  const list = lv >= 3 ? pick([[2, 3, 5, 7, 11, 13], [2, 3, 5, 7, 11, 13, 17], [3, 5, 7, 11], [2, 5, 11], [2, 3, 7, 13]]) : shuffle([2, 3, 5, 7]).slice(0, ri(2, 3)).sort((x, y) => x - y);
  const P = prod(list), N = P + 1, s = spf(N), prime = s === N, others = primesUpTo(60).filter((p) => !list.includes(p)).slice(0, 5);
  return { kind: 'num', prime: true, model: (m) => m.show(list),
    prompt: `Anta att {${list.join(', ')}} vore <b>alla</b> primtal. Bilda N = ${list.join(' · ')} + 1. Vilket är det minsta primtal som går jämnt upp i N? Är N ett primtal: tryck <b>Det är ett primtal</b>.`,
    check(v) {
      if (v === 'prime') return prime || `N = ${nf(N)} är inget primtal.`;
      if (list.includes(v)) return `${v} finns i listan – och ger därför resten 1.`;
      if (prime) return v === N || `${nf(N)} / ${v} = ${dec(N / v)} – det går inte jämnt ut.`;
      if (v === s) return true; if (N % v === 0) return isPrime(v) ? 'Den går jämnt upp – men det finns ett mindre primtal.' : `${v} är inget primtal.`;
      return `${nf(N)} / ${v} = ${dec(N / v)} – det går inte jämnt ut.`;
    },
    hints: [`Räkna först ut N: ${list.join(' · ')} = ${nf(P)}, så N = ${nf(N)}.`, `Inget primtal i listan går jämnt upp i N. Testa de andra: ${others.join(', ')} …`, prime ? `Testa alla primtal upp till √${nf(N)} ≈ ${dec(Math.sqrt(N))}.` : `Testa ${s}: ${nf(N)} / ${s} = ?`],
    solution: prime ? `${nf(N)} är ett primtal.` : `${nf(N)} = ${s} · ${nf(N / s)}.`,
    why: `N = ${nf(N)}${prime ? ' är själv ett primtal' : ` = ${fstr(N)}`}. ${prime ? 'Det' : `Primtalen ${factor(N).map(([p]) => nf(p)).join(' och ')}`} fanns inte i listan – listan kunde alltså inte vara alla primtal.` };
}
const PROOF_MC = [
  { lv: 2, q: 'Varför kan inget primtal p i listan gå jämnt upp i N = p<sub>1</sub> · p<sub>2</sub> · … · p<sub>k</sub> + 1?',
    o: ['Varje p i listan går upp i produkten, så N ger resten 1 vid division med p.', { t: 'Därför att N är udda.', miss: 'Det förklarar bara varför 2 inte går upp.' }, { t: 'Därför att N är ett primtal.', miss: 'Det behöver N inte vara: 2 · 3 · 5 · 7 · 11 · 13 + 1 = 30 031 = 59 · 509.' }, { t: 'Därför att N är större än alla p.', miss: 'Större tal kan ändå vara delbara: 10 är större än 5 och delbart med 5.' }],
    h: ['Vad händer med en multipel av p när du lägger till 1?', 'p · (något) + 1 delat med p …'], why: 'Varje p<sub>i</sub> går upp i produkten. Produkten + 1 ger därför resten 1 – för alla p<sub>i</sub> samtidigt.' },
  { lv: 2, q: 'Vad är det som beviset först <b>antar</b> – och sedan visar är omöjligt?',
    o: ['Att det finns ett ändligt antal primtal, så att listan är komplett.', { t: 'Att N är ett primtal.', miss: 'N kan vara sammansatt – beviset fungerar ändå.' }, { t: 'Att 1 är ett primtal.', miss: '1 räknas inte som primtal, och beviset behöver det inte.' }, { t: 'Att alla udda tal är primtal.', miss: '9 är udda men inget primtal – och beviset använder inte det.' }],
    h: ['Det här är ett motsägelsebevis: man antar motsatsen till det man vill visa.', 'Vad vill beviset visa? Vad är motsatsen?'], why: 'Beviset antar motsatsen till påståendet: att det bara finns ändligt många primtal. Då kan de skrivas i en lista – och N visar att listan saknar något. Antagandet var fel.' },
  { lv: 3, q: '2 · 3 · 5 · 7 · 11 · 13 + 1 = 30 031 = 59 · 509. Förstör det Euklides bevis?',
    o: ['Nej – 59 och 509 är primtal som inte fanns i listan.', { t: 'Ja – beviset kräver att N är ett primtal.', miss: 'Beviset kräver bara att N har någon primfaktor. Den kan aldrig finnas i listan.' }, { t: 'Ja – det visar att primtalen tar slut vid 13.', miss: '17, 19, 23 … är också primtal.' }, { t: 'Nej, för 30 031 är ändå ett primtal.', miss: '59 · 509 = 30 031, så det är inget primtal.' }],
    h: ['Vad påstår beviset om N – att N är ett primtal, eller något annat?', 'Kan 59 eller 509 finnas i listan {2, 3, 5, 7, 11, 13}?'], why: 'Ett vanligt missförstånd är att "produkten + 1 alltid är ett primtal". Det är fel – men beviset behöver det inte. N:s primfaktorer kan inte finnas i listan, så det finns alltid fler primtal.' },
  { lv: 3, q: 'Vilket påstående har Euklides bevis visat?',
    o: ['Det finns oändligt många primtal.', { t: 'Varje tal av formen p<sub>1</sub> · … · p<sub>k</sub> + 1 är ett primtal.', miss: '30 031 = 59 · 509 är ett motexempel.' }, { t: 'Det finns alltid ett primtal mellan n och 2n (för n ≥ 2).', miss: 'Det stämmer faktiskt, men det är ett annat och svårare bevis.' }, { t: 'Primtalen blir glesare ju längre ut man kommer.', miss: 'Det stämmer i genomsnitt, men det är inte vad det här beviset visar.' }],
    h: ['Vad var antagandet som ledde till en motsägelse?', 'Om antagandet "ändligt många" är fel …'], why: 'Antagandet "det finns ändligt många primtal" ledde till en motsägelse. Alltså finns det oändligt många.' },
];
function gProofMC(lv) { return mc(pick(PROOF_MC.filter((x) => (lv >= 3 ? x.lv >= 2 : x.lv === 2)))); }
function gEulerPoly() {
  return { kind: 'num', min: 0,
    prompt: '<b>Utmaning:</b> Formeln n² + n + 41 ger primtal för n = 0, 1, 2, 3 … (41, 43, 47, 53 …). Gäller det alltid? Hitta ett n mellan 0 och 100 där värdet <b>inte</b> är ett primtal.',
    check(v) { if (v > 100) return 'Välj ett n mellan 0 och 100.'; const val = v * v + v + 41; return !isPrime(val) || `${v}² + ${v} + 41 = ${nf(val)} – det är ett primtal. Leta vidare!`; },
    hints: ['Det räcker med ett enda motexempel.', 'Vad händer om n² + n blir en multipel av 41?', 'Prova n = 41: då har alla tre termerna faktorn 41.'],
    solution: 'n = 40 ger 40 · 41 + 41 = 41 · 41 = 1681.',
    why: 'Ett enda motexempel räcker för att visa att något inte alltid gäller. Smarta val: n = 40 ger 40 · 41 + 41 = 41², och n = 41 ger 41 · 43. Formeln ger primtal för alla n från 0 till 39 – så att testa några få fall bevisar ingenting.' };
}
function gRun(lv) {
  const k = lv >= 4 ? pick([5, 6, 7]) : pick([4, 5]); let small = 4; while (![...Array(k).keys()].every((i) => isComposite(small + i))) small++;
  const fct = [...Array(k + 1).keys()].reduce((s, i) => s * (i + 1), 1);
  return { kind: 'num',
    prompt: `<b>Utmaning:</b> Hitta <b>${k} sammansatta tal i rad</b> (inga primtal emellan). Skriv det första av dem.`,
    check(v) { for (let i = 0; i < k; i++) { const x = v + i; if (!isComposite(x)) return isPrime(x) ? `${nf(x)} är ett primtal.` : `${x} är varken primtal eller sammansatt.`; } return true; },
    hints: ['Jämna tal större än 2 är sammansatta. Kan du hitta udda tal emellan som också är det?', 'Leta efter två primtal som ligger långt ifrån varandra – eller bygg talen så att det första är delbart med 2, nästa med 3, nästa med 4 …', `Tänk på ${k + 1}! = ${[...Array(k + 1).keys()].map((i) => i + 1).join(' · ')} = ${nf(fct)}. Är ${nf(fct)} + 2 delbart med 2? ${nf(fct)} + 3 med 3?`],
    solution: `Till exempel ${small}–${small + k - 1}.`,
    why: `Det minsta svaret är ${small}–${small + k - 1}. En väg som alltid fungerar: ${nf(fct)} + 2, ${nf(fct)} + 3, …, ${nf(fct)} + ${k + 1}, där ${nf(fct)} + j är delbart med j. På samma sätt kan man bygga hur långa luckor som helst mellan primtalen.` };
}
function gPrimeCount() {
  const M = pick([30, 50, 100]), list = primesUpTo(M);
  const dec10 = []; for (let t = 0; t < M; t += 10) dec10.push(list.filter((p) => p >= t && p < t + 10).length);
  return { kind: 'num', model: (m) => m.idle(),
    prompt: `Hur många primtal finns det som är mindre än <b>${M}</b>?`,
    check: (v) => v === list.length || (v === list.length + 1 ? 'Räknade du med 1? 1 är inget primtal.' : v > list.length ? 'För många – några av dem är sammansatta.' : 'För få – har du glömt 2, eller något primtal i ett tiotal?'),
    hints: ['Använd sållet: stryk multiplerna av 2, 3, 5 och 7.', 'Kom ihåg att 2 är ett primtal men inte 1.', `Tiotal för tiotal: ${dec10.join(', ')} …`],
    solution: `${list.length}.`, why: `Primtalen under ${M}: ${list.join(', ')} – ${list.length} stycken.` };
}

// =========================================================================================
// The stations
// =========================================================================================
const LEARN = {
  sall: 'avgöra om ett tal är ett primtal, använda Eratosthenes såll och förklara varför det räcker att testa upp till √N (MA.7-9.1.1, MA.7-9.2.4).',
  trad: 'dela upp tal i primtalsfaktorer, skriva dem i potensform och använda dem för kvadrater och antal delare (MA.7-9.1.1, MA.7-9.1.4).',
  siffra: 'använda delbarhetsreglerna, förklara varför de fungerar och hitta motexempel (MA.7-9.1.1, MA.7-9.6.1).',
  rekt: 'hitta SGD och MGM med faktorer eller Euklides algoritm och lösa problem med dem (MA.7-9.1.4, MA.7-9.6.1).',
  bevis: 'följa och förklara Euklides bevis för att primtalen aldrig tar slut, och hitta motexempel (MA.7-9.2.4, MA.7-9.6.1).',
  quiz: 'kombinera primtal, delbarhet, SGD och MGM i blandade problem (MA.7-9.1.1, MA.7-9.6.1).',
};
let M = {};
const G = game({ id: 'primtalsjakten', stations: [
  { id: 'sall', max: 7, start: () => round({ sid: 'sall', model: M.sall, learned: LEARN.sall,
    gens: { 1: [gPrimeChips, gSpf, () => mc(SIEVE_MC[0])], 2: [gFirstNew, gCountNew, gSpf], 3: [gSieveLimit, gCountNew, () => mc(SIEVE_MC[1])], 4: [gSpf, () => mc(pick(SIEVE_MC.slice(1)))] },
    explore: { text: 'Rutnätet visar talen 1–100. Tryck på <b>2</b>: alla multipler av 2 utom 2 själv stryks. Fortsätt med 3, 5 och 7 – och prova sedan 11. Det som blir kvar är primtalen.',
      q: 'Du har sållat med 2, 3 och 5. Nu sållar du med 7. Vilket är det första tal som stryks <b>för första gången</b>?', options: ['49', '14', '21', '77'],
      why: '7 · 2, 7 · 3, 7 · 4, 7 · 5 och 7 · 6 har redan en mindre faktor och är strukna. Det första nya är 7 · 7 = 49. Testa själv i rutnätet!' } }) },
  { id: 'trad', max: 7, start: () => round({ sid: 'trad', model: M.trad, learned: LEARN.trad,
    gens: { 1: [gTreeLive, gFactChoice], 2: [gFactValue, gFactChoice, gTreeLive], 3: [(lv) => gPowerFill(lv, false), gFactValue, gTreeLive], 4: [gDivCount, gMinWithK, (lv) => gPowerFill(lv, true)] },
    explore: { text: 'Tryck på ett tal i trädet och välj vad du delar med. Ett primtal (dubbel ring) går inte att dela mer. Välj samma tal igen och dela på ett annat sätt.',
      q: 'Anna delar 360 som 36 · 10 och Bilal som 2 · 180. Vad händer när båda har delat klart?', options: ['De får exakt samma primtal', 'De får olika primtal', 'Bilal får fler tvåor än Anna'],
      why: 'Varje heltal större än 1 kan skrivas som en produkt av primtal på bara ett sätt, om man bortser från ordningen: 360 = 2³ · 3² · 5. Pröva båda vägarna i trädet!' } }) },
  { id: 'siffra', max: 7, start: () => round({ sid: 'siffra', model: M.siffra, learned: LEARN.siffra,
    gens: { 1: [gDivChips, gMissingDigit], 2: [gMissingDigit, gDivChips], 3: [gMissingDigit, gDivPick], 4: [gMissingDigit, () => mc(pick(ALWAYS))] },
    explore: { text: 'Ändra siffrorna med ▲ och ▼. Maskinen visar vilka tal som går jämnt upp. Tryck på en regel (÷3, ÷4, ÷11 …) för att se <b>varför</b> den fungerar.',
      q: 'Du byter plats på två siffror i ett tal, till exempel 4725 → 7425. Kan svaret på frågan "delbart med 9?" ändras?', options: ['Nej, aldrig', 'Ja, ibland', 'Bara om talet är jämnt'],
      why: 'Delbarhet med 9 beror bara på siffersumman, och den ändras inte när siffrorna byter plats. För 4 kan svaret däremot ändras – testa i maskinen!' } }) },
  { id: 'rekt', max: 7, start: () => round({ sid: 'rekt', model: M.rekt, learned: LEARN.rekt,
    gens: { 1: [gGcdCtx, gLcmCtx], 2: [gGcdFact, gLcmFact, gGcdCtx], 3: [gEuclid, gRelation, gLcm3], 4: [gHidden, gSecond, gEuclid] },
    explore: { text: '<b>Kakel:</b> välj plattans storlek – går den jämnt ut åt båda hållen? <b>Euklides:</b> klipp bort så stora kvadrater som möjligt, om och om igen. <b>MGM:</b> se var två rytmer möts. Ändra a och b med reglagen.',
      q: 'Ett golv är 12 × 18. Vilken är den största kvadratiska platta som går jämnt ut åt båda hållen?', options: ['6 × 6', '3 × 3', '9 × 9', '2 × 2'],
      why: 'Plattans sida måste gå jämnt upp i både 12 och 18. Den största gemensamma delaren är SGD(12, 18) = 6. (9 går inte upp i 12.)' } }) },
  { id: 'bevis', max: 7, start: () => round({ sid: 'bevis', model: M.bevis, learned: LEARN.bevis,
    gens: { 1: [gRest, gListFactor], 2: [gListFactor, gProofMC, gPrimeCount], 3: [gProofMC, gEulerPoly, gRun], 4: [gEulerPoly, gRun, gListFactor] },
    explore: { text: 'Låtsas att du känner till <b>alla</b> primtal – välj dem i modellen. Den multiplicerar ihop dem och lägger till 1. Titta på vad som händer med det nya talet.',
      q: '2 · 3 · 5 · 7 · 11 · 13 + 1 = 30 031. Är det ett primtal?', options: ['Inte säkert – det måste kontrolleras', 'Ja, så blir det alltid', 'Nej, det blir aldrig ett primtal'],
      why: '30 031 = 59 · 509 – inget primtal. Men 59 och 509 fanns inte i listan, och det är just det beviset bygger på. Välj 2, 3, 5, 7, 11 och 13 i modellen och se.' } }) },
  { id: 'quiz', max: 9, start: () => round({ sid: 'quiz', n: 8, learned: LEARN.quiz,
    gens: { 1: [gSpf, gFactValue, gGcdCtx, gRest], 2: [gSpf, gFactValue, gFactChoice, gMissingDigit, gDivChips, gGcdCtx, gLcmCtx, gListFactor, gProofMC, gPrimeCount],
      3: [gSieveLimit, (lv) => gPowerFill(lv, false), gMissingDigit, gDivPick, gEuclid, gRelation, gLcm3, gEulerPoly, gProofMC, () => mc(SIEVE_MC[2])],
      4: [gSpf, gDivCount, gMinWithK, gMissingDigit, () => mc(pick(ALWAYS)), gHidden, gSecond, gRun, () => mc(SIEVE_MC[1])] } }) },
] });
M = { sall: SieveModel($('sall-model')), trad: TreeModel($('trad-model')), siffra: DigitModel($('siffra-model')), rekt: RectModel($('rekt-model')), bevis: ProofModel($('bevis-model')) };
showReach();
