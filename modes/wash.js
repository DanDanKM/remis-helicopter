'use strict';
/* Wash the chopper: Whirly is covered in mud. Tap each splat to scrub it off, and count them out loud.
   Easy: 3 big splats. If nothing's been cleaned for a while, Whirly's hose helps with the next one (nobody gets stuck). */
(() => {
const { W, H, g, txt, circle, rnd } = G;
let S = null;
const CX = W / 2 + 40, CY = H / 2 + 30, SC = 2.6;
const SPOTS = [[-30, -2], [0, 22], [-48, 14], [40, 28], [-10, -28], [-90, -6], [-120, -4], [20, 4], [-62, -20], [10, 34]];
G.modes.wash = {
  music: 'game',
  start() {
    const easy = G.isEasy(), n = easy ? 3 : G.ageOf() >= 6 ? 10 : 7;
    S = { easy, lv: G.curLevel(), t: 0, mud: G.shuffle(SPOTS).slice(0, n).map(([x, y]) => ({ x: x + rnd(-4, 4), y: y + rnd(-3, 3), r: easy ? 15 : rnd(9, 12) })), got: 0, need: n, bub: [], idle: 0, helped: false, end: 0 };
    G.setPad('none');
    G.sayNow('wash_intro');
  },
  update(dt) {
    S.t += dt; S.idle += dt; G.tick(dt);
    for (const b of S.bub) { b.y -= b.v * dt; b.x += Math.sin(S.t * 3 + b.p) * .5; b.life -= dt; }
    S.bub = S.bub.filter(b => b.life > 0);
    if (S.end) { S.end -= dt; if (S.end <= 0 && !S.gone) { S.gone = true; G.stepDone(0); } return; }
    if (S.idle > (S.easy ? 5 : 8)) { const m = S.mud.find(m => !m.clean); if (m) { if (!S.helped) { S.helped = true; G.say(G.hostKey('help')); } clean(m); } }
  },
  draw() {
    G.drawScene(S.lv.id === 'tiwi' ? 'mindil' : S.lv.id, S.t);
    G.drawHeli(CX, CY, SC, { t: 0, mud: S.mud });
    for (const b of S.bub) { g.globalAlpha = Math.min(1, b.life); circle(b.x, b.y, b.r, '#ffffffcc'); circle(b.x - b.r * .3, b.y - b.r * .3, b.r * .25, '#fff'); g.globalAlpha = 1; }
    if (S.end) { g.globalAlpha = .6 + .4 * Math.sin(S.t * 10); txt('✨', CX - 80, CY - 90, 50, '#000'); txt('✨', CX + 120, CY - 20, 40, '#000'); g.globalAlpha = 1; }
    G.drawHost(S.t); G.hudBar('🧽 ' + S.got, S.got + ' / ' + S.need);
  },
  tap(p) {
    if (S.end) return;
    const m = S.mud.filter(m => !m.clean).find(m => Math.hypot(CX + m.x * SC - p.x, CY + m.y * SC - p.y) < m.r * SC + (S.easy ? 34 : 22));
    if (m) clean(m);
  },
  repeat() { G.sayNow('wash_intro'); }
};
function clean(m) {
  m.clean = true; S.got++; S.idle = 0; G.sfx('splash'); G.skillMark('N:' + S.got, true);
  for (let i = 0; i < 10; i++) S.bub.push({ x: CX + m.x * SC + rnd(-30, 30), y: CY + m.y * SC + rnd(-20, 20), r: rnd(6, 16), v: rnd(40, 120), p: rnd(0, 6), life: rnd(.8, 1.6) });
  if (S.got >= S.need) { S.end = 2; G.jingle(); G.sayNow('n_' + S.got, 'wash_done', G.nameKey('great')); }
  else G.sayNow('n_' + S.got);
}
})();
