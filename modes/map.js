'use strict';
/* Map: the levels as stepping stones along a path. Tap an open one to play it. Replace the scenery with the game's own world. */
(() => {
const { W, H, T, g, C, txt, circle, rr } = G;
let S = null;
const spot = i => { const n = C.levels.length, t = n > 1 ? i / (n - 1) : .5; return { x: 120 + t * (W - 240) + Math.sin(t * 9) * 60, y: H - 150 - t * (H - 330) }; };
G.modes.map = {
  music: 'map',
  start(quiet) { S = { t: 0 }; G.setPad('none'); G.run = null; if (!quiet && G.prog) G.say('map'); },
  update(dt) { S.t += dt; },
  draw() {
    const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#7fd3ff'); gr.addColorStop(1, '#3fa34d'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.strokeStyle = '#f6e3b4'; g.lineWidth = 26; g.lineCap = 'round'; g.beginPath();
    C.levels.forEach((l, i) => { const p = spot(i); i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y); }); g.stroke();
    const open = G.prog ? G.prog.unlocked : 0;
    C.levels.forEach((l, i) => {
      const p = spot(i), ok = i <= open, bob = i === open ? Math.sin(S.t * 4) * 5 : 0;
      circle(p.x, p.y + bob, 46, ok ? '#fff8ec' : '#ffffff77');
      txt(ok ? l.emoji : '🔒', p.x, p.y + bob, 44, '#000');
      const st = G.prog && G.prog.stars[l.id]; if (st) txt('⭐'.repeat(st), p.x, p.y + 62, 20, '#000');
    });
    if (G.prog && !G.overlayOpen()) G.drawKid(spot(open).x - 60, spot(open).y - 30 + Math.sin(S.t * 3) * 3, 1.3);
    G.hudBar(G.player === 'Guest' ? '🙂 Friend' : G.coop ? '👫 ' + G.KIDS.join(' + ') : G.player);
  },
  tap(p) {
    if (!G.prog) return;
    const i = C.levels.findIndex((l, j) => Math.hypot(p.x - spot(j).x, p.y - spot(j).y) < 60);
    if (i < 0) return;
    if (i > G.prog.unlocked) { G.sfx('bonk'); return G.sayNow('locked'); }
    G.sfx('ding'); G.startLevel(i);
  },
  repeat() { G.sayNow('map'); }
};
})();
