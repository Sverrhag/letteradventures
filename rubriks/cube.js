// The cube and the way to solve it, layer by layer, as a child is taught to.
// A cube is 54 colours: the faces U R F D L B in turn, nine stickers each, row by row.
// Colours: 0 white, 1 red, 2 green, 3 yellow, 4 orange, 5 blue.
(function (root) {
'use strict';
const U = 0, R = 1, F = 2, D = 3, L = 4, B = 5, FACES = 'URFDLB', W = 0;
const NORMAL = [[0, 1, 0], [1, 0, 0], [0, 0, 1], [0, -1, 0], [-1, 0, 0], [0, 0, -1]];
// Where each sticker sits: x to the right, y up, z towards the one who holds the cube.
function geo(i) {
  const f = (i / 9) | 0, r = ((i % 9) / 3) | 0, c = i % 3; let p;
  if (f === U) p = [c - 1, 1, r - 1]; else if (f === D) p = [c - 1, -1, 1 - r]; else if (f === F) p = [c - 1, 1 - r, 1];
  else if (f === B) p = [1 - c, 1 - r, -1]; else if (f === R) p = [1, 1 - r, 1 - c]; else p = [-1, 1 - r, c - 1];
  return { f, r, c, p, n: NORMAL[f] };
}
const GEO = Array.from({ length: 54 }, (_, i) => geo(i));
const key = (p, n) => p.map(v => v + 0).join() + '|' + n.map(v => v + 0).join();
const AT = {}; GEO.forEach((g, i) => { AT[key(g.p, g.n)] = i; });
// A turn: the axis, the layer on it (null: the whole cube), and 1 if it goes with the clock seen from the positive side.
const BASE = { U: [1, 1, 1], D: [1, -1, -1], R: [0, 1, 1], L: [0, -1, -1], F: [2, 1, 1], B: [2, -1, -1], x: [0, null, 1], y: [1, null, 1], z: [2, null, 1] };
function rot(v, a, d) {
  const [x, y, z] = v;
  if (d > 0) return a === 0 ? [x, z, -y] : a === 1 ? [-z, y, x] : [y, -x, z];
  return a === 0 ? [x, -z, y] : a === 1 ? [z, y, -x] : [-y, x, z];
}
const TO = {};
for (const m in BASE) {
  const [a, l, d] = BASE[m];
  const to = GEO.map((g, i) => (l === null || g.p[a] === l) ? AT[key(rot(g.p, a, d), rot(g.n, a, d))] : i);
  const t2 = to.map(j => to[j]), t3 = t2.map(j => to[j]);
  TO[m] = to; TO[m + '2'] = t2; TO[m + "'"] = t3;
}
function turn(s, m) { const to = TO[m], n = s.slice(); for (let i = 0; i < 54; i++) n[to[i]] = s[i]; return n; }
const fi = ch => FACES.indexOf(ch);
// The stickers of the piece at a named place, in the order of the letters: piece('UFR') is its U, F and R sticker.
function piece(name) {
  const fs = [...name].map(fi), p = [0, 0, 0];
  fs.forEach(f => NORMAL[f].forEach((v, k) => { p[k] += v; }));
  return fs.map(f => AT[key(p, NORMAL[f])]);
}
const P = {};
['UF', 'UR', 'UB', 'UL', 'DF', 'DR', 'DB', 'DL', 'FR', 'FL', 'BR', 'BL', 'UFR', 'URB', 'UBL', 'ULF', 'DFR', 'DRB', 'DBL', 'DLF'].forEach(n => { P[n] = piece(n); });
const fresh = () => Array.from({ length: 54 }, (_, i) => (i / 9) | 0);
const solved = t => { for (let i = 0; i < 54; i++) if (t[i] !== t[((i / 9) | 0) * 9 + 4]) return false; return true; };
const SUF = ['', '', '2', "'"];
// The tricks: the sequences of turns that are learnt by heart.
const TRICKS = { T: "R U R' U'", T2: "F' U' F U", RI: "U R U' R' U' F' U F", LI: "U' L' U L U F U' F'", A: "F R U R' U' F'", S: "R U R' U R U2 R' U", N: "U R U' L' U R' U' L", M: "R' D' R D R' D' R D", M2: "D' R' D R D' R' D R" };
const inverse = seq => seq.split(' ').reverse().map(m => m[1] === '2' ? m : m[1] === "'" ? m[0] : m + "'").join(' ');
const apply = (s, seq) => { for (const m of seq.split(' ')) if (m) s = turn(s, m); return s; };

// The steps that solve the cube, or null if no cube can look like this.
// Each step: m the turn, stage 1 to 7, for a turn inside a trick its name, place and length,
// and on the first turn after a decision why: the thoughts behind it, each {k: which thought, ...what it is about,
// hl: the stickers of the piece it is about}.
function solve(start) {
  try { return steps(start); } catch (e) { return null; }
}
function steps(start) {
  let s = start.slice(), stage = 1, guard = 0, pend = []; const out = [];
  if (solved(s)) return out;
  const tick = () => { if (++guard > 300) throw new Error('loop'); };
  const C = f => s[f * 9 + 4];
  // Not every cube has its colours in the same places: the last layer has the colour that sits opposite white on this cube.
  const Y = s[(([U, R, F, D, L, B].find(f => C(f) === W) + 3) % 6) * 9 + 4];
  const note = (k, o) => { pend.push(Object.assign({ k }, o)); };
  const push = (m, trick, ti, tn) => { const st = trick ? { m, stage, trick, ti, tn } : { m, stage }; if (pend.length) { st.why = pend; pend = []; } s = turn(s, m); out.push(st); };
  const run = name => { const ms = TRICKS[name].split(' '); ms.forEach((m, i) => push(m, name, i, ms.length)); };
  // Turns m as few times as makes ok true. The thought is only had if a turn is needed.
  const until = (m, ok, k, o) => { let t = s; for (let n = 0; n < 4; n++) { if (ok(t)) { if (n) { if (k) note(k, o); push(m + SUF[n]); } return; } t = turn(t, m); } throw new Error('stuck'); };
  const okP = (t, n) => P[n].every((i, j) => t[i] === t[fi(n[j]) * 9 + 4]);
  const UE = ['UF', 'UR', 'UB', 'UL'], ME = ['FR', 'FL', 'BR', 'BL'], UC = ['UFR', 'URB', 'UBL', 'ULF'], DC = ['DFR', 'DRB', 'DBL', 'DLF'];

  // 1. The white cross on top, one edge at a time: each by the shortest way that leaves the finished edges where they are.
  const wf = [U, R, F, D, L, B].find(f => C(f) === W);
  const below = ['DF', 'DR', 'DB', 'DL'].every(n => okP(s, n));
  if (!(wf === D && below)) {
    const tip = { [F]: 'x', [B]: "x'", [R]: "z'", [L]: 'z', [D]: 'x2' }[wf]; if (tip) { note('tip'); push(tip); }
    const E = UE.concat(['DF', 'DR', 'DB', 'DL'], ME).map(n => P[n]);
    const MOVES = []; for (const f of FACES) for (const x of ['', '2', "'"]) MOVES.push(f + x);
    // Where the white sticker of the edge with this other colour is, and its whole piece.
    const find = col => { const e = E.filter(e => (s[e[0]] === W && s[e[1]] === col) || (s[e[1]] === W && s[e[0]] === col)); if (e.length !== 1) throw new Error('edge'); return { at: s[e[0][0]] === W ? e[0][0] : e[0][1], hl: e[0] }; };
    const way = cols => {
      const from = cols.map(c => find(c).at), goal = cols.map(c => P['U' + FACES[[F, R, B, L].find(f => C(f) === c)]][0]);
      const g = goal.join(), seen = new Map([[from.join(), null]]); let q = [from];
      while (!seen.has(g)) {
        const nq = []; if (!q.length) throw new Error('cross');
        for (const a of q) for (const m of MOVES) { const to = TO[m], b = a.map(i => to[i]), kb = b.join(); if (!seen.has(kb)) { seen.set(kb, [a, m]); nq.push(b); } }
        q = nq;
      }
      const path = []; for (let a = goal; seen.get(a.join()); ) { const [pa, m] = seen.get(a.join()); path.unshift(m); a = pa; }
      return path;
    };
    const done = [], left = [F, R, B, L].map(f => C(f));
    while (left.length) { tick();
      let best = null, col = 0;
      for (const c of left) { const p = way(done.concat([c])); if (!best || p.length < best.length) { best = p; col = c; } }
      left.splice(left.indexOf(col), 1); done.push(col);
      if (!best.length) continue;
      note('c1', { a: col, hl: find(col).hl });
      // A child cannot see the back: the cube is turned so that a turn of the back becomes a turn of the right side.
      const map = { U: 'U', D: 'D', F: 'F', R: 'R', B: 'B', L: 'L' }, after = { F: 'L', R: 'F', B: 'R', L: 'B', U: 'U', D: 'D' };
      for (const m of best) { let h = map[m[0]]; if (h === 'B') { note('cy'); push('y'); for (const f in map) map[f] = after[map[f]]; h = 'R'; } push(h + m.slice(1)); }
    }
    stage = 2; note('flip', { hl: [] }); push('x2');
  }

  // 2. The white corners, now at the bottom.
  stage = 2; pend = pend.filter(n => n.k === 'flip');
  const many = (t, name, k) => { for (let j = 0; j < k; j++) t = apply(t, TRICKS[name]); return t; };
  while (!DC.every(n => okP(s, n))) { tick();
    const n = UC.find(n => P[n].some(i => s[i] === W));
    if (n) {
      const cols = P[n].map(i => s[i]).filter(c => c !== W); if (cols.length !== 2) throw new Error('corner');
      note('c2find', { a: cols[0], b: cols[1], hl: P[n] });
      until('y', t => cols.includes(t[F * 9 + 4]) && cols.includes(t[R * 9 + 4]), 'c2y', { a: cols[0], b: cols[1] });
      until('U', t => { const c = P.UFR.map(i => t[i]); return c.includes(W) && cols.every(x => c.includes(x)); }, 'c2u');
      // The trick from the right or the one from the front, whichever needs fewer rounds.
      let did = false;
      for (let k = 1; k < 6 && !did; k++) for (const name of ['T', 'T2']) if (okP(many(s, name, k), 'DFR')) { note('c2trick', { dir: P.UFR.findIndex(i => s[i] === W), trick: name, n: k }); for (let j = 0; j < k; j++) run(name); did = true; break; }
      if (!did) throw new Error('corner');
    } else { note('c2none'); until('y', t => !okP(t, 'DFR'), 'c2turn'); note('c2kick', { hl: P.DFR }); run('T'); }
  }

  // 3. The edges of the middle layer.
  stage = 3; pend = [];
  while (!ME.every(n => okP(s, n))) { tick();
    const n = UE.find(n => P[n].every(i => s[i] !== Y));
    if (n) {
      const c2 = s[P[n][0]], c1 = s[P[n][1]];
      note('c3find', { a: c1, b: c2, y: Y, hl: P[n] });
      until('y', t => t[F * 9 + 4] === c1, 'c3y', { a: c1 });
      until('U', t => t[P.UF[0]] === c2 && t[P.UF[1]] === c1, 'c3u', { a: c1 });
      if (C(R) === c2) { note('c3r', { b: c2 }); run('RI'); } else { note('c3l', { b: c2 }); run('LI'); }
    } else { note('c3none', { y: Y }); until('y', t => !okP(t, 'FR'), 'c3turn'); note('c3kick', { hl: P.FR }); run('RI'); }
  }

  // 4. The cross of the last colour.
  stage = 4; pend = [];
  const up = (t, n) => t[P[n][0]] === Y;
  for (;;) { tick();
    const ups = UE.filter(n => up(s, n)), cnt = ups.length; if (cnt === 4) break;
    const hl = ups.map(n => P[n][0]).concat([4]);
    if (cnt === 2) {
      if ((up(s, 'UF') && up(s, 'UB')) || (up(s, 'UL') && up(s, 'UR'))) { note('c4line', { y: Y, hl }); until('U', t => up(t, 'UL') && up(t, 'UR'), 'c4lineU'); }
      else { note('c4L', { y: Y, hl }); until('U', t => up(t, 'UB') && up(t, 'UL'), 'c4LU'); }
    } else if (cnt !== 0) throw new Error('flip'); else note('c4dot', { y: Y, hl });
    note('c4go'); run('A');
  }

  // 5. The edges of the last layer to their sides.
  stage = 5; pend = [];
  const fit = (t, n) => t[P[n][1]] === t[fi(n[1]) * 9 + 4];
  for (;;) { tick();
    let best = 0, bc = -1, t = s;
    for (let k = 0; k < 4; k++) { const c = UE.filter(n => fit(t, n)).length; if (c > bc) { bc = c; best = k; } t = turn(t, 'U'); }
    if (best) { note('c5look', { n: bc, hl: [] }); push('U' + SUF[best]); } if (bc === 4) break; if (bc !== 2) throw new Error('edges');
    const hl = [].concat(...UE.filter(n => fit(s, n)).map(n => P[n]));
    const opposite = (fit(s, 'UF') && fit(s, 'UB')) || (fit(s, 'UL') && fit(s, 'UR'));
    if (opposite) note('c5opp', { hl }); else { note('c5adj', { hl }); until('y', t => fit(t, 'UB') && fit(t, 'UR'), 'c5y'); }
    note('c5go'); run('S');
  }

  // 6. The corners of the last layer to their places.
  stage = 6; pend = [];
  const home = (t, n) => P[n].map(i => t[i]).sort().join() === [...n].map(ch => t[fi(ch) * 9 + 4]).sort().join();
  for (;;) { tick();
    const at = UC.filter(n => home(s, n)), k = at.length; if (k === 4) break;
    if (k === 1) { note('c6one', { hl: P[at[0]] }); until('y', t => home(t, 'UFR'), 'c6y'); } else if (k !== 0) throw new Error('swap'); else note('c6none', { hl: [] });
    note('c6go'); run('N');
  }

  // 7. The corners of the last layer turned the right way. The layers below look broken until the last corner is done.
  stage = 7; pend = [];
  let first = true;
  while (UC.some(n => s[P[n][0]] !== Y)) { tick();
    until('U', t => t[P.UFR[0]] !== Y, first ? 'c7first' : 'c7next', { y: Y, hl: [] });
    const name = many(s, 'M', 1)[P.UFR[0]] === Y ? 'M' : many(s, 'M2', 1)[P.UFR[0]] === Y ? 'M2' : null; if (!name) throw new Error('twist');
    note('c7twist', { y: Y, trick: name, hl: P.UFR }); run(name); first = false;
  }
  until('U', solved, 'c7last', { hl: [] });
  return out;
}

const api = { turn, solve, solved, fresh, apply, inverse, TRICKS, TO, GEO, BASE, P, FACES };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Cube = api;
})(typeof self !== 'undefined' ? self : this);
