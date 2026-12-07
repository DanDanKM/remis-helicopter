'use strict';
/* Balloon pop: balloons float up past the helicopter. Easy: pop the right colour (3 colours, big and slow, no penalty).
   Everyone else: each balloon carries a letter; pop the one the narrator asks for. Night level: glowing lanterns. */
(() => {
const { W, H, T, g, C, txt, circle, rnd, pick } = G;
let S = null;
const key = () => S.easy ? 'find_' + S.want : 'find_l_' + S.want;
const skill = () => (S.easy ? 'col:' : 'L:') + S.want;
function ask() {
  S.want = S.easy ? G.wpick(S.palette, c => 'col:' + c[0])[0] : G.wpick(S.letters, l => 'L:' + l);
  S.idle = 0; G.say(key());
}
function spawn() {
  const r = S.easy ? 62 : 46, has = S.balloons.some(b => !b.pop && b.v === S.want);
  const v = S.want && !has ? S.want : S.easy ? pick(S.palette)[0] : pick(S.letters);
  const col = S.easy ? C.colours.find(c => c[0] === v)[1] : pick(C.colours)[1];
  S.balloons.push({ x: rnd(r + 10, W - r - 10), y: H + r, r, v, col, vy: S.easy ? rnd(45, 60) : rnd(65, 110), wob: rnd(0, 6), pop: 0 });
}
G.modes.pop = {
  music: 'game',
  start() {
    const easy = G.isEasy();
    S = { easy, lv: G.curLevel(), balloons: [], t: 0, spawnT: 0, got: 0, need: easy ? 4 : 6, oops: 0, want: null, idle: 0, end: 0 };
    S.palette = C.colours.slice(0, 3);
    S.letters = G.shuffle(C.letters.split('')).slice(0, 6);
    G.setPad('none');
    G.sayNow('pop_intro');
    ask();
  },
  update(dt) {
    if (S.end) { S.end -= dt; if (S.end <= 0 && !S.gone) { S.gone = true; G.stepDone(S.oops); } return; }
    S.t += dt; S.idle += dt; S.spawnT -= dt; G.tick(dt);
    if (S.spawnT <= 0 && S.balloons.length < (S.easy ? 4 : 7)) { spawn(); S.spawnT = S.easy ? 1.4 : .8; }
    for (const b of S.balloons) { b.y -= b.vy * dt; b.x += Math.sin(S.t * 2 + b.wob) * .4; if (b.pop) b.pop += dt; }
    S.balloons = S.balloons.filter(b => b.y > -b.r - 60 && b.pop < .3);
    if (S.idle > (S.easy ? 7 : 12) && !G.speaking()) { S.idle = 0; G.say(key()); }
  },
  draw() {
    G.drawScene(S.lv.id, S.t);
    G.drawHeli(W - 130, T + 110 + Math.sin(S.t * 2) * 5, .6, { t: S.t });
    const night = S.lv.id === 'night';
    for (const b of S.balloons) {
      g.globalAlpha = b.pop ? 1 - b.pop / .3 : 1;
      const k = 1 + b.pop * 2;
      g.strokeStyle = night ? '#ffe9a8' : '#555'; g.lineWidth = 2; g.beginPath(); g.moveTo(b.x, b.y + b.r); g.lineTo(b.x + Math.sin(S.t * 3 + b.wob) * 6, b.y + b.r + 50); g.stroke();
      if (night) { circle(b.x, b.y, b.r * 1.25 * k, '#ffd84d33'); }
      g.beginPath(); g.ellipse(b.x, b.y, b.r * .88 * k, b.r * k, 0, 0, Math.PI * 2); g.fillStyle = b.col; g.fill();
      circle(b.x - b.r * .35, b.y - b.r * .4, b.r * .18, '#ffffffaa');
      if (!S.easy) txt(b.v, b.x, b.y + 2, b.r * 1.1, '#fff');
      g.globalAlpha = 1;
    }
    G.drawHost(S.t); G.hudBar(S.want ? '🎈 ' + S.want : '🎈', S.got + ' / ' + S.need);
    if (S.want && S.easy) circle(W / 2 + 110, T / 2, 14, C.colours.find(c => c[0] === S.want)[1]); // the colour itself, for kids who can't read yet
  },
  tap(p) {
    if (S.end) return;
    const b = S.balloons.find(b => !b.pop && Math.hypot(p.x - b.x, p.y - b.y) < b.r + (S.easy ? 18 : 8));
    if (!b) return;
    if (b.v === S.want) {
      b.pop = .01; S.got++; G.sfx('ding'); G.skillMark(skill(), true);
      if (S.got >= S.need) { S.end = 1.2; G.jingle(); G.sayNow(G.nameKey('great')); return; }
      G.sayNow(S.got % 3 ? 'yes' : G.nameKey('super')); ask();
    } else {
      G.sfx('bonk'); G.skillMark(skill(), false);
      if (!S.easy) S.oops++;
      G.sayNow('oops', key());
    }
  },
  repeat() { if (S.want) G.sayNow(key()); }
};
})();
