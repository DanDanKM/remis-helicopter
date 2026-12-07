'use strict';
/* Parcel drop: houses along the street, each with a number (or, on the easy level, a roof colour).
   Tap a house (anywhere in its column): Whirly flies over it and drops the parcel. Right = it lands on the roof; wrong = it bounces off.
   Numbers 1-5 for 5-year-olds, 1-10 from age 6, with the number of lit windows matching (counting practice). */
(() => {
const { W, H, g, C, txt, circle, rr, rnd, clamp, shuffle } = G;
let S = null;
const HY = 210;
function deal() {
  const easy = S.easy;
  if (easy) { const cols = shuffle(C.colours.slice(0, 4)).slice(0, S.n); S.houses = cols.map((c, i) => ({ v: c[0], col: c[1], x: (i + .5) * W / S.n, got: 0 })); }
  else { const max = G.ageOf() >= 6 ? 10 : 5, nums = shuffle(Array.from({ length: max }, (_, i) => i + 1)).slice(0, S.n).sort((a, b) => a - b); S.houses = nums.map((v, i) => ({ v, col: G.pick(C.colours)[1], x: (i + .5) * W / S.n, got: 0 })); }
  const want = G.wpick(S.houses, h => S.easy ? 'col:' + h.v : 'N:' + h.v);
  S.want = want.v; S.miss = 0; S.idle = 0;
  G.say(key());
}
const key = () => S.easy ? 'drop_c_' + S.want : 'drop_n_' + S.want;
const skill = () => S.easy ? 'col:' + S.want : 'N:' + S.want;
function drawHouse(h) {
  const w = S.n > 4 ? 110 : 130, gy = G.GROUND, x = h.x, roofY = gy - 30 - w * .95;
  g.globalAlpha = h.faded ? .3 : 1;
  rr(x - w / 2 + 6, gy - 30, 8, 30, 2, '#8a6a4a'); rr(x + w / 2 - 14, gy - 30, 8, 30, 2, '#8a6a4a');
  rr(x - w / 2, gy - 30 - w * .55, w, w * .55, 4, '#fff4dc');
  g.fillStyle = h.col; g.beginPath(); g.moveTo(x - w / 2 - 10, gy - 30 - w * .55); g.lineTo(x, roofY); g.lineTo(x + w / 2 + 10, gy - 30 - w * .55); g.closePath(); g.fill();
  if (!S.easy) {
    for (let i = 0; i < h.v; i++) { const c = i % 5, r = Math.floor(i / 5); rr(x - w / 2 + 8 + c * (w - 16) / 5, gy - 24 - w * .5 + r * 22, (w - 16) / 5 - 5, 16, 3, '#ffd84d'); }
    circle(x, gy - 30 - w * .7, 20, '#fff'); txt(String(h.v), x, gy - 28 - w * .7, 28, '#123b5c');
  } else rr(x - 14, gy - 30 - w * .4, 28, w * .4, 4, '#8a5a2b');
  if (h.got) txt('📦', x, roofY + 6, 40, '#000');
  g.globalAlpha = 1;
}
G.modes.drop = {
  music: 'game',
  start() {
    const easy = G.isEasy();
    S = { easy, lv: G.curLevel(), t: 0, x: W / 2, st: 'idle', target: null, box: null, got: 0, need: easy ? 3 : 5, n: easy ? 3 : G.ageOf() >= 6 ? 5 : 4, oops: 0, end: 0 };
    G.setPad('none');
    G.sayNow('drop_intro');
    deal();
  },
  update(dt) {
    S.t += dt; S.idle += dt; G.tick(dt);
    if (S.end) { S.end -= dt; if (S.end <= 0 && !S.gone) { S.gone = true; G.stepDone(S.oops); } return; }
    const h = S.target;
    if (S.st === 'move') { S.x += clamp(h.x - S.x, -750 * dt, 750 * dt); if (Math.abs(h.x - S.x) < 2) { S.st = 'fall'; S.box = { x: S.x, y: HY + 50, vy: 0, vx: 0, r: 0 }; G.sfx('hop'); } }
    else if (S.st === 'fall') {
      const b = S.box, w = S.n > 4 ? 110 : 130, roof = G.GROUND - 30 - w * .8;
      b.vy += 1400 * dt; b.y += b.vy * dt; b.x += b.vx * dt; b.r += b.vx * dt * .02;
      if (!b.bounced && b.y >= roof) {
        if (h.v === S.want) {
          h.got = 1; S.box = null; S.st = 'idle'; S.got++; G.sfx('ding');
          if (S.got >= S.need) { S.end = 1.6; G.jingle(); G.sayNow(G.nameKey('great')); } else { G.sayNow(S.got % 2 ? 'yes' : G.nameKey('super')); deal(); }
        } else { b.bounced = true; b.vy = -420; b.vx = (h.x < W / 2 ? -1 : 1) * 260; G.sfx('bump'); }
      }
      if (b.bounced && b.y > H + 40) { S.box = null; S.st = 'idle'; }
    }
    if (S.st === 'idle' && S.idle > (S.easy ? 7 : 12) && !G.speaking()) { S.idle = 0; G.say(key()); }
  },
  draw() {
    G.drawScene(S.lv.id === 'harbour' || S.lv.id === 'tiwi' ? 'home' : S.lv.id, S.t);
    for (const h of S.houses) drawHouse(h);
    if (S.box) { g.save(); g.translate(S.box.x, S.box.y); g.rotate(S.box.r); txt('📦', 0, 0, 44, '#000'); g.restore(); }
    G.drawHeli(S.x, HY + Math.sin(S.t * 2.5) * 4, .85, { t: S.t, tilt: S.st === 'move' ? clamp((S.target.x - S.x) / 900, -.15, .15) : 0 });
    if (S.st === 'idle' && !S.box) txt('📦', S.x, HY + 72, 34, '#000');
    if (S.idle > (S.easy ? 6 : 12) && S.st === 'idle') { const w = S.houses.find(h => h.v === S.want); if (w) { g.globalAlpha = .5 + .5 * Math.sin(S.t * 8); txt('✨', w.x, G.GROUND - 200, 36, '#000'); g.globalAlpha = 1; } }
    G.drawHost(S.t); G.hudBar('📦 ' + (S.easy ? S.want : 'house ' + S.want), S.got + ' / ' + S.need);
    if (S.easy) circle(W / 2 + 110, G.T / 2, 14, C.colours.find(c => c[0] === S.want)[1]);
  },
  tap(p) {
    if (S.end || S.st !== 'idle' || p.y < G.T + 20) return;
    const live = S.houses.filter(h => !h.faded), h = live.reduce((a, b) => Math.abs(b.x - p.x) < Math.abs(a.x - p.x) ? b : a, live[0]);
    if (!h) return;
    S.idle = 0;
    if (h.v === S.want) G.skillMark(skill(), true);
    else {
      G.skillMark(skill(), false); if (!S.easy) S.oops++; S.miss++;
      G.sayNow('oops', key());
      if (S.miss >= (S.easy ? 1 : 2)) for (const x of S.houses) if (x.v !== S.want) x.faded = true;
    }
    S.target = h; S.st = 'move';
  },
  repeat() { if (S.want != null) G.sayNow(key()); }
};
})();
