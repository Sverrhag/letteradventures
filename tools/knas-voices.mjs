// Records the voices of Knasengelska (knas/data.js) as knas/a/<id>.mp3 with Google Cloud Text-to-Speech.
//   GOOGLE_TTS_KEY_FILE=... node tools/knas-voices.mjs [ids to record again ...]
// Only clips whose text or voice has changed are recorded.
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
const { clips } = createRequire(import.meta.url)('../knas/data.js');
const key = readFileSync(process.env.GOOGLE_TTS_KEY_FILE, 'utf8').trim();
const VOICE = { sv: ['sv-SE', 'sv-SE-Chirp3-HD-Leda', 1], en: ['en-AU', 'en-AU-Chirp3-HD-Aoede', 0.92] };
const dir = new URL('../knas/a/', import.meta.url), mf = new URL('manifest.json', dir);
const man = existsSync(mf) ? JSON.parse(readFileSync(mf, 'utf8')) : {};
const again = new Set(process.argv.slice(2));
const all = clips(), src = ([, l, t]) => VOICE[l].join('|') + '|' + t;
const todo = all.filter(c => again.has(c[0]) || man[c[0]] !== src(c) || !existsSync(new URL(c[0] + '.mp3', dir)));
console.log(all.length, 'clips,', todo.length, 'to record,', todo.reduce((n, c) => n + c[2].length, 0), 'characters');
let slot = 0, n = 0;
async function one(c) {
  const [languageCode, name, speakingRate] = VOICE[c[1]];
  for (let k = 0; ; k++) {
    const now = Date.now(); slot = Math.max(slot + 320, now); await new Promise(r => setTimeout(r, slot - now));
    const r = await fetch('https://texttospeech.googleapis.com/v1/text:synthesize', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Goog-Api-Key': key },
      body: JSON.stringify({ input: { text: c[2] }, voice: { languageCode, name }, audioConfig: { audioEncoding: 'MP3', speakingRate, sampleRateHertz: 24000 } }) });
    if (r.ok) { writeFileSync(new URL(c[0] + '.mp3', dir), Buffer.from((await r.json()).audioContent, 'base64')); man[c[0]] = src(c); n++; return; }
    if ((r.status === 429 || r.status >= 500) && k < 6) { await new Promise(s => setTimeout(s, 15000)); continue; }
    throw new Error(r.status + ' ' + (await r.text()).slice(0, 300));
  }
}
try { await Promise.all(Array.from({ length: 6 }, async () => { while (todo.length) await one(todo.shift()); })); }
finally { writeFileSync(mf, JSON.stringify(man, null, 1)); console.log('recorded', n); }
