'use strict';
/* Test harness (loaded only with ?test=1). Plays every level as every profile with random taps, much faster than real time,
   and reports errors, lines with no text, lines with no voice clip, and modes that never finish.
   Browser tool scripts time out after ~45 s, so start it, then read the result later:
     G.fuzzStart()                          -> all kids + friend ages 4..9 + team, every level
     G.fuzzStart({ who: ['Guest:4'], levels: [0] })
     window.__fuzz                           -> { running, done, runs, errors, noText, noClip, stuck } */
(() => {
const C = G.C, errors = [], asked = new Set();
addEventListener('error', e => errors.push(String(e.message) + ' @' + (e.filename || '').split('/').pop() + ':' + e.lineno));
const ce = console.error; console.error = (...a) => { errors.push(a.map(String).join(' ')); ce.apply(console, a); };
const say0 = G.say; G.say = (...keys) => { keys.flat().filter(Boolean).forEach(k => asked.add(k)); return say0(...keys); };
const wait = ms => new Promise(r => setTimeout(r, ms));
const vis = id => !G.$(id).classList.contains('hidden');
function profile(who) {
  ['menu', 'agePick', 'settings', 'share', 'card'].forEach(id => G.$(id).classList.add('hidden'));
  if (who === 'Team') { G.coop = {}; for (const n of G.KIDS) G.coop[n] = G.blank(); G.player = G.KIDS[0]; G.prog = G.coop[G.player]; return; }
  G.coop = null; const [n, age] = who.split(':'); G.player = n; G.prog = G.blank();
  if (n === 'Guest') G.prog.age = +age;
  G.saveProg = () => {}; // never touch the family's real progress
}
async function playLevel(idx, label) {
  G.prog.unlocked = C.levels.length - 1; G.startLevel(idx);
  let simSec = 0, stepAt = 0, lastI = -2, realAt = performance.now();
  while (G.run && simSec < 600) {
    if (vis('card')) { G.$('cardBtn').click(); await wait(5); continue; }
    if (G.run.i !== lastI) { lastI = G.run.i; stepAt = simSec; realAt = performance.now(); }
    if (simSec - stepAt > 25 && performance.now() - realAt > 3000) { window.__fuzz.stuck.push(label + ' step ' + G.run.i + ' (' + (G.run.steps[G.run.i] || {}).mode + ')'); G.stepDone(1); continue; } // a mode that never ends
    const m = G.mode;
    for (let t = 0; t < 4; t++) { const p = { x: Math.random() * G.W, y: G.T + Math.random() * (G.H - G.T) }; m.tap && m.tap(p); }
    if (m.press && Math.random() < .3) { const k = G.pick(['up', 'down', 'left', 'right', 'act']); m.press(k); m.release && m.release(k); }
    if (m.swipe && Math.random() < .2) m.swipe(G.pick(['up', 'down', 'left', 'right']));
    G.step(.5); simSec += .5;
    await wait(0);
  }
}
G.fuzzStart = async (opt = {}) => {
  const who = opt.who || [...G.KIDS, 'Guest:4', 'Guest:6', 'Guest:8', ...(G.KIDS.length > 1 ? ['Team'] : [])];
  const levels = opt.levels || C.levels.map((_, i) => i);
  const tick0 = G.tick, limit0 = G.settings.limit; G.tick = () => {}; // fast-forwarded play must not count towards the real play-time limit
  G.settings.quiet = true; G.settings.limit = 0; // captions only, no time limit
  window.__fuzz = { running: true, done: 0, runs: who.length * levels.length, errors, noText: [], noClip: [], stuck: [] };
  for (const w of who) for (const i of levels) { profile(w); try { await playLevel(i, w + ' L' + i); } catch (e) { errors.push(w + ' L' + i + ': ' + e.message); } window.__fuzz.done++; }
  const idx = await fetch('voice/index.json').then(r => r.json()).catch(() => ({}));
  const hasClips = Object.keys(idx).length > 0;
  for (const k of asked) { if (!G.lineText(k)) window.__fuzz.noText.push(k); else if (hasClips && !(k in idx) && !(window.LOCAL_LINES && k in LOCAL_LINES)) window.__fuzz.noClip.push(k); }
  window.__fuzz.asked = asked.size; window.__fuzz.running = false;
  G.settings.quiet = false; G.tick = tick0; G.settings.limit = limit0;
  return window.__fuzz;
};

/* clip check: every clip decodes, and none is oddly fast, slow or padded with silence (G.clipScanStart(), then window.__clips) */
G.clipScanStart = async () => {
  const idx = await fetch('voice/index.json').then(r => r.json()), keys = Object.keys(idx), out = { running: true, done: 0, all: keys.length, bad: [], fast: [], slow: [], silence: [] };
  window.__clips = out; const ac = new (window.AudioContext || window.webkitAudioContext)();
  for (const k of keys) {
    try {
      const ab = await fetch(G.voiceUrl(k)).then(r => r.arrayBuffer()), b = await ac.decodeAudioData(ab), d = b.getChannelData(0), sr = b.sampleRate;
      let s = 0, e = d.length - 1; while (s < d.length && Math.abs(d[s]) < .01) s++; while (e > s && Math.abs(d[e]) < .01) e--;
      const speech = (e - s) / sr, cps = (G.lineText(k) || '').length / Math.max(.1, speech);
      if (cps > 22 && !/^(l_|n_|w_)/.test(k)) out.fast.push(k + ' ' + cps.toFixed(1) + ' chars/s');
      if (cps < 6 && !/^(l_|n_|w_)/.test(k)) out.slow.push(k + ' ' + cps.toFixed(1) + ' chars/s');
      if (b.duration - e / sr > 1.2 || s / sr > .8) out.silence.push(k + ' lead ' + (s / sr).toFixed(1) + 's tail ' + (b.duration - e / sr).toFixed(1) + 's');
    } catch (x) { out.bad.push(k); }
    out.done++;
  }
  out.running = false; return out;
};
console.log('fuzz harness ready: G.fuzzStart(), G.clipScanStart(), G.audioDebug()');
})();
