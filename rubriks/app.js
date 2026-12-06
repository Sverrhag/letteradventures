// Kubhjälpen: the child paints how the cube looks and is shown one turn at a time how to solve it.
// Nothing leaves the device. The cube and the place in the solution are kept in localStorage.
(function () {
'use strict';
const C = window.Cube, $ = s => document.querySelector(s), app = $('#app');
const NAME = ['VIT', 'RÖD', 'GRÖN', 'GUL', 'ORANGE', 'BLÅ'], MANY = ['vita', 'röda', 'gröna', 'gula', 'orange', 'blå'];
const KEY = 'kub1';
let save = {}; try { save = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} };
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const tag = c => `<b class="tag c${c}">${NAME[c]}</b>`;

// What a turn is called: a sign, and words a six-year-old can follow together with the picture.
const MOVE = {
  U: ['⬅️', 'Vrid ÖVERSTA lagret åt vänster'], "U'": ['➡️', 'Vrid ÖVERSTA lagret åt höger'], U2: ['↔️', 'Vrid ÖVERSTA lagret två gånger'],
  D: ['➡️', 'Vrid UNDERSTA lagret åt höger'], "D'": ['⬅️', 'Vrid UNDERSTA lagret åt vänster'], D2: ['↔️', 'Vrid UNDERSTA lagret två gånger'],
  R: ['⬆️', 'Vrid HÖGRA sidan uppåt'], "R'": ['⬇️', 'Vrid HÖGRA sidan neråt'], R2: ['↕️', 'Vrid HÖGRA sidan två gånger'],
  L: ['⬇️', 'Vrid VÄNSTRA sidan neråt'], "L'": ['⬆️', 'Vrid VÄNSTRA sidan uppåt'], L2: ['↕️', 'Vrid VÄNSTRA sidan två gånger'],
  F: ['↻', 'Vrid FRAMSIDAN som klockan'], "F'": ['↺', 'Vrid FRAMSIDAN mot klockan'], F2: ['🔃', 'Vrid FRAMSIDAN två gånger'],
  B: ['↺', 'Vrid BAKSIDAN som på bilden'], "B'": ['↻', 'Vrid BAKSIDAN som på bilden'], B2: ['🔃', 'Vrid BAKSIDAN två gånger'],
  y: ['🧊⬅️', 'Vänd HELA kuben åt vänster'], "y'": ['🧊➡️', 'Vänd HELA kuben åt höger'], y2: ['🧊🔄', 'Vänd HELA kuben ett halvt varv'],
  x2: ['🧊🙃', 'Vänd HELA kuben upp och ner'], x: ['🧊', 'Tippa HELA kuben som på bilden'], "x'": ['🧊', 'Tippa HELA kuben som på bilden'], z: ['🧊', 'Tippa HELA kuben som på bilden'], "z'": ['🧊', 'Tippa HELA kuben som på bilden'],
};
const STAGE = [null,
  ['Vita korset', 'Först gör vi ett vitt plus på toppen av kuben.'],
  ['Vita hörnen', 'Nu vänder vi kuben så att det vita är nere. Sedan sätter vi de vita hörnen på plats.'],
  ['Mellanlagret', 'Nu fyller vi raden i mitten. Den gula mitten är uppåt hela tiden.'],
  ['Gula korset', 'Nu gör vi ett gult plus på toppen.'],
  ['Gula kanterna', 'Nu flyttar vi bitarna i det gula plusset så att de passar med sidorna.'],
  ['Gula hörnen', 'Nu flyttar vi de sista hörnen till rätt plats.'],
  ['Sista vridningen', 'Nu vrider vi de sista hörnen rätt. Kuben ser tokig ut en stund. Det ska den göra! Var extra noga nu.'],
];
const TRICK = { T: 'Hörntrixet från höger', T2: 'Hörntrixet framifrån', RI: 'Mittentrixet åt höger', LI: 'Mittentrixet åt vänster', A: 'Plustrixet', S: 'Kanttrixet', N: 'Hörnbytet', M: 'Vridtrixet', M2: 'Vridtrixet baklänges' };

// Sound and voice. The voice is the device's own Swedish one; a voice that would send the text away is never used.
let ac;
function beep(f, d, t) { if (save.mute) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); const o = ac.createOscillator(), g = ac.createGain(), at = ac.currentTime + (t || 0); o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.14, at); g.gain.exponentialRampToValueAtTime(.001, at + d); o.connect(g); g.connect(ac.destination); o.start(at); o.stop(at + d); } catch (e) {} }
const fanfare = () => [523, 659, 784, 1047].forEach((f, k) => beep(f, .3, k * .13));
const voice = () => { try { return speechSynthesis.getVoices().find(v => /^sv/i.test(v.lang) && v.localService); } catch (e) { return null; } };
function speak(t) { try { speechSynthesis.cancel(); const v = !save.mute && voice(); if (!v) return; const u = new SpeechSynthesisUtterance(t.toLowerCase()); u.voice = v; u.lang = v.lang; u.rate = .9; speechSynthesis.speak(u); } catch (e) {} }
function rain(list, n) { for (let k = 0; k < n; k++) { const d = el('div', 'fall', list[k % list.length]); d.style.left = Math.random() * 96 + 'vw'; d.style.animationDuration = 2 + Math.random() * 2.5 + 's'; d.style.animationDelay = Math.random() * 1.2 + 's'; document.body.append(d); setTimeout(() => d.remove(), 6000); } }

// The cube on the screen: 54 stickers set in space. A turn is shown by swinging the stickers of one layer.
const FACE_T = ['rotateX(90deg)', 'rotateY(90deg)', '', 'rotateX(-90deg)', 'rotateY(-90deg)', 'rotateY(180deg)'];
function cubeView(onTap) {
  const scene = el('div', 'scene'), cube = el('div', 'cube'); scene.append(cube);
  for (let f = 0; f < 6; f++) { const c = el('div', 'core'); c.style.transform = `${FACE_T[f]} translateZ(calc(var(--s) * 1.49))`; cube.append(c); }
  const base = [], st = C.GEO.map((g, i) => {
    const d = el(onTap ? 'button' : 'div', 'st'); d.dataset.i = i;
    base[i] = `${FACE_T[g.f]} translate3d(calc(var(--s) * ${g.c - 1}), calc(var(--s) * ${g.r - 1}), calc(var(--s) * 1.5))`;
    d.style.transform = base[i]; cube.append(d); return d;
  });
  if (onTap) cube.addEventListener('click', e => { const b = e.target.closest('.st'); if (b) onTap(+b.dataset.i); });
  let raf = 0, timer = 0, end = null;
  const draw = (s, lock) => st.forEach((d, i) => { d.className = 'st c' + (s[i] < 0 ? 'x' : s[i]) + (lock && i % 9 === 4 ? ' lock' : ''); });
  const stop = () => { cancelAnimationFrame(raf); clearTimeout(timer); if (end) { const f = end; end = null; f(false); } };
  function play(m, before, done) {
    stop(); draw(before);
    const [a, l, d] = C.BASE[m[0]], n = m[1] === '2' ? 2 : 1, total = (a === 1 ? -90 : 90) * (m[1] === "'" ? -1 : 1) * d * n;
    const fn = 'rotate' + 'XYZ'[a], moving = []; C.GEO.forEach((g, i) => { if (l === null || g.p[a] === l) moving.push(i); });
    const T = (n === 2 ? 1300 : 900) * (l === null ? 1.3 : 1), t0 = performance.now() + 350;
    end = ok => { moving.forEach(i => { st[i].style.transform = base[i]; }); draw(C.turn(before, m)); if (ok && done) done(); };
    const frame = now => {
      const k = Math.max(0, Math.min(1, (now - t0) / T)), e = k < .5 ? 2 * k * k : 1 - Math.pow(2 - 2 * k, 2) / 2, pre = `${fn}(${(total * e).toFixed(2)}deg) `;
      moving.forEach(i => { st[i].style.transform = pre + base[i]; });
      if (k < 1) raf = requestAnimationFrame(frame); else { clearTimeout(timer); const f = end; end = null; f(true); }
    };
    raf = requestAnimationFrame(frame);
    timer = setTimeout(() => { cancelAnimationFrame(raf); if (end) { const f = end; end = null; f(true); } }, T + 1500);
  }
  return { scene, cube, draw, play, stop };
}

// ---- the first screen
function home() {
  speakStop();
  app.className = '';
  app.innerHTML = `<h1>🧩 Kubhjälpen</h1><p class="say">Lös din kub, ett steg i taget!</p><div id="cv"></div><div class="grow"></div>
    <div class="row">${save.start ? '<button class="btn big go" id="bOn">▶️ Fortsätt</button>' : ''}<button class="btn big" id="bNew">🎨 Måla min kub</button></div>
    <p class="note">Så här gör du: måla hur din kub ser ut. Sedan visar kuben på skärmen en vridning i taget. Gör likadant på din kub!</p><div class="grow"></div>`;
  const v = cubeView(); v.draw(C.fresh()); v.cube.classList.add('spin'); $('#cv').append(v.scene);
  if ($('#bOn')) $('#bOn').onclick = () => { beep(660, .1); solving(true); };
  $('#bNew').onclick = () => { beep(660, .1); paint(); };
}
function speakStop() { try { speechSynthesis.cancel(); } catch (e) {} }

// ---- painting the cube. Three sides are seen at a time: first top, front and right, then the cube is held the other way round.
const blank = () => C.fresh().map((c, i) => i % 9 === 4 ? c : -1);
function paint(init) {
  const fix = !!init, p = init ? init.slice() : (save.paint && save.paint.length === 54 ? save.paint : blank());
  const idx = p.map((_, i) => i), other = C.turn(C.turn(idx, 'x2'), "y'");
  let v = 0, sel = 0, wipe = false;
  app.className = 'paint';
  app.innerHTML = `<div class="top"><button class="ic" id="bHome">🏠</button><h2>🎨 Måla din kub <span id="pg"></span></h2><span class="ic" style="visibility:hidden"></span></div>
    <p class="say" id="hold"></p><div id="cv"></div><div class="pal" id="pal"></div><p class="msg" id="msg"></p>
    <div class="row"><button class="btn ghost" id="bPrev">⬅️ Tillbaka</button><button class="btn ghost" id="bWipe">🧽 Sudda</button><button class="btn big" id="bNext"></button></div>`;
  const view = cubeView(i => { const src = v ? other[i] : i; if (src % 9 === 4) return tell('Mitten har redan rätt färg. Måla rutorna runt om!'); p[src] = sel; beep(500 + sel * 60, .06); keep(); tell(''); draw(); });
  $('#cv').append(view.scene);
  const keep = () => { if (!fix) { save.paint = p; store(); } };
  const tell = t => { $('#msg').textContent = t; if (t) speak(t.split('(')[0]); };
  function draw() {
    const s = v ? C.turn(C.turn(p, 'x2'), "y'") : p; view.draw(s, true);
    $('#pg').textContent = v ? '2 av 2' : '1 av 2';
    $('#hold').innerHTML = `Håll din kub som på bilden: ${tag(s[4])} mitt uppåt och ${tag(s[22])} mitt mot dig. ${fix ? 'Ändra rutorna som inte ser ut som på din kub.' : 'Tryck på en färg. Tryck sedan på rutorna som har den färgen.'}`;
    $('#pal').innerHTML = NAME.map((n, c) => { const left = 9 - p.filter(x => x === c).length; return `<button class="c${c}${c === sel ? ' on' : ''}${left < 0 ? ' bad' : ''}" data-c="${c}" aria-label="${n}">${left > 0 ? left : left < 0 ? '!' : '✔'}</button>`; }).join('');
    $('#bPrev').style.visibility = v ? 'visible' : 'hidden';
    $('#bNext').textContent = v ? '✅ Klar!' : 'Vänd kuben ➡️'; $('#bNext').classList.toggle('go', !!v);
    $('#bWipe').textContent = wipe ? 'Sudda allt? Tryck igen' : '🧽 Sudda';
  }
  $('#pal').onclick = e => { const b = e.target.closest('button'); if (b) { sel = +b.dataset.c; beep(500 + sel * 60, .06); draw(); } };
  $('#bHome').onclick = home;
  $('#bPrev').onclick = () => { v = 0; tell(''); draw(); };
  $('#bWipe').onclick = () => { if (!wipe) { wipe = true; return draw(); } wipe = false; p.forEach((_, i) => { if (i % 9 !== 4) p[i] = -1; }); keep(); draw(); };
  $('#bNext').onclick = () => {
    wipe = false;
    if (!v) { v = 1; beep(700, .1); draw(); return speak('Vänd kuben. Håll den som på bilden.'); }
    if (p.includes(-1)) return tell('Det finns grå rutor kvar. Måla dem också! Titta på båda sidorna.');
    const n = [0, 0, 0, 0, 0, 0]; p.forEach(c => { n[c]++; });
    const over = MANY.filter((_, c) => n[c] > 9), under = MANY.filter((_, c) => n[c] < 9);
    if (over.length) return tell(`Det är för många ${over.join(' och ')} rutor och för få ${under.join(' och ')}. Titta en gång till!`);
    const sol = C.solve(p);
    if (!sol) return tell('Hmm, något stämmer inte. Titta noga på alla rutor en gång till! (Till en vuxen: om alla färger är rätt har en bit vridits eller satts fel i kuben.)');
    save.paint = null; if (!sol.length) { save.start = null; store(); return finished(); }
    save.start = p; save.i = 0; store(); solving(true);
  };
  draw(); speak(fix ? 'Titta på din kub. Ändra rutorna som inte stämmer.' : 'Håll din kub som på bilden. Tryck på en färg, och sedan på rutorna som har den färgen.');
}

// ---- solving, one turn at a time
function solving(intro) {
  const sol = save.start && save.start.length === 54 ? C.solve(save.start) : null;
  if (!sol || !sol.length) { save.start = null; store(); return home(); }
  const states = [save.start]; sol.forEach(st => states.push(C.turn(states[states.length - 1], st.m)));
  const count = [0, 0, 0, 0, 0, 0, 0, 0]; sol.forEach(st => { count[st.stage]++; });
  let i = Math.max(0, Math.min(save.i | 0, sol.length - 1));
  app.className = '';
  app.innerHTML = `<div class="top"><button class="ic" id="bHome">🏠</button><div class="chips" id="chips"></div><button class="ic" id="bMute"></button></div>
    <h2 id="ttl"></h2><div class="bar"><i id="bar"></i></div><div id="cv"></div><p class="hold" id="hold"></p><p class="say big" id="say"></p><p class="trick" id="trick"></p>
    <div class="row"><button class="btn ghost" id="bBack">👈 Backa</button><button class="btn ghost" id="bAgain">🔁 Visa igen</button><button class="btn big go" id="bNext">👍 Gjort!</button></div>
    <div class="row"><button class="lnk" id="bFlip">🔄 Se baksidan</button><button class="lnk" id="bOops">😵 Det blev fel</button><span class="note" id="cnt"></span></div><div id="card"></div>`;
  const view = cubeView(); $('#cv').append(view.scene);
  const card = (html, fn) => { const veil = el('div', 'veil', `<div class="sheet">${html}</div>`); $('#card').append(veil); veil.onclick = e => { const b = e.target.closest('button'); if (b) { veil.remove(); fn(b.dataset.k); } }; };
  function show(withIntro) {
    const st = sol[i], t = STAGE[st.stage]; save.i = i; store();
    $('#chips').innerHTML = STAGE.slice(1).map((_, k) => `<span class="chip${k + 1 < st.stage ? ' ok' : k + 1 === st.stage ? ' now' : ''}">${k + 1 < st.stage ? '✔' : k + 1}</span>`).join('');
    $('#ttl').textContent = `Steg ${st.stage}: ${t[0]}`; $('#bar').style.width = (100 * i / sol.length) + '%';
    $('#cnt').textContent = `${sol.length - i} vridningar kvar`; $('#bBack').disabled = !i; $('#bMute').textContent = save.mute ? '🔇' : '🔊';
    view.cube.classList.remove('back');
    if (withIntro && (!i || sol[i - 1].stage !== st.stage)) {
      view.stop(); view.draw(states[i]); $('#say').textContent = ''; $('#trick').textContent = ''; hold(states[i]);
      if (i) { fanfare(); rain(['⭐', '🌟'], 14); }
      speak((i ? 'Bra jobbat! ' : '') + t[1]);
      return card(`${i ? `<div class="stars">⭐ Steg ${sol[i - 1].stage} klart! Bra jobbat!</div>` : ''}<h2>Steg ${st.stage} av 7: ${t[0]}</h2><p>${t[1]}</p><p class="note">${count[st.stage]} vridningar</p><button class="btn big go">Kör! ▶️</button>`, () => show(false));
    }
    const [em, words] = MOVE[st.m];
    $('#say').innerHTML = `<span class="em">${em}</span><span>${words}</span>`;
    $('#trick').innerHTML = st.trick ? `${TRICK[st.trick]} ${Array.from({ length: st.tn }, (_, k) => `<i class="dot${k <= st.ti ? ' on' : ''}"></i>`).join('')}` : '';
    hold(states[i + 1]); speak(words); view.play(st.m, states[i]);
  }
  const hold = s => { $('#hold').innerHTML = `Så ska kuben se ut efteråt. Uppåt: ${tag(s[4])} Mot dig: ${tag(s[22])}`; };
  $('#bNext').onclick = () => { beep(720, .08); if (i + 1 >= sol.length) { save.start = null; save.i = 0; store(); return finished(); } i++; show(true); };
  $('#bBack').onclick = () => { if (i) { i--; beep(400, .08); show(false); } };
  $('#bAgain').onclick = () => show(false);
  $('#bFlip').onclick = () => view.cube.classList.toggle('back');
  $('#bMute').onclick = () => { save.mute = !save.mute; store(); speakStop(); $('#bMute').textContent = save.mute ? '🔇' : '🔊'; };
  $('#bHome').onclick = () => { view.stop(); home(); };
  $('#bOops').onclick = () => { speak('Ser din kub inte ut som på bilden? Då målar vi om den.'); card('<h2>😵 Blev det fel?</h2><p>Ser din kub inte ut som på bilden? Prova först att backa. Annars målar vi om kuben, så hittar jag en ny väg.</p><div class="row"><button class="btn ghost" data-k="no">Nej, fortsätt</button><button class="btn" data-k="yes">🎨 Måla om</button></div>', k => { if (k === 'yes') { view.stop(); paint(states[i + 1]); } }); };
  show(intro);
}

function finished() {
  app.className = '';
  app.innerHTML = `<h1>🎉 Du klarade kuben!</h1><p class="say">Vilken kubmästare du är!</p><div id="cv"></div><div class="grow"></div><div class="row"><button class="btn big" id="bNew">🔀 Blanda och lös igen</button></div><div class="grow"></div>`;
  const v = cubeView(); v.draw(C.fresh()); v.cube.classList.add('spin'); $('#cv').append(v.scene);
  fanfare(); rain(['🎉', '⭐', '🏆', '🧩', '🌈'], 40); speak('Hurra! Du klarade kuben!');
  $('#bNew').onclick = home;
}

home();
})();
