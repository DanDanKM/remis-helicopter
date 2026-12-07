'use strict';
/* Spot from the sky: looking straight down as we fly; animals of this place drift past. "Find the turtle!"
   The right one gets a fun fact. Tapping picks the nearest animal (generous for little fingers).
   Easy: 3 big animals, slow. After a couple of misses the others fade so the right one is easy to find. */
(() => {
const { W, H, T, g, C, txt, circle, rnd } = G;
let S = null;
const GROUNDS = { home: ['#5cb85c', '#4a9e4a', '#c0392b'], harbour: ['#1f7fbf', '#2a8fd0', '#ffffff'], mindil: ['#2a8fc9', '#f2d38b', '#ffffff'],
  litchfield: ['#c8643c', '#3f9f4f', '#a8603a'], kakadu: ['#3f8f6b', '#3a8fb7', '#2f6b3a'], tiwi: ['#1f7fbf', '#4caa55', '#e9cf8a'], night: ['#163a3a', '#1d4a2a', '#ffd84d'] };
function deal() {
  const here = S.lv.animals, want = G.wpick(here, id => 'animal:' + id);
  const n = S.easy ? 3 : 6, others = G.shuffle(C.animals.map(a => a[0]).filter(id => id !== want && (here.includes(id) || Math.random() < .3)));
  const ids = G.shuffle([want, ...others.slice(0, n - 1)]);
  S.animals = ids.map((id, i) => ({ id, e: G.animal(id)[2], x: (i % 3 + .5) * W / 3 + rnd(-50, 50), y: T + 90 + Math.floor(i / 3) * 260 + rnd(0, 120) + (i % 2) * 60, bob: rnd(0, 6), fade: 0, ok: 0 }));
  S.want = want; S.miss = 0; S.idle = 0;
  G.say('spot_' + want);
}
G.modes.spot = {
  music: 'game',
  start() {
    const easy = G.isEasy();
    S = { easy, lv: G.curLevel(), t: 0, scroll: 0, got: 0, need: easy ? 3 : 4, oops: 0, end: 0, next: 0, animals: [] };
    G.setPad('none');
    G.sayNow('spot_intro');
    deal();
  },
  update(dt) {
    S.t += dt; S.idle += dt; S.scroll += dt * (S.easy ? 20 : 30); G.tick(dt);
    for (const a of S.animals) { a.y += dt * (S.easy ? 8 : 14); if (a.y > H - 40) a.y = T + 70; if (a.gone) a.fade = Math.min(1, a.fade + dt * 2); if (a.ok) a.ok += dt; }
    if (S.end) { S.end -= dt; if (S.end <= 0 && !S.gone) { S.gone = true; G.stepDone(S.oops); } return; }
    if (S.next) { S.next -= dt; if (S.next <= 0) { S.next = 0; deal(); } return; }
    if (S.idle > (S.easy ? 7 : 12) && !G.speaking()) { S.idle = 0; G.say('spot_' + S.want); }
  },
  draw() {
    const c = GROUNDS[S.lv.id] || GROUNDS.home; g.fillStyle = c[0]; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 9; i++) { const y = ((i * 170 + S.scroll * 4) % (H + 200)) - 100; g.fillStyle = c[1]; g.beginPath(); g.ellipse((i * 211) % W, y, 110, 60, i, 0, Math.PI * 2); g.fill(); g.fillStyle = c[2]; circle((i * 331 + 90) % W, y + 70, 7, c[2]); }
    for (const a of S.animals) {
      g.globalAlpha = 1 - a.fade * .8;
      const s = (S.easy ? 92 : 64) * (a.ok ? 1 + Math.min(a.ok, .3) : 1);
      if (a.ok) circle(a.x, a.y, s * .75, '#ffffff88');
      txt(a.e, a.x, a.y + Math.sin(S.t * 2 + a.bob) * 4, s, '#000');
      g.globalAlpha = 1;
    }
    // the helicopter's shadow, as if we're looking down from it
    g.globalAlpha = .18; g.fillStyle = '#000'; g.beginPath(); g.ellipse(W / 2, H - 70, 60, 24, 0, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(W / 2, H - 70, 150 * Math.abs(Math.cos(S.t * 18)) + 20, 8, S.t * 9, 0, Math.PI * 2); g.fill(); g.globalAlpha = 1;
    if (S.idle > (S.easy ? 6 : 12) && !S.next && !S.end) { const w = S.animals.find(a => a.id === S.want); if (w) { g.globalAlpha = .5 + .5 * Math.sin(S.t * 8); txt('✨', w.x + 44, w.y - 40, 34, '#000'); g.globalAlpha = 1; } }
    G.drawHost(S.t); G.hudBar('🔍 ' + (S.want ? G.animal(S.want)[2] + ' ' + G.animal(S.want)[1] : ''), S.got + ' / ' + S.need);
  },
  tap(p) {
    if (S.end || S.next || p.y < T + 10) return;
    const live = S.animals.filter(a => !a.gone), a = live.reduce((x, y) => Math.hypot(y.x - p.x, y.y - p.y) < Math.hypot(x.x - p.x, x.y - p.y) ? y : x, live[0]);
    if (!a || Math.hypot(a.x - p.x, a.y - p.y) > (S.easy ? 170 : 120)) return;
    S.idle = 0;
    if (a.id === S.want) {
      a.ok = .01; S.got++; G.sfx('ding'); G.skillMark('animal:' + S.want, true);
      if (S.got >= S.need) { S.end = 3; G.jingle(); G.sayNow('fact_' + S.want, G.nameKey('great')); }
      else { G.sayNow('yes', 'fact_' + S.want); S.next = 2.5; }
    } else {
      G.sfx('bonk'); G.skillMark('animal:' + S.want, false); if (!S.easy) S.oops++; S.miss++; a.gone = true;
      G.sayNow('oops', 'spot_' + S.want);
      if (S.miss >= (S.easy ? 1 : 2)) for (const x of S.animals) if (x.id !== S.want) x.gone = true;
    }
  },
  repeat() { if (S.want) G.sayNow('spot_' + S.want); }
};
})();
