'use strict';
/* Pop: the example mini game. Shows the mode pattern every game follows:
   - start(run, step): set up, G.setPad, G.sayNow(intro, question)
   - easy level (G.isEasy): fewer, bigger, slower targets, no penalty, and the question is all voice + colour (no reading)
   - right answer: sfx + G.say(G.nameKey('great')) + G.skillMark(key, true); wrong: a gentle oops + G.skillMark(key, false)
   - after N right answers: G.stepDone(oops) */
(() => {
const { W, H, T, g, C, txt, circle, rnd, pick } = G;
let S = null;
function ask() {
  const col = G.wpick(S.palette, c => 'col:' + c[0]); // smart practice: tricky colours come back more often
  S.want = col; S.idle = 0;
  G.say('find_' + col[0]);
}
function spawn() {
  const easy = S.easy, r = easy ? 62 : 44;
  const pool = S.want && !S.bubbles.some(b => b.col === S.want) ? [S.want] : S.palette;
  S.bubbles.push({ x: rnd(r + 10, W - r - 10), y: H + r, r, col: pick(pool), vy: easy ? rnd(40, 60) : rnd(60, 110), wob: rnd(0, 6), pop: 0 });
}
G.modes.pop = {
  music: 'game',
  start(run, step) {
    S = { run, easy: G.isEasy(), bubbles: [], t: 0, spawnT: 0, got: 0, need: G.isEasy() ? 4 : 6, oops: 0, want: null, idle: 0, end: false };
    S.palette = C.colours.slice(0, S.easy ? 3 : 6);
    G.setPad('none');
    G.sayNow('pop_intro');
    ask();
  },
  update(dt) {
    if (S.end) { S.end -= dt; if (S.end <= 0 && !S.gone) { S.gone = true; G.stepDone(S.oops); } return; }
    S.t += dt; S.idle += dt; S.spawnT -= dt; G.tick(dt);
    if (S.spawnT <= 0 && S.bubbles.length < (S.easy ? 4 : 7)) { spawn(); S.spawnT = S.easy ? 1.4 : .8; }
    for (const b of S.bubbles) { b.y -= b.vy * dt; b.x += Math.sin(S.t * 2 + b.wob) * .4; if (b.pop) b.pop += dt; }
    S.bubbles = S.bubbles.filter(b => b.y > -b.r && b.pop < .3);
    if (S.idle > (S.easy ? 7 : 12) && !G.speaking()) { S.idle = 0; G.say('find_' + S.want[0]); } // a gentle reminder, never a fail
  },
  draw() {
    const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#bfe9ff'); gr.addColorStop(1, '#5bb6e8'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    for (const b of S.bubbles) {
      g.globalAlpha = b.pop ? 1 - b.pop / .3 : 1;
      circle(b.x, b.y, b.r * (1 + b.pop * 2), b.col[1]); circle(b.x - b.r * .35, b.y - b.r * .35, b.r * .22, '#ffffffaa');
      g.globalAlpha = 1;
    }
    G.hudBar(S.want ? '🫧 ' + S.want[0] : '🫧', S.got + ' / ' + S.need);
    if (S.want) circle(W / 2 + 120, T / 2, 14, S.want[1]); // the colour itself, for kids who can't read yet
  },
  tap(p) {
    if (S.end) return;
    const b = S.bubbles.find(b => !b.pop && Math.hypot(p.x - b.x, p.y - b.y) < b.r + (S.easy ? 18 : 8));
    if (!b) return;
    if (b.col === S.want) {
      b.pop = .01; S.got++; G.sfx('ding'); G.skillMark('col:' + S.want[0], true);
      if (S.got >= S.need) { S.end = 1.2; G.jingle(); G.sayNow(G.nameKey('great')); return; } // finish after 1.2 s of game time (not setTimeout: tests fast-forward update)
      G.sayNow(S.got % 3 ? 'yes' : G.nameKey('super')); ask();
    } else {
      G.sfx('bonk'); G.skillMark('col:' + S.want[0], false);
      if (!S.easy) S.oops++; // the littlest never loses anything
      G.sayNow('oops', 'find_' + S.want[0]);
    }
  },
  repeat() { if (S.want) G.sayNow('find_' + S.want[0]); }
};
})();
