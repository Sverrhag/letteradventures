// The animal adventure: a course from Swedish to English in 5 worlds of 10 levels.
// The course itself is data.js (built from tools/adventure/content.txt). Everything the player
// does is kept in the browser's local storage and nothing is sent anywhere.
//
// How the game makes sure a word is understood, not guessed:
// - every question takes one answer only, so the choices cannot be tried one after the other;
// - a wrong answer shows the right one, and the same question comes back twice: soon, and at the end;
// - every word and sentence must also be built from letters or word tiles, with extra tiles that do not
//   belong, and a sentence is also built from listening alone;
// - a level is done when every question has been answered right, and earlier misses come back in later levels.
(() => {
'use strict';
const D = window.AA_DATA, $ = s => document.querySelector(s), app = $('#app');
const rnd = n => Math.floor(Math.random() * n), pick = a => a[rnd(a.length)];
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// The name of a clip; the same sum as in tools/adventure/build.mjs.
const clipId = s => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(16).padStart(8, '0') + s.length.toString(36); };
// The number of the recording: raised when clips are recorded again under their old names, so that no cache keeps the old sound.
const REC = 2;
const svSaid = s => s.replace(/\s*\([^)]*\)/g, '').replace(/\//g, ', ').trim();

const STICKERS = [['🐣','chick','kyckling'],['🐶','dog','hund'],['🐴','horse','häst'],['🐑','sheep','får'],['🐰','rabbit','kanin'],['🦆','duck','anka'],['🐐','goat','get'],['🐮','cow','ko'],['🐭','mouse','mus'],['🐓','rooster','tupp'],
  ['🐻','bear','björn'],['🐿️','squirrel','ekorre'],['🦊','fox','räv'],['🦔','hedgehog','igelkott'],['🦉','owl','uggla'],['🐺','wolf','varg'],['🦌','deer','rådjur'],['🐸','frog','groda'],['🦇','bat','fladdermus'],['🐗','boar','vildsvin'],
  ['🦁','lion','lejon'],['🐘','elephant','elefant'],['🦒','giraffe','giraff'],['🦓','zebra','zebra'],['🐵','monkey','apa'],['🦏','rhino','noshörning'],['🦛','hippo','flodhäst'],['🐆','leopard','leopard'],['🦩','flamingo','flamingo'],['🐪','camel','kamel'],
  ['🐬','dolphin','delfin'],['🦈','shark','haj'],['🐙','octopus','bläckfisk'],['🐢','turtle','sköldpadda'],['🦀','crab','krabba'],['🐳','whale','val'],['🐠','fish','fisk'],['🦭','seal','säl'],['🐧','penguin','pingvin'],['🦞','lobster','hummer'],
  ['🦘','kangaroo','känguru'],['🐨','koala','koala'],['🐊','crocodile','krokodil'],['🐍','snake','orm'],['🦜','parrot','papegoja'],['🕷️','spider','spindel'],['🦎','lizard','ödla'],['🦢','swan','svan'],['🐕','dingo','dingo'],['🏆','champion','mästare']];
const PETS = [['🦘','🐶','🐱','🐰','🦊','🐻'], ['🦄','🐷'], ['🦉','🐺'], ['🦁','🐵'], ['🦈','🐙'], ['🐨','🐲']];
const HATS = ['', '👑', '🧢', '🎓', '🎀', '⛑️'];
const VOICES = [['a', '👩 Mia'], ['b', '👨 Jack'], ['c', '👧 Zoe']];
const SOUNDS = [['pling', '🔔 Pling'], ['boing', '🦘 Boing'], ['prutt', '💨 Prutt'], ['kvack', '🦆 Kvack']];
const PALS = ['#2f9e6e', '#2b7fd9', '#d9547d', '#e2742b', '#7a56d6'];
const SILLY = ['Banan-tastiskt!', 'Du är smartare än en bläckfisk med glasögon!', 'Kängurun gör vågen!', 'Hjärnan växer så det knakar!', 'Ost i hatten, vad du kan!', 'Det där var grymmare än en krokodil i kalsonger!', 'Pruttfarligt bra!', 'Wombaten dansar disco!',
  'Du är snabbare än en gepard på rullskridskor!', 'Koalan ramlade nästan ur trädet av glädje!', 'Superduper-apelsin!', 'Papegojan vill ha din autograf!', 'Yippie kaj-känguru!', 'Hajen ger dig en high five. Försiktigt!', 'Blubb blubb, säger fisken. Det betyder bra jobbat!'];
const PET_SAYS = ['Kittla mig inte!', 'Hihi!', 'Jag är en potatis!', 'Oj, jag pruttade!', 'Wiiiii!', 'Har du sett min hatt?', 'Boing boing!', 'Jag kan flyga! Nästan.', 'G\'day mate!', 'Too easy!'];
const PARADE = ['🐔💨', '🦆🦆🦆', '🐷🛹', '🦘🦘', '🐒🍌', '🐘🎺', '🦖', '🐧🛷', '🚀🐮'];
// What the shop sells: [picture, price, name, what it does in the break games (the key of its voice line), the same in words].
const SHOP = [['🪖', 60, 'Hjälmen', 'life', 'Ett extra liv i spel med liv'], ['🕶️', 80, 'Solglasögonen', 'slow', 'Djuren tittar upp längre i Pricka djuren'], ['🎧', 100, 'Hörlurarna', 'time', 'Tio sekunder längre i alla spel'],
  ['👒', 120, 'Fjäderhatten', 'feather', 'Djuren faller långsammare i Djurregn'], ['🍌', 150, 'Bananhatten', 'banana', 'Gyllene bananer värda fem poäng'], ['🌸', 150, 'Lyckoblomman', 'safe', 'Bajs och kaktusar ger inga minuspoäng'],
  ['🦋', 200, 'Fjärilsvingarna', 'jump2', 'Dubbelhopp i Känguruhopp'], ['🎩', 250, 'Trollkarlshatten', 'head', 'Börja varje spel med tio poäng'], ['🚀', 300, 'Raketen', 'double', 'Dubbla poäng i alla spel'], ['💩', 400, 'Bajshatten', 'poop', 'Bajs och kaktusar ger pluspoäng!'], ['🛸', 500, 'Ufot', 'ufo', 'Fångar allt på skärmen var tionde sekund'],
  ['🧲', 350, 'Magneten', 'magnet', 'Korgen fångar från längre håll i Fruktfångaren'], ['🔮', 400, 'Kristallkulan', 'peek', 'Tjuvkika på alla kort i Djurmemory'], ['🦉', 450, 'Ugglan', 'owl', 'Djuren blinkar långsammare i Härma djuren'], ['⏰', 600, 'Väckarklockan', 'time2', 'Tio sekunder till i alla spel'],
  ['🔥', 700, 'Eldhatten', 'combo', 'Bonuspoäng vid var tredje träff i rad'], ['💖', 900, 'Hjärtat', 'life2', 'Ett extra liv i spel med liv'], ['💎', 1200, 'Diamanten', 'gem', 'Dubbelt så många mynt från alla spel'], ['🦖', 1500, 'Dinosaurien', 'dino', 'Tredubbla poäng i alla spel'], ['🌈', 2000, 'Regnbågen', 'start', 'Börja varje spel med 25 poäng']];
// The second shop: it opens, with new break games and friends, when everything in the first has been bought (S.lv = 2).
// When all of it has been bought too, S.lv = 3.
const SHOP2 = [['🎒', 250, 'Ryggsäcken', 'bag', 'Fem mynt extra efter varje spel'], ['🪐', 300, 'Planeten', 'time3', 'Femton sekunder längre i alla spel'], ['⚡', 400, 'Blixten', 'laser', 'Dubbla laserstrålar i Rymdskeppet'], ['🔦', 450, 'Ficklampan', 'hint', 'Den udda vickar efter en stund i Hitta den udda'],
  ['🐌', 500, 'Rymdsnigeln', 'calm', 'Stjärnmasken och Ufoflyget går lugnare'], ['🧤', 550, 'Rymdhandskarna', 'life3', 'Ett extra liv i spel med liv'], ['🩹', 700, 'Plåstret', 'regen', 'Ett liv tillbaka var femtonde sekund'], ['🌟', 800, 'Superstjärnan', 'star2', 'Stjärnor ger dubbla poäng'],
  ['🍀', 900, 'Lyckoklövern', 'chest', 'Dubbelt så många mynt i paketen'], ['🧠', 1000, 'Superhjärnan', 'brain', 'Dubbla mynt för varje rätt svar'], ['🎟️', 1200, 'Biljettmaskinen', 'tix', 'Ett extra pausspel för varje klar etapp'], ['☄️', 1400, 'Kometen', 'x4', 'Fyrdubbla poäng i alla spel'],
  ['🏆', 1600, 'Guldpokalen', 'gem2', 'Tre gånger så många mynt från alla spel'], ['🤖', 1800, 'Roboten', 'robot', 'En gratis poäng varje sekund'], ['🌌', 2500, 'Galaxen', 'start2', 'Börja varje spel med 50 poäng'], ['🌠', 3000, 'Stjärnfallet', 'ufo2', 'Ufot kommer dubbelt så ofta']];
const ALLSHOP = [...SHOP, ...SHOP2], LVPETS = [['👽', '👾'], ['🐉']];
// The rocket: only the things of the space shop that are packed in it work, and it has few places (S.pack, S.slots).
// More places are bought: the fourth, the fifth and the sixth. So what to buy and what to bring has to be thought over.
const SLOT = [600, 1500, 3000];
// Level 2 has its own sillies.
const SILLY2 = ['Galaktiskt bra!', 'Du är smartare än en robot med tre hjärnor!', 'Rymdvarelserna gör vågen!', 'Hjärnan lyser som en stjärna!', 'Månost i hatten, vad du kan!', 'Det där var grymmare än en alien i kalsonger!', 'Pruttraket-bra!', 'Roboten dansar disco!',
  'Du är snabbare än en komet på rullskridskor!', 'Ufot tappade nästan kon av glädje!', 'Superduper-planet!', 'Rymdvarelsen vill ha din autograf!', 'Bip bop, säger roboten. Det betyder bra jobbat!'];
const PET_SAYS2 = ['Bip bop!', 'Jag är en rymdpotatis!', 'Ta mig till din ledare!', 'Hallå jorden, jag har pruttat!', 'Jag svävar!', 'Blast off!', 'Månen smakar ost!', 'Wiiiii!', 'Kittla inte mitt ufo!', 'G\'day, spaceman!'];
const PARADE2 = ['🛸🐄', '👽👽👽', '🚀🐷', '🤖🤖', '☄️', '🐔🚀', '🌠', '👾👾👾', '🦘🛸'];
const ZEM = ['⭐', '✨', '🌟', '💫', '👽', '🛸', '🪐', '☄️', '🤖', '👾', '🌈', '💥', '🧀', '🚀'];
const ZSAY = ['Aj!', 'Det kittlas!', 'Bip bop!', 'Hihi!', 'Pling plong!', 'En gång till!', 'Oj, där satt den!', 'Jag är gjord av månost!', 'Blubb!', 'Hoppsan!', 'Zzzap!', 'Kittla mig inte!', 'Pruttraket!'];
const BOSS = [['🦹', 'Morotstjuven'], ['🧌', 'Skogstrollet'], ['👹', 'Savannbusen'], ['🦑', 'Kapten Bläck'], ['🧙‍♂️', 'Ordtjuven']];
const CARRY = ['🐶', '🐱', '🐰', '🦊', '🐻', '🐼', '🐨', '🐸', '🐵', '🐷', '🐮', '🦁', '🐧', '🦉'];
const ASK = { hear: 'Vilket ord hör du?', pairs: 'Para ihop orden', intro: ['Nytt ord', 'Ny mening'], pickSv: 'Vad betyder ordet?', pickEn: 'Vilket ord är det på engelska?', spell: 'Skriv ordet på engelska', mean: 'Vad betyder meningen?', build: 'Bygg meningen på engelska', dict: 'Lyssna och bygg meningen' };
const CONF = [['is', 'are', 'am', 'be'], ['a', 'an', 'the'], ['he', 'she', 'it', 'they', 'we', 'you', 'I'], ['in', 'on', 'under', 'at', 'to'], ['do', 'does', "don't"], ['have', 'has', 'had'], ['my', 'your', 'his', 'her', 'our', 'their'],
  ['this', 'that'], ['was', 'were'], ['can', "can't", 'will'], ['me', 'him', 'us'], ['what', 'where', 'who', 'when', 'why', 'how'], ['big', 'small', 'little'], ['yes', 'no'], ['and', 'but', 'or']];

// ---- What is kept ----
const KEY = 'zoo1';
const DEF = { name: null, done: {}, tix: 0, coins: 0, own: [], told: {}, route: {}, gold: {}, stat: {}, run: null, hi: {}, rhyme: {}, oz: {}, lv: 1, pack: [], slots: 3, deal: null, set: { look: 'space', voice: 'a', pal: 0, pet: '🦘', hat: '', wear: [], snd: 'pling', silly: true, sv: true } };
let S = (() => { try { const s = JSON.parse(localStorage.getItem(KEY)); return s && typeof s === 'object' ? Object.assign({}, DEF, s, { set: Object.assign({}, DEF.set, s.set) }) : structuredClone(DEF); } catch { return structuredClone(DEF); } })();
if (S.run && (!S.run.st || !S.run.v)) S.run = null;
S.own = [...S.own]; S.told = Object.assign({}, S.told); S.route = Object.assign({}, S.route); S.gold = Object.assign({}, S.gold);
// What the friend wears: up to three things. Before, it was one (set.hat), which is taken over.
S.set.wear = Array.isArray(S.set.wear) && S.set.wear !== DEF.set.wear ? S.set.wear.slice(0, 3) : S.set.hat ? [S.set.hat] : [];
const wear = h => { const w = S.set.wear, i = w.indexOf(h); if (i >= 0) w.splice(i, 1); else { w.push(h); if (w.length > 3) w.shift(); } save(); }; S.rhyme = Object.assign({}, S.rhyme); S.oz = Object.assign({}, S.oz);
// The rocket: what is packed has been bought, and fits. Things bought before there was a rocket are packed as far as there is room.
S.slots = Math.max(3, Math.min(3 + SLOT.length, S.slots | 0)); S.pack = (Array.isArray(S.pack) ? S.pack : []).filter(h => S.own.includes(h)).slice(0, S.slots);
if (!S.packed) { for (const x of SHOP2) if (S.own.includes(x[0]) && !S.pack.includes(x[0]) && S.pack.length < S.slots) S.pack.push(x[0]); S.packed = 1; }
// Once: a place in the rocket that was bought before the purchase asked "are you sure?" gets its 600 coins back, and the place is kept.
let gift = 0; if (!S.gift1) { if (S.slots > 3) { S.coins += 600; gift = 600; } S.gift1 = 1; }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
const lvl = () => S.lv || 1, shopDone = L => L.every(x => S.own.includes(x[0])), wait = ms => new Promise(r => setTimeout(r, ms));
// A thing that has been bought, by what it does.
const active = x => S.own.includes(x[0]) && (!SHOP2.includes(x) || S.pack.includes(x[0]));
const perk = k => { const it = ALLSHOP.find(x => x[3] === k); return !!it && active(it); };
// From level 2 the whole game looks different: night, space and neon. The old look can be had back in the settings.
const space = () => lvl() >= 2 && S.set.look !== 'old';
const stars = () => Object.values(S.done).reduce((a, b) => a + b, 0);
const open = li => li === 0 || S.done[li - 1] > 0;
const nextLevel = () => { let i = 0; while (S.done[i] && i < D.levels.length - 1) i++; return i; };
const worldsDone = () => [0, 1, 2, 3, 4].filter(w => S.done[w * 10 + 9]).length;
const item = st => D.levels[st.li][st.t === 'w' ? 'words' : 'sents'][st.i];
const statKey = st => st.t + st.li + '.' + st.i;

// The words taught up to each level, and the words that keep their capital letter.
const TAUGHT = new Map(), CAPS = new Set();
D.levels.forEach((l, li) => l.words.forEach(([en]) => en.split(' ').forEach(t => { if (!TAUGHT.has(t)) TAUGHT.set(t, li); if (/^[A-Z]/.test(t)) CAPS.add(t); })));
const toks = en => en.replace(/[.,!?]/g, '').split(' ').map(t => CAPS.has(t) ? t : t.toLowerCase());

// A Swedish sentence can often be said in more than one way in English. What means the same is right too:
// [when the Swedish says this, this English word, counts as this one].
const SAME = [[/\blite[nt]/, /\bsmall\b/g, 'little'], [/snäll/, /\bkind\b/g, 'nice'], [/rolig/, /\bfunny\b/g, 'fun'], [/måste/, /\bneed to\b/g, 'have to'], [/\bklar\b/, /\bready\b/g, 'finished'], [/kompis/, /\bmate\b/g, 'friend'],
  [/på (bondgården|stranden)/, /\bon the (farm|beach)\b/g, 'at the $1'], [/i skolan/, /\bin school\b/g, 'at school'], [/\bska\b/, /\b(i(?= am)|(?:he|she|it)(?= is)|(?:we|you|they)(?= are)) (?:am|is|are) going to (?!the\b|school\b)/g, '$1 will ']];
const LONG = [[/\b(it|where|what|that|who)'s\b/g, '$1 is'], [/\bdon't\b/g, 'do not'], [/\bcan't\b/g, 'can not'], [/\bi'm\b/g, 'i am'], [/\byou're\b/g, 'you are']];
// Two words of one lesson can share a translation: kind is "snäll", nice is "snäll/trevlig".
const parts = sv => sv.toLowerCase().split('/').map(x => x.trim()), shares = (a, b) => parts(a).some(x => parts(b).includes(x));
const covers = (a, b) => parts(a).every(x => parts(b).includes(x)) || parts(b).every(x => parts(a).includes(x));
// When it happens may be said first or last: "Today I want to swim", "I want to swim today".
const WHEN = /^(today|yesterday|tomorrow|now|sometimes|soon|every day|after school|before i eat|in the morning|at night|at recess|on (?:mon|tues|wednes|thurs|fri|satur|sun)day) ((?:i|you|he|she|it|we|they|the|my|your|his|her|our|their)\b.*)$/;
const plain = (t, sv) => { sv = sv.toLowerCase(); t = t.toLowerCase();
  for (const [a, b] of LONG) t = t.replace(a, b);
  for (const [w, a, b] of SAME) if (w.test(sv)) t = t.replace(a, b);
  return t.replace(/^please (.+)$/, '$1 please').replace(WHEN, '$2 $1'); };
function sameMeaning(said, en, sv) {
  const want = plain(en, sv), one = /\b(en|ett)\b/i.test(sv), is = t => plain(t, sv) === want;
  return is(said) || one && (is(said.replace(/\bone\b/gi, 'a')) || is(said.replace(/\bone\b/gi, 'an')) || plain(said, sv) === want.replace(/\bone\b/g, 'a'));
}

// ---- Sound ----
const au = new Audio(); let ctx;
function say(v, text) {
  return new Promise(res => { au.pause(); au.onended = au.onerror = res; au.src = `audio/${v}/${clipId(text)}.mp3?r=${REC}`; au.play().catch(res); });
}
const sayEn = t => say(S.set.voice, t), saySv = t => say('s', svSaid(t));
function tone(f1, f2, dur, type = 'sine', at = 0, vol = .18) {
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + at;
    o.type = type; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
    o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur);
  } catch {}
}
const SFX = {
  pling: () => { tone(880, 880, .12); tone(1320, 1320, .25, 'sine', .1); },
  boing: () => { tone(180, 520, .18, 'sine'); tone(520, 240, .25, 'sine', .16); },
  prutt: () => { tone(110, 55, .45, 'sawtooth', 0, .22); tone(95, 70, .12, 'square', .1, .08); },
  kvack: () => { tone(520, 380, .12, 'square', 0, .1); tone(500, 360, .14, 'square', .16, .1); },
  bad: () => tone(200, 140, .3, 'triangle', 0, .2),
  laser: () => tone(1400, 200, .22, 'sawtooth', 0, .08), blip: () => { tone(700, 1400, .08, 'square', 0, .06); tone(1400, 700, .08, 'square', .09, .06); }, warp: () => tone(120, 1200, .5, 'sine', 0, .12),
  pop: () => tone(600, 900, .07),
  fanfare: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, f, .22, 'triangle', i * .15, .2)),
};

// The player's name is said by the Swedish voice. Its recording comes from the name packs of the main game
// (/audio/sv/v3/names/, the same voice): the whole pack of the first letter is fetched and the name is cut
// out here, so that the web host only learns the first letter. A name that is not in the packs is not said.
let nameClip = null, nameOf = null, nameLoading = Promise.resolve();
async function loadName() {
  const k = (S.name || '').trim().toLocaleLowerCase('sv'); if (nameOf === k) return; nameOf = k; nameClip = null;
  const flat = k.normalize('NFD').replace(/[\u0300-\u036f]/g, ''), file = /^[a-z]/.test(flat) ? flat[0] : '0';
  try { const index = await (await fetch(`../audio/sv/v3/names/${file}.json`)).json(), hit = index[k] || index[flat]; if (!hit) return;
    const bytes = await (await fetch(`../audio/sv/v3/names/${file}.bin`)).arrayBuffer(); if (nameOf === k) nameClip = bytes.slice(hit[0], hit[0] + hit[1]); } catch {}
}
// "Bra jobbat," and the name, joined into one sound. Without a recorded name, nothing is said and false comes back.
let joinedUrl = null;
async function sayNamed(key, text) {
  if (!S.set.sv || !nameClip) return false;
  text = text || pick(D.named[key]);
  try { const r = await fetch(`audio/s/${clipId(text)}.mp3?r=${REC}`); if (!r.ok) return false;
    if (joinedUrl) URL.revokeObjectURL(joinedUrl); joinedUrl = URL.createObjectURL(new Blob([await r.arrayBuffer(), nameClip], { type: 'audio/mpeg' }));
    await new Promise(res => { au.pause(); au.onended = au.onerror = res; au.src = joinedUrl; au.play().catch(res); }); return true; } catch { return false; }
}
const withName = text => `${text} ${S.name}!`;
async function nameThen(v, text) {
  if (!nameClip) return say(v, text);
  try { const r = await fetch(`audio/${v}/${clipId(text)}.mp3?r=${REC}`); if (!r.ok) return say(v, text);
    if (joinedUrl) URL.revokeObjectURL(joinedUrl); joinedUrl = URL.createObjectURL(new Blob([nameClip, await r.arrayBuffer()], { type: 'audio/mpeg' }));
    await new Promise(res => { au.pause(); au.onended = au.onerror = res; au.src = joinedUrl; au.play().catch(res); }); } catch { return say(v, text); }
}
const hasName = () => !!(nameClip && S.set.sv);

// Things said one after the other; a new chain, or a new screen, ends the one before.
let chainId = 0;
const chain = (...fns) => { const id = ++chainId; return (async () => { for (const f of fns) { if (id !== chainId) return false; await f(); } return id === chainId; })(); };
const tell = key => S.set.sv ? say('s', pick(D.ui[key])) : Promise.resolve();
// What a word or sentence means, said in Swedish: "betyder ledsen", or "Det betyder:" and the sentence.
const means = (t, sv) => () => !S.set.sv ? Promise.resolve() : t === 'w' ? say('s', `betyder ${svSaid(sv)}.`) : say('s', pick(D.ui.means)).then(() => say('s', sv));

// ---- The scenery of each world: things to look at and to poke ----
const GOALS = ['🥕', '🍯', '🍌', '🐟', '🪃'];
// [picture, what it turns into when poked, left %, bottom vh, size vmin, movement]
const SCENES = {
  farm: { sky: ['#aee3ff', '#e9f7d0'], ground: '#8fce6a', props: [['☀️', '😎', 88, 78, 13, 'turn'], ['☁️', '🌧️', 12, 80, 13, 'drift'], ['☁️', '🌈', 55, 86, 9, 'drift2'], ['🏡', '🐔', 3, 11, 15, 'sway'], ['🚜', '💨', 22, 10, 10, ''], ['🌻', '🐝', 70, 10, 8, 'sway'], ['🐄', '🥛', 82, 10, 10, ''], ['🌾', '🐭', 93, 10, 8, 'sway']] },
  forest: { sky: ['#bfe8d8', '#e3f4c4'], ground: '#5fae6a', props: [['☁️', '🌧️', 20, 82, 12, 'drift'], ['🌤️', '🌈', 86, 80, 12, ''], ['🌲', '🐿️', 2, 10, 17, 'sway'], ['🌳', '🦉', 13, 10, 14, 'sway'], ['🍄', '🧚', 27, 10, 6, ''], ['🪵', '🐛', 68, 10, 8, ''], ['🎋', '🐼', 80, 10, 16, 'sway'], ['🌳', '🐒', 91, 10, 13, 'sway']] },
  savanna: { sky: ['#ffd58a', '#ffe9bd'], ground: '#d9b25f', props: [['☀️', '🥵', 80, 76, 16, 'turn'], ['☁️', '🦅', 25, 84, 9, 'drift2'], ['🌴', '🐒', 3, 10, 16, 'sway'], ['🪨', '🦎', 20, 10, 7, ''], ['⛰️', '🌋', 62, 11, 15, ''], ['🌾', '🦁', 78, 10, 9, 'sway'], ['🌴', '🦒', 90, 10, 14, 'sway']] },
  sea: { sky: ['#9fdcff', '#d6f3ff'], ground: '#2f8fd1', props: [['☀️', '😎', 10, 78, 12, 'turn'], ['☁️', '🌧️', 60, 84, 12, 'drift'], ['⛵', '🏴‍☠️', 8, 10, 12, 'bob'], ['🏝️', '🦜', 84, 10, 15, ''], ['🐟', '🐡', 30, 6, 7, 'bob'], ['🦀', '🦞', 70, 10, 7, ''], ['🐚', '🫧', 58, 9, 6, '']] },
  outback: { sky: ['#ffcf9f', '#ffe9c8'], ground: '#c8743a', props: [['☀️', '🥵', 86, 76, 15, 'turn'], ['☁️', '🦅', 30, 86, 9, 'drift2'], ['🌵', '🦎', 3, 10, 13, ''], ['🪃', '🌀', 20, 60, 8, 'turn'], ['🪨', '🐍', 64, 10, 12, ''], ['🌳', '🐨', 80, 10, 16, 'sway'], ['🌵', '🦘', 93, 10, 10, '']] },
  city: { sky: ['#b9dcff', '#ffe8d2'], ground: '#b9b3a8', props: [['🌤️', '🌈', 86, 80, 12, ''], ['☁️', '🎈', 15, 84, 11, 'drift'], ['🏰', '👑', 2, 10, 16, ''], ['🏠', '🐈', 16, 10, 10, ''], ['🚲', '🛴', 28, 10, 7, ''], ['⛲', '🐦', 66, 10, 9, ''], ['🏛️', '🕊️', 78, 10, 14, ''], ['🚌', '💨', 91, 10, 9, '']] },
  desert: { sky: ['#ffe0a3', '#fff1cf'], ground: '#e8c27a', props: [['☀️', '🥵', 84, 76, 16, 'turn'], ['☁️', '🦅', 30, 86, 8, 'drift2'], ['🌴', '🥥', 3, 10, 15, 'sway'], ['🐪', '💦', 18, 10, 10, ''], ['⛺', '🔥', 66, 10, 10, ''], ['🏜️', '🦂', 80, 10, 14, ''], ['🌵', '🦎', 93, 10, 10, '']] },
  mountain: { sky: ['#b7dcff', '#e8f3ff'], ground: '#9fbf8f', props: [['🌤️', '🌈', 12, 80, 12, ''], ['☁️', '🌨️', 55, 84, 12, 'drift'], ['🏔️', '⛷️', 0, 10, 22, ''], ['🌲', '🦅', 20, 10, 11, 'sway'], ['🐐', '🧀', 30, 10, 7, ''], ['⛰️', '🌋', 66, 10, 17, ''], ['🏕️', '🔥', 82, 10, 10, ''], ['🌲', '🐻', 93, 10, 12, 'sway']] },
  jungle: { sky: ['#bfeacc', '#e6f7c8'], ground: '#3f9a5a', props: [['🌤️', '🌈', 86, 80, 12, ''], ['☁️', '🌧️', 25, 84, 11, 'drift'], ['🌴', '🐒', 2, 10, 17, 'sway'], ['🌿', '🐍', 16, 10, 9, 'sway'], ['🦜', '🪶', 26, 30, 7, 'bob'], ['🪷', '🐸', 66, 10, 7, ''], ['🌴', '🦧', 80, 10, 16, 'sway'], ['🎋', '🐅', 92, 10, 13, 'sway']] },
  map: { sky: ['#8fd3f4', '#8fd3f4'], ground: '#8fd3f4', props: [] },
  space: { sky: ['#0b1030', '#3a2378'], ground: '#8d8aa8', props: [['🌍', '🌎', 6, 68, 16, 'turn'], ['🪐', '💫', 80, 70, 14, 'bob'], ['⭐', '🌟', 30, 84, 5, 'bob'], ['✨', '🌠', 55, 78, 6, 'bob'], ['⭐', '🌟', 68, 58, 4, 'bob'], ['🛰️', '📡', 42, 62, 8, 'drift2'], ['👽', '🖖', 3, 10, 10, 'sway'], ['🛸', '🐄', 20, 10, 10, 'bob'], ['🌋', '💥', 66, 10, 12, ''], ['🤖', '💃', 90, 10, 10, 'sway']] },
};
// By night: the sky is dark, the sun is a moon, the clouds are saucers, and what pops out of things comes from space.
const NIGHT = { farm: '#2f5a3a', forest: '#1f4a3a', savanna: '#6a5326', sea: '#123f6e', outback: '#6e3a1f', city: '#4a4658', desert: '#7a6233', mountain: '#3f5a48', jungle: '#1c4a30' };
const night = w => { const sc = SCENES[w], sky = { '☀️': '🌝', '🌤️': '🌙', '☁️': '🛸' }, alts = ['👽', '🤖', '👾', '🌠', '🐄', '🧀', '💫'];
  if (w === 'map') return { sky: ['#0b1030', '#0b1030'], ground: '#0b1030', props: [] }; if (!NIGHT[w]) return sc;
  return { sky: ['#0b1030', '#3a2378'], ground: NIGHT[w], props: [...sc.props.map((p, i) => [sky[p[0]] || p[0], i % 2 || sky[p[0]] ? alts[i % alts.length] : p[1], ...p.slice(2)]), ['⭐', '🌟', 38, 70, 4, 'bob'], ['✨', '💫', 62, 66, 5, 'bob'], ['🪐', '👽', 47, 88, 7, 'bob'], ['⭐', '🌠', 74, 90, 3, 'bob']] }; };
let sceneW = '', sceneKey = '';
function scene(w) {
  const el = $('#scene'); w = w || sceneW || 'farm'; document.body.dataset.sc = w; const key = w + (space() ? '*' : ''); if (!el || sceneKey === key) return; sceneW = w; sceneKey = key; const sc = space() ? night(w) : SCENES[w];
  el.style.background = `linear-gradient(${sc.sky[0]}, ${sc.sky[1]} 87%, ${sc.ground} 87%)`;
  el.innerHTML = sc.props.map(([em, alt, x, y, size, mv], i) => `<button class="prop ${mv}" data-i="${i}" style="left:${x}%;bottom:${y}vh;font-size:${size}vmin">${em}</button>`).join('');
  el.querySelectorAll('.prop').forEach(b => b.onclick = () => { if (!S.set.silly || b.dataset.on) return; const [em, alt] = sc.props[+b.dataset.i];
    b.dataset.on = 1; b.textContent = alt; b.classList.add('poke'); pick(space() ? [SFX.laser, SFX.blip, SFX.warp, SFX.prutt] : [SFX.boing, SFX.kvack, SFX.pop, SFX.prutt])(); setTimeout(() => { b.textContent = em; b.classList.remove('poke'); delete b.dataset.on; }, 1800); });
}
// An animal that runs along the ground.
function critter() { const el = document.createElement('div'); el.className = 'fly low'; el.textContent = pick(space() ? ['🤖', '👽', '👾', '🛸', '🐄💨', '🦘🚀', '🐔🚀'] : ['🐓', '🐇', '🦔', '🐢', '🦆', '🐕', '🦘', '🐖💨', '🐈']); el.style.animationDuration = 3 + Math.random() * 3 + 's'; document.body.append(el); setTimeout(() => el.remove(), 6500); }

// ---- Silly things, which change nothing in the course ----
function parade() { const el = document.createElement('div'); el.className = 'fly'; el.textContent = pick(space() ? PARADE2 : PARADE); el.style.top = 10 + rnd(60) + 'vh'; el.style.animationDuration = 2 + Math.random() * 2 + 's'; document.body.append(el); setTimeout(() => el.remove(), 4500); }
function rain(ems, n = 18) { for (let i = 0; i < n; i++) { const el = document.createElement('div'); el.className = 'drop'; el.textContent = pick(ems); el.style.left = rnd(95) + 'vw'; el.style.animationDuration = 1.5 + Math.random() * 2 + 's'; el.style.animationDelay = Math.random() * .8 + 's'; document.body.append(el); setTimeout(() => el.remove(), 4800); } }
function bubble(text, ms = 2200) { const p = $('#pet'); if (!p) return; (p.querySelector('#say') || {}).remove?.(); const b = document.createElement('span'); b.id = 'say'; b.textContent = text; p.append(b); setTimeout(() => b.remove(), ms); }
function petTrick() {
  const p = $('#pet'); if (!p) return;
  const k = pick(['hop', 'spin', 'flip', 'grow', 'prutt']);
  if (k === 'prutt') { SFX.prutt(); bubble('💨 ' + pick(space() ? PET_SAYS2 : PET_SAYS)); p.classList.add('hop'); setTimeout(() => p.classList.remove('hop'), 600); return; }
  SFX.boing(); p.classList.add(k); bubble(pick(space() ? PET_SAYS2 : PET_SAYS)); setTimeout(() => p.classList.remove(k), k === 'hop' ? 600 : 1500);
}
const petHtml = () => `<button id="pet" aria-label="Kompis">${S.set.pet}${S.set.wear.map((h, i) => `<span class="hat h${i}">${h}</span>`).join('')}</button>`;

// ---- Screens ----
let screen = '', stopGame = null, touched = false, mapTold = false;
function show(name, html, sc) {
  if (stopGame) { stopGame(); stopGame = null; }
  chainId++; au.pause(); screen = name; app.classList.remove('quake'); app.innerHTML = html;
  document.body.dataset.pal = S.set.pal; document.body.dataset.look = space() ? 'space' : ''; scene(sc);
}
const on = (sel, fn) => app.querySelectorAll(sel).forEach(el => el.onclick = ev => fn(el, ev));

function start() {
  if (S.name == null) {
    show('start', `<div class="center"><div class="pic">⛪ ➜ 🦘</div><h1>Djuräventyret</h1><p><b>Sagan om Polly och Ordtjuven</b> 🦜🧙‍♂️</p><div class="card"><p>Vad heter du? Skriv ditt förnamn, så säger rösten det.</p><input type="text" id="nm" maxlength="20" autocomplete="off"><p><button class="btn big" id="go">${Object.keys(S.done).length || S.run ? 'Fortsätt äventyret ➜' : 'Starta äventyret ➜'}</button></p></div></div>`);
    $('#go').onclick = () => { S.name = $('#nm').value.trim(); save(); SFX.fanfare(); nameLoading = loadName(); mapTold = false; map(); };
  } else map();
}

// ---- The map: the journey from Lund to Gold Coast ----
const J = window.AA_JOURNEY, LAND = window.AA_LAND;
const routeOf = r => r === 0 ? 'A' : S.route[r];
const stopsOf = (r, x) => J.parts[r][x || routeOf(r) || 'A'].stops;
const stopOf = li => stopsOf(Math.floor(li / 10))[li % 10];
const fromOf = li => li % 10 ? stopOf(li - 1) : li ? J.parts[li / 10 - 1].A.stops[9] : J.start;
let mv = 0;
function map(view) {
  const nx = nextLevel(), allDone = !!S.done[D.levels.length - 1];
  mv = view ?? Math.floor(nx / 10);
  show('map', `<div class="top"><h1>${S.set.pet} ${esc(S.name || 'Djuräventyret')}</h1>${lvl() > 1 ? `<span class="chip lv">${lvl() > 2 ? '👑' : '🚀'} Nivå ${lvl()}</span>` : ''}<span class="chip">⭐ ${stars()}</span><button class="chip" id="bShop">${lvl() > 1 ? '🛒 Rymdaffär' : '🛍️ Affär'} · 🪙 ${S.coins}</button><span class="chip">🦜 ${Object.keys(S.done).reduce((n, li) => n + D.levels[li].words.length, 0)} ord</span><button class="chip" id="bMini">🎮 Pausspel ${S.tix}</button><button class="chip" id="bAlbum">📒 Klistermärken</button><button class="chip" id="bSet">⚙️</button></div>
    <div class="worlds">${D.worlds.map((x, i) => `<button data-w="${i}" class="${i === mv ? 'on' : ''}"><b>${open(i * 10) ? x.em : '🔒'}</b>${esc(x.name)}</button>`).join('')}<button data-w="all" class="${mv === 'all' ? 'on' : ''}"><b>🌍</b>Hela resan</button></div>
    <div class="mapbox" id="mapbox"></div>`, 'map');
  on('[data-w]', el => { SFX.pop(); map(el.dataset.w === 'all' ? 'all' : +el.dataset.w); });
  // The view: the stops of one part, or of the whole journey, with the land drawn under them.
  const box = $('#mapbox'), W = box.clientWidth || 1000, H = box.clientHeight || 600, parts = mv === 'all' ? [0, 1, 2, 3, 4] : [mv];
  const routes = r => routeOf(r) ? [routeOf(r)] : ['A', 'B'];
  const pts = parts.flatMap(r => [fromOf(r * 10), ...routes(r).flatMap(x => stopsOf(r, x))]), lat = pts.map(p => p.y);
  const kx = Math.cos((Math.min(...lat) + Math.max(...lat)) / 2 * Math.PI / 180), P = p => [p.x * kx, -p.y];
  const xs = pts.map(p => P(p)[0]), ys = pts.map(p => P(p)[1]);
  let x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const px = (x1 - x0) * .1 + 1.2, py = (y1 - y0) * .14 + 1.2; x0 -= px; x1 += px; y0 -= py; y1 += py * 1.9;
  let vw = x1 - x0, vh = y1 - y0;
  if (vw / vh < W / H) { const n = vh * W / H; x0 -= (n - vw) / 2; vw = n; } else { const n = vw * H / W; y0 -= (n - vh) / 2; vh = n; }
  const f = p => p[0].toFixed(2) + ' ' + p[1].toFixed(2), m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const path = poly => { const q = poly.map(([x, y]) => P({ x, y })); return 'M' + f(m(q[q.length - 1], q[0])) + q.map((p, i) => 'Q' + f(p) + ' ' + f(m(p, q[(i + 1) % q.length]))).join('') + 'Z'; };
  const u = vh / 100;
  const line = (r, x) => { const mine = routeOf(r) === x; return `<polyline points="${[fromOf(r * 10), ...stopsOf(r, x)].map(p => f(P(p)).replace(' ', ',')).join(' ')}" fill="none" stroke="${mine ? '#7a4b1e' : x === 'A' ? '#e2742b' : '#7a56d6'}" stroke-width="${u * .8}" stroke-dasharray="${u * .1} ${u * 1.9}" stroke-linecap="round"/>`; };
  const at = p => `left:${((P(p)[0] - x0) / vw * 100).toFixed(2)}%;top:${((P(p)[1] - y0) / vh * 100).toFixed(2)}%`;
  const inside = p => { const [x, y] = P(p); return x > x0 && x < x0 + vw && y > y0 && y < y0 + vh; };
  let html = `<svg viewBox="${x0.toFixed(2)} ${y0.toFixed(2)} ${vw.toFixed(2)} ${vh.toFixed(2)}" preserveAspectRatio="none"><path d="${LAND.land.map(path).join('')}" fill="#bfe6a0" stroke="#74b86c" stroke-width="${u * .6}" stroke-linejoin="round"/><path d="${LAND.sea.map(path).join('')}" fill="#8fd3f4"/>${[0, 1, 2, 3, 4].flatMap(r => routes(r).map(x => line(r, x))).join('')}</svg>`;
  html += LAND.deco.filter(([, x, y]) => inside({ x, y })).map(([em, x, y]) => `<span class="deco" style="${at({ x, y })}">${em}</span>`).join('');
  const mark = (li, s) => S.done[li] ? (S.gold[li] ? '👑' : '⭐'.repeat(S.done[li])) : open(li) ? s.e : '🔒';
  if (mv === 'all') {
    html += [0, 1, 2, 3, 4].flatMap(r => routes(r).flatMap(x => stopsOf(r, x).map((s, i) => `<i class="dot ${routeOf(r) && S.done[r * 10 + i] ? 'done' : ''}" style="${at(s)}"></i>`))).join('');
    html += `<span class="stop tag" style="${at(J.start)}"><b>${J.start.e}</b><small>${J.start.n}</small></span><span class="stop tag" style="${at(stopsOf(4, 'A')[9])}"><b>🏁</b><small>Gold Coast</small></span>`;
  } else {
    const a = fromOf(mv * 10);
    html += `<span class="stop tag" style="${at(a)}"><b>${a.e}</b><small>${esc(a.n)}</small></span>`;
    if (routeOf(mv)) html += stopsOf(mv).map((s, i) => { const li = mv * 10 + i; return `<button class="stop ${S.done[li] ? 'done' : li === nx ? 'next' : open(li) ? '' : 'lock'}" data-li="${li}" style="${at(s)}"><b>${mark(li, s)}</b><small>${esc(s.n)}</small></button>`; }).join('');
    else html += ['A', 'B'].flatMap(x => stopsOf(mv, x).slice(0, 9).map(s => `<span class="stop ghost ${x}" style="${at(s)}"><b>${s.e}</b><small>${esc(s.n)}</small></span>`)).join('') + (s => `<span class="stop tag" style="${at(s)}"><b>${s.e}</b><small>${esc(s.n)}</small></span>`)(stopsOf(mv, 'A')[9]);
  }
  // Where the traveller is: between two stops, a quarter of the way further for every stage done.
  if (!allDone) { const a = fromOf(nx), b = stopOf(nx), t = (S.run && S.run.li === nx ? S.run.s : 0) / 4, here = { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }; if (inside(here)) html += `<span class="me2" style="${at(here)}">${S.set.pet}</span>`; }
  const pick1 = !allDone && !routeOf(Math.floor(nx / 10));
  html += `<button class="btn big cta" id="bGo">${allDone ? '🏆 Visa diplomet' : pick1 ? '🔀 Välj väg' : `Fortsätt resan mot ${esc(stopOf(nx).n)} ➜`}</button><span class="bonus"><button class="rhy" id="bOz">🦘 Djur i Australien${D.oz.some(a => !S.oz[a.en]) ? '<i>✨</i>' : ''}</button><button class="rhy" id="bRhyme">🎵 Ramsor${D.rhymes.some(r => !S.rhyme[r.key]) ? '<i>✨</i>' : ''}</button></span><span class="chip left">${allDone ? 'Framme i Gold Coast! 🏁' : `🏁 ${stopOf(nx).st ? leftKm(nx) : ''} km kvar`}</span>`;
  box.innerHTML = html;
  on('[data-li]', el => { const li = +el.dataset.li; if (!open(li)) { SFX.bad(); return; } go(li); });
  $('#bGo').onclick = () => allDone ? diploma() : go(nx);
  $('#bMini').onclick = mini; $('#bAlbum').onclick = album; $('#bSet').onclick = settings; $('#bShop').onclick = () => shop(true); $('#bRhyme').onclick = () => { SFX.pop(); rhymes(true); }; $('#bOz').onclick = () => { SFX.pop(); ozHub(true); };
  if (gift) { const n = gift; gift = 0; save(); setTimeout(() => { SFX.fanfare(); rain(['🪙'], 24); const b = document.createElement('div'); b.className = 'zsay'; b.style.cssText = 'left:50%;top:45%;animation-duration:6s;font-size:1.4em'; b.textContent = `🎁 Du fick tillbaka ${n} mynt!`; document.body.append(b); setTimeout(() => b.remove(), 6000); }, 600); }
  if (touched && !mapTold) { mapTold = true; chain(() => Promise.race([nameLoading, new Promise(r => setTimeout(r, 1500))]).then(() => sayNamed('hi')), () => tell('map')); }
}
// How far it is left, as the voice last said it.
const leftKm = li => { const s = stopOf(li), n = S.run && S.run.li === li ? S.run.s : 0, text = n ? s.st[n - 1] : li ? fromOf(li).ar || '' : ''; const m = /(\d[\d ]*) kilometer/.exec(text); return m ? m[1] : J.total; };
function go(li) { SFX.pop(); const r = Math.floor(li / 10); if (!routeOf(r)) return fork(r, li); if (!S.run || S.run.li !== li) S.run = newRun(li); save(); preload(li); if (S.run.s === 0 && S.run.p === 0) depart(li); else play(); }
// Two ways to the same place: the lessons are the same, the places are not.
function fork(r, li) {
  const hub = fromOf(li);
  show('fork', `<div class="center"><h1>🔀 ${S.name ? esc(S.name) + ', välj' : 'Välj'} väg från ${esc(hub.n)}!</h1><div class="card" style="max-width:40em">${esc(D.ui['world' + r][0])}</div>
    <div class="grid">${['A', 'B'].map(x => { const p = J.parts[r][x]; return `<button class="card forkc ${x}" data-x="${x}"><div class="pic">${p.em}</div><b>${esc(p.name)}</b><br><small>${esc(p.desc)}</small><div class="few">${p.stops.slice(0, 9).map(s => s.e).join(' ')}</div></button>`; }).join('')}</div></div>`, hub.sc);
  chain(() => tell('world' + r), () => sayNamed('choose').then(ok => ok || tell('fork')));
  on('[data-x]', el => { S.route[r] = el.dataset.x; S.told[r] = 1; save(); SFX.fanfare(); rain([J.parts[r][el.dataset.x].em, '⭐'], 14); go(li); });
}
// Before a level: where the way goes next.
function depart(li) {
  const a = fromOf(li), b = stopOf(li), r = Math.floor(li / 10), intro = li === 0 && !S.told[0], boss = li % 10 === 9;
  if (intro) { S.told[0] = 1; save(); }
  show('story', `<div class="center"><div class="pic dance"><span>${a.e}</span><span>${S.set.pet}</span><span>➜</span><span>${b.e}</span></div><h1>${esc(a.n)} ➜ ${esc(b.n)}</h1>
    ${intro ? `<div class="card" style="max-width:40em">📖 ${esc(D.ui.world0[0])}</div>` : ''}<div class="card" style="max-width:40em;font-size:1.1em"><b>📖 Kapitel ${li + 1}${S.name ? ` · Lyssna nu, ${esc(S.name)}!` : ''}</b><br>${esc(D.saga[li])}</div><div class="card" style="max-width:40em">${esc(b.go)}</div>
    ${boss ? `<p style="font-size:1.3em">${BOSS[r][0]} <b>${BOSS[r][1]}</b> väntar på sista etappen!</p>` : ''}<button class="btn big" id="bN">Starta ➜</button></div>`, a.sc);
  SFX.fanfare(); chain(...(intro ? [() => tell('world0')] : [() => sayNamed('listen')]), () => S.set.sv ? say('s', D.saga[li]) : 0, () => sayNamed('go'), () => S.set.sv ? say('s', b.go) : 0); $('#bN').onclick = play;
}

// ---- A level: four short stages of questions ----
function newRun(li) {
  const L = D.levels[li], st = (k, t, i, l = li) => ({ k, t, li: l, i });
  const two = (t, ids, check) => { const q = []; for (let a = 0; a < ids.length; a += 2) { const pair = ids.slice(a, a + 2); pair.forEach(i => q.push(st('intro', t, i))); shuffle(pair).forEach(i => q.push(st(check, t, i))); } return q; };
  const rounds = (t, ids, kinds) => kinds.flatMap(k => shuffle(ids).map(i => st(k, t, i)));
  const cut = (n, size) => { const out = []; for (let a = 0; a < n; a += size) out.push([...Array(Math.min(size, n - a)).keys()].map(x => x + a)); return out; };
  const stages = [...cut(L.words.length, 4).map(ids => [...two('w', ids, 'pickSv'), ...rounds('w', ids, ['hear', 'pickEn', 'spell']), Object.assign(st('pairs', 'w', ids[0]), { ids })]),
    ...cut(L.sents.length, 5).map(ids => [...two('s', ids, 'mean'), ...rounds('s', ids, ['build', 'dict'])])];
  // Repetition: what was missed before first, then anything from earlier levels; twice as much in the last level of a world.
  if (li > 0) {
    const old = [];
    for (let l = 0; l < li; l++) { D.levels[l].words.forEach((_, i) => old.push(st('spell', 'w', i, l))); D.levels[l].sents.forEach((_, i) => old.push(st('build', 's', i, l))); }
    const n = li % 10 === 9 ? 14 : 7, hard = shuffle(old.filter(o => S.stat[statKey(o)] > 0)).sort((a, b) => S.stat[statKey(b)] - S.stat[statKey(a)]).slice(0, Math.ceil(n / 2));
    const rest = shuffle(old.filter(o => !hard.includes(o) && o.li >= li - 12)).slice(0, n - hard.length);
    const rev = shuffle([...hard, ...rest]).map(o => Object.assign(o, { rev: 1 })), half = Math.floor(rev.length * .4);
    stages[1].push(...rev.slice(0, half)); stages[stages.length - 1].push(...rev.slice(half));
  }
  return { v: 2, li, st: stages, s: 0, p: 0, miss: 0, base: stages.flat().filter(x => x.k !== 'intro').length, ok: 0, row: 0, first: !S.done[li] };
}
function preload(li) { const L = D.levels[li]; [...L.words, ...L.sents].forEach(([en]) => fetch(`audio/${S.set.voice}/${clipId(en)}.mp3?r=${REC}`).catch(() => {})); }

let trailAt = 0;
function play() {
  const R = S.run; if (!R) return map();
  const Q = R.st[R.s];
  if (R.p >= Q.length) return R.s < R.st.length - 1 ? stageDone() : finish();
  const st = Q[R.p], [en, sv, em] = item(st), L = D.levels[R.li], at = R.p / Q.length * 92, boss = R.li % 10 === 9 && R.s === R.st.length - 1, dest = stopOf(R.li);
  if (R.p === 0) trailAt = 0;
  show('play', `<div class="top"><button class="chip" id="bX">✕</button><div class="trail"><span class="goal ${boss ? 'boss' : ''}" style="${boss ? `font-size:${(3.4 - R.p / Q.length * 2).toFixed(2)}em` : ''}">${boss ? BOSS[L.w][0] : dest.e}</span><span class="rn" id="rn" style="left:${trailAt}%"><span>${S.set.pet}</span></span></div><span class="chip" id="cn">🪙 ${S.coins}</span><span class="chip">${boss ? `Boss: ${BOSS[L.w][1]}` : `➜ ${esc(dest.n)}`} · ${R.s + 1}/${R.st.length}</span></div>
    <div class="stage" id="stage"></div><div class="foot">${petHtml()}<div id="act"></div></div>`, dest.sc);
  setTimeout(() => { const r = $('#rn'); if (r && at !== trailAt) { r.style.left = at + '%'; r.classList.add('hop'); } trailAt = at; }, 40);
  $('#bX').onclick = () => { save(); map(); if (hasName() && Math.random() < .5) chain(() => sayNamed('bye')); };
  $('#pet').onclick = petTrick;
  const stage = $('#stage'), act = $('#act');
  const ask = `<div class="ask">${st.rev ? '🔁 Repetition · ' : ''}${st.k === 'intro' ? ASK.intro[st.t === 'w' ? 0 : 1] : ASK[st.k]}</div>`;
  const next = () => { R.p++; save(); play(); };
  const alive = () => screen === 'play' && S.run === R && Q[R.p] === st;
  // The voice says what to do before every question, in one of several wordings.
  const kind = st.k === 'intro' ? (st.t === 'w' ? 'introW' : 'introS') : st.k;
  const lead = () => (boss && R.p === 0 && !R.bt ? (R.bt = 1, sayNamed('watch').then(() => tell('boss'))) : Promise.resolve()).then(() => !S.set.sv ? 0 : Math.random() < .35 ? nameThen('s', pick(D.inst[kind])) : say('s', pick(D.inst[kind])));
  const coin = n => { n *= perk('brain') ? 2 : 1; S.coins += n; const c = $('#cn'); c.textContent = '🪙 ' + S.coins; c.insertAdjacentHTML('beforeend', `<span class="plus">+${n}</span>`); };
  const svWord = () => S.set.sv ? say('s', `Ordet är ${svSaid(sv)}.`) : Promise.resolve();
  // After an answer: the right answer is shown and said; a wrong one brings the question back twice in this stage.
  function answered(ok, said, also) {   // also: what the player built, when it is right but not the sentence of the lesson
    const key = statKey(st);
    if (ok) {
      R.ok++; R.row = (R.row || 0) + 1; SFX[S.set.snd](); $('#pet').classList.add('hop'); $('#rn').classList.add(pick(['loop', 'hop', 'loop'])); coin(R.row >= 5 ? 2 : 1); if (boss) { $('.goal').classList.add('hit'); SFX.boing(); }
      if (st.rev && S.stat[key]) S.stat[key]--;
      // Praise after every right answer: for some numbers in a row, else in English or now and then in Swedish.
      const row = D.streak[R.row], svp = !row && Math.random() < .3 ? pick(D.praiseSv) : null;
      let pr = row || (svp ? [svp, ''] : pick(D.praise));
      const named = !row && hasName() && Math.random() < .45 ? pick(D.named.good) : null; if (named) pr = [withName(named), ''];
      const cheer = () => named ? sayNamed('good', named) : svp ? say('s', svp) : sayEn(pr[0]);
      if (row && S.set.silly) rain(['⭐', '🔥', '🎉'], 12);
      stage.insertAdjacentHTML('beforeend', `<div class="fb ok"><span class="ic">✔</span><span><span class="h">${row ? '🔥 ' : ''}${esc(pr[0])}${pr[1] ? ` <i>· ${esc(pr[1])}</i>` : ''}</span>${also ? `<b>${esc(also)}</b><small>Rätt! Man kan också säga:</small>` : ''}<b>${esc(en)}</b><small>= ${esc(sv)}</small></span></div>`); stage.lastElementChild.scrollIntoView({ block: 'nearest' });
      if (S.set.silly) { if (Math.random() < .25) bubble(pick(space() ? SILLY2 : SILLY), 2600); if (R.ok % 8 === 0) pick([parade, () => rain(['🍌', '⭐', '🦘', '🐸']), critter, petTrick])(); }
      let gone = false; const go = () => { if (!gone) { gone = true; next(); } };
      act.innerHTML = `<button class="btn big" id="bN">Fortsätt ➜</button>`; $('#bN').onclick = go;
      chain(...(said ? [] : [() => sayEn(en)]), cheer).then(done => done && setTimeout(() => { if (alive()) go(); }, 600));
    } else {
      R.miss++; R.sm = (R.sm || 0) + 1; R.row = 0; S.stat[key] = (S.stat[key] || 0) + 1; SFX.bad(); if (S.set.silly) bubble(pick(['Hoppsan!', 'Oj då!', 'Det fixar du nästa gång!', 'Ingen fara!']));
      Q.splice(Math.min(R.p + 4, Q.length), 0, Object.assign({}, st, { r: 1 }));
      if (!st.r) Q.push(Object.assign({}, st, { r: 1 }));
      stage.insertAdjacentHTML('beforeend', `<div class="fb bad"><span class="ic">✖</span><span><span class="h">${hasName() ? `Nästan, ${esc(S.name)}! ` : 'Inte riktigt. '}Rätt svar är:</span><b>${esc(en)}</b><small>= ${esc(sv)}</small></span></div>`); stage.lastElementChild.scrollIntoView({ block: 'nearest' });
      act.innerHTML = `<button class="btn big" id="bN">Jag förstår ➜</button>`; $('#bN').onclick = next;
      chain(() => Math.random() < .7 ? sayNamed('oops').then(ok => ok || tell('wrong')) : tell('wrong'), () => sayEn(en), means(st.t, sv));
    }
    save();
  }
  const spk = (cls, fn) => { const b = document.createElement('button'); b.className = 'spk ' + cls; b.textContent = '🔊'; b.onclick = fn; return b; };

  if (st.k === 'pairs') {
    const ws = st.ids.map(i => D.levels[st.li].words[i]), cards = shuffle(ws.flatMap((w, n) => [{ n, en: 1, t: w[0] }, { n, en: 0, t: w[1] }]));
    stage.innerHTML = `${ask}<div class="pairs">${cards.map((c, i) => `<button class="pr ${c.en ? 'en' : ''}" data-i="${i}">${esc(c.t)}</button>`).join('')}</div>`;
    let sel = null, left = ws.length;
    on('.pr', el => { const c = cards[+el.dataset.i]; if (el.classList.contains('gone')) return;
      if (!sel || sel === el || cards[+sel.dataset.i].en === c.en) { if (sel) sel.classList.remove('sel'); sel = el; el.classList.add('sel'); SFX.pop(); if (c.en) chain(() => sayEn(c.t)); return; }
      const a = sel, o = cards[+a.dataset.i]; sel = null; a.classList.remove('sel');
      if (o.n === c.n || covers(ws[o.n][1], ws[c.n][1])) { [a, el].forEach(x => x.classList.add('gone')); SFX[S.set.snd](); chain(() => sayEn(c.en ? c.t : o.t)); coin(1);
        if (!--left) { R.ok++; $('#pet').classList.add('hop'); $('#rn').classList.add('loop'); stage.insertAdjacentHTML('beforeend', `<div class="fb ok"><span class="ic">✔</span><span><span class="h">Alla par hittade!</span><b>${ws.map(w => esc(w[0])).join(' · ')}</b></span></div>`);
          act.innerHTML = `<button class="btn big" id="bN">Fortsätt ➜</button>`; $('#bN').onclick = next; if (S.set.silly) rain(['⭐', '🪙'], 10); }
      } else { [a, el].forEach(x => { x.classList.add('no'); setTimeout(() => x.classList.remove('no'), 500); }); SFX.bad(); R.miss++; R.sm = (R.sm || 0) + 1; R.row = 0; [o.n, c.n].forEach(n => { const k = 'w' + st.li + '.' + st.ids[n]; S.stat[k] = (S.stat[k] || 0) + 1; }); }
      save(); });
    chain(lead); return;
  }
  if (st.k === 'intro') {
    stage.innerHTML = `${ask}${em ? `<div class="pic">${em}</div>` : ''}<div class="prompt ${st.t === 's' ? 'sm' : ''}">${esc(en)}</div><div class="sub">= ${esc(sv)}</div><div id="sp"></div>`;
    $('#sp').append(spk('', () => chain(() => sayEn(en))), ' ', Object.assign(spk('', () => chain(() => sayEn(en), means(st.t, sv))), { textContent: '🔊 = ?' , className: 'spk wide' }));
    act.innerHTML = `<button class="btn big" id="bN">Nästa ➜</button>`; $('#bN').onclick = next;
    // "Sad" – "betyder ledsen".
    chain(lead, () => sayEn(en), means(st.t, sv));
    return;
  }
  // One answer among several: the buttons lock at the first press.
  function choose(options, right, cols) {
    const skin = pick(['', 'balloon', 'sign', 'sign']), ems = shuffle(CARRY);
    stage.insertAdjacentHTML('beforeend', `<div class="opts ${cols ? '' : 'one'} ${skin}">${options.map((o, i) => `<button class="opt" data-i="${i}" data-em="${ems[i]}" style="--n:${i}">${esc(o)}</button>`).join('')}</div>`);
    on('.opt', el => { const good = options[+el.dataset.i] === right; app.querySelectorAll('.opt').forEach(b => { b.disabled = true; if (options[+b.dataset.i] === right) b.classList.add('ok'); }); if (!good) el.classList.add('bad'); answered(good, st.k !== 'pickEn'); });
  }
  const others = (list, col, n, not) => shuffle(list.map(x => x[col]).filter((x, i, a) => x !== not && a.indexOf(x) === i)).slice(0, n);
  if (st.k === 'pickSv') {
    stage.innerHTML = `${ask}<div class="prompt">${esc(en)}</div>`; stage.append(spk('', () => chain(() => sayEn(en))));
    choose(shuffle([sv, ...others(D.levels[st.li].words.filter(w => !shares(w[1], sv)), 1, 3, sv)]), sv, true); chain(lead, () => sayEn(en));
  } else if (st.k === 'hear') {
    stage.innerHTML = ask; stage.append(spk('huge', () => chain(() => sayEn(en))));
    choose(shuffle([en, ...others(D.levels[st.li].words, 0, 3, en)]), en, true); chain(lead, () => sayEn(en));
  } else if (st.k === 'pickEn') {
    stage.innerHTML = `${ask}<div class="prompt">${esc(sv)}</div>`;
    choose(shuffle([en, ...others(D.levels[st.li].words.filter(w => !shares(w[1], sv)), 0, 5, en)]), en, true); chain(lead, svWord);
  } else if (st.k === 'mean') {
    stage.innerHTML = `${ask}<div class="prompt sm">${esc(en)}</div>`; stage.append(spk('', () => chain(() => sayEn(en))));
    choose(shuffle([sv, ...others(D.levels[st.li].sents, 1, 3, sv)]), sv, false); chain(lead, () => sayEn(en));
  } else {
    // Built from tiles: the letters of a word, or the words of a sentence, with tiles that do not belong.
    const words = st.t === 's' || en.includes(' '), answer = words ? toks(en) : [...en];
    let extra;
    if (words) {
      const low = answer.map(a => a.toLowerCase()), free = w => !low.includes(w.toLowerCase()) && TAUGHT.get(w) <= R.li;
      extra = shuffle(CONF.filter(g => g.some(w => low.includes(w.toLowerCase()))).map(g => pick(g.filter(free))).filter(Boolean)).slice(0, 2);
      const pool = shuffle([...TAUGHT.keys()].filter(w => free(w) && !extra.includes(w) && TAUGHT.get(w) >= st.li - 3));
      while (extra.length < 3 && pool.length) extra.push(pool.pop());
    } else extra = shuffle([...'abdeghiklmnoprstuwy'].filter(c => !en.toLowerCase().includes(c) && !(c === 'l' && en.includes('I')))).slice(0, 3);   // never a small l beside a capital I: they look the same
    const bank = shuffle([...answer, ...extra]), put = [];
    stage.innerHTML = `${ask}${st.k === 'dict' ? '' : `<div class="prompt sm">${esc(sv)}</div>`}`;
    if (st.k === 'dict') stage.append(spk('huge', () => chain(() => sayEn(en))));
    stage.insertAdjacentHTML('beforeend', `<div class="slots" id="slots"></div><div class="bank" id="bank">${bank.map((t, i) => `<button class="tile ${words ? '' : 'l'}" data-i="${i}">${esc(t)}</button>`).join('')}</div>`);
    act.innerHTML = `<button class="btn big" id="bC" disabled>Kolla ✔</button>`;
    let locked = false;
    const draw = () => { $('#slots').innerHTML = put.map((i, n) => `<button class="tile ${words ? '' : 'l'}" data-n="${n}">${esc(bank[i])}</button>`).join(''); $('#bC').disabled = !put.length;
      on('#slots .tile', el => { if (locked) return; const i = put.splice(+el.dataset.n, 1)[0]; $(`#bank [data-i="${i}"]`).classList.remove('used'); SFX.pop(); draw(); }); };
    on('#bank .tile', el => { if (locked || el.classList.contains('used')) return; el.classList.add('used'); put.push(+el.dataset.i); SFX.pop(); draw(); });
    $('#bC').onclick = () => { locked = true; const said = put.map(i => bank[i]).join(words ? ' ' : ''), key = answer.join(words ? ' ' : ''), exact = said.toLowerCase() === key.toLowerCase(), good = exact || st.k === 'build' && sameMeaning(said, key, sv); $('#slots').classList.add(good ? 'ok' : 'bad'); $('#bank').style.visibility = 'hidden'; answered(good, false, good && !exact ? said[0].toUpperCase() + said.slice(1) + en.slice(-1) : ''); };
    chain(lead, () => st.k === 'dict' ? sayEn(en) : st.t === 'w' ? svWord() : S.set.sv ? saySv(sv) : 0);
  }
}

// The next fact: one that has not been told yet. When all have been told, they start over. New facts are added last in content.txt.
function nextFact() {
  let seen = Array.isArray(S.fseen) ? S.fseen.filter(i => i < D.facts.length) : [], left = D.facts.map((_, i) => i).filter(i => !seen.includes(i));
  if (!left.length) { seen = seen.slice(-10); left = D.facts.map((_, i) => i).filter(i => !seen.includes(i)); }
  const i = pick(left); seen.push(i); S.fseen = seen; return D.facts[i];
}
// A stage is done: a break game ticket, and a funny fact about an animal.
function stageDone() {
  const R = S.run, L = D.levels[R.li], n = R.s + 1, of = R.st.length, fact = nextFact(), a = fromOf(R.li), b = stopOf(R.li), closer = b.st[Math.min(n, 3) - 1], perfect = !R.sm;
  R.s++; R.p = 0; R.sm = 0; if (R.first) S.tix += perk('tix') ? 2 : 1; save();
  show('stage', `<div class="center"><div class="pic dance"><span>${S.set.pet}</span><span>🎉</span><span>${STICKERS[R.li][0]}</span></div><h1>${S.name ? `Bra jobbat, ${esc(S.name)}! ` : ''}Etapp ${n} av ${of} klar!${perfect ? ' 🌟 Alla rätt!' : ''}</h1>
    <div class="leg"><span>${a.e}</span><i style="--f:${n / of}"><b>${S.set.pet}</b></i><span>${b.e}</span></div><div class="dots" hidden></div>
    <div class="card" style="max-width:38em">${esc(closer)}</div>
    <button class="chest ${perfect ? 'gold' : ''}" id="bG">🎁</button><div class="card" id="cF" style="max-width:36em" hidden><b id="cW"></b><p style="margin:.4em 0 0">🤪 ${esc(fact)}</p></div>
    <p><button class="btn big" id="bN">Nästa etapp ➜</button> ${S.tix ? `<button class="btn big ghost" id="bM">🎮 Pausspel (${S.tix})</button> ` : ''}<button class="btn ghost" id="bK">Kartan</button></p></div>`, b.sc);
  SFX.fanfare(); rain(['⭐', '🎉', STICKERS[R.li][0]], 16); if (S.set.silly) setTimeout(critter, 700);
  chain(() => sayNamed('good'), () => S.set.sv ? say('s', closer) : 0, ...(perfect ? [() => tell('perfect')] : []), () => tell('chest'));
  $('#bG').onclick = () => { const n = (perfect ? 20 + rnd(16) : 5 + rnd(11)) * (perk('chest') ? 2 : 1), bonus = perfect || Math.random() < .15; S.coins += n; if (bonus) S.tix++; save(); $('#bG').classList.add('open'); $('#bG').textContent = '🪙'; $('#bG').disabled = true;
    $('#cW').textContent = `Du fick ${n} mynt!${bonus ? ' Och ett extra pausspel! 🎮' : ''}`; $('#cF').hidden = false; SFX.fanfare(); rain(['🪙', '⭐'], 18); chain(() => sayNamed('gift'), () => tell('fact'), () => S.set.sv ? say('s', fact) : 0); };
  $('#bN').onclick = play; if ($('#bM')) $('#bM').onclick = mini; $('#bK').onclick = () => map();
}

function finish() {
  const R = S.run, li = R.li, rate = R.miss / R.base, n = rate <= .08 ? 3 : rate <= .2 ? 2 : 1, first = R.first, worldEnd = li % 10 === 9, w = D.levels[li].w, dest = stopOf(li), gold = R.miss === 0 && !S.gold[li];
  S.done[li] = Math.max(S.done[li] || 0, n); if (first) S.tix++; if (gold) { S.gold[li] = 1; S.coins += 50; } S.run = null; save();
  const [em, en, sv] = STICKERS[li], last = li === D.levels.length - 1;
  show('result', `<div class="center"><div class="stars">${[1, 2, 3].map(i => `<span class="${i > n ? 'off' : ''}" style="animation-delay:${i * .25}s">⭐</span>`).join('')}</div>
    <h1>${dest.e} ${S.name ? `${esc(S.name)}, du är framme: ` : 'Framme: '}${esc(dest.n)}!</h1>
    <div class="card" style="max-width:42em"><p>${esc(dest.ar)}</p>${gold ? '<p>👑 <b>Guldkrona!</b> Hela vägen utan ett enda fel: +50 mynt.</p>' : ''}${first ? `<p><b>Nytt klistermärke!</b></p><p><span class="sticker wig"><b>${em}</b><small>${en}</small></span></p><p>${en} = ${sv} · 🎮 Du får ett pausspel!</p>` : `<p>Du har redan klistermärket <b>${em}</b>.</p>`}
    ${first && worldEnd ? `<p>🏆 <b>Du har klarat hela ${esc(D.worlds[w].name)}!</b> Nya kompisar väntar under ⚙️: ${PETS[w + 1].join(' ')}</p>` : ''}</div>
    <p>${S.tix ? `<button class="btn big" id="bM">🎮 Pausspel (${S.tix})</button> ` : ''}<button class="btn big ghost" id="bK">${last && first ? 'Till diplomet 🏆' : 'Till kartan ➜'}</button></p></div>`, dest.sc);
  SFX.fanfare(); rain(['⭐', em, '🎉', '🎈'], 24); chain(...(worldEnd ? [() => tell('bosswin')] : []), () => sayNamed('good'), () => S.set.sv ? say('s', dest.ar) : 0, ...(gold ? [() => sayNamed('wow'), () => tell('gold')] : []), ...(first ? [() => tell('level')] : []), () => sayEn(pick(D.praise)[0]));
  if (first && worldEnd) setTimeout(parade, 900);
  if ($('#bM')) $('#bM').onclick = mini;
  $('#bK').onclick = () => last && first ? diploma() : map();
}

function diploma() {
  show('diploma', `<div class="center"><div class="card" style="border:.4em double var(--gold);max-width:44em"><div class="pic">🏆</div><h1>DIPLOM</h1><p style="font-size:1.4em"><b>${esc(S.name || 'Äventyraren')}</b></p>
    <p>har rest hela vägen från Lund till Gold Coast, samlat 400 ord åt Polly och lärt sig 500 meningar på engelska.</p><p>📖 ${esc(D.ui.ending[0])}</p><p style="font-size:1.3em">⭐ ${stars()} stjärnor · Welcome to Australia, mate! 🦘</p></div><button class="btn big" id="bK">Till kartan ➜</button></div>`, 'sea');
  SFX.fanfare(); rain(['🦘', '🐨', '⭐', '🎉', '🏆'], 40); chain(() => tell('ending'), () => sayNamed('wow'), () => tell('diploma'), () => sayEn('Welcome to Australia!'));
  $('#bK').onclick = () => map('all');
}

function album() {
  show('album', `<div class="top"><button class="chip" id="bX">← Kartan</button><h1>📒 Mina klistermärken (${Object.keys(S.done).length}/50)</h1></div>
    <div class="scroll"><div class="grid">${STICKERS.map(([em, en, sv], i) => `<button class="sticker ${S.done[i] ? '' : 'no'}" data-i="${i}"><b>${em}</b><small>${S.done[i] ? `${en} · ${sv}` : i + 1}</small></button>`).join('')}</div></div>`);
  $('#bX').onclick = () => map();
  on('.sticker', el => { if (el.classList.contains('no')) return SFX.bad(); el.classList.remove('wig'); void el.offsetWidth; el.classList.add('wig'); pick([SFX.boing, SFX.kvack, SFX.pling, SFX.prutt])(); });
}

// The shop: every thing bought with coins is a hat to wear and gives an advantage, for good.
// From level 2 there are two: the space shop, and the old one where everything has been bought.
// What a thing costs today: in the space shop one thing that has not been bought is at half price each day (S.deal = { d: day, h: thing }).
const today = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5);
function dealNow() { if (lvl() < 2) return ''; if (!S.deal || S.deal.d !== today()) { const left = SHOP2.filter(x => !S.own.includes(x[0])); S.deal = { d: today(), h: left.length ? pick(left)[0] : '' }; save(); } return S.own.includes(S.deal.h) ? '' : S.deal.h; }
const cost = x => SHOP2.includes(x) && dealNow() === x[0] ? Math.ceil(x[1] / 2) : x[1];
function shop(hello, tab) {
  if (lvl() < 2 && shopDone(SHOP)) return levelUp();
  const two = lvl() >= 2; tab = two ? tab ?? 1 : 0; const L = tab ? SHOP2 : SHOP, got = L.filter(x => S.own.includes(x[0])).length, deal = tab ? dealNow() : '', slot = SLOT[S.slots - 3];
  const rocket = tab ? `<div class="card pack"><b>🚀 Raketen: ${S.pack.length} av ${S.slots} platser fulla</b><div class="slotrow">${Array.from({ length: S.slots }, (_, i) => `<button class="slot ${S.pack[i] ? 'full' : ''}" data-un="${S.pack[i] || ''}">${S.pack[i] || '＋'}</button>`).join('')}${slot ? `<button class="slot buy ${S.coins >= slot ? '' : 'dear'}" id="bSlot">➕<small>🪙 ${slot}</small></button>` : ''}</div>
    <small><b>Bara rymdprylar som ligger i raketen fungerar. Välj klokt!</b><br>Tryck på en köpt pryl för att packa den, och på en plats för att ta ur den.${slot ? ' ➕ köper en plats till.' : ''}</small></div>` : '';
  const label = (x, mine, on) => tab ? (on ? '✔ I raketen' : mine ? '✔ Köpt · packa' : deal === x[0] ? `<s>🪙 ${x[1]}</s> 🪙 ${cost(x)} <i class="sale">REA i dag!</i>` : `🪙 ${x[1]}`) : on ? '✔ Köpt · har på sig' : mine ? '✔ Köpt · sätt på' : `🪙 ${x[1]}`;
  show('shop', `<div class="top"><button class="chip" id="bX">← Kartan</button><h1>${tab ? '🛒 Rymdaffären' : '🛍️ Affären'}</h1><span class="chip">🪙 ${S.coins} mynt</span></div>
    <div class="scroll"><div class="center" style="overflow:visible"><div class="try">${petHtml()}</div>${two ? `<div class="pick tabs"><button data-t="1" class="${tab ? 'on' : ''}">🛒 Rymdaffären</button><button data-t="0" class="${tab ? '' : 'on'}">🛍️ Gamla affären ✔</button></div>` : ''}
    ${rocket}<p>${tab ? `${got} av ${L.length} rymdprylar köpta. Varje dag är en pryl på rea!` : `Allt du köper${two ? ' här' : ''} hjälper dig i pausspelen, för alltid. Du kan ha på dig tre saker samtidigt: tryck på dem!`}</p>
    <div class="grid">${L.map(x => { const [h, , name, , what] = x, mine = S.own.includes(h), on = tab ? S.pack.includes(h) : S.set.wear.includes(h); return `<button class="card ware ${mine ? 'mine' : S.coins >= cost(x) ? '' : 'dear'} ${on ? 'on' : ''}" data-h="${h}"><b>${h}</b><span class="nm">${name}</span><span class="wt">${what}</span><small>${label(x, mine, on)}</small></button>`; }).join('')}</div>
    <p>Du får mynt för rätt svar, i paketen efter varje etapp och när du spelar pausspel.</p></div></div>`, two ? (tab ? 'space' : 'map') : undefined);
  $('#bX').onclick = () => map(); $('#pet').onclick = petTrick;
  if (hello) chain(() => tell(tab ? 'shop2' : 'shop'), ...(deal ? [() => tell('deal')] : []));
  const poor = (el, c) => { SFX.bad(); el.classList.add('no'); setTimeout(() => el.classList.remove('no'), 500); bubble(`Du behöver ${c - S.coins} mynt till!`, 2600); chain(() => tell('poor')); };
  on('[data-t]', el => { SFX.pop(); shop(false, +el.dataset.t); });
  on('[data-un]', el => { const h = el.dataset.un; if (!h) { SFX.bad(); bubble('Tryck på en köpt pryl för att packa den!', 2600); return; } S.pack = S.pack.filter(x => x !== h); save(); SFX.pop(); shop(false, tab); });
  // A place costs much and its button is small: it is bought on the second press.
  let sure = false;
  if ($('#bSlot')) $('#bSlot').onclick = () => { if (S.coins < slot) return poor($('#bSlot'), slot); if (!sure) { sure = true; SFX.pop(); $('#bSlot').classList.add('sure'); $('#bSlot').querySelector('small').textContent = 'Köpa? Tryck igen'; bubble(`En plats till kostar ${slot} mynt. Tryck en gång till för att köpa!`, 4000); return; } S.coins -= slot; S.slots++; save(); shop(false, tab); SFX.fanfare(); rain(['🚀', '➕', '🪙'], 14); chain(() => tell('slot')); };
  on('[data-h]', el => { const h = el.dataset.h, item = ALLSHOP.find(x => x[0] === h), c = cost(item);
    if (S.own.includes(h)) {
      if (!tab) wear(h);
      else if (S.pack.includes(h)) S.pack = S.pack.filter(x => x !== h);
      else if (S.pack.length >= S.slots) { SFX.bad(); el.classList.add('no'); setTimeout(() => el.classList.remove('no'), 500); bubble('Raketen är full! Ta ur något först.', 2600); chain(() => tell('full')); return; }
      else S.pack.push(h);
      save(); SFX.pop(); return shop(false, tab); }
    if (S.coins < c) return poor(el, c);
    S.coins -= c; S.own.push(h); if (!S.set.wear.includes(h)) wear(h); const packed = tab && S.pack.length < S.slots; if (packed) S.pack.push(h); save();
    if (lvl() < 2 && shopDone(SHOP)) return levelUp(item);
    if (lvl() === 2 && shopDone(SHOP2)) return levelMax(item);
    shop(false, tab); SFX.fanfare(); rain([h, '🪙'], 16); $('#pet').classList.add('spin'); chain(() => tell('bought'), () => S.set.sv ? say('s', D.perk[item[3]]) : 0, ...(tab && !packed ? [() => tell('full')] : [])); });
}

// The last thing of the first shop has been bought. Nothing has said that this would happen: the shop shakes, the
// things whirl away, a hidden door opens, and a rocket counts down in English and flies to level 2. The level and its
// gifts are given on arrival; a player who leaves before that comes back to the door the next time the shop is opened.
function levelUp(item) {
  const rumble = () => { tone(70, 40, 1.6, 'sawtooth', 0, .25); tone(55, 35, 1.6, 'square', .2, .1); }, you = S.name ? esc(S.name) + ', du' : 'Du';
  const arrive = () => {
    if (lvl() < 2) { S.lv = 2; S.tix += 5; save(); }
    show('lvup', `<div class="center"><div class="pic dance"><span>🪐</span><span>${S.set.pet}</span><span>🚀</span></div><h1 class="lvh">⭐ NIVÅ 2 ⭐</h1><p><b>${you} är nu rymdäventyrare!</b></p>
      <div class="card news"><p>🛒 <b>Rymdaffären</b> har öppnat: ${SHOP2.length} nya prylar</p><p>🎮 <b>Fyra nya pausspel</b> i rymden</p><p>👽 👾 <b>Två nya kompisar</b> under ⚙️</p><p>🚀 <b>Raketen har tre platser:</b> välj klokt vilka rymdprylar du tar med</p><p>🎟️ <b>Fem pausspel</b> i present</p></div>
      <p><button class="btn big" id="bM">🎮 Prova rymdspelen</button> <button class="btn big ghost" id="bS">🛒 Rymdaffären</button> <button class="btn ghost" id="bK">Kartan</button></p></div>`, 'space');
    SFX.fanfare(); rain(['🚀', '⭐', '🪐', '👽', '🌟'], 40); setTimeout(parade, 900); chain(() => sayNamed('wow'), () => tell('lvUp'));
    $('#bM').onclick = mini; $('#bS').onclick = () => shop(true); $('#bK').onclick = () => map();
  };
  const launch = () => {
    show('lvup', `<div class="center"><h1>Håll i dig!</h1><div class="count" id="cnt"></div><div class="rocket" id="rk">🚀<span>${S.set.pet}</span></div></div>`, 'space');
    const cnt = $('#cnt'); SFX.pop();
    chain(() => tell('lvGo'), ...[['3', 'three'], ['2', 'two'], ['1', 'one']].map(([n, en]) => async () => { cnt.innerHTML = `<b>${n}</b><small>${en}</small>`; tone(440, 440, .2, 'square', 0, .1); await Promise.all([sayEn(en), wait(1000)]); }),
      async () => { cnt.innerHTML = '<b>🔥</b><small>Blast off!</small>'; rumble(); $('#rk').classList.add('go'); rain(['⭐', '✨', '🌟'], 30); await Promise.all([sayEn('Blast off!'), wait(2700)]); }, arrive);
  };
  const door = () => {
    show('lvup', `<div class="center"><div class="pic dance"><span>🏆</span><span>${S.set.pet}</span><span>🏆</span></div><h1>${you} har köpt ALLT i hela affären!</h1>
      <div class="card" style="max-width:36em">Det har ingen någonsin gjort förut.<br><b>Längst in i affären öppnas en hemlig dörr …</b></div><button class="door" id="bD">🚪<i>✨</i></button><p><b>Tryck på dörren!</b></p></div>`, 'map');
    SFX.fanfare(); rain(SHOP.map(x => x[0]), 30); chain(() => sayNamed('wow'), () => tell('lvAll'));
    $('#bD').onclick = launch;
  };
  if (!item) return door();
  show('lvup', `<div class="center"><div class="pic">${item[0]}</div><h1 id="lvH">Du köpte ${esc(item[2])}!</h1></div><div class="swirl" id="lvS">${SHOP.map((x, i) => `<span style="--i:${i}">${x[0]}</span>`).join('')}</div>`, 'map');
  SFX.fanfare(); rain([item[0], '🪙'], 16);
  chain(() => tell('bought'), () => S.set.sv ? say('s', D.perk[item[3]]) : wait(1200), () => wait(500),
    async () => { $('#lvH').textContent = 'Vänta … vad är det som händer?!'; app.classList.add('quake'); $('#lvS').classList.add('in'); rumble(); setTimeout(rumble, 1500); await Promise.all([tell('lvWait'), wait(3300)]); }, door);
}
// Everything in the space shop has been bought as well.
function levelMax(item) {
  S.lv = 3; S.tix += 10; save();
  show('lvup', `<div class="center"><div class="pic dance"><span>👑</span><span>${S.set.pet}</span><span>🐉</span></div><h1 class="lvh">👑 RYMDMÄSTARE 👑</h1><p><b>Du köpte ${esc(item[2])}, och nu har du köpt allt i hela rymden!</b></p>
    <div class="card news"><p>🐉 <b>En drake</b> som kompis under ⚙️</p><p>🎟️ <b>Tio pausspel</b> i present</p></div>
    <p><button class="btn big" id="bM">🎮 Pausspel</button> <button class="btn big ghost" id="bK">Kartan</button></p></div>`, 'space');
  SFX.fanfare(); rain(['👑', '⭐', '🐉', '🌟', ...SHOP2.map(x => x[0])], 40); setTimeout(parade, 900); chain(() => sayNamed('wow'), () => tell('lvMax'));
  $('#bM').onclick = mini; $('#bK').onclick = () => map();
}

function settings() {
  const more = LVPETS.slice(0, lvl() - 1).flat(), have = [...PETS.slice(0, worldsDone() + 1).flat(), ...more], row = (label, html) => `<b>${label}</b><div class="pick">${html}</div>`, onoff = (k) => [[true, 'På'], [false, 'Av']].map(([v, t]) => `<button data-k="${k}" data-v="${v}" class="${S.set[k] === v ? 'on' : ''}">${t}</button>`).join('');
  show('settings', `<div class="top"><button class="chip" id="bX">← Kartan</button><h1>⚙️ Gör spelet till ditt</h1></div><div class="scroll"><div class="set card">
    ${row('Röst', VOICES.map(([v, t]) => `<button data-k="voice" data-v="${v}" class="${S.set.voice === v ? 'on' : ''}">${t}</button>`).join(''))}
    ${row('Kompis', [...PETS.flat(), ...more].map(p => `<button class="em ${S.set.pet === p ? 'on' : ''}" data-k="pet" data-v="${p}" ${have.includes(p) ? '' : 'disabled'}>${have.includes(p) ? p : '🔒'}</button>`).join(''))}
    ${row('Ha på sig<br>(högst tre)', [...HATS, ...S.own].map(h => `<button class="em ${h ? S.set.wear.includes(h) ? 'on' : '' : S.set.wear.length ? '' : 'on'}" data-wear="${h}">${h || '🚫'}</button>`).join(''))}
    ${lvl() > 1 ? row('Utseende', [['space', '🚀 Rymden'], ['old', '🌳 Som förut']].map(([v, t]) => `<button data-k="look" data-v="${v}" class="${(S.set.look === 'old' ? 'old' : 'space') === v ? 'on' : ''}">${t}</button>`).join('')) : ''}
    ${row('Färg', PALS.map((c, i) => `<button data-k="pal" data-v="${i}" class="${S.set.pal === i ? 'on' : ''}" style="background:${c};color:#fff">${S.set.pal === i ? '✔' : '&nbsp;'}</button>`).join(''))}
    ${row('Ljud vid rätt svar', [...SOUNDS, ...(lvl() > 1 ? [['laser', '⚡ Laser'], ['blip', '🤖 Bip']] : [])].map(([v, t]) => `<button data-k="snd" data-v="${v}" class="${S.set.snd === v ? 'on' : ''}">${t}</button>`).join(''))}
    ${row('Tokigheter', onoff('silly'))}${row('Svensk röst', onoff('sv'))}
    ${row('Namn', `<span style="align-self:center">${esc(S.name || '(inget)')}</span><button id="bName">✏️ Byt namn</button>`)}
    ${row('Tokknappen', `<button id="bSilly">🤪 Tryck inte här!</button>`)}
    ${row('Vuxna', `<button id="bAd">🔐 Håll in i 3 sekunder</button>`)}</div><div id="adult"></div></div><div class="foot">${petHtml()}<span></span></div>`);
  $('#bX').onclick = () => map(); $('#pet').onclick = petTrick;
  on('[data-wear]', el => { if (el.dataset.wear) wear(el.dataset.wear); else { S.set.wear = []; save(); } SFX.pop(); settings(); });
  on('[data-k]', el => { const k = el.dataset.k, v = el.dataset.v; S.set[k] = k === 'pal' ? +v : v === 'true' ? true : v === 'false' ? false : v; save();
    settings(); if (k === 'voice') sayEn('Hello!'); else if (k === 'snd') SFX[S.set.snd](); else SFX.pop(); });
  $('#bName').onclick = () => { S.name = null; save(); start(); };
  $('#bSilly').onclick = () => { pick([parade, () => rain(['💩', '🍌', '🦆', '🧦']), SFX.prutt, petTrick])(); if (Math.random() < .4) SFX.kvack(); };
  let t; const b = $('#bAd'); b.onpointerdown = () => { t = setTimeout(adult, 3000); }; b.onpointerup = b.onpointerleave = () => clearTimeout(t);
}

// For the grown-up: what has been done, and what has been hardest.
function adult() {
  const hard = Object.entries(S.stat).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]).slice(0, 25).map(([k, n]) => { const m = /^(\w)(\d+)\.(\d+)$/.exec(k), it = item({ t: m[1], li: +m[2], i: +m[3] }); return `<tr><td>${esc(it[0])}</td><td>${esc(it[1])}</td><td>${n}</td></tr>`; }).join('');
  $('#adult').innerHTML = `<div class="card" style="margin:1em auto;max-width:52em"><p><b>${Object.keys(S.done).length} av 50 nivåer klara</b> · ${stars()} stjärnor av 150 · nivå ${lvl()} · prylar: ${S.own.length} av ${ALLSHOP.length} · pausspel kvar: ${S.tix} · ramsor: ${Object.keys(S.rhyme).length} av ${D.rhymes.length} klara · djur i Australien: ${Object.keys(S.oz).length} av ${D.oz.length} stavade</p>
    <table><tr><th>Svårast just nu</th><th></th><th>Fel</th></tr>${hard || '<tr><td colspan="3">Inga fel sparade.</td></tr>'}</table>
    <p class="pick" style="justify-content:center"><button id="aNext">Lås upp nästa nivå</button><button id="aCoin">Ge 100 mynt (har ${S.coins})</button><button id="aReset">Nollställ allt (tryck två gånger)</button></p></div>`;
  $('#aCoin').onclick = () => { S.coins += 100; save(); adult(); };
  $('#aNext').onclick = () => { const n = nextLevel(); if (!S.done[n]) { S.done[n] = 1; if (S.run && S.run.li === n) S.run = null; save(); } adult(); };
  let armed = false; $('#aReset').onclick = ev => { if (!armed) { armed = true; ev.target.textContent = 'Säker? Tryck igen för att radera allt'; return; } const name = S.name; S = structuredClone(DEF); S.name = name; save(); map(); };
}

// ---- Chants: the bonus game ----
// "I am, you are, he is ...": things that are easier to know by heart than to work out. A chant is heard,
// filled in line by line, sorted, asked for out of order and by its meaning. What is kept: S.rhyme[key] =
// { s: most stars, n: times done }. Right answers give coins, a finished chant a parcel, as in the journey.
const RSC = ['farm', 'forest', 'savanna', 'sea', 'outback', 'city', 'desert', 'mountain', 'jungle'];
function rhymes(hello) {
  const tot = D.rhymes.reduce((n, r) => n + ((S.rhyme[r.key] || {}).s || 0), 0);
  show('rhymes', `<div class="top"><button class="chip" id="bX">← Kartan</button><h1>🎵 Ramsor</h1><span class="chip">⭐ ${tot}/${D.rhymes.length * 3}</span><span class="chip">🪙 ${S.coins}</span></div>
    <div class="scroll"><div class="center" style="overflow:visible"><p>Kan du ramsan utantill, så kommer orden av sig själv! Du får mynt för varje rätt svar och ett paket för varje ramsa.</p>
    <div class="grid">${D.rhymes.map(r => { const m = S.rhyme[r.key]; return `<button class="card ware ${m ? 'mine' : ''}" data-r="${r.key}"><b>${r.em}</b><span class="nm">${esc(r.title)}</span><span class="wt">${esc(r.lines.slice(0, 3).map(l => l[3]).join(', '))} …</span><small>${m ? (m.s === 3 ? '👑 ' : '') + '⭐'.repeat(m.s) + '☆'.repeat(3 - m.s) : '✨ Ny!'}</small></button>`; }).join('')}</div></div></div>`);
  $('#bX').onclick = () => map();
  if (hello) chain(() => tell('rhyme'));
  on('[data-r]', el => { SFX.pop(); rhyme(el.dataset.r); });
}
let rhymeRun = 0;
function rhyme(key) {
  const r = D.rhymes.find(x => x.key === key), Ls = r.lines, seq = r.kind === 'seq', my = ++rhymeRun, first = !S.rhyme[key], sc = RSC[D.rhymes.indexOf(r) % RSC.length];
  const said = l => l[3], whole = l => seq || said(l) === `${l[0]} ${l[1]}`, disp = l => whole(l) ? said(l) : `${l[0]} → ${l[1]}`;
  const tails = [...new Set(Ls.map(l => l[1]))], shared = !seq && tails.length < Ls.length, some = (a, n) => shuffle(a).slice(0, n), all = k => Ls.map((l, i) => ({ k, i }));
  // The whole chant in one go; a chant without such a recording is said line by line.
  const sayAll = async () => { if (r.all) return sayEn(r.all); const id = chainId; for (const l of Ls) { if (id !== chainId) return; await sayEn(said(l)); } };
  const svOf = l => () => S.set.sv ? say('s', `betyder ${svSaid(l[2])}.`) : Promise.resolve();
  // What is asked, in order. A wrong answer brings its question back a little later.
  const Q = [{ k: 'listen' }];
  if (seq) Q.push({ k: 'order' }, ...some(all('next').slice(0, -1), 6), ...some(all('mean'), 6));
  else Q.push(...all('fill').map(q => ({ ...q, board: 1 })), ...(shared ? shuffle(tails).map(t => ({ k: 'sort', t })) : shuffle(all('back'))), ...shuffle(all('fill')), ...some(all('mean'), 5));
  let p = 0, miss = 0, row = 0, toldK = {}, trail = 0;
  Ls.forEach(l => fetch(`audio/${S.set.voice}/${clipId(said(l))}.mp3?r=${REC}`).catch(() => {}));
  const others = (i, f, n = 3) => { const mine = f(Ls[i]); return some([...new Set(Ls.map(f))].filter(x => x !== mine), n); };

  function step() {
    if (my !== rhymeRun) return;
    if (p >= Q.length) return done();
    const q = Q[p], l = q.i != null ? Ls[q.i] : null, at = p / Q.length * 92;
    show('rhyme', `<div class="top"><button class="chip" id="bX">✕</button><div class="trail"><span class="goal">🎤</span><span class="rn" id="rn" style="left:${trail}%"><span>${S.set.pet}</span></span></div><span class="chip" id="cn">🪙 ${S.coins}</span><span class="chip">${r.em} ${esc(r.title)}</span></div>
      <div class="stage" id="stage"></div><div class="foot">${petHtml()}<div id="act"></div></div>`, sc);
    setTimeout(() => { const n = $('#rn'); if (n && at !== trail) { n.style.left = at + '%'; n.classList.add('hop'); } trail = at; }, 40);
    $('#bX').onclick = () => { rhymeRun++; rhymes(); }; $('#pet').onclick = petTrick;
    const stage = $('#stage'), act = $('#act'), alive = () => screen === 'rhyme' && my === rhymeRun && Q[p] === q;
    const next = () => { if (alive()) { p++; step(); } };
    // The voice says what to do the first time a kind of question comes, and now and then after that.
    const tk = { fill: q.board ? 'rFill' : 'rFast', sort: 'rSort', back: 'rBack', mean: 'rMean', order: 'rOrder', next: 'rNext' }[q.k];
    const lead = () => { if (!tk) return Promise.resolve(); const n = toldK[tk] = (toldK[tk] || 0) + 1; return n === 1 || n % 4 === 0 ? tell(tk) : Promise.resolve(); };
    const coin = n => { n *= perk('brain') ? 2 : 1; S.coins += n; save(); const c = $('#cn'); c.textContent = '🪙 ' + S.coins; c.insertAdjacentHTML('beforeend', `<span class="plus">+${n}</span>`); };
    const fb = (ok, head, line) => { stage.insertAdjacentHTML('beforeend', `<div class="fb ${ok ? 'ok' : 'bad'}"><span class="ic">${ok ? '✔' : '✘'}</span><span><span class="h">${head}</span><b>${esc(disp(line))}</b><small>= ${esc(line[2])}</small></span></div>`); stage.lastElementChild.scrollIntoView({ block: 'nearest' }); };
    function right(line, after = []) {
      row++; SFX[S.set.snd](); $('#pet').classList.add('hop'); $('#rn').classList.add('loop'); coin(row >= 5 ? 2 : 1);
      const streak = D.streak[row], pr = streak || pick(D.praise), named = !streak && hasName() && Math.random() < .4;
      if (streak && S.set.silly) rain(['⭐', '🔥', '🎵'], 12);
      fb(true, `${streak ? '🔥 ' : ''}${named ? `Bra, ${esc(S.name)}!` : `${esc(pr[0])} <i>· ${esc(pr[1])}</i>`}`, line);
      if (S.set.silly && Math.random() < .15) bubble(pick(space() ? SILLY2 : SILLY), 2600);
      act.innerHTML = `<button class="btn big" id="bN">Fortsätt ➜</button>`; $('#bN').onclick = next;
      chain(...(after.length ? after : [() => sayEn(said(line))]), ...(streak ? [() => sayEn(streak[0])] : named ? [() => sayNamed('good')] : Math.random() < .35 ? [() => sayEn(pr[0])] : [])).then(ok => ok && setTimeout(next, 450));
    }
    function wrong(line) {
      miss++; row = 0; SFX.bad(); $('#pet').classList.add('shake');
      if (!q.again) Q.splice(Math.min(Q.length, p + 3), 0, { ...q, board: 0, again: 1 });
      fb(false, `${hasName() ? `Nästan, ${esc(S.name)}! ` : 'Inte riktigt. '}Så här ska det vara:`, line);
      act.innerHTML = `<button class="btn big" id="bN">Fortsätt ➜</button>`; $('#bN').onclick = next;
      chain(() => Math.random() < .6 ? sayNamed('oops').then(ok => ok || tell('wrong')) : tell('wrong'), () => sayEn(said(line)), svOf(line));
    }
    // A question with one right answer among some.
    function choose(html, opts, good, line) {
      stage.innerHTML = html + `<div class="opts ${opts.length === 3 ? 'three' : ''}">${opts.map(o => `<button class="opt" data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div>`;
      chain(lead);
      on('.opt', el => { if (stage.querySelector('.fb')) return; const ok = el.dataset.o === good; app.querySelectorAll('.opt').forEach(b => { b.disabled = true; if (b.dataset.o === good) b.classList.add('ok'); }); if (!ok) el.classList.add('bad'); const g = $('.gap'); if (g) { g.textContent = good; g.classList.add('full'); } ok ? right(line) : wrong(line); });
    }
    const ask = t => `<div class="ask">${q.again ? '🔁 En gång till · ' : ''}${t}</div>`;
    const board = upto => `<div class="chant sm">${Ls.map((x, i) => `<span class="ln ${i < upto ? '' : i === upto ? 'on' : 'hid'}">${i < upto ? esc(disp(x)) : i === upto ? esc(x[0] || '?') + ' …' : '…'}</span>`).join('')}</div>`;

    if (q.k === 'listen') {
      stage.innerHTML = ask('Lyssna på ramsan') + `<div class="chant">${Ls.map((x, i) => `<button class="ln" data-i="${i}"><b>${esc(disp(x))}</b><small>${esc(x[2])}</small></button>`).join('')}</div>`;
      act.innerHTML = `<button class="btn ghost" id="bA">🔊 En gång till</button> <button class="btn big" id="bN">Jag är redo ➜</button>`;
      const mark = i => app.querySelectorAll('.ln').forEach((e, j) => e.classList.toggle('on', i === j));
      // The first time, every line is followed by what it means.
      const run = sv => chain(() => tell('rListen'), ...Ls.flatMap((x, i) => [() => { mark(i); return sayEn(said(x)); }, ...(sv ? [svOf(x)] : []), () => new Promise(res => setTimeout(res, 150))]), () => mark(-1));
      on('.ln', el => { const i = +el.dataset.i; mark(i); chain(() => sayEn(said(Ls[i])), svOf(Ls[i])); });
      $('#bA').onclick = () => run(false); $('#bN').onclick = () => { SFX.pop(); next(); };
      run(first);
    } else if (q.k === 'fill') {
      const opts = tails.length + r.more.length <= 4 ? shuffle([...tails, ...r.more]) : shuffle([l[1], ...others(q.i, x => x[1])]);
      choose(ask(q.board ? 'Fyll i ramsan' : 'Blandat! Vilket ord?') + (q.board ? board(q.i) : '') + `<div class="prompt">${esc(l[0])}${whole(l) ? ' ' : ' → '}<span class="gap">?</span></div><div class="sub">${esc(l[2])}</div>`, opts, l[1], l);
    } else if (q.k === 'back') {
      choose(ask('Vilket hör ihop?') + `<div class="prompt"><span class="gap">?</span> → ${esc(l[1])}</div>`, shuffle([l[0], ...others(q.i, x => x[0])]), l[0], l);
    } else if (q.k === 'mean') {
      choose(ask('På engelska?') + `<div class="pic" style="font-size:2.2em">🇸🇪 ➜ 🇦🇺</div><div class="prompt">${esc(l[2])}</div>`, shuffle([said(l), ...others(q.i, said)]), said(l), l);
    } else if (q.k === 'next') {
      const nx = Ls[q.i + 1];
      choose(ask('Vad kommer sedan?') + `<div class="prompt">${esc(l[1])}, <span class="gap">?</span></div>`, shuffle([nx[1], ...some(Ls.filter((x, i) => i !== q.i && i !== q.i + 1).map(x => x[1]), 3)]), nx[1], nx);
    } else if (q.k === 'sort') {
      // All the heads that go with one tail: "he, she, it" for "is".
      const want = new Set(Ls.filter(x => x[1] === q.t).map(x => x[0])); let bad = false;
      stage.innerHTML = ask('Vilka hör ihop med ordet?') + `<div class="prompt">… <span class="gap full">${esc(q.t)}</span></div><div class="sub">Tryck på alla som ska ha <b>${esc(q.t)}</b> (${want.size} st)</div><div class="opts many">${shuffle(Ls).map(x => `<button class="opt" data-o="${esc(x[0])}">${esc(x[0])}</button>`).join('')}</div>`;
      chain(lead);
      on('.opt', el => { if (el.classList.contains('ok') || !want.size) return;
        if (want.has(el.dataset.o)) { want.delete(el.dataset.o); el.classList.add('ok'); SFX.pop(); el.textContent += ' ' + q.t;
          if (!want.size) { const mine = Ls.filter(x => x[1] === q.t); app.querySelectorAll('.opt').forEach(b => b.disabled = true); right(mine[0], mine.map(x => () => sayEn(said(x)))); stage.querySelector('.fb b').textContent = mine.map(disp).join(', '); stage.querySelector('.fb small').textContent = ''; } }
        else { el.classList.add('no'); setTimeout(() => el.classList.remove('no'), 450); SFX.bad(); row = 0; if (!bad) { bad = true; miss++; if (!q.again) Q.splice(Math.min(Q.length, p + 3), 0, { ...q, again: 1 }); } } });
    } else if (q.k === 'order') {
      let n = 0; const slips = new Set();
      stage.innerHTML = ask('Rätt ordning') + `<div class="chant sm" id="built"></div><div class="opts many">${shuffle(Ls.map((x, i) => i)).map(i => `<button class="opt" data-i="${i}">${esc(Ls[i][1])}</button>`).join('')}</div>`;
      chain(lead);
      on('.opt', el => { const i = +el.dataset.i; if (el.classList.contains('gone')) return;
        if (i === n) { n++; el.classList.add('gone'); $('#built').insertAdjacentHTML('beforeend', `<span class="ln">${esc(Ls[i][1])}</span>`); SFX.pop(); $('#rn').classList.add('hop');
          if (n === Ls.length) { right(Ls[i], [sayAll]); stage.querySelector('.fb b').textContent = 'Hela ramsan!'; stage.querySelector('.fb small').textContent = ''; } else chain(() => sayEn(said(Ls[i]))); }
        else { el.classList.add('no'); setTimeout(() => el.classList.remove('no'), 450); SFX.bad(); row = 0; if (!slips.has(n)) { slips.add(n); if (slips.size % 2 === 1) miss++; } } });
    }
  }

  function done() {
    const stars = miss === 0 ? 3 : miss <= 2 ? 2 : 1, old = S.rhyme[key], perfect = stars === 3, ticket = !old || (perfect && old.s < 3);
    S.rhyme[key] = { s: Math.max(stars, old ? old.s : 0), n: (old ? old.n : 0) + 1 }; if (ticket) S.tix++; save();
    show('rdone', `<div class="center"><div class="stars">${[1, 2, 3].map(i => `<span class="${i > stars ? 'off' : ''}" style="animation-delay:${i * .25}s">⭐</span>`).join('')}</div>
      <h1>${r.em} ${S.name ? `${esc(S.name)}, du` : 'Du'} kan ${esc(r.title)}!${perfect ? ' 🌟 Alla rätt!' : ''}</h1>
      <div class="chant">${Ls.map(x => `<span class="ln"><b>${esc(disp(x))}</b><small>${esc(x[2])}</small></span>`).join('')}</div>
      <button class="chest ${perfect ? 'gold' : ''}" id="bG">🎁</button><div class="card" id="cF" style="max-width:36em" hidden><b id="cW"></b></div>
      <p><button class="btn big" id="bN">Fler ramsor ➜</button> <button class="btn big ghost" id="bA">🔁 En gång till</button> ${S.tix ? `<button class="btn big ghost" id="bM">🎮 Pausspel (${S.tix})</button> ` : ''}<button class="btn ghost" id="bK">Kartan</button></p></div>`, sc);
    SFX.fanfare(); rain(['⭐', '🎵', '🎉', r.em], 20); if (S.set.silly) setTimeout(parade, 800);
    chain(() => sayNamed('good'), () => tell('rDone'), sayAll, () => tell('chest'));
    $('#bG').onclick = () => { const n = (perfect ? 20 + rnd(16) : 5 + rnd(11)) * (perk('chest') ? 2 : 1); S.coins += n; save(); $('#bG').classList.add('open'); $('#bG').textContent = '🪙'; $('#bG').disabled = true;
      $('#cW').textContent = `Du fick ${n} mynt!${ticket ? ' Och ett pausspel! 🎮' : ''}`; $('#cF').hidden = false; SFX.fanfare(); rain(['🪙', '⭐'], 18); chain(() => sayNamed('gift'), () => sayEn(pick(D.praise)[0])); };
    $('#bN').onclick = () => rhymes(); $('#bA').onclick = () => rhyme(key); if ($('#bM')) $('#bM').onclick = mini; $('#bK').onclick = () => map();
  }
  step();
}

// ---- Animals of Australia: real photos, and how their names are spelled in English ----
// Each animal is looked at and listened to, then its missing letters are filled in, then the whole name is spelled.
// What is kept: S.oz[name] = { s: stars, n: times }.
const ozImg = a => `oz/${a.img}.jpg`;
function ozHub(hello) {
  const tot = D.oz.reduce((n, a) => n + ((S.oz[a.en] || {}).s || 0), 0);
  show('ozhub', `<div class="top"><button class="chip" id="bX">← Kartan</button><h1>🦘 Djur i Australien</h1><span class="chip">⭐ ${tot}/${D.oz.length * 3}</span><span class="chip">🪙 ${S.coins}</span></div>
    <div class="scroll"><div class="center" style="overflow:visible"><p>Titta på djuret, lyssna och lär dig stava dess namn på engelska. Du får mynt för varje ord och ett paket för varje djur.</p>
    <div class="grid">${D.oz.map((a, i) => { const m = S.oz[a.en]; return `<button class="card ware ph ${m ? 'mine' : ''}" data-a="${i}"><img src="${ozImg(a)}" alt="" loading="lazy"><span class="nm">${esc(a.en)}</span><span class="wt">${esc(a.sv)}</span><small>${m ? (m.s === 3 ? '👑 ' : '') + '⭐'.repeat(m.s) + '☆'.repeat(3 - m.s) : '✨ Ny!'}</small></button>`; }).join('')}</div>
    <p><button class="btn ghost" id="bC">📷 Om bilderna</button></p></div></div>`);
  $('#bX').onclick = () => map(); $('#bC').onclick = ozCredits;
  if (hello) chain(() => tell('oz'));
  on('[data-a]', el => { SFX.pop(); oz(+el.dataset.a); });
}
// Who took the photos: the licences ask for this to be shown.
function ozCredits() {
  show('ozcred', `<div class="top"><button class="chip" id="bX">← Djuren</button><h1>📷 Om bilderna</h1></div>
    <div class="scroll"><div class="card" style="margin:1em auto;max-width:52em;text-align:left"><p>Fotona kommer från Wikimedia Commons och är förminskade. De får användas fritt om man berättar vem som tog dem och under vilken licens.</p>
    <ul class="cred">${D.oz.map(a => `<li><b>${esc(a.en)}</b>: ${esc(a.by)}, ${esc(a.lic)}<br><small>commons.wikimedia.org/wiki/File:${esc(a.file)}</small></li>`).join('')}</ul></div></div>`);
  $('#bX').onclick = () => ozHub();
}
let ozRun = 0;
function oz(i) {
  const a = D.oz[i], my = ++ozRun, first = !S.oz[a.en], L = [...a.en.toUpperCase()], idx = L.map((c, j) => c === ' ' ? -1 : j).filter(j => j >= 0), sc = RSC[i % RSC.length];
  const Q = [{ k: 'look' }, { k: 'fill' }, { k: 'spell' }]; let p = 0, miss = 0, trail = 0;
  const sv = () => S.set.sv ? say('s', `betyder ${a.sv}.`) : Promise.resolve();
  const photo = `<div class="photo"><img src="${ozImg(a)}" alt=""></div>`;
  fetch(`audio/${S.set.voice}/${clipId(a.en)}.mp3?r=${REC}`).catch(() => {});

  function step() {
    if (my !== ozRun) return;
    if (p >= Q.length) return done();
    const q = Q[p], at = p / Q.length * 92;
    show('oz', `<div class="top"><button class="chip" id="bX">✕</button><div class="trail"><span class="goal">📷</span><span class="rn" id="rn" style="left:${trail}%"><span>${S.set.pet}</span></span></div><span class="chip" id="cn">🪙 ${S.coins}</span></div>
      <div class="stage" id="stage"></div><div class="foot">${petHtml()}<div id="act"></div></div>`, sc);
    setTimeout(() => { const n = $('#rn'); if (n && at !== trail) { n.style.left = at + '%'; n.classList.add('hop'); } trail = at; }, 40);
    $('#bX').onclick = () => { ozRun++; ozHub(); }; $('#pet').onclick = petTrick;
    const stage = $('#stage'), act = $('#act'), alive = () => screen === 'oz' && my === ozRun && Q[p] === q;
    const next = () => { if (alive()) { p++; step(); } };
    const ask = t => `<div class="ask">${q.again ? '🔁 En gång till · ' : ''}${t}</div>`;
    if (q.k === 'look') {
      stage.innerHTML = ask('Titta och lyssna') + photo + `<div class="ozw">${L.map(c => c === ' ' ? '<i></i>' : `<b>${c}</b>`).join('')}</div><div class="sub">${esc(a.sv)}</div><div class="card ozf">🤓 ${esc(a.fact)}</div>`;
      act.innerHTML = `<button class="btn ghost" id="bA">🔊 En gång till</button> <button class="btn big" id="bN">Jag är redo ➜</button>`;
      const run = all => chain(...(all ? [() => tell('ozLook')] : []), () => sayEn(a.en), sv, ...(all && S.set.sv ? [() => say('s', a.fact)] : []));
      $('#bA').onclick = () => run(false); $('#bN').onclick = () => { SFX.pop(); next(); };
      return void run(true);
    }
    // The letters that are asked for, in order, and the tiles: those letters and a few that are not in the name.
    const whole = q.k === 'spell', blanks = whole ? idx : shuffle(idx).slice(0, Math.max(2, Math.ceil(idx.length / 2))).sort((x, y) => x - y);
    const tiles = shuffle([...blanks.map(j => L[j]), ...shuffle([...'ABCDEFGHIKLMNOPRSTUWY'].filter(c => !L.includes(c))).slice(0, whole ? 3 : 2)]);
    stage.innerHTML = ask(whole ? 'Stava hela ordet' : 'Vilka bokstäver saknas?') + photo + `<div class="ozw">${L.map((c, j) => c === ' ' ? '<i></i>' : `<b data-j="${j}" class="${blanks.includes(j) ? 'e' : ''}">${blanks.includes(j) ? '' : c}</b>`).join('')}</div><div class="sub">${esc(a.sv)}</div>
      <div class="ozt">${tiles.map(c => `<button class="tile l" data-c="${c}">${c}</button>`).join('')}</div>`;
    act.innerHTML = `<button class="btn ghost" id="bA">🔊 Säg ordet</button>`; $('#bA').onclick = () => chain(() => sayEn(a.en));
    let n = 0; const slips = new Set(), slot = j => stage.querySelector(`.ozw b[data-j="${j}"]`), mark = () => { if (n < blanks.length) slot(blanks[n]).classList.add('on'); };
    mark(); chain(() => tell(whole ? 'ozSpell' : 'ozFill'), () => sayEn(a.en));
    on('.ozt .tile', el => { if (el.classList.contains('used') || n >= blanks.length) return; const j = blanks[n], s = slot(j);
      if (el.dataset.c === L[j]) {
        el.classList.add('used'); s.textContent = L[j]; s.classList.remove('e', 'on'); s.classList.add('got'); n++; SFX.pop(); app.querySelectorAll('.ozt .hint').forEach(t => t.classList.remove('hint')); mark();
        if (n < blanks.length) return;
        const gain = (whole ? 3 : 1) * (perk('brain') ? 2 : 1), pr = pick(D.praise); S.coins += gain; save(); const c = $('#cn'); c.textContent = '🪙 ' + S.coins; c.insertAdjacentHTML('beforeend', `<span class="plus">+${gain}</span>`);
        SFX[S.set.snd](); $('#pet').classList.add('hop'); $('#rn').classList.add('loop'); $('.ozt').remove();
        if (whole && slips.size && !q.again) Q.push({ k: 'spell', again: 1 });
        stage.insertAdjacentHTML('beforeend', `<div class="fb ok"><span class="ic">✔</span><span><span class="h">${esc(pr[0])} <i>· ${esc(pr[1])}</i></span><b>${esc(a.en)}</b><small>= ${esc(a.sv)}</small></span></div>`); stage.lastElementChild.scrollIntoView({ block: 'nearest' });
        act.innerHTML = `<button class="btn big" id="bN">Fortsätt ➜</button>`; $('#bN').onclick = next;
        chain(() => sayEn(a.en), sv).then(ok => ok && setTimeout(next, 450));
      } else {
        // A wrong letter: the right one shows itself, and the slip is counted once for each letter.
        el.classList.add('no'); setTimeout(() => el.classList.remove('no'), 450); SFX.bad(); $('#pet').classList.add('shake');
        if (!slips.has(n)) { slips.add(n); miss++; }
        const t = [...app.querySelectorAll('.ozt .tile')].find(t => !t.classList.contains('used') && t.dataset.c === L[j]); if (t) t.classList.add('hint');
      } });
  }

  function done() {
    const stars = miss === 0 ? 3 : miss <= 2 ? 2 : 1, old = S.oz[a.en], perfect = stars === 3, ticket = !old || (perfect && old.s < 3);
    S.oz[a.en] = { s: Math.max(stars, old ? old.s : 0), n: (old ? old.n : 0) + 1 }; if (ticket) S.tix++; save();
    const nx = [...D.oz.keys()].map(k => (i + 1 + k) % D.oz.length).find(k => !S.oz[D.oz[k].en]), nxt = nx == null ? (i + 1) % D.oz.length : nx;
    show('ozdone', `<div class="center"><div class="stars">${[1, 2, 3].map(k => `<span class="${k > stars ? 'off' : ''}" style="animation-delay:${k * .25}s">⭐</span>`).join('')}</div>
      <h1>${S.name ? `${esc(S.name)}, du` : 'Du'} kan stava ${esc(a.en)}!${perfect ? ' 🌟 Alla rätt!' : ''}</h1>${photo}
      <div class="ozw">${L.map(c => c === ' ' ? '<i></i>' : `<b class="got">${c}</b>`).join('')}</div>
      <button class="chest ${perfect ? 'gold' : ''}" id="bG">🎁</button><div class="card" id="cF" style="max-width:36em" hidden><b id="cW"></b></div>
      <p><button class="btn big" id="bN">Nästa djur ➜</button> <button class="btn big ghost" id="bH">Alla djur</button> <button class="btn big ghost" id="bA">🔁 En gång till</button> ${S.tix ? `<button class="btn big ghost" id="bM">🎮 Pausspel (${S.tix})</button> ` : ''}<button class="btn ghost" id="bK">Kartan</button></p></div>`, sc);
    SFX.fanfare(); rain(['⭐', '📷', '🎉', '🦘'], 20); if (S.set.silly) setTimeout(parade, 800);
    chain(() => sayNamed('good'), () => tell('ozDone'), () => sayEn(a.en), () => tell('chest'));
    $('#bG').onclick = () => { const n = (perfect ? 20 + rnd(16) : 5 + rnd(11)) * (perk('chest') ? 2 : 1); S.coins += n; save(); $('#bG').classList.add('open'); $('#bG').textContent = '🪙'; $('#bG').disabled = true;
      $('#cW').textContent = `Du fick ${n} mynt!${ticket ? ' Och ett pausspel! 🎮' : ''}`; $('#cF').hidden = false; SFX.fanfare(); rain(['🪙', '⭐'], 18); chain(() => sayNamed('gift'), () => sayEn(pick(D.praise)[0])); };
    $('#bN').onclick = () => oz(nxt); $('#bH').onclick = () => ozHub(); $('#bA').onclick = () => oz(i); if ($('#bM')) $('#bM').onclick = mini; $('#bK').onclick = () => map();
  }
  step();
}

// ---- Break games: one go for every finished stage ----
const GAMES = [['whack', '🐹', 'Pricka djuren', 'Tryck på djuren som tittar upp. Akta bajset!'], ['rain', '🌧️', 'Djurregn', 'Fånga djuren som faller. Rör inte kaktusen!'], ['roo', '🦘', 'Känguruhopp', 'Hoppa över kaktusarna och ta stjärnorna. Men stå kvar på marken när fåglarna kommer!'],
  ['memory', '🃏', 'Djurmemory', 'Vänd två kort i taget och hitta paren. Fel par kostar en poäng!'], ['catch', '🧺', 'Fruktfångaren', 'Dra korgen och fånga frukten. Tappa ingen, och akta kaktusar och bajs!'], ['simon', '🎶', 'Härma djuren', 'Titta vilka djur som blinkar och tryck i samma ordning.']];
const GAMES2 = [['ship', '🚀', 'Rymdskeppet', 'Dra skeppet fram och tillbaka. Det skjuter själv! Träffa asteroiderna, men krocka inte.'], ['worm', '🐛', 'Stjärnmasken', 'Tryck dit masken ska krypa. Ät stjärnor och bli längre, men krocka inte!'],
  ['fly', '🛸', 'Ufoflyget', 'Håll in för att flyga upp, släpp för att sjunka. Ta stjärnorna och akta asteroiderna!'], ['odd', '👽', 'Hitta den udda', 'En är inte som de andra. Hitta den så fort du kan!']];
function mini() {
  const two = lvl() >= 2, card = ([id, em, name, how]) => `<button class="card" data-g="${id}" style="width:${two ? 13 : 15}em" ${S.tix ? '' : 'disabled'}><div class="pic">${em}</div><b>${name}</b>${two && S.hi[id] == null && GAMES2.some(g => g[0] === id) ? ' <i class="new">NY!</i>' : ''}<br><small>${how}</small><br><small>🏅 Rekord: ${S.hi[id] || 0}</small></button>`;
  show('mini', `<div class="top"><button class="chip" id="bX">← Kartan</button><h1>🎮 Pausspel</h1><span class="chip">🎟️ ${S.tix} kvar</span></div>
    <div class="center">${S.tix ? '<p>Välj ett spel. Varje spel kostar en biljett.</p>' : '<p><b>Biljetterna är slut!</b> Klara en etapp till så får du en ny.</p>'}
    ${two ? `<p><b>🚀 Rymdspel</b></p><div class="grid">${GAMES2.map(card).join('')}</div><p><b>🐾 Djurspel</b></p>` : ''}<div class="grid">${GAMES.map(card).join('')}</div><p>${two ? `🚀 I raketen: ${S.pack.join(' ') || 'ingenting än'} <button class="btn ghost" id="bPack">Packa om</button>` : S.own.length ? `Dina prylar hjälper dig: ${S.own.join(' ')}` : 'I 🛍️ affären finns saker som hjälper dig i spelen.'}</p></div>`, two ? 'space' : undefined);
  $('#bX').onclick = () => map(); if ($('#bPack')) $('#bPack').onclick = () => shop(true); if (!S.tix) chain(() => tell('notix'));
  on('[data-g]', el => { if (!S.tix) return; S.tix--; save(); game(el.dataset.g); });
}
function game(id) {
  const ANIMALS = ['🐶', '🐱', '🐰', '🦊', '🐻', '🐨', '🐸', '🐵', '🐷', '🐮', '🦁', '🐧'], g = [...GAMES2, ...GAMES].find(x => x[0] === id), inSpace = GAMES2.includes(g);
  // What has been bought in the shop helps here.
  const P = Object.fromEntries(ALLSHOP.map(x => [x[3], active(x)])), mine = lvl() > 1 ? `🚀 ${S.pack.join('') || 'tom'}` : SHOP.filter(x => S.own.includes(x[0])).map(x => x[0]).join(''), star = () => P.star2 ? 4 : 2;
  show('game', `<div class="top"><h1>${g[1]} ${g[2]}</h1><span class="chip" id="gP">${mine || 'Inga prylar än'}</span><span class="chip" id="gT">⏱️</span><span class="chip" id="gS">⭐ 0</span></div><div id="field"${inSpace ? ' class="space"' : ''}></div>`, inSpace ? 'space' : lvl() > 1 ? 'map' : undefined);
  chain(() => tell(id), () => sayNamed('luck'));
  const field = $('#field'), timers = []; let score = (P.head ? 10 : 0) + (P.start ? 25 : 0) + (P.start2 ? 50 : 0), left = 40 + (P.time ? 10 : 0) + (P.time2 ? 10 : 0) + (P.time3 ? 15 : 0), over = false, combo = 0, lives = ['roo', 'catch', 'simon', 'ship', 'worm', 'fly'].includes(id) ? 3 + (P.life ? 1 : 0) + (P.life2 ? 1 : 0) + (P.life3 ? 1 : 0) : 0;
  const full = lives;
  const hud = () => { if ($('#gS')) { $('#gS').textContent = `⭐ ${score}${combo >= 5 ? ` 🔥${combo}` : ''}${lives ? ' · ' + '❤️'.repeat(lives) : ''}`; $('#gT').textContent = '⏱️ ' + left; } };
  const float = (el, text) => { const r = el.getBoundingClientRect(), f = document.createElement('div'); f.className = 'pts'; f.textContent = text; f.style.left = r.left + r.width / 2 + 'px'; f.style.top = r.top + 'px'; document.body.append(f); setTimeout(() => f.remove(), 800); };
  // Points: doubled by the rocket, three times with the dinosaur, and every fifth hit in a row (every third with the fire hat) gives two more.
  const hit = (n, el) => { n *= P.x4 ? 4 : P.dino ? 3 : P.double ? 2 : 1; combo++; if (combo % (P.combo ? 3 : 5) === 0) n += 2; score += n; SFX.pop(); if (el) float(el, '+' + n); hud(); };
  // Something that should not be touched: with the poo hat it gives points, with the flower nothing happens.
  const oops = el => { if (P.poop) return hit(3, el); combo = 0; if (P.safe) { SFX.boing(); if (el) float(el, '🌸'); } else { score = Math.max(0, score - 2); SFX.prutt(); if (el) float(el, '−2'); } hud(); };
  const end = () => { if (over) return; over = true; stopGame = null; timers.forEach(clearInterval);
    const rec = score > (S.hi[id] || 0), coins = Math.min(40, Math.floor(score / 4)) * (P.gem2 ? 3 : P.gem ? 2 : 1) + (P.bag ? 5 : 0); if (rec) S.hi[id] = score; S.coins += coins; save(); SFX.fanfare(); rain(rec ? ['🏅', '⭐', '🪙'] : ['🪙'], 14);
    show('gameover', `<div class="center"><div class="pic">${g[1]}</div><h1>${score} poäng!${rec ? ' Nytt rekord! 🏅' : ''}</h1><div class="card"><b>Du tjänade 🪙 ${coins} mynt</b><br><small>Nu har du 🪙 ${S.coins}. I affären finns saker som gör dig ännu bättre!</small></div>
      <p>${S.tix ? `<button class="btn big" id="bM">🎮 Spela igen (${S.tix} kvar)</button> ` : ''}<button class="btn big ghost" id="bS">🛍️ Affären</button> <button class="btn big ghost" id="bK">Tillbaka till äventyret ➜</button></p></div>`);
    if ($('#bM')) $('#bM').onclick = mini; $('#bS').onclick = () => shop(true); $('#bK').onclick = () => S.run ? play() : map(); };
  stopGame = () => { over = true; timers.forEach(clearInterval); };
  // A life lost, in the games that have lives.
  const lose = () => { combo = 0; lives--; SFX.prutt(); hud(); if (lives <= 0) end(); };
  timers.push(setInterval(() => { left--; if (P.robot) score++; hud(); if (left <= 0) end(); }, 1000));
  // The plaster: a life comes back every fifteen seconds.
  if (P.regen && lives) timers.push(setInterval(() => { if (lives < full) { lives++; SFX.pling(); hud(); } }, 15000));
  const golden = () => P.banana && Math.random() < .12;
  let sweep = () => {};
  // The UFO: every ten seconds it catches everything on the screen.
  if (P.ufo) timers.push(setInterval(() => { const u = document.createElement('div'); u.className = 'fly'; u.textContent = '🛸'; u.style.top = '18vh'; u.style.animationDuration = '1.6s'; document.body.append(u); setTimeout(() => u.remove(), 2000); SFX.fanfare(); sweep(); }, P.ufo2 ? 5000 : 10000));
  hud();
  if (id === 'whack') {
    field.innerHTML = `<div class="holes">${'<button class="hole"></button>'.repeat(12)}</div>`;
    const holes = [...field.querySelectorAll('.hole')];
    const whack = h => { const t = h.textContent; if (!t) return; h.textContent = ''; t === '💩' ? oops(h) : hit(t === '🍌' ? 5 : 1, h); };
    holes.forEach(h => h.onpointerdown = () => whack(h));
    sweep = () => holes.forEach(h => { if (h.textContent && h.textContent !== '💩') whack(h); });
    timers.push(setInterval(() => { const h = pick(holes); if (h.textContent) return; const what = Math.random() < .24 ? '💩' : golden() ? '🍌' : pick(ANIMALS); h.innerHTML = `<span>${what}</span>`;
      setTimeout(() => { if (h.textContent === what) { h.textContent = ''; if (what !== '💩') { combo = 0; hud(); } } }, 480 + left * 7 + (P.slow ? 400 : 0)); }, 360));
  } else if (id === 'rain') {
    const pop = b => { if (!b.isConnected) return; const bad = b.dataset.bad, t = b.textContent; float(b, ''); b.remove(); bad ? oops(field) : hit(t === '🍌' ? 5 : 1, field); };
    sweep = () => field.querySelectorAll('.fall:not([data-bad])').forEach(pop);
    timers.push(setInterval(() => { const b = document.createElement('button'), bad = Math.random() < .27; b.className = 'fall'; if (bad) b.dataset.bad = 1; b.textContent = bad ? '🌵' : golden() ? '🍌' : pick(ANIMALS); b.style.left = rnd(88) + '%'; b.style.animationDuration = 1.3 + Math.random() * 1.3 + left / 32 + (P.feather ? 1.2 : 0) + 's';
      b.onpointerdown = () => pop(b); b.onanimationend = () => { if (!bad) { combo = 0; hud(); } b.remove(); }; field.append(b); }, 380));
  } else if (id === 'memory') {
    // Pairs: two cards are turned at a time. A board that is cleared gives five points and a new board.
    let up = [], lock = false, pairs = 0, cards = [];
    const face = (b, on) => { b.firstChild.textContent = on ? b.dataset.c : '❓'; b.classList.toggle('up', on); };
    const pair = (a, c) => { a.classList.add('done'); c.classList.add('done'); hit(a.dataset.c === '🍌' ? 5 : 3, c); if (++pairs === 8) setTimeout(() => { if (!over) { hit(5, field); deal(); } }, 650); };
    const deal = () => { const ems = shuffle(ANIMALS).slice(0, 8); if (P.banana) ems[0] = '🍌';
      field.innerHTML = `<div class="holes four">${shuffle([...ems, ...ems]).map(c => `<button class="hole mem" data-c="${c}"><span>❓</span></button>`).join('')}</div>`; up = []; lock = false; pairs = 0; cards = [...field.querySelectorAll('.mem')];
      // The crystal ball: all the cards are shown for a moment first.
      if (P.peek) { lock = true; cards.forEach(b => face(b, true)); const mine = cards; setTimeout(() => { if (over || cards !== mine) return; mine.forEach(b => b.classList.contains('done') || face(b, false)); lock = false; }, 2000); }
      cards.forEach(b => b.onpointerdown = () => { if (lock || over || b.classList.contains('up')) return; face(b, true); SFX.pop(); up.push(b); if (up.length < 2) return;
        const [a, c] = up; up = [];
        if (a.dataset.c === c.dataset.c) pair(a, c); else { lock = true; combo = 0; if (!P.safe && !P.poop) { score = Math.max(0, score - 1); float(c, '−1'); } SFX.bad(); hud(); setTimeout(() => { face(a, false); face(c, false); lock = false; }, 600); } }); };
    sweep = () => { if (lock) return; const a = cards.find(b => !b.classList.contains('done')); if (!a) return; const c = cards.find(b => b !== a && b.dataset.c === a.dataset.c); up.forEach(b => face(b, false)); up = []; face(a, true); face(c, true); pair(a, c); };
    deal();
  } else if (id === 'catch') {
    // The basket follows the finger. Fruit that falls to the ground costs a life; a cactus or a poo in the basket costs points.
    field.innerHTML = `<div id="ground"></div><div id="basket">🧺</div>`; field.style.touchAction = 'none';
    const bk = $('#basket'), T0 = left, reach = P.magnet ? 14 : 7.5; let bx = 50, px = 50, items = [], t0 = performance.now(), spawn = .8;
    const move = e => { const r = field.getBoundingClientRect(); bx = Math.max(5, Math.min(95, (e.clientX - r.left) / r.width * 100)); bk.style.left = bx + '%'; };
    field.onpointerdown = field.onpointermove = move;
    sweep = () => items.forEach(o => { if (!o.bad && !o.hit) { o.hit = true; o.el.remove(); hit(1, bk); } });
    timers.push(setInterval(() => { const t = performance.now(), dt = Math.min(.05, (t - t0) / 1000), hard = Math.min(1, (T0 - left) / 35); t0 = t;
      spawn -= dt;
      if (spawn <= 0) { const bad = Math.random() < .28, el = document.createElement('div'), x = px = Math.max(6, Math.min(94, px - 40 + rnd(81))); el.className = 'drop2'; /* never far from the one before: there must be time to get there */ el.textContent = bad ? pick(['🌵', '💩']) : golden() ? '🍌' : pick(['🍎', '🍐', '🍊', '🍓', '🍉', '🍇', '🥝', '🍒']); el.style.left = x + '%';
        field.append(el); items.push({ x, y: -12, el, bad, v: 44 + hard * 40 + Math.random() * 14 }); spawn = (.9 - hard * .4) * (.75 + Math.random() * .5); }
      items = items.filter(o => { if (over || o.hit) return false; o.y += o.v * dt; o.el.style.top = o.y + '%';
        if (o.y > 66 && o.y < 84 && Math.abs(o.x - bx) < reach) { const t = o.el.textContent; o.el.remove(); o.bad ? oops(bk) : hit(t === '🍌' ? 5 : 1, bk); return false; }
        if (o.y > 92) { o.el.remove(); if (!o.bad) { float(bk, '💔'); lose(); } return false; } return true; });
    }, 16));
  } else if (id === 'simon') {
    // The animals light up in a row that grows by one each time, and are to be pressed in the same order. A wrong one costs a life.
    const F = [330, 392, 494, 587, 659, 784], gap = P.owl ? 800 : 480;
    field.innerHTML = `<div class="simon">${['🐶', '🐱', '🐸', '🐷', '🐵', '🐧'].map((a, i) => `<button class="pad" data-i="${i}">${a}</button>`).join('')}</div><div id="sT"></div>`;
    const pads = [...field.querySelectorAll('.pad')], says = t => { if ($('#sT')) $('#sT').textContent = t; }; let seq = [], at = 0, showing = true;
    const flash = (i, ms = 320) => { pads[i].classList.add('lit'); tone(F[i], F[i], .28, 'triangle'); setTimeout(() => pads[i].classList.remove('lit'), ms); };
    const round = again => { if (!again) do seq.push(rnd(6)); while (seq.length < 3); at = 0; showing = true; says('👀 Titta!'); seq.forEach((s, k) => setTimeout(() => { if (!over) flash(s, gap * .6); }, 800 + k * gap)); setTimeout(() => { if (!over) { showing = false; says('👉 Din tur!'); } }, 800 + seq.length * gap); };
    pads.forEach((b, i) => b.onpointerdown = () => { if (showing || over) return; flash(i);
      if (i === seq[at]) { if (++at === seq.length) { showing = true; hit(seq.length, b); says('✔ Rätt!'); setTimeout(() => { if (!over) round(); }, 800); } }
      else { showing = true; float(b, '✘'); says('Oj! Titta en gång till.'); lose(); if (!over) setTimeout(() => { if (!over) round(true); }, 1000); } });
    sweep = () => hit(2, field);
    round();
  } else if (id === 'ship') {
    // The ship follows the finger and shoots by itself. A rock that is hit gives points; one that reaches the ship costs a life. A star is caught with the ship.
    field.innerHTML = `<div id="basket" class="ship">🚀</div>`; field.style.touchAction = 'none';
    const sh = $('#basket'), T0 = left; let sx = 50, rocks = [], bolts = [], t0 = performance.now(), spawn = .6, fire = 0;
    const move = e => { const r = field.getBoundingClientRect(); sx = Math.max(5, Math.min(95, (e.clientX - r.left) / r.width * 100)); sh.style.left = sx + '%'; };
    field.onpointerdown = field.onpointermove = move;
    const mk = (cls, text, x, y) => { const el = document.createElement('div'); el.className = cls; el.textContent = text; el.style.left = x + '%'; el.style.top = y + '%'; field.append(el); return el; };
    const boom = o => { o.hit = true; o.el.textContent = '💥'; setTimeout(() => o.el.remove(), 250); hit(o.pts, o.el); };
    sweep = () => rocks.forEach(o => { if (!o.hit && o.kind !== 'star') boom(o); });
    timers.push(setInterval(() => { const t = performance.now(), dt = Math.min(.05, (t - t0) / 1000), hard = Math.min(1, (T0 - left) / 40); t0 = t;
      fire -= dt; if (fire <= 0) { fire = .34; (P.laser ? [-4, 4] : [0]).forEach(d => bolts.push({ x: sx + d, y: 72, el: mk('bolt', '', sx + d, 72) })); tone(900, 500, .05, 'square', 0, .025); }
      spawn -= dt;
      if (spawn <= 0) { const r = Math.random(), kind = golden() ? 'banana' : r < .14 ? 'star' : r < .34 ? 'alien' : 'rock', x = 6 + rnd(89);
        rocks.push({ x, x0: x, y: -10, kind, pts: kind === 'alien' ? 3 : kind === 'banana' ? 5 : 1, v: 16 + hard * 20 + Math.random() * 8, ph: Math.random() * 6, el: mk('drop2', kind === 'star' ? '⭐' : kind === 'alien' ? pick(['👾', '👽', '🛸']) : kind === 'banana' ? '🍌' : pick(['☄️', '🪨', '🌑']), x, -10) }); spawn = (1 - hard * .5) * (.7 + Math.random() * .6); }
      bolts = bolts.filter(b => { b.y -= 130 * dt; b.el.style.top = b.y + '%'; if (b.y < -5 || over) { b.el.remove(); return false; }
        const o = rocks.find(o => !o.hit && o.kind !== 'star' && Math.abs(o.x - b.x) < 6 && Math.abs(o.y + 6 - b.y) < 8); if (o) { boom(o); b.el.remove(); return false; } return true; });
      rocks = rocks.filter(o => { if (over || o.hit) return false; o.y += o.v * dt; if (o.kind === 'alien') o.x = Math.max(5, Math.min(95, o.x0 + Math.sin(t / 500 + o.ph) * 12)); o.el.style.top = o.y + '%'; o.el.style.left = o.x + '%';
        if (o.y > 64 && o.y < 86 && Math.abs(o.x - sx) < 8) { o.el.remove(); if (o.kind === 'star' || o.kind === 'banana') hit(o.kind === 'star' ? star() : 5, sh); else { float(sh, '💥'); sh.classList.add('ouch'); setTimeout(() => sh.classList.remove('ouch'), 500); lose(); } return false; }
        if (o.y > 100) { o.el.remove(); return false; } return true; });
    }, 16));
  } else if (id === 'worm') {
    // The worm crawls over a board of squares, towards where the finger last pressed or swiped, and comes out on the other side at an edge. A star makes it longer. Its own body and the rocks cost a life.
    const r0 = field.getBoundingClientRect(), cols = r0.width > r0.height ? 14 : 9, rows = Math.max(6, Math.round(cols * r0.height / r0.width)), cw = 100 / cols, ch = 100 / rows, T0 = left;
    field.style.touchAction = 'none'; field.style.fontSize = Math.min(r0.width / cols, r0.height / rows) * .8 + 'px';
    let body, dir, want, food, rocks = [], eaten = 0, acc = 0, t0 = performance.now(), down = null;
    const same = (a, b) => a[0] === b[0] && a[1] === b[1];
    const free = () => { for (;;) { const c = [rnd(cols), rnd(rows)]; if (!body.some(b => same(b, c)) && !rocks.some(b => same(b, c)) && !(food && same(food, c)) && c[1] !== body[0][1]) return c; } };
    const reset = () => { const y = Math.floor(rows / 2); body = [[4, y], [3, y], [2, y]]; dir = want = [1, 0]; rocks = rocks.filter(c => c[1] !== y); };
    const cell = ([x, y], em, cls = '') => `<i class="wc ${cls}" style="left:${x * cw}%;top:${y * ch}%;width:${cw}%;height:${ch}%">${em}</i>`;
    const draw = () => { field.innerHTML = cell(food, food[2]) + rocks.map(c => cell(c, '☄️')).join('') + body.map((c, i) => cell(c, i ? '🟢' : '🐛', i ? 'b' : '')).join(''); };
    const newFood = () => { food = null; food = free(); food[2] = golden() ? '🍌' : '⭐'; };
    const turn = d => { if (!same(d, [-dir[0], -dir[1]])) want = d; };
    field.onpointerdown = e => { down = [e.clientX, e.clientY]; const r = field.getBoundingClientRect(), h = body[0], dx = (e.clientX - r.left) / r.width * cols - (h[0] + .5), dy = (e.clientY - r.top) / r.height * rows - (h[1] + .5);
      // Along the way it already crawls, or straight back, there is nothing to turn to: then it turns across, towards the finger.
      const a = [Math.sign(dx) || 1, 0], b = [0, Math.sign(dy) || 1], first = Math.abs(dx) > Math.abs(dy) ? a : b; turn(first[0] && dir[0] || first[1] && dir[1] ? (first === a ? b : a) : first); };
    field.onpointermove = e => { if (!down) return; const dx = e.clientX - down[0], dy = e.clientY - down[1]; if (Math.hypot(dx, dy) < 30) return; turn(Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)]); down = [e.clientX, e.clientY]; };
    field.onpointerup = field.onpointercancel = () => { down = null; };
    const crawl = () => { dir = want; const h = [(body[0][0] + dir[0] + cols) % cols, (body[0][1] + dir[1] + rows) % rows];
      if (body.slice(0, -1).some(b => same(b, h)) || rocks.some(b => same(b, h))) { float(field, '💥'); lose(); if (over) return; reset(); return draw(); }
      body.unshift(h);
      if (same(h, food)) { hit(food[2] === '🍌' ? 5 : star(), field); eaten++; newFood(); if (eaten % 4 === 0 && rocks.length < 6) rocks.push(free()); } else body.pop();
      draw(); };
    reset(); newFood(); draw();
    sweep = () => { hit(star(), field); newFood(); draw(); };
    timers.push(setInterval(() => { const t = performance.now(); acc += Math.min(.1, (t - t0) / 1000); t0 = t; const every = (.27 - Math.min(1, (T0 - left) / 40) * .09) * (P.calm ? 1.3 : 1); if (acc >= every) { acc = 0; crawl(); } }, 16));
  } else if (id === 'fly') {
    // The saucer rises while a finger is held down and sinks when it is let go. Stars give points, a rock costs a life.
    field.innerHTML = `<div id="roo">🛸</div>`; field.style.touchAction = 'none';
    const u = $('#roo'), T0 = left, k = P.calm ? .75 : 1; let y = .5, vy = 0, held = false, obs = [], t0 = performance.now(), spawn = 1;
    field.onpointerdown = () => { held = true; }; field.onpointerup = field.onpointerleave = field.onpointercancel = () => { held = false; };
    sweep = () => obs.forEach(o => { if (!o.hit && o.kind === 'rock') { o.hit = true; o.el.textContent = '✨'; hit(1, u); } });
    timers.push(setInterval(() => { const t = performance.now(), dt = Math.min(.05, (t - t0) / 1000), hard = Math.min(1, (T0 - left) / 40); t0 = t;
      vy = Math.max(-.9, Math.min(.9, vy + (held ? 2.6 : -2.2) * dt)); y += vy * dt; if (y <= 0) { y = 0; vy = 0; } if (y >= 1) { y = 1; vy = 0; } u.style.bottom = 4 + y * 76 + '%'; u.style.transform = `rotate(${-vy * 18}deg)`;
      spawn -= dt;
      if (spawn <= 0) { const r = Math.random(), kind = golden() ? 'banana' : r < .3 ? 'star' : 'rock', oy = kind === 'rock' && Math.random() < .5 ? Math.max(0, Math.min(1, y + (Math.random() - .5) * .3)) : Math.random(), el = document.createElement('div');
        el.className = 'cactus'; el.textContent = kind === 'star' ? '⭐' : kind === 'banana' ? '🍌' : pick(['☄️', '🪨', '🌑', '👾']); el.style.bottom = 4 + oy * 76 + '%'; el.style.left = '105%'; field.append(el); obs.push({ x: 105, y: oy, el, kind }); spawn = (1 - hard * .45) * (.7 + Math.random() * .6) / k; }
      const speed = (52 + hard * 50) * k;
      obs = obs.filter(o => { if (over) return false; o.x -= speed * dt; o.el.style.left = o.x + '%';
        if (!o.hit && o.x < 19 && o.x > 3 && Math.abs(o.y - y) < .13) { o.hit = true; if (o.kind === 'rock') { o.el.textContent = '💥'; float(u, '💥'); u.classList.add('ouch'); setTimeout(() => u.classList.remove('ouch'), 500); lose(); if (over) return false; } else { o.el.textContent = '✨'; hit(o.kind === 'star' ? star() : 5, u); } }
        if (o.x < -10) { o.el.remove(); if (!o.hit && o.kind === 'rock') hit(1, u); return false; } return true; });
    }, 16));
  } else if (id === 'odd') {
    // Many of one kind and one that is not, or one that looks the other way: it is to be found. The board grows as it goes.
    const PAIRS = [['👽', '👾'], ['🌕', '🌝'], ['🚀', '🛸'], ['⭐', '🌟'], ['🪐', '🌍'], ['🐶', '🐺'], ['🐱', '🐯'], ['🐻', '🐨'], ['🍎', '🍅'], ['😀', '😄'], ['🌛', '🌜'], ['🐸', '🐢'], ['🦁', '🐯'], ['🍊', '🍑']], TURN = ['🚀', '🐊', '🦖', '🐕', '🦆', '🐠', '🐌', '🚗', '🦘'];
    let won = 0, lock = false, hintT, solve = () => {};
    const deal = () => { clearTimeout(hintT); const n = Math.min(6, 3 + Math.floor(won / 3)), r = field.getBoundingClientRect(), wide = r.width > r.height, cols = wide ? n + 1 : n, rows = wide ? n : n + 1, odd = rnd(cols * rows), flip = Math.random() < .3, [a, b] = flip ? [pick(TURN)] : shuffle(pick(PAIRS));
      field.innerHTML = `<div class="oddg" style="grid-template-columns:repeat(${cols}, 1fr);grid-template-rows:repeat(${rows}, 1fr);font-size:${Math.min(r.width / cols, r.height / rows) * .6}px">${Array.from({ length: cols * rows }, (_, i) => `<button${flip && i === odd ? ' class="fl"' : ''}>${i === odd && !flip ? b : a}</button>`).join('')}</div>`; lock = false;
      const all = [...field.querySelectorAll('button')], right = () => { lock = true; won++; all[odd].classList.add('yes'); hit(n - 1, all[odd]); setTimeout(() => { if (!over) deal(); }, 450); };
      solve = () => { if (!lock) right(); };
      all.forEach((el, i) => el.onpointerdown = () => { if (lock || over) return; if (i === odd) return right();
        combo = 0; el.classList.add('no'); setTimeout(() => el.classList.remove('no'), 400); if (!P.safe && !P.poop) { score = Math.max(0, score - 1); float(el, '−1'); } SFX.bad(); hud(); });
      if (P.hint) hintT = setTimeout(() => { if (!over && !lock) all[odd].classList.add('wig'); }, 3000); };
    sweep = () => solve();
    deal();
  } else {
    // Jump over what stands on the ground, stay down when a bird comes, and jump for the stars.
    // Jumping all the time does not work: a bird flies at the height of a jump. It gets faster all the while.
    field.innerHTML = `<div id="ground"></div><div id="roo">🦘</div>`;
    const roo = $('#roo'), T0 = left; let y = 0, vy = 0, jumps = 0, obs = [], t0 = performance.now(), spawn = 1.2, lastKind = '';
    field.onpointerdown = () => { if (y === 0 || (P.jump2 && jumps < 2)) { vy = 2.9; jumps = y === 0 ? 1 : 2; SFX.boing(); } };
    sweep = () => { obs.forEach(o => { if (!o.hit && o.kind !== 'star') { o.el.textContent = '✨'; o.hit = true; hit(1, roo); } }); };
    const hurt = o => { o.hit = true; o.el.textContent = '💥'; combo = 0; lives--; SFX.prutt(); roo.classList.add('ouch'); setTimeout(() => roo.classList.remove('ouch'), 500); hud(); if (lives <= 0) end(); };
    timers.push(setInterval(() => { const t = performance.now(), dt = Math.min(.05, (t - t0) / 1000), hard = Math.min(1, (T0 - left) / 35); t0 = t;
      vy -= 9 * dt; y = Math.max(0, y + vy * dt); if (y === 0) { vy = 0; jumps = 0; } roo.style.bottom = 12 + y * 55 + '%';
      spawn -= dt;
      if (spawn <= 0) {
        // Never two birds in a row, so that there is always something to jump over or a moment to land.
        const r = Math.random(), kind = golden() ? 'banana' : r < .36 && lastKind !== 'bird' ? 'bird' : r < .45 ? 'star' : 'ground', el = document.createElement('div'); lastKind = kind;
        el.className = 'cactus'; el.textContent = kind === 'bird' ? pick(['🦅', '🐝', '🦇']) : kind === 'star' ? '⭐' : kind === 'banana' ? '🍌' : pick(['🌵', '🌵', '🌵', '🐊', '🦂']);
        if (kind !== 'ground') el.style.bottom = kind === 'bird' ? '33%' : '36%'; if (kind === 'bird') el.classList.add('wing');
        field.append(el); obs.push({ x: 105, el, kind }); spawn = (1.05 - hard * .42) * (.8 + Math.random() * .5);
      }
      const speed = 76 + hard * 66;
      obs = obs.filter(o => { if (over) return false; o.x -= speed * dt; o.el.style.left = o.x + '%';
        if (!o.hit && o.x < 17 && o.x > 5) {
          if (o.kind === 'star' || o.kind === 'banana') { if (y > .18) { o.hit = true; o.el.textContent = '✨'; hit(o.kind === 'banana' ? 5 : star(), roo); } }
          else if (o.kind === 'bird' ? y > .16 : y < .2) {
            // A cactus costs no life with the poo hat (it gives points) or the flower, as the shop says. The animals still bite, and the birds still hit: standing still all the time must not be a way to win.
            if (o.el.textContent === '🌵' && (P.poop || P.safe)) { o.hit = true; o.el.textContent = P.poop ? '💩' : '🌸'; oops(roo); }
            else { hurt(o); if (over) return false; } } }
        if (o.x < -10) { o.el.remove(); if (!o.hit && (o.kind === 'ground' || o.kind === 'bird')) hit(1, roo); return false; } return true; });
    }, 16));
  }
}

// ---- Level 2: whatever is pressed does something silly, at the latest on the tenth press ----
// The presses are counted for each kind of thing (its id, or its first class), since most things are drawn anew all the time.
const ZAP = new Map();
function burst(x, y, n = 7) { for (let i = 0; i < n; i++) { const p = document.createElement('div'), a = Math.random() * 6.28, d = 8 + Math.random() * 14; p.className = 'zp'; p.textContent = pick(ZEM); p.style.left = x + 'px'; p.style.top = y + 'px'; p.style.setProperty('--dx', Math.cos(a) * d + 'vmin'); p.style.setProperty('--dy', Math.sin(a) * d + 'vmin'); document.body.append(p); setTimeout(() => p.remove(), 800); } }
function peek(x) { const el = document.createElement('div'); el.className = 'peek'; el.textContent = pick(['👽', '🤖', '👾', '🐄', '🐔']); el.style.left = Math.max(40, Math.min(innerWidth - 40, x)) + 'px'; document.body.append(el); setTimeout(() => el.remove(), 1700); }
function shout(x, y) { const b = document.createElement('div'); b.className = 'zsay'; b.textContent = pick(ZSAY); b.style.left = Math.max(70, Math.min(innerWidth - 70, x)) + 'px'; b.style.top = Math.max(50, y - 20) + 'px'; document.body.append(b); setTimeout(() => b.remove(), 1500); }
function zap(e) {
  const t = e.target; if (!space() || !S.set.silly || !(t instanceof Element)) return;
  const key = t.id || (typeof t.className === 'string' && t.className.split(' ')[0]) || t.tagName, z = ZAP.get(key) || { n: 0, at: 1 + rnd(10) };
  ZAP.set(key, z); if (++z.n < z.at) return; z.n = 0; z.at = 1 + rnd(10);
  const x = e.clientX, y = e.clientY, busy = screen === 'game' || screen === 'lvup';
  burst(x, y, busy ? 4 : 7); if (busy) return;
  pick([SFX.laser, SFX.blip, SFX.warp, SFX.boing, SFX.pop, SFX.kvack])();
  const bg = t === document.body || t === document.documentElement || t.id === 'scene' || t.id === 'app', fx = pick(bg ? ['peek', 'ufo', 'star', 'say'] : ['spin', 'jelly', 'flip', 'hue', 'spin', 'jelly', 'say', 'say', 'peek', 'ufo', 'quake', 'star']);
  if (fx === 'peek') peek(x); else if (fx === 'ufo') parade(); else if (fx === 'say') shout(x, y); else if (fx === 'star') rain(['🌠', '⭐', '✨'], 8);
  else if (fx === 'quake') { app.classList.add('quake'); setTimeout(() => app.classList.remove('quake'), 400); }
  else { const el = t.closest('button, .card, .chip, .pic, h1, .prop') || t; el.classList.add('z' + fx); setTimeout(() => el.classList.remove('z' + fx), 800); }
}

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
window.addEventListener('contextmenu', e => e.preventDefault());
window.addEventListener('pointerdown', e => { touched = true; zap(e); }, true);
setInterval(() => { if (S.set.silly && screen !== 'game' && !document.hidden && Math.random() < .5) critter(); }, 30000);
nameLoading = loadName();
start();
})();
