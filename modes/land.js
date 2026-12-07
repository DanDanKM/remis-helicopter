'use strict';
/* Gentle landing: Whirly comes down onto the big H. Hold the screen (or space / up) to slow down; land slowly for a perfect landing.
   Too fast = a bouncy "boing" and another go (never a crash). After two bumpy ones the autopilot helps.
   Easy: tap once and the autopilot brings it down gently. */
(() => {
const { W, H, g, txt, rr, clamp } = G;
let S = null;
const SOFT = 125;
G.modes.land = {
  music: 'game',
  start() {
    const easy = G.isEasy();
    S = { easy, lv: G.curLevel(), t: 0, y: 190, vy: 0, hold: false, go: false, auto: easy, hard: 0, oops: 0, end: 0, dust: 0 };
    G.setPad('none');
    G.sayNow(easy ? 'land_intro_easy' : 'land_intro');
  },
  update(dt) {
    S.t += dt; G.tick(dt); S.dust = Math.max(0, S.dust - dt);
    if (S.end) { S.end -= dt; if (S.end <= 0 && !S.gone) { S.gone = true; G.stepDone(S.oops); } return; }
    if (!S.go) { if (S.t > (S.easy ? 6 : 2.5)) S.go = true; else return; }
    if (!S.auto && S.t > 14) { S.auto = true; G.say(G.hostKey('help')); } // keeps hovering (or tapping like mad): the autopilot takes over
    if (S.auto) S.vy += (90 - S.vy) * Math.min(1, dt * 3);
    else { S.vy += 150 * dt; if (S.hold || G.keys.act || G.keys.up) S.vy -= 340 * dt; S.vy = clamp(S.vy, -160, 280); }
    S.y += S.vy * dt; if (S.y < 120) { S.y = 120; S.vy = Math.max(0, S.vy); }
    const floor = G.GROUND - 8 - 57;
    if (S.y >= floor) {
      S.y = floor; S.dust = .8;
      if (S.vy <= SOFT) { S.vy = 0; S.end = 2; G.sfx('ding'); G.jingle(); G.sayNow('land_soft', G.nameKey('great')); G.skillMark('land', true); }
      else {
        S.hard++; S.vy = -190; G.sfx('bump'); G.skillMark('land', false); if (!S.easy) S.oops++;
        if (S.hard >= 2 && !S.auto) { S.auto = true; G.sayNow('land_hard', G.hostKey('help')); } else G.sayNow('land_hard');
      }
    }
  },
  draw() {
    G.drawScene(S.lv.id, S.t);
    rr(W / 2 - 110, G.GROUND - 10, 220, 22, 8, '#6b7b86'); G.drawPad(W / 2, G.GROUND - 8);
    if (S.dust) { g.globalAlpha = S.dust; for (let i = -3; i <= 3; i++) G.circle(W / 2 + i * 40 * (1.8 - S.dust), G.GROUND - 10, 14, '#e9dcc0'); g.globalAlpha = 1; }
    G.drawHeli(W / 2, S.y, 1.05, { t: S.t, tilt: clamp(S.vy / 2000, -.08, .08) });
    // a speed light: green = slow enough to land
    const sp = S.go ? S.vy : 0, col = sp <= SOFT * .8 ? '#3fa34d' : sp <= SOFT ? '#f1c40f' : '#e74c3c';
    rr(W - 70, G.T + 40, 44, 200, 14, '#00000055'); rr(W - 64, G.T + 46 + 188 - clamp(sp / 280, 0, 1) * 188, 32, clamp(sp / 280, 0, 1) * 188 + 2, 10, col);
    if (!S.go) { g.globalAlpha = .6 + .4 * Math.sin(S.t * 6); txt('👆', W / 2, H / 2 + 60, 64, '#000'); g.globalAlpha = 1; }
    G.drawHost(S.t); G.hudBar('🛬 H', S.hard ? '💥'.repeat(Math.min(S.hard, 3)) : '');
  },
  pdown() { S.hold = true; if (!S.go) S.go = true; },
  pup() { S.hold = false; },
  tap() { if (!S.go) S.go = true; if (!S.easy && !S.auto) S.vy -= 45; },
  repeat() { G.sayNow(S.easy ? 'land_intro_easy' : 'land_intro'); }
};
})();
