'use strict';
/* Lift off: the helicopter climbs; steer it (tap, drag or arrow keys) through rings and count them out loud.
   Easy: big balloons that drift to the helicopter, so every one counts. Night level: stars instead of rings.
   Missed rings never cost anything; rings pull in harder after each miss so random taps (and the fuzz test) still finish. */
(() => {
const { W, H, g, txt, circle, rnd, clamp } = G;
let S = null;
const HY = H - 300;
G.modes.lift = {
  music: 'game',
  start(run, step) {
    const easy = G.isEasy(), lv = G.curLevel();
    S = { easy, night: lv.id === 'night', lv, t: 0, x: W / 2, tx: W / 2, y: G.GROUND - 56, alt: 0, rings: [], spawnT: 1.6, got: 0,
      need: easy ? 3 : G.ageOf() >= 6 ? 8 : 6, misses: 0, end: 0, cl: [0, 1, 2, 3].map(i => ({ x: rnd(0, W), y: i * 220 })) };
    G.setPad('none');
    G.sayNow(S.night ? 'lift_intro_night' : easy ? 'lift_intro_easy' : 'lift_intro');
  },
  update(dt) {
    S.t += dt; G.tick(dt);
    if (S.end) { S.end -= dt; S.y -= 200 * dt; if (S.end <= 0 && !S.gone) { S.gone = true; G.stepDone(0); } return; }
    S.y += (HY - S.y) * Math.min(1, dt * 1.5); // take off and climb to cruising height
    const v = S.easy ? 95 : 135, climbing = S.y < HY + 60;
    if (climbing) S.alt = Math.min(700, S.alt + v * dt);
    if (G.keys.left) S.tx -= 420 * dt; if (G.keys.right) S.tx += 420 * dt;
    S.tx = clamp(S.tx, 90, W - 90);
    S.x += clamp(S.tx - S.x, -400 * dt, 400 * dt);
    for (const c of S.cl) { if (climbing) c.y += v * .6 * dt; if (c.y > H + 60) { c.y = -60; c.x = rnd(0, W); } }
    if (!climbing) return;
    S.spawnT -= dt;
    if (S.spawnT <= 0 && S.rings.filter(r => !r.done).length < 2) { S.rings.push({ x: rnd(100, W - 100), y: -60, r: S.easy ? 62 : 52, col: G.pick(G.C.colours)[1], done: 0 }); S.spawnT = S.easy ? 2 : 1.5; }
    const mag = S.easy ? W : 80 + S.misses * 45;
    for (const r of S.rings) {
      const py = r.y; r.y += v * dt;
      if (r.done) { r.done += dt; continue; }
      if (r.y > HY - 220 && r.y < HY && Math.abs(r.x - S.x) < mag) r.x += (S.x - r.x) * Math.min(1, dt * (S.easy ? 2.5 : 2));
      if (py < HY && r.y >= HY) {
        if (Math.abs(r.x - S.x) < r.r + 22) {
          r.done = .01; S.got++; G.sfx('ding'); G.skillMark('N:' + S.got, true);
          if (S.got >= S.need) { S.end = 1.6; G.jingle(); G.sayNow('n_' + S.got, G.nameKey('great')); return; }
          G.sayNow('n_' + S.got);
        } else S.misses++;
      }
    }
    S.rings = S.rings.filter(r => r.y < H + 80 && r.done < .5);
  },
  draw() {
    const sky = G.skyOf(S.lv.id); g.fillStyle = sky[0]; g.fillRect(0, 0, W, H); // above the scene as it drops away
    if (S.night) circle(W - 110, 150, 40, '#fff6c8'); else circle(W - 90, 120, 38, '#ffe14d');
    g.save(); g.translate(0, S.alt); g.globalAlpha = 1; G.drawScene(S.lv.id, S.t, { noClouds: true, noSun: true }); g.restore(); // the ground drops away as we climb
    g.fillStyle = S.night ? '#ffffff22' : '#ffffffcc';
    for (const c of S.cl) for (const [dx, r] of [[0, 26], [26, 32], [56, 24]]) { g.beginPath(); g.arc(c.x + dx, c.y, r, 0, Math.PI * 2); g.fill(); }
    for (const r of S.rings) {
      const k = r.done ? 1 + r.done * 3 : 1; g.globalAlpha = r.done ? Math.max(0, 1 - r.done * 2) : 1;
      if (S.night) txt('⭐', r.x, r.y, r.r * 1.6 * k, '#000');
      else if (S.easy) { g.strokeStyle = '#555'; g.lineWidth = 2; g.beginPath(); g.moveTo(r.x, r.y + r.r); g.lineTo(r.x + 6, r.y + r.r + 50); g.stroke(); circle(r.x, r.y, r.r * k, r.col); circle(r.x - r.r * .35, r.y - r.r * .35, r.r * .2, '#ffffffaa'); }
      else { g.beginPath(); g.ellipse(r.x, r.y, r.r * k, r.r * .38 * k, 0, 0, Math.PI * 2); g.strokeStyle = '#ffcf26'; g.lineWidth = 12; g.stroke(); g.strokeStyle = '#ff7a1a'; g.lineWidth = 4; g.stroke(); }
      g.globalAlpha = 1;
    }
    G.drawHeli(S.x, S.y, .9, { t: S.t, tilt: clamp((S.tx - S.x) / 600, -.2, .2) });
    G.drawHost(S.t); G.hudBar((S.night ? '⭐ ' : S.easy ? '🎈 ' : '⭕ ') + S.got, S.got + ' / ' + S.need);
  },
  tap(p) { S.tx = p.x; },
  pmove(p) { S.tx = p.x; },
  repeat() { G.sayNow(S.night ? 'lift_intro_night' : S.easy ? 'lift_intro_easy' : 'lift_intro'); }
};
})();
