'use strict';
/* Map: a cartoon Top End from the air. Each level is a stop on the flight path; the helicopter hovers at the next one. */
(() => {
const { W, H, T, g, C, txt, circle } = G;
let S = null;
const spot = i => ({ x: C.levels[i].x, y: C.levels[i].y });
const LAND = [[0, 832], [0, 610], [70, 575], [110, 480], [190, 440], [220, 340], [330, 300], [430, 250], [704, 225], [704, 832]];
G.modes.map = {
  music: 'map',
  start(quiet) { S = { t: 0 }; G.setPad('none'); G.run = null; if (!quiet && G.prog) G.say('map'); },
  update(dt) { S.t += dt; },
  draw() {
    const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#2b8fd6'); gr.addColorStop(1, '#1a6fae'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.strokeStyle = '#ffffff22'; g.lineWidth = 2; for (let i = 0; i < 14; i++) { const x = (i * 97 + S.t * 8) % W, y = 90 + (i * 61) % 500; g.beginPath(); g.arc(x, y, 10, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
    g.fillStyle = '#e9cf8a'; g.beginPath(); LAND.forEach(([x, y], i) => i ? g.lineTo(x, y + 8) : g.moveTo(x, y + 8)); g.fill(); // beach edge
    g.fillStyle = '#4caa55'; g.beginPath(); LAND.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.fill();
    g.fillStyle = '#c0703f'; g.beginPath(); g.moveTo(470, 380); g.lineTo(540, 270); g.lineTo(704, 260); g.lineTo(704, 420); g.fill(); // escarpment
    g.fillStyle = '#2b8fd6'; g.beginPath(); g.ellipse(310, 650, 95, 34, -.2, 0, Math.PI * 2); g.fill(); // the harbour
    g.fillStyle = '#4caa55'; g.beginPath(); g.ellipse(270, 170, 120, 55, -.1, 0, Math.PI * 2); g.fill(); g.strokeStyle = '#e9cf8a'; g.lineWidth = 6; g.stroke(); // Tiwi
    for (let i = 0; i < 22; i++) circle(250 + (i * 67) % 440, 470 + (i * 43) % 330, 9, '#2e8b3d'); // trees
    g.setLineDash([4, 14]); g.strokeStyle = '#fff'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath();
    C.levels.forEach((l, i) => { const p = spot(i); i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y); }); g.stroke(); g.setLineDash([]);
    const open = G.prog ? G.prog.unlocked : 0;
    C.levels.forEach((l, i) => {
      const p = spot(i), ok = i <= open;
      circle(p.x, p.y, 44, ok ? '#fff8ec' : '#ffffff88'); txt(ok ? l.emoji : '🔒', p.x, p.y, 42, '#000');
      const st = G.prog && G.prog.stars[l.id]; if (st) txt('⭐'.repeat(st), p.x, p.y + 58, 20, '#000');
      if (ok && l.host) G.drawFriend(l.host, p.x + 50, p.y + 22, 34, S.t); // who lives there
    });
    if (G.prog && !G.overlayOpen()) { const p = spot(open); G.drawHeli(p.x + 10, p.y - 92 + Math.sin(S.t * 3) * 6, .5, { t: S.t, tilt: Math.sin(S.t * 1.5) * .05 }); }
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
