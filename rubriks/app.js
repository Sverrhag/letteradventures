// Kubhjälpen: the child paints how the cube looks and is shown one turn at a time how to solve it.
// Nothing leaves the device. The cube and the place in the solution are kept in localStorage.
(function () {
'use strict';
const C = window.Cube, $ = s => document.querySelector(s), app = $('#app');
const KEY = 'kub1';
let save = {}; try { save = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} };
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };

// Everything that is said, in Swedish and in English. A turn has a sign and words a six-year-old can follow together with the picture.
const whole = (a, b, c, d, e) => ({ y: ['🧊⬅️', a], "y'": ['🧊➡️', b], y2: ['🧊🔄', c], x2: ['🧊🙃', d], x: ['🧊', e], "x'": ['🧊', e], z: ['🧊', e], "z'": ['🧊', e] });
const TXT = {
  sv: {
    name: ['VIT', 'RÖD', 'GRÖN', 'GUL', 'ORANGE', 'BLÅ'], many: ['vita', 'röda', 'gröna', 'gula', 'orange', 'blå'], and: ' och ',
    move: Object.assign({
      U: ['⬅️', 'Vrid ÖVERSTA lagret åt vänster'], "U'": ['➡️', 'Vrid ÖVERSTA lagret åt höger'], U2: ['↔️', 'Vrid ÖVERSTA lagret två gånger'],
      D: ['➡️', 'Vrid UNDERSTA lagret åt höger'], "D'": ['⬅️', 'Vrid UNDERSTA lagret åt vänster'], D2: ['↔️', 'Vrid UNDERSTA lagret två gånger'],
      R: ['⬆️', 'Vrid HÖGRA sidan uppåt'], "R'": ['⬇️', 'Vrid HÖGRA sidan neråt'], R2: ['↕️', 'Vrid HÖGRA sidan två gånger'],
      L: ['⬇️', 'Vrid VÄNSTRA sidan neråt'], "L'": ['⬆️', 'Vrid VÄNSTRA sidan uppåt'], L2: ['↕️', 'Vrid VÄNSTRA sidan två gånger'],
      F: ['↻', 'Vrid FRAMSIDAN som klockan'], "F'": ['↺', 'Vrid FRAMSIDAN mot klockan'], F2: ['🔃', 'Vrid FRAMSIDAN två gånger'],
      B: ['↺', 'Vrid BAKSIDAN som på bilden'], "B'": ['↻', 'Vrid BAKSIDAN som på bilden'], B2: ['🔃', 'Vrid BAKSIDAN två gånger'],
    }, whole('Vänd HELA kuben åt vänster', 'Vänd HELA kuben åt höger', 'Vänd HELA kuben ett halvt varv', 'Vänd HELA kuben upp och ner', 'Tippa HELA kuben som på bilden')),
    stage: [null,
      ['Vita korset', 'Först gör vi ett vitt plus på toppen av kuben.'],
      ['Vita hörnen', 'Nu vänder vi kuben så att det vita är nere. Sedan sätter vi de vita hörnen på plats.'],
      ['Mellanlagret', 'Nu fyller vi raden i mitten. Den gula mitten är uppåt hela tiden.'],
      ['Gula korset', 'Nu gör vi ett gult plus på toppen.'],
      ['Gula kanterna', 'Nu flyttar vi bitarna i det gula plusset så att de passar med sidorna.'],
      ['Gula hörnen', 'Nu flyttar vi de sista hörnen till rätt plats.'],
      ['Sista vridningen', 'Nu vrider vi de sista hörnen rätt. Kuben ser tokig ut en stund. Det ska den göra! Var extra noga nu.']],
    trick: { T: 'Hörntrixet från höger', T2: 'Hörntrixet framifrån', RI: 'Mittentrixet åt höger', LI: 'Mittentrixet åt vänster', A: 'Plustrixet', S: 'Kanttrixet', N: 'Hörnbytet', M: 'Vridtrixet', M2: 'Vridtrixet baklänges' },
    title: 'Kubhjälpen', tagline: 'Lös din kub, ett steg i taget!', cont: '▶️ Fortsätt', paintBtn: '🎨 Måla min kub', other: '🌍 English',
    how: 'Så här gör du: måla hur din kub ser ut. Sedan visar kuben på skärmen en vridning i taget. Gör likadant på din kub!',
    paintTtl: '🎨 Måla din kub', of: n => `${n} av 2`, holdPaint: (a, b) => `Håll din kub så här: ${a} mitt uppåt och ${b} mitt mot dig.`, hold1: a => `Håll din kub med ${a} mitt uppåt. Vilken sida du vill får vara mot dig.`,
    hold2: (a, b) => `Vänd på kuben: nu ska ${a} mitt vara neråt och ${b} mitt åt vänster.`, needFront: 'Måla först mittenrutan på sidan som är mot dig.',
    paintHelp: 'Tryck på en färg. Tryck sedan på rutorna som har den färgen. Måla mittenrutorna också!', fixHelp: 'Ändra rutorna som inte ser ut som på din kub.',
    centre: 'Den mitten är redan rätt. Måla de andra rutorna!', back: '⬅️ Tillbaka', wipe: '🧽 Sudda', wipeSure: 'Sudda allt? Tryck igen', turnCube: 'Vänd kuben ➡️', done: '✅ Klar!',
    sayTurn: 'Vänd kuben. Håll den som på bilden.', grey: 'Det finns grå rutor kvar. Måla dem också! Titta på båda sidorna.',
    tooMany: (o, u) => `Det är för många ${o} rutor och för få ${u}. Titta en gång till!`,
    wrong: 'Hmm, något stämmer inte. Titta noga på alla rutor en gång till! (Till en vuxen: om alla färger är rätt har en bit vridits eller satts fel i kuben.)',
    sayFix: 'Titta på din kub. Ändra rutorna som inte stämmer.', sayPaint: 'Håll din kub som på bilden. Tryck på en färg, och sedan på rutorna som har den färgen.',
    stageTtl: (n, s) => `Steg ${n}: ${s}`, stageOf: (n, s) => `Steg ${n} av 7: ${s}`, stageDone: n => `⭐ Steg ${n} klart! Bra jobbat!`, good: 'Bra jobbat! ',
    left: n => `${n} vridningar kvar`, turns: n => `${n} vridningar`, go: 'Kör! ▶️', backBtn: '👈 Backa', again: '🔁 Visa igen', did: '👍 Gjort!', flip: '🔄 Se baksidan', oops: '😵 Det blev fel',
    after: (a, b) => `Så ska kuben se ut efteråt. Uppåt: ${a} Mot dig: ${b}`,
    oopsSay: 'Ser din kub inte ut som på bilden? Då målar vi om den.', oopsTtl: '😵 Blev det fel?',
    oopsText: 'Ser din kub inte ut som på bilden? Prova först att backa. Annars målar vi om kuben, så hittar jag en ny väg.', oopsNo: 'Nej, fortsätt', oopsYes: '🎨 Måla om',
    finTtl: '🎉 Du klarade kuben!', finText: 'Vilken kubmästare du är!', finBtn: '🔀 Blanda och lös igen', finSay: 'Hurra! Du klarade kuben!',
  },
  en: {
    name: ['WHITE', 'RED', 'GREEN', 'YELLOW', 'ORANGE', 'BLUE'], many: ['white', 'red', 'green', 'yellow', 'orange', 'blue'], and: ' and ',
    move: Object.assign({
      U: ['⬅️', 'Turn the TOP layer to the left'], "U'": ['➡️', 'Turn the TOP layer to the right'], U2: ['↔️', 'Turn the TOP layer twice'],
      D: ['➡️', 'Turn the BOTTOM layer to the right'], "D'": ['⬅️', 'Turn the BOTTOM layer to the left'], D2: ['↔️', 'Turn the BOTTOM layer twice'],
      R: ['⬆️', 'Turn the RIGHT side up'], "R'": ['⬇️', 'Turn the RIGHT side down'], R2: ['↕️', 'Turn the RIGHT side twice'],
      L: ['⬇️', 'Turn the LEFT side down'], "L'": ['⬆️', 'Turn the LEFT side up'], L2: ['↕️', 'Turn the LEFT side twice'],
      F: ['↻', 'Turn the FRONT clockwise'], "F'": ['↺', 'Turn the FRONT anticlockwise'], F2: ['🔃', 'Turn the FRONT twice'],
      B: ['↺', 'Turn the BACK like in the picture'], "B'": ['↻', 'Turn the BACK like in the picture'], B2: ['🔃', 'Turn the BACK twice'],
    }, whole('Turn the WHOLE cube to the left', 'Turn the WHOLE cube to the right', 'Turn the WHOLE cube half way round', 'Turn the WHOLE cube upside down', 'Tip the WHOLE cube like in the picture')),
    stage: [null,
      ['The white cross', 'First we make a white plus on top of the cube.'],
      ['The white corners', 'Now we turn the cube so the white is at the bottom. Then we put the white corners in place.'],
      ['The middle layer', 'Now we fill the row in the middle. The yellow centre stays on top all the time.'],
      ['The yellow cross', 'Now we make a yellow plus on top.'],
      ['The yellow edges', 'Now we move the pieces of the yellow plus so they match the sides.'],
      ['The yellow corners', 'Now we move the last corners to the right places.'],
      ['The last twist', 'Now we twist the last corners the right way. The cube looks messy for a while. It is meant to! Be extra careful now.']],
    trick: { T: 'The corner trick from the right', T2: 'The corner trick from the front', RI: 'The middle trick to the right', LI: 'The middle trick to the left', A: 'The plus trick', S: 'The edge trick', N: 'The corner swap', M: 'The twist trick', M2: 'The twist trick backwards' },
    title: 'Cube Helper', tagline: 'Solve your cube, one step at a time!', cont: '▶️ Keep going', paintBtn: '🎨 Paint my cube', other: '🌍 Svenska',
    how: 'How to play: paint what your cube looks like. Then the cube on the screen shows one turn at a time. Do the same on your cube!',
    paintTtl: '🎨 Paint your cube', of: n => `${n} of 2`, holdPaint: (a, b) => `Hold your cube like this: ${a} centre on top and ${b} centre facing you.`, hold1: a => `Hold your cube with the ${a} centre on top. Any side you like can face you.`,
    hold2: (a, b) => `Turn the cube over: now the ${a} centre goes down and the ${b} centre to the left.`, needFront: 'First paint the centre square of the side facing you.',
    paintHelp: 'Tap a colour. Then tap the squares that have that colour. Paint the centre squares too!', fixHelp: 'Change the squares that do not look like your cube.',
    centre: 'That centre is already right. Paint the other squares!', back: '⬅️ Back', wipe: '🧽 Wipe', wipeSure: 'Wipe it all? Tap again', turnCube: 'Turn the cube ➡️', done: '✅ Done!',
    sayTurn: 'Turn the cube. Hold it like in the picture.', grey: 'There are grey squares left. Paint them too! Look at both sides.',
    tooMany: (o, u) => `There are too many ${o} squares and too few ${u}. Look once more!`,
    wrong: 'Hmm, something is not right. Look closely at all the squares once more! (For a grown-up: if every colour is right, a piece has been twisted or put back wrong in the cube.)',
    sayFix: 'Look at your cube. Change the squares that are not right.', sayPaint: 'Hold your cube like in the picture. Tap a colour, and then the squares that have that colour.',
    stageTtl: (n, s) => `Step ${n}: ${s}`, stageOf: (n, s) => `Step ${n} of 7: ${s}`, stageDone: n => `⭐ Step ${n} done! Well done!`, good: 'Well done! ',
    left: n => `${n} turns left`, turns: n => `${n} turns`, go: 'Go! ▶️', backBtn: '👈 Back', again: '🔁 Show again', did: '👍 Done!', flip: '🔄 See the back', oops: '😵 It went wrong',
    after: (a, b) => `This is how the cube should look afterwards. On top: ${a} Facing you: ${b}`,
    oopsSay: 'Does your cube not look like the picture? Then we paint it again.', oopsTtl: '😵 Did it go wrong?',
    oopsText: 'Does your cube not look like the picture? Try going back first. Otherwise we paint the cube again, and I find a new way.', oopsNo: 'No, keep going', oopsYes: '🎨 Paint again',
    finTtl: '🎉 You solved the cube!', finText: 'What a cube master you are!', finBtn: '🔀 Mix it up and solve again', finSay: 'Hooray! You solved the cube!',
  },
};
if (save.lang !== 'sv' && save.lang !== 'en') save.lang = /^sv/i.test(navigator.language || 'sv') ? 'sv' : 'en';
let t = TXT[save.lang];
const setLang = () => { t = TXT[save.lang]; document.documentElement.lang = save.lang; document.title = t.title; };
setLang();
const tag = c => `<b class="tag c${c}">${t.name[c]}</b>`;

// Sound and voice. The voice is the device's own one for the language; a voice that would send the text away is never used.
let ac;
function beep(f, d, at) { if (save.mute) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); const o = ac.createOscillator(), g = ac.createGain(), w = ac.currentTime + (at || 0); o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.14, w); g.gain.exponentialRampToValueAtTime(.001, w + d); o.connect(g); g.connect(ac.destination); o.start(w); o.stop(w + d); } catch (e) {} }
const fanfare = () => [523, 659, 784, 1047].forEach((f, k) => beep(f, .3, k * .13));
const voice = () => { try { const vs = speechSynthesis.getVoices().filter(v => v.localService && v.lang.toLowerCase().startsWith(save.lang)); return vs.find(v => /au/i.test(v.lang)) || vs[0]; } catch (e) { return null; } };
function speak(s) { try { speechSynthesis.cancel(); const v = !save.mute && voice(); if (!v) return; const u = new SpeechSynthesisUtterance(s.toLowerCase()); u.voice = v; u.lang = v.lang; u.rate = .9; speechSynthesis.speak(u); } catch (e) {} }
function speakStop() { try { speechSynthesis.cancel(); } catch (e) {} }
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
  const draw = (s, lock) => st.forEach((d, i) => { d.className = 'st c' + (s[i] < 0 ? 'x' : s[i]) + (lock && (lock === true ? i % 9 === 4 : lock.includes(i)) ? ' lock' : ''); });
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
  app.innerHTML = `<div class="top"><span></span><button class="lnk" id="bLang">${t.other}</button></div><h1>🧩 ${t.title}</h1><p class="say">${t.tagline}</p><div id="cv"></div><div class="grow"></div>
    <div class="row">${save.start ? `<button class="btn big go" id="bOn">${t.cont}</button>` : ''}<button class="btn big" id="bNew">${t.paintBtn}</button></div>
    <p class="note">${t.how}</p><div class="grow"></div>`;
  const v = cubeView(); v.draw(C.fresh()); v.cube.classList.add('spin'); $('#cv').append(v.scene);
  if ($('#bOn')) $('#bOn').onclick = () => { beep(660, .1); solving(true); };
  $('#bNew').onclick = () => { beep(660, .1); paint(); };
  $('#bLang').onclick = () => { save.lang = save.lang === 'sv' ? 'en' : 'sv'; store(); setLang(); beep(660, .1); home(); };
}

// ---- painting the cube. Three sides are seen at a time: first top, front and right, then the cube is held the other way round.
// Only the white centre is given: where the other colours sit differs from cube to cube, so the child paints those centres too.
const blank = () => C.fresh().map((c, i) => i === 4 ? 0 : -1);
const plain = s => s.replace(/<[^>]+>/g, '');
function paint(init) {
  const fix = !!init, p = init ? init.slice() : (save.paint && save.paint.length === 54 ? save.paint : blank());
  const idx = p.map((_, i) => i), other = C.turn(C.turn(idx, 'x2'), "y'");
  let v = 0, sel = 0, wipe = false;
  app.className = 'paint';
  app.innerHTML = `<div class="top"><button class="ic" id="bHome">🏠</button><h2>${t.paintTtl} <span id="pg"></span></h2><span class="ic" style="visibility:hidden"></span></div>
    <p class="say" id="hold"></p><div id="cv"></div><div class="pal" id="pal"></div><p class="msg" id="msg"></p>
    <div class="row"><button class="btn ghost" id="bPrev">${t.back}</button><button class="btn ghost" id="bWipe"></button><button class="btn big" id="bNext"></button></div>`;
  const view = cubeView(i => { const src = v ? other[i] : i; if (fix ? src % 9 === 4 : src === 4) return tell(t.centre); p[src] = sel; beep(500 + sel * 60, .06); keep(); tell(''); draw(); });
  $('#cv').append(view.scene);
  const keep = () => { if (!fix) { save.paint = p; store(); } };
  const tell = s => { $('#msg').textContent = s; if (s) speak(s.split('(')[0]); };
  // How to hold the cube, said with the colours of its own centres. f gives a colour its name.
  const holdText = f => v ? t.hold2(f(p[4]), f(p[22])) : p[22] < 0 ? t.hold1(f(p[4])) : t.holdPaint(f(p[4]), f(p[22]));
  function draw() {
    const s = v ? C.turn(C.turn(p, 'x2'), "y'") : p; view.draw(s, fix ? true : v ? [] : [4]);
    $('#pg').textContent = t.of(v + 1);
    $('#hold').innerHTML = `${holdText(tag)} ${fix ? t.fixHelp : t.paintHelp}`;
    $('#pal').innerHTML = t.name.map((n, c) => { const left = 9 - p.filter(x => x === c).length; return `<button class="c${c}${c === sel ? ' on' : ''}${left < 0 ? ' bad' : ''}" data-c="${c}" aria-label="${n}">${left > 0 ? left : left < 0 ? '!' : '✔'}</button>`; }).join('');
    $('#bPrev').style.visibility = v ? 'visible' : 'hidden';
    $('#bNext').textContent = v ? t.done : t.turnCube; $('#bNext').classList.toggle('go', !!v);
    $('#bWipe').textContent = wipe ? t.wipeSure : t.wipe;
  }
  $('#pal').onclick = e => { const b = e.target.closest('button'); if (b) { sel = +b.dataset.c; beep(500 + sel * 60, .06); draw(); } };
  $('#bHome').onclick = home;
  $('#bPrev').onclick = () => { v = 0; tell(''); draw(); };
  $('#bWipe').onclick = () => { if (!wipe) { wipe = true; return draw(); } wipe = false; p.forEach((_, i) => { if (fix ? i % 9 !== 4 : i !== 4) p[i] = -1; }); keep(); draw(); };
  $('#bNext').onclick = () => {
    wipe = false;
    if (!v) { if (p[22] < 0) return tell(t.needFront); v = 1; beep(700, .1); tell(''); draw(); return speak(holdText(c => t.name[c])); }
    if (p.includes(-1)) return tell(t.grey);
    const n = [0, 0, 0, 0, 0, 0]; p.forEach(c => { n[c]++; });
    const over = t.many.filter((_, c) => n[c] > 9), under = t.many.filter((_, c) => n[c] < 9);
    if (over.length) return tell(t.tooMany(over.join(t.and), under.join(t.and)));
    const sol = C.solve(p);
    if (!sol) return tell(t.wrong);
    save.paint = null; if (!sol.length) { save.start = null; store(); return finished(); }
    save.start = p; save.i = 0; store(); solving(true);
  };
  draw(); speak(fix ? t.sayFix : holdText(c => t.name[c]) + ' ' + t.paintHelp);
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
    <div class="row"><button class="btn ghost" id="bBack">${t.backBtn}</button><button class="btn ghost" id="bAgain">${t.again}</button><button class="btn big go" id="bNext">${t.did}</button></div>
    <div class="row"><button class="lnk" id="bFlip">${t.flip}</button><button class="lnk" id="bOops">${t.oops}</button><span class="note" id="cnt"></span></div><div id="card"></div>`;
  const view = cubeView(); $('#cv').append(view.scene);
  const card = (html, fn) => { const veil = el('div', 'veil', `<div class="sheet">${html}</div>`); $('#card').append(veil); veil.onclick = e => { const b = e.target.closest('button'); if (b) { veil.remove(); fn(b.dataset.k); } }; };
  const hold = s => { $('#hold').innerHTML = t.after(tag(s[4]), tag(s[22])); };
  function show(withIntro) {
    const st = sol[i], sg = t.stage[st.stage]; save.i = i; store();
    $('#chips').innerHTML = t.stage.slice(1).map((_, k) => `<span class="chip${k + 1 < st.stage ? ' ok' : k + 1 === st.stage ? ' now' : ''}">${k + 1 < st.stage ? '✔' : k + 1}</span>`).join('');
    $('#ttl').textContent = t.stageTtl(st.stage, sg[0]); $('#bar').style.width = (100 * i / sol.length) + '%';
    $('#cnt').textContent = t.left(sol.length - i); $('#bBack').disabled = !i; $('#bMute').textContent = save.mute ? '🔇' : '🔊';
    view.cube.classList.remove('back');
    if (withIntro && (!i || sol[i - 1].stage !== st.stage)) {
      view.stop(); view.draw(states[i]); $('#say').textContent = ''; $('#trick').textContent = ''; hold(states[i]);
      if (i) { fanfare(); rain(['⭐', '🌟'], 14); }
      speak((i ? t.good : '') + sg[1]);
      return card(`${i ? `<div class="stars">${t.stageDone(sol[i - 1].stage)}</div>` : ''}<h2>${t.stageOf(st.stage, sg[0])}</h2><p>${sg[1]}</p><p class="note">${t.turns(count[st.stage])}</p><button class="btn big go">${t.go}</button>`, () => show(false));
    }
    const [em, words] = t.move[st.m];
    $('#say').innerHTML = `<span class="em">${em}</span><span>${words}</span>`;
    $('#trick').innerHTML = st.trick ? `${t.trick[st.trick]} ${Array.from({ length: st.tn }, (_, k) => `<i class="dot${k <= st.ti ? ' on' : ''}"></i>`).join('')}` : '';
    hold(states[i + 1]); speak(words); view.play(st.m, states[i]);
  }
  $('#bNext').onclick = () => { beep(720, .08); if (i + 1 >= sol.length) { save.start = null; save.i = 0; store(); return finished(); } i++; show(true); };
  $('#bBack').onclick = () => { if (i) { i--; beep(400, .08); show(false); } };
  $('#bAgain').onclick = () => show(false);
  $('#bFlip').onclick = () => view.cube.classList.toggle('back');
  $('#bMute').onclick = () => { save.mute = !save.mute; store(); speakStop(); $('#bMute').textContent = save.mute ? '🔇' : '🔊'; };
  $('#bHome').onclick = () => { view.stop(); home(); };
  $('#bOops').onclick = () => { speak(t.oopsSay); card(`<h2>${t.oopsTtl}</h2><p>${t.oopsText}</p><div class="row"><button class="btn ghost" data-k="no">${t.oopsNo}</button><button class="btn" data-k="yes">${t.oopsYes}</button></div>`, k => { if (k === 'yes') { view.stop(); paint(states[i + 1]); } }); };
  show(intro);
}

function finished() {
  app.className = '';
  app.innerHTML = `<h1>${t.finTtl}</h1><p class="say">${t.finText}</p><div id="cv"></div><div class="grow"></div><div class="row"><button class="btn big" id="bNew">${t.finBtn}</button></div><div class="grow"></div>`;
  const v = cubeView(); v.draw(C.fresh()); v.cube.classList.add('spin'); $('#cv').append(v.scene);
  fanfare(); rain(['🎉', '⭐', '🏆', '🧩', '🌈'], 40); speak(t.finSay);
  $('#bNew').onclick = home;
}

home();
})();
