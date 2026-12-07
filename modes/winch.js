'use strict';
/* Winch rescue: things wait on the ground; tap one (anywhere in its column) and Whirly flies over and lowers the rope.
   The right one is winched up; a wrong one wobbles and the rope comes back. Kinds (step.kind): hat (colours), shape, letter.
   Easy: 3 coloured hats. After a couple of misses the wrong ones fade away, so every child (and the fuzz test) gets there. */
(() => {
const { W, H, g, C, txt, circle, rr, rnd, clamp, shuffle } = G;
let S = null;
const HY = 230;
G.drawShape = (name, x, y, r, col) => {
  g.fillStyle = col; g.beginPath();
  if (name === 'circle') g.arc(x, y, r, 0, Math.PI * 2);
  else if (name === 'square') g.rect(x - r * .85, y - r * .85, r * 1.7, r * 1.7);
  else if (name === 'triangle') { g.moveTo(x, y - r); g.lineTo(x + r, y + r * .8); g.lineTo(x - r, y + r * .8); g.closePath(); }
  else if (name === 'star') { for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr2 = i % 2 ? r * .45 : r; g.lineTo(x + Math.cos(a) * rr2, y + Math.sin(a) * rr2); } g.closePath(); }
  else if (name === 'heart') { g.moveTo(x, y + r * .9); g.bezierCurveTo(x - r * 1.4, y - r * .1, x - r * .6, y - r * 1.1, x, y - r * .4); g.bezierCurveTo(x + r * .6, y - r * 1.1, x + r * 1.4, y - r * .1, x, y + r * .9); }
  g.fill();
};
const kindOf = st => G.isEasy() ? 'hat' : (st && st.kind) || 'hat';
const lineKey = (kind, v) => kind === 'hat' ? 'hat_' + v : kind === 'shape' ? 'find_s_' + v : 'find_l_' + v;
const skillKey = (kind, v) => (kind === 'hat' ? 'col:' : kind === 'shape' ? 'shape:' : 'L:') + v;
function pool() { return S.kind === 'hat' ? C.colours.slice(0, S.easy ? 3 : 6).map(c => c[0]) : S.kind === 'shape' ? C.shapes.slice() : C.letters.split(''); }
function deal() {
  const all = pool(), want = G.wpick(all, v => skillKey(S.kind, v));
  const others = shuffle(all.filter(v => v !== want)).slice(0, S.n - 1), vals = shuffle([want, ...others]);
  S.items = vals.map((v, i) => ({ v, x: (i + .5) * W / S.n + rnd(-12, 12), y: G.GROUND + 10, col: S.kind === 'hat' ? C.colours.find(c => c[0] === v)[1] : G.pick(C.colours)[1], lift: 0, shake: 0, fade: 0, inT: 0 }));
  S.want = want; S.miss = 0; S.idle = 0;
  G.say(lineKey(S.kind, want));
}
function drawItem(it) {
  const y = it.y - it.lift, x = it.x + Math.sin(it.shake * 30) * it.shake * 20;
  g.globalAlpha = 1 - it.fade * .8;
  if (S.kind === 'hat') {
    const wave = Math.sin(S.t * 6 + it.x) * .5;
    rr(x - 18, y - 60, 36, 46, 12, '#fff8ec'); circle(x, y - 78, 18, '#ffd9b3');
    g.strokeStyle = '#ffd9b3'; g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); g.moveTo(x + 16, y - 52); g.lineTo(x + 34 + wave * 8, y - 84); g.stroke();
    circle(x - 6, y - 80, 2.5, '#222'); circle(x + 6, y - 80, 2.5, '#222');
    g.beginPath(); g.arc(x, y - 88, 20, Math.PI, 0); g.fillStyle = it.col; g.fill(); rr(x - 28, y - 92, 56, 9, 4, it.col);
    rr(x - 14, y - 16, 10, 16, 3, '#2a4a7a'); rr(x + 4, y - 16, 10, 16, 3, '#2a4a7a');
  } else {
    rr(x - 40, y - 80, 80, 80, 10, '#c8924f', '#8a5a2b', 4);
    if (S.kind === 'shape') G.drawShape(it.v, x, y - 40, 28, it.col);
    else txt(it.v, x, y - 38, 58, '#123b5c');
  }
  g.globalAlpha = 1;
}
G.modes.winch = {
  music: 'game',
  start(run, step) {
    const easy = G.isEasy(), kind = kindOf(step);
    S = { easy, kind, lv: G.curLevel(), t: 0, x: W / 2, tx: W / 2, rope: 0, st: 'idle', target: null, carry: null, got: 0, need: easy ? 3 : 5,
      n: easy ? 3 : kind === 'shape' ? 4 : 5, oops: 0, items: [], end: 0 };
    G.setPad('none');
    G.sayNow('winch_intro');
    deal();
  },
  update(dt) {
    S.t += dt; S.idle += dt; G.tick(dt);
    for (const it of S.items) { it.shake = Math.max(0, it.shake - dt * 2); if (it.fade < 1 && it.faded) it.fade = Math.min(1, it.fade + dt * 2); }
    if (S.end) { S.end -= dt; if (S.end <= 0 && !S.gone) { S.gone = true; G.stepDone(S.oops); } return; }
    const top = HY + 52, it = S.target;
    if (S.st === 'move') { S.x += clamp(it.x - S.x, -700 * dt, 700 * dt); if (Math.abs(it.x - S.x) < 2) S.st = 'down'; }
    else if (S.st === 'down') { S.rope += 650 * dt; const reach = it.y - 96 - top; if (S.rope >= reach) { S.rope = reach; S.st = 'up'; S.ok = it.v === S.want; if (S.ok) S.carry = it; else { it.shake = 1; G.sfx('bonk'); } } }
    else if (S.st === 'up') {
      S.rope -= 650 * dt; if (S.carry) S.carry.lift = it.y - 96 - top - S.rope;
      if (S.rope <= 0) { S.rope = 0; S.st = 'idle'; if (S.ok) { S.items = S.items.filter(x => x !== S.carry); S.carry = null; S.got++; if (S.got >= S.need) { S.end = 1.6; G.jingle(); G.sayNow(G.nameKey('great')); } else { G.sayNow(S.got % 2 ? 'yes' : G.nameKey('super')); deal(); } } }
    }
    if (S.st === 'idle' && S.idle > (S.easy ? 7 : 12) && !G.speaking()) { S.idle = 0; G.say(lineKey(S.kind, S.want)); }
  },
  draw() {
    G.drawScene(S.lv.id, S.t);
    for (const it of S.items) if (it !== S.carry) drawItem(it);
    if (S.rope > 0) { g.strokeStyle = '#333'; g.lineWidth = 4; g.beginPath(); g.moveTo(S.x, HY + 40); g.lineTo(S.x, HY + 52 + S.rope); g.stroke(); circle(S.x, HY + 56 + S.rope, 8, '#ffcf26'); }
    if (S.carry) drawItem(S.carry);
    G.drawHeli(S.x, HY + Math.sin(S.t * 2.5) * 4, .85, { t: S.t, tilt: S.st === 'move' ? clamp((S.target.x - S.x) / 900, -.15, .15) : 0 });
    if (S.idle > (S.easy ? 6 : 12) && S.st === 'idle') { const w = S.items.find(i => i.v === S.want); if (w) { g.globalAlpha = .5 + .5 * Math.sin(S.t * 8); txt('✨', w.x + 40, w.y - 110, 34, '#000'); g.globalAlpha = 1; } }
    const label = S.kind === 'hat' ? '🧢 ' + S.want : S.kind === 'shape' ? '🔷 ' + S.want : '🔤 ' + S.want;
    G.drawHost(S.t); G.hudBar(label, S.got + ' / ' + S.need);
    if (S.kind === 'hat') circle(W / 2 + 110, G.T / 2, 14, C.colours.find(c => c[0] === S.want)[1]); // the colour itself, for non-readers
  },
  tap(p) {
    if (S.end || S.st !== 'idle' || p.y < G.T + 20) return;
    const live = S.items.filter(it => !it.faded), it = live.reduce((a, b) => Math.abs(b.x - p.x) < Math.abs(a.x - p.x) ? b : a, live[0]);
    if (!it) return;
    S.idle = 0; G.sfx('hop');
    if (it.v === S.want) { G.skillMark(skillKey(S.kind, S.want), true); }
    else {
      G.skillMark(skillKey(S.kind, S.want), false); if (!S.easy) S.oops++; S.miss++;
      G.sayNow('oops', lineKey(S.kind, S.want));
      if (S.miss >= (S.easy ? 1 : 2)) for (const x of S.items) if (x.v !== S.want && x !== it) x.faded = true; // help: only the right one stays bright
      if (S.miss >= (S.easy ? 1 : 2)) it.faded = true;
    }
    S.target = it; S.st = 'move';
  },
  repeat() { if (S.want) G.sayNow(lineKey(S.kind, S.want)); }
};
})();
