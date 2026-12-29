(() => {
'use strict';
const { THEMES, WORDS, clips } = window.Knas;
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const main = $('#main'), body = document.body, cast = $('#cast');
const wait = ms => new Promise(r => setTimeout(r, ms));
const rnd = n => Math.floor(Math.random() * n), any = a => a[rnd(a.length)];
const mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const RAIN = ['#ff5d6c', '#ff9f45', '#ffd93b', '#5fd383', '#5ab4ff', '#7a7df0', '#c07bf0'];

/* ---------- what is remembered, on this device only ---------- */
const KEY = 'knas1';
// w: how well each word sits (0-5); band: stripes on the rainbow; st: stickers {e, w, holo, p, x, y, s}
let save = { w: {}, band: 0, parties: 0, st: [] };
try { save = Object.assign(save, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch { }
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { } };
const known = w => save.w[w.id] !== undefined;
const score = (w, ok) => { save.w[w.id] = Math.max(1, Math.min(5, (save.w[w.id] || 1) + (ok ? 1 : -1))); keep(); };

/* ---------- sound ---------- */
let AC = null, playing = [], speech = 0;
const buf = {};
const load = id => buf[id] ||= fetch('a/' + id + '.mp3').then(r => { if (!r.ok) throw r.status; return r.arrayBuffer(); }).then(b => AC.decodeAudioData(b)).catch(() => { delete buf[id]; return null; });
const hush = () => { speech++; playing.forEach(s => { try { s.stop(); } catch { } }); playing = []; delete body.dataset.talk; };
const langOf = id => /^(p|t)_|_(sv|ss|si)$/.test(id) ? 'sv' : 'en';
// Says clips one after another. A clip is an id, or [id, speed, who speaks]. True if nothing interrupted it.
async function say(...list) {
  hush(); const my = speech;
  if (!AC) return true;
  list.forEach(x => load([].concat(x)[0]));
  for (const x of list) {
    const [id, rate = 1, who] = [].concat(x), b = await load(id);
    if (my !== speech) return false;
    if (!b) continue;
    const s = AC.createBufferSource(); s.buffer = b; s.playbackRate.value = rate; s.connect(AC.destination); s.start(); playing.push(s);
    body.dataset.talk = who || langOf(id);
    await wait(b.duration * 1000 / rate + 90);
    if (my !== speech) return false;
    delete body.dataset.talk;
  }
  return true;
}
function tone(f, at, d, type = 'sine', v = .13, to) {
  if (!AC) return;
  const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime + at;
  o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(AC.destination); o.start(t); o.stop(t + d);
}
const fx = {
  pop: () => tone(300, 0, .12, 'sine', .25, 900),
  yes: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .08, .25, 'triangle')),
  no: () => tone(260, 0, .3, 'triangle', .13, 150),
  toot: () => { for (let i = 0; i < 9; i++) tone(120 - i * 6 + rnd(24), i * .045, .06, 'sawtooth', .1); },
  boing: () => { tone(160, 0, .22, 'triangle', .22, 620); tone(620, .2, .3, 'triangle', .14, 200); },
  win: () => [523, 659, 784, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * .12, .35, 'triangle')),
};

/* ---------- drawings ---------- */
const eyes = (x1, x2, y, r) => [x1, x2].map(x => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${x + r * .12}" cy="${y + r * .1}" r="${r * .62}" fill="#2a1038"/><circle cx="${x + r * .38}" cy="${y - r * .28}" r="${r * .22}" fill="#fff"/>`).join('');
const ladyHead = `<path d="M70 42Q58 12 38 14M130 42Q142 12 162 14" stroke="#3a1230" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="37" cy="14" r="10" fill="#ff5fa2"/><circle cx="163" cy="14" r="10" fill="#ff5fa2"/>
<ellipse cx="100" cy="84" rx="62" ry="54" fill="#3a1230"/>${eyes(76, 124, 76, 21)}<circle cx="56" cy="104" r="9" fill="#ff7aa8" opacity=".8"/><circle cx="144" cy="104" r="9" fill="#ff7aa8" opacity=".8"/>
<path class="mouth-c" d="M82 106Q100 124 118 106" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"/><g class="mouth-o"><ellipse cx="100" cy="114" rx="15" ry="13" fill="#ff5f7f"/><ellipse cx="100" cy="120" rx="8" ry="5" fill="#ffb1c4"/></g>`;
const lady = (c = '#ef3f45') => `<svg class="pr" viewBox="0 0 200 210"><path d="M34 150L14 140M36 172L14 176M166 150L186 140M164 172L186 176M78 200V208M122 200V208" stroke="#3a1230" stroke-width="8" stroke-linecap="round"/><ellipse cx="100" cy="150" rx="72" ry="54" fill="${c}"/><path d="M100 110V204" stroke="#3a1230" stroke-width="5"/>${[[62, 148, 12], [82, 180, 10], [138, 148, 12], [118, 180, 10], [46, 172, 7], [154, 172, 7]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#3a1230"/>`).join('')}${ladyHead}</svg>`;
let uniColour = '#fff';
const unicorn = () => `<svg class="tw" viewBox="0 0 220 210" style="--u:${uniColour}">
${['#ff5d6c', '#ffb045', '#5fd383', '#5ab4ff', '#c07bf0'].map((c, i) => `<path d="M168 ${134 + i * 4}Q${212 - i * 5} ${112 + i * 12} ${204 - i * 7} ${186 - i * 3}" stroke="${c}" stroke-width="10" fill="none" stroke-linecap="round"/>`).join('')}
<g fill="var(--u)" stroke="#d9c4ec" stroke-width="3"><rect x="92" y="158" width="20" height="42" rx="9"/><rect x="146" y="158" width="20" height="42" rx="9"/><ellipse cx="130" cy="146" rx="50" ry="35"/><rect x="108" y="162" width="20" height="42" rx="9"/><rect x="128" y="162" width="20" height="42" rx="9"/></g>
<g fill="#ff8fc4"><rect x="108" y="194" width="20" height="11" rx="5"/><rect x="128" y="194" width="20" height="11" rx="5"/></g>
<path d="M118 34L132 8L138 42Z" fill="var(--u)" stroke="#d9c4ec" stroke-width="3"/><path d="M123 34L131 18L134 38Z" fill="#ffb9d9"/>
<ellipse cx="90" cy="82" rx="56" ry="50" fill="var(--u)" stroke="#d9c4ec" stroke-width="3"/>
${['#ff5d6c', '#ffb045', '#ffd93b', '#5fd383', '#5ab4ff', '#c07bf0'].map((c, i) => `<circle cx="${100 + i * 10 - (i > 3 ? (i - 3) * 9 : 0)}" cy="${34 + i * 17}" r="${17 - i * .6}" fill="${c}"/>`).join('')}
<path d="M66 40L72 -12L94 34Z" fill="#ffd24a" stroke="#eda92a" stroke-width="3" stroke-linejoin="round"/><path d="M69 22L86 16M71 6L79 3" stroke="#eda92a" stroke-width="4"/>
<circle cx="88" cy="38" r="13" fill="#ff8fc4"/>
<ellipse cx="74" cy="108" rx="38" ry="25" fill="#ffd9ea"/><circle cx="62" cy="100" r="3.6" fill="#c0679a"/><circle cx="84" cy="100" r="3.6" fill="#c0679a"/>
${eyes(56, 100, 74, 15)}<path d="M42 62L34 56M46 58L41 49M112 60L120 53M108 57L113 48" stroke="#2a1038" stroke-width="4" stroke-linecap="round"/><circle cx="36" cy="92" r="8" fill="#ff9cc6" opacity=".7"/><circle cx="118" cy="94" r="8" fill="#ff9cc6" opacity=".7"/>
<path class="mouth-c" d="M60 114Q74 126 88 114" stroke="#c0457f" stroke-width="5" fill="none" stroke-linecap="round"/><g class="mouth-o"><ellipse cx="74" cy="117" rx="15" ry="12" fill="#c0345f"/><ellipse cx="74" cy="123" rx="8" ry="5" fill="#ff9ab8"/></g></svg>`;
const splat = c => `<svg viewBox="0 0 100 100"><path d="M50 6C62 4 62 18 72 17S92 20 88 34S98 50 92 60S86 72 84 82S66 86 58 92S42 98 36 88S18 90 16 76S4 62 10 50S6 30 20 26S36 8 50 6Z" fill="${c}" stroke="#5b3a78" stroke-opacity=".35" stroke-width="2.5"/>${eyes(38, 62, 46, 9)}<path d="M38 64Q50 76 62 64" stroke="#2a1038" stroke-width="4" fill="none" stroke-linecap="round"/></svg>`;
const parts = s => window.Intl && Intl.Segmenter ? [...new Intl.Segmenter().segment(s)].map(x => x.segment) : [s];
function pic(w) {
  if (w.theme === 'farg') return `<span class="pic">${splat(w.pic)}</span>`;
  if (w.theme === 'rakna') { const n = +w.pic, c = n < 3 ? n : n < 5 ? 2 : 3; return `<span class="pic"><span class="cnt" style="--n:${c};--f:${[0, .8, .5, .46, .46, .36, .36, .34, .34][n]}em">${'<span>🐞</span>'.repeat(n)}</span><span class="dig">${n}</span></span>`; }
  const p = parts(w.pic);
  return `<span class="pic ${p.length > 1 ? 'two' : ''}">${p.map(x => `<span>${x}</span>`).join('')}</span>`;
}
const arc = (n, fresh, cls = '') => `<svg class="arc ${cls}" viewBox="0 0 400 210">${RAIN.map((c, i) => { const r = 190 - i * 10, on = i < n; return `<path class="${on ? '' : 'off'} ${fresh && i === n - 1 ? 'new' : ''}" d="M${200 - r} 205A${r} ${r} 0 0 1 ${200 + r} 205" ${on ? `stroke="${c}"` : ''}/>`; }).join('')}</svg>`;
function confetti(n = 24, set = ['🌈', '⭐', '💖', '🐞', '🌸', '🦋']) {
  for (let i = 0; i < n; i++) { const e = document.createElement('span'); e.className = 'conf'; e.textContent = any(set); e.style.cssText = `left:${rnd(98)}vw;--d:${2.4 + Math.random() * 2}s;--w:${Math.random() * 1.2}s`; body.append(e); setTimeout(() => e.remove(), 6000); }
}

/* ---------- screens ---------- */
let scene = 0, again = {};
function screen(html, o = {}) {
  hush(); scene++; again = o.again || {};
  $$('.top,.next,.tools,.tray,.page,.gallop').forEach(e => { if (!main.contains(e)) e.remove(); });
  main.innerHTML = html; cast.hidden = !o.cast; body.classList.toggle('nocast', !o.cast);
  $('#cp').innerHTML = lady(); $('#ct').innerHTML = unicorn(); $('#ct').style.visibility = o.solo ? 'hidden' : '';
  return scene;
}
$('#cp').onclick = () => { fx.boing(); if (again.sv) say(...again.sv); };
$('#ct').onclick = () => { fx.boing(); if (again.en) say(...again.en); };
// Resolves with the element that was tapped. If the screen is left, it never does.
const tapped = els => new Promise(r => els.forEach(e => { e.onclick = () => r(e); }));
function top(html) { const d = document.createElement('div'); d.className = 'top'; d.innerHTML = html; body.append(d); return d; }
function nextButton() { const b = document.createElement('button'); b.className = 'next'; b.textContent = '➜'; b.setAttribute('aria-label', 'Vidare'); body.append(b); return tapped([b]).then(() => { b.remove(); fx.pop(); }); }

function start() {
  screen(`<h1>Knasengelska</h1><div class="duo">${lady()}${unicorn()}</div><button class="next play" aria-label="Spela">▶</button>`);
  $('.play').onclick = async () => {
    AC ||= new (window.AudioContext || window.webkitAudioContext)(); AC.resume();
    if (!matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches && matchMedia('(pointer: coarse)').matches) document.documentElement.requestFullscreen?.().catch(() => { });
    fx.yes(); $('.play').hidden = true; const my = scene;
    if (await say('p_start', 'u_hi') && my === scene) home();
  };
}

const PLACE = [[33, 19], [67, 19], [17, 37], [83, 37], [37, 42], [63, 42], [15, 59], [85, 59], [35, 65], [65, 65], [30, 85], [70, 85]];
const seen = () => Object.values(WORDS).filter(known);
const loose = () => save.st.filter(s => s.p === undefined).length;
function home() {
  screen(`${arc(save.band)}<div class="lady"><div class="head"><svg class="pr" viewBox="0 0 200 140">${ladyHead}</svg></div><div class="wings"></div>${THEMES.map((t, i) => {
    const m = t.items.reduce((n, w) => n + Math.min(3, save.w[w.id] || 0), 0) / (t.items.length * 3);
    return `<button class="spot ${m >= 1 ? 'gold' : ''}" data-t="${i}" aria-label="${t.sv}" style="left:${PLACE[i][0]}%;top:${PLACE[i][1]}%;--m:${m * 100}%"><span>${t.icon}</span></button>`; }).join('')}</div>`);
  const t = top(`<div style="display:flex;gap:12px;align-items:center"><button class="rb" id="bBook" aria-label="Klistermärkesbok">📖${loose() ? `<b>${loose()}</b>` : ''}</button><button class="rb sm" id="bPar" aria-label="För vuxna, håll inne"><i class="hold"></i>⚙️</button></div><button class="rb ${seen().length < 8 ? 'lock' : ''}" id="bMix" aria-label="Blandat">🎁</button>`);
  $('#bBook', t).onclick = () => { fx.pop(); book(); };
  $('#bMix', t).onclick = () => { if (seen().length < 8) { fx.no(); say('p_gift'); } else { fx.pop(); round(null); } };
  const g = $('#bPar', t); let h;
  g.onpointerdown = () => { g.classList.add('holding'); h = setTimeout(parents, 1600); };
  g.onpointerup = g.onpointerleave = g.onpointercancel = () => { clearTimeout(h); g.classList.remove('holding'); };
  $$('.spot').forEach(b => b.onclick = async () => {
    const th = THEMES[b.dataset.t], my = scene; any([fx.boing, fx.toot, fx.pop])();
    $$('.spot').forEach(x => x.onclick = null);
    await wait(250); if (my !== scene) return;
    await say('t_' + th.id); if (my === scene) round(th);
  });
  say(any(['p_home1', 'p_home2']));
}

/* ---------- a round: new words first, then games, then a sticker ---------- */
let toldWho = false;
async function round(theme) {
  const pool = theme ? theme.items : seen();
  const words = mix(pool).sort((a, b) => (save.w[a.id] || 0) - (save.w[b.id] || 0)).slice(0, 4);
  const fresh = words.filter(w => !known(w));
  const games = [], order = mix([...words, ...mix(words).slice(0, 2)]);
  let last = '';
  for (const w of order) {
    let can = ['find', 'bubbles', 'who'];
    if (w.theme !== 'hej') can.push('right');
    if (w.feed) can.push('feed', 'feed');
    can = can.filter(m => m !== last); last = any(can); games.push([last, w]);
  }
  const steps = [...fresh.map(w => ['card', w]), ...games];
  for (let i = 0; i < steps.length; i++) {
    const [mode, w] = steps[i];
    const others = mix((theme ? theme.items : pool.filter(x => x.theme === w.theme).length > 3 ? pool.filter(x => x.theme === w.theme) : WORDS[w.id] && THEMES.find(t => t.id === w.theme).items).filter(x => x !== w));
    const bar = () => { const t = top(`<button class="rb" aria-label="Hem">🏠</button><div class="dots">${steps.map((_, k) => `<i class="${k < i ? 'on' : ''}" style="--c:${RAIN[k % 7]}"></i>`).join('')}</div><span style="width:clamp(54px,11vh,88px)"></span>`); $('button', t).onclick = () => { fx.pop(); home(); }; };
    const ok = await MODES[mode](w, others, bar);
    if (mode === 'card') { save.w[w.id] ??= 1; keep(); } else score(w, ok);
  }
  reward(words);
}
async function cheer() { fx.yes(); return say('u_c' + (1 + rnd(6))); }

const MODES = {
  async card(w, others, bar) {
    const my = screen(`<button class="card lg">${pic(w)}</button><div class="wd">${w.en}<small>${w.sv}</small></div>`, { cast: 1, again: { sv: [w.id + '_sv'], en: [w.id + '_en'] } }); bar();
    const c = $('.card');
    c.onclick = () => { fx.boing(); say(w.id + '_en'); };
    await wait(350); if (my !== scene) return new Promise(() => { });
    await say(w.id + '_sv', w.id + '_en', 'p_say' + (1 + rnd(6)));
    if (my !== scene) return new Promise(() => { });
    await wait(1900); if (my !== scene) return new Promise(() => { });
    await say(w.id + '_en', 'p_tap'); if (my !== scene) return new Promise(() => { });
    c.insertAdjacentHTML('beforeend', '<span class="finger">👆</span>');
    let first = true, n = rnd(4);
    const silly = async () => {
      any([fx.boing, fx.toot])(); c.className = 'card lg'; void c.offsetWidth;
      if (w.phrase) { c.innerHTML = `<span class="actor"><span class="pic">${w.prop}</span></span><span class="speech">${pic(w)}</span>`; }
      else { c.innerHTML = pic(w) + `<span class="prop">${w.prop}</span>`; c.classList.add('k' + (n++ % 4)); }
      await say(w.id + '_ss', w.id + '_se');
    };
    return new Promise(r => { c.onclick = async () => { const f = first; first = false; const p = silly(); if (f) { await Promise.race([p, wait(3500)]); if (my === scene) nextButton().then(() => r(true)); } }; });
  },

  async find(w, others, bar) {
    const opts = mix([w, ...others.slice(0, 2)]), ask = w.phrase ? [w.id + '_en'] : [w.id + '_q'];
    const my = screen(`<div class="row">${opts.map(o => `<button class="card pickb" data-w="${o.id}">${pic(o)}</button>`).join('')}</div>`, { cast: 1, again: { sv: ['p_find1'], en: ask } }); bar();
    say(any(['p_find1', 'p_find2']), ...ask);
    return choose(w, $$('.pickb'), my, ask);
  },

  async bubbles(w, others, bar) {
    const opts = mix([w, ...others.slice(0, 4)]), at = innerWidth > innerHeight ? [[15, 32], [36, 68], [52, 24], [68, 70], [86, 32]] : [[26, 18], [73, 26], [28, 53], [73, 62], [32, 87]];
    const my = screen(`<div class="sea">${opts.map((o, i) => `<button class="bub" data-w="${o.id}" style="left:${at[i][0]}%;top:${at[i][1]}%;--d:${1.6 + Math.random() * 1.4}s">${pic(o)}</button>`).join('')}</div>`, { cast: 1, again: { sv: ['p_pop'], en: [w.id + '_en'] } }); bar();
    say('p_pop', w.id + '_en');
    return choose(w, $$('.bub'), my, [w.id + '_en'], async b => { fx.pop(); $$('.bub').forEach((x, i) => setTimeout(() => { x.classList.add('gone'); fx.pop(); }, x === b ? 0 : 500 + i * 130)); });
  },

  // Prickan guesses, often wrongly. Is she right?
  async right(w, others, bar) {
    const truth = Math.random() < .4, g = truth ? w : others[0];
    const told = ['p_think', [g.id + '_en', 1.28, 'sv'], 'p_right'];
    const my = screen(`<div class="card" style="--p:var(--pick)">${pic(w)}</div><div class="row"><button class="rb yn y" data-a="1" aria-label="Ja">👍</button><button class="rb yn n" data-a="0" aria-label="Nej">👎</button></div>`, { cast: 1, again: { sv: told, en: [g.id + '_en'] } }); bar();
    say(...told);
    const b = await tapped($$('.yn')), ok = !!+b.dataset.a === truth;
    $$('.yn').forEach(x => x.onclick = null);
    if (ok) { fx.yes(); if (!truth) $('.card').classList.add('pickb', 'yes'); } else fx.no();
    await say(ok ? (truth ? 'p_rightme' : 'p_wrongme') : truth ? 'p_wasright' : 'p_look', w.id + '_en', ...(ok ? ['u_c' + (1 + rnd(6))] : []));
    return my === scene ? ok : new Promise(() => { });
  },

  // Three little ladybirds each say something in English. Who says the right thing?
  async who(w, others, bar) {
    const opts = mix([w, ...others.slice(0, 2)]), rates = mix([1, 1.16, 1.34]), cols = ['#ff7ab8', '#ffb02e', '#8f6cf0'];
    const ask = [w.phrase ? w.id + '_si' : w.id + '_sv', w.phrase ? 'p_whosit' : 'p_who', ...(toldWho ? [] : ['p_whook'])]; toldWho = true;
    const my = screen(`<div class="card" style="--p:min(20vh,26vw)">${pic(w)}</div><div class="row">${opts.map((o, i) => `<div class="kid" data-w="${o.id}"><button class="hear" aria-label="Lyssna">${lady(cols[i]).replace('class="pr"', 'class="pk"')}</button></div>`).join('')}</div>`, { cast: 1, again: { sv: ask } }); bar();
    say(...ask);
    let ok = true;
    return new Promise(r => $$('.kid').forEach((k, i) => $('.hear', k).onclick = async () => {
      $$('.kid .ok').forEach(x => x.remove()); $$('.kid').forEach(x => x.classList.remove('sing')); k.classList.add('sing');
      if (!k.classList.contains('no')) {
        k.insertAdjacentHTML('beforeend', '<button class="ok" aria-label="Den här">✓</button>');
        $('.ok', k).onclick = async () => {
          $$('.kid').forEach(x => x.classList.remove('sing')); $('.ok', k).remove();
          if (opts[i] === w) { $$('.hear').forEach(x => x.onclick = null); k.classList.add('sing'); await cheer(); await say(w.id + '_en'); if (my === scene) r(ok); }
          else { ok = false; k.classList.add('no'); fx.no(); say('p_that', opts[i].id + '_sv', 'p_again'); }
        };
      }
      await say([opts[i].id + '_en', rates[i], 'kid']); k.classList.remove('sing');
    }));
  },

  // Feed Twinkle (or paint her): drag or tap.
  async feed(w, others, bar) {
    const paint = w.theme === 'farg', opts = mix([w, ...others.slice(0, 2)]), ask = [paint ? 'p_paint' : 'p_feed', w.id + '_en'];
    const my = screen(`<div class="uni">${unicorn()}</div><div class="row">${opts.map(o => `<button class="food" data-w="${o.id}">${pic(o)}</button>`).join('')}</div>`, { cast: 1, solo: 1, again: { sv: ask } }); bar();
    const u = $('.uni'); u.onclick = () => say(w.id + '_en');
    say(...ask);
    let ok = true;
    return new Promise(r => $$('.food').forEach(f => {
      let x0, y0, on = false;
      const give = async () => {
        const a = f.getBoundingClientRect(), b = u.getBoundingClientRect(), o = WORDS[f.dataset.w];
        if (o !== w) { ok = false; f.style.transform = ''; u.classList.remove('nope'); void u.offsetWidth; u.classList.add('nope'); fx.no(); say('u_oops', 'p_that', o.id + '_en'); return; }
        $$('.food').forEach(x => { x.onpointerdown = null; });
        const m = f.style.transform.match(/-?[\d.]+/g) || [0, 0];
        f.classList.add('eat'); f.style.transform = `translate(${+m[0] + b.left + b.width * .34 - a.left - a.width / 2}px,${+m[1] + b.top + b.height * .52 - a.top - a.height / 2}px) scale(.3)`;
        if (paint) { uniColour = w.pic; await wait(350); u.innerHTML = unicorn(); fx.boing(); await say(w.id + '_en', 'u_ta'); }
        else { u.classList.add('munch'); await wait(400); fx.toot(); await say('u_yum', w.id + '_en'); u.classList.remove('munch'); }
        fx.yes(); if (my === scene) r(ok);
      };
      f.onpointerdown = e => { on = true; x0 = e.clientX; y0 = e.clientY; try { f.setPointerCapture(e.pointerId); } catch { } };
      f.onpointermove = e => { if (on) f.style.transform = `translate(${e.clientX - x0}px,${e.clientY - y0}px)`; };
      f.onpointerup = e => {
        if (!on) return; on = false;
        const b = u.getBoundingClientRect(), tap = Math.hypot(e.clientX - x0, e.clientY - y0) < 14;
        if (tap || (e.clientX > b.left - 20 && e.clientX < b.right + 20 && e.clientY < b.bottom + 10)) give(); else f.style.transform = '';
      };
      f.onpointercancel = () => { on = false; f.style.transform = ''; };
    }));
  },
};
function choose(w, els, my, ask, hit) {
  let ok = true;
  return new Promise(r => els.forEach(b => b.onclick = async () => {
    if (b.classList.contains('no')) return;
    const o = WORDS[b.dataset.w];
    if (o !== w) { ok = false; b.classList.add('no'); fx.no(); await say('p_that', o.id + '_en', ...ask); return; }
    els.forEach(x => x.onclick = null); hit ? hit(b) : b.classList.add('yes');
    await cheer(); await say(w.id + '_en', w.id + '_sv'); if (my === scene) r(ok);
  }));
}

/* ---------- stickers ---------- */
const EXTRA = ['🦄', '🐞', '🌈', '⭐', '🦋', '🌸', '👑', '💖', '🧁', '🍭', '🎀', '🐰', '🧜‍♀️', '🍓', '🌻', '🐥', '🍄', '🎈'];
const stickerOf = w => w.phrase || w.theme === 'farg' || w.theme === 'rakna' ? { e: w.prop, w: w.id, silly: 1 } : { e: w.pic, w: w.id };
const stk = (s, cls = '') => `<span class="stk ${s.holo ? 'holo' : ''} ${cls}">${s.e}</span>`;
const sayStk = s => { fx.pop(); if (s.w) s.silly ? say(s.w + '_se') : say(s.w + '_en', s.w + '_sv'); else any([fx.boing, fx.toot])(); };
async function reward(words) {
  const opts = [...mix(words).slice(0, 2).map(stickerOf), { e: any(EXTRA) }];
  const my = screen(`<div class="row">${opts.map((s, i) => `<button class="choice" data-i="${i}">${stk(s)}</button>`).join('')}</div>`, { cast: 1, again: { sv: ['p_pick'] } });
  confetti(); fx.win(); say('p_pick');
  const b = await tapped($$('.choice')); save.st.push(opts[b.dataset.i]);
  save.band++; const full = save.band >= 7, n = save.band; if (full) { save.band = 0; save.parties++; save.st.push({ e: any(['🦄', '🐞', '🌈']), holo: 1 }); } keep();
  if (my !== scene) return;
  const m2 = screen(arc(n, true, 'mid'), { cast: 1 }); fx.win(); await say('p_band'); await wait(900);
  if (m2 !== scene) return;
  if (full) {
    const m3 = screen(arc(7, false, 'mid'), {});
    const g = document.createElement('div'); g.className = 'gallop'; g.innerHTML = unicorn(); body.append(g);
    confetti(70); fx.win(); await say('p_party', 'u_party'); confetti(40); fx.win(); await wait(3200); if (m3 !== scene) return;
  }
  book(true);
}
let page = 0;
function book(fromRound) {
  screen('', {}); let sel = null;
  const p = document.createElement('div'), tray = document.createElement('div'), tools = document.createElement('div');
  tray.className = 'tray'; tools.className = 'tools'; body.append(p, tray, tools);
  const t = top(`<button class="rb" id="bHome" aria-label="Hem">🏠</button><div class="tabs">${['🌈', '🏖️', '🌙'].map((e, i) => `<button class="rb" data-p="${i}" aria-label="Sida ${i + 1}">${e}</button>`).join('')}</div>`);
  $('#bHome', t).onclick = () => { fx.pop(); home(); };
  $$('[data-p]', t).forEach(b => b.onclick = () => { page = +b.dataset.p; sel = null; fx.pop(); draw(); });
  const put = (s, x, y) => { const r = p.getBoundingClientRect(); s.p = page; s.x = Math.max(4, Math.min(96, (x - r.left) / r.width * 100)); s.y = Math.max(6, Math.min(94, (y - r.top) / r.height * 100)); s.s ||= 1.3; keep(); };
  function draw() {
    p.className = 'page pg' + page; $$('[data-p]', t).forEach((b, i) => b.classList.toggle('on', i === page));
    p.innerHTML = page === 0 ? arc(7).replace('class="arc ', 'style="position:absolute;top:6%;z-index:0;opacity:.75" class="arc ') : '';
    tray.innerHTML = '';
    save.st.forEach(s => {
      const d = document.createElement('div'); d.innerHTML = stk(s); const e = d.firstChild;
      if (s.p === undefined) { tray.append(e); fromTray(e, s); }
      else if (s.p === page) { e.style.cssText = `left:${s.x}%;top:${s.y}%;--s:${s.s}`; if (s === sel) e.classList.add('sel'); p.append(e); onPage(e, s); }
    });
    tools.innerHTML = sel ? '<button class="rb" data-k="1.25" aria-label="Större">➕</button><button class="rb" data-k=".8" aria-label="Mindre">➖</button><button class="rb" data-k="0" aria-label="Lägg tillbaka">↩️</button>' : '';
    $$('button', tools).forEach(b => b.onclick = () => { const k = +b.dataset.k; if (k) sel.s = Math.max(.6, Math.min(4, sel.s * k)); else { delete sel.p; sel = null; } fx.pop(); keep(); draw(); });
  }
  function onPage(e, s) {
    let from = null, moved = false;
    e.onpointerdown = v => { from = [v.clientX, v.clientY]; moved = false; e.setPointerCapture(v.pointerId); v.stopPropagation(); };
    e.onpointermove = v => { if (!from) return; if (Math.hypot(v.clientX - from[0], v.clientY - from[1]) > 8) moved = true; if (moved) { put(s, v.clientX, v.clientY); e.style.left = s.x + '%'; e.style.top = s.y + '%'; } };
    e.onpointerup = () => { if (!from) return; from = null; sel = s; save.st.push(save.st.splice(save.st.indexOf(s), 1)[0]); keep(); if (moved) fx.pop(); else sayStk(s); draw(); };
  }
  function fromTray(e, s) {
    let from = null, fly = null;
    e.onpointerdown = v => { from = [v.clientX, v.clientY]; };
    e.onpointermove = v => {
      if (!from) return;
      if (!fly && from[1] - v.clientY > 10) { fly = e.cloneNode(true); fly.classList.add('fly'); body.append(fly); e.style.opacity = .2; }
      if (fly) { fly.style.left = v.clientX + 'px'; fly.style.top = v.clientY + 'px'; }
    };
    e.style.touchAction = 'pan-x';
    const end = v => { if (!from) return; from = null; if (fly) { fly.remove(); fly = null; if (v.clientY < tray.getBoundingClientRect().top) { put(s, v.clientX, v.clientY); fx.pop(); sel = s; sayStk(s); } draw(); } };
    e.onpointerup = v => { const tap = from && !fly; end(v); if (tap) { const r = p.getBoundingClientRect(); put(s, r.left + r.width * (.25 + Math.random() * .5), r.top + r.height * (.35 + Math.random() * .4)); sel = s; sayStk(s); draw(); } };
    e.onpointercancel = () => { from = null; if (fly) { fly.remove(); fly = null; e.style.opacity = 1; } };
  }
  p.onpointerdown = () => { if (sel) { sel = null; draw(); } };
  // The finger can leave the little sticker while dragging: keep following it.
  tray.addEventListener('pointerdown', v => { const e = v.target.closest('.stk'); if (e) try { e.setPointerCapture(v.pointerId); } catch { } });
  draw(); say(save.st.length ? 'p_book' : 'p_empty');
}

/* ---------- for grown-ups ---------- */
function parents() {
  hush(); const d = document.createElement('div'); d.className = 'par';
  d.innerHTML = `<button class="rb sm x" style="opacity:1" aria-label="Stäng">✕</button><h2>För vuxna</h2>
  <p><b>${seen().length} av ${Object.keys(WORDS).length}</b> ord och fraser har visats. Stjärnorna visar hur säkert de sitter. En runda tar några minuter: upp till fyra nya ord, sex små spel och ett klistermärke.</p>
  <p><b>Öva hemma:</b> välj en fras om dagen och använd den på riktigt, till exempel ”I'm thirsty” vid middagen. Viktigast inför en ny förskola är ”I need to go to the toilet”, ”Can you help me, please?” och ”I don't understand”.</p>
  <p>Engelskan är australiensisk: <i>ladybird</i> är nyckelpiga, <i>togs</i> är badkläder, <i>undies</i> är underkläder och <i>beanie</i> är mössa. Allt sparas bara på den här enheten.</p>
  ${THEMES.map(t => `<h3>${t.icon} ${t.sv}</h3><ul>${t.items.map(w => `<li><span>${w.sv.replace(/\.$/, '')}</span><span><b>${w.en}</b></span>${'⭐'.repeat(Math.max(0, (save.w[w.id] || 0) - 1)) || (known(w) ? '👀' : '')}<button data-s="${w.id}_en" aria-label="Lyssna">🔊</button></li>`).join('')}</ul>`).join('')}`;
  body.append(d);
  d.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.s) say(b.dataset.s); else { hush(); d.remove(); } };
}

addEventListener('contextmenu', e => e.preventDefault());
document.addEventListener('visibilitychange', () => { if (AC) document.hidden ? AC.suspend() : AC.resume(); });
start();
// Works without internet, on the plane for instance: every voice clip is fetched in advance.
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(r => r.active.postMessage(clips().map(c => 'a/' + c[0] + '.mp3'))).catch(() => { });
})();
