'use strict';
/* world.js: Remi's Helicopter's own drawings and helpers, shared by the modes.
   G.drawHeli: the helicopter (Whirly) with the pilot in the window. G.drawScene: a side-on backdrop for each level.
   G.drawKidExtra: a pilot's headset for everyone, pigtails for Remi. */
(() => {
const { W, H, g, C, rr, txt, circle } = G;
const CFG = C.game;
G.GROUND = H - 110;
G.curLevel = () => (G.run && G.run.level) || C.levels[0];
G.animal = id => C.animals.find(a => a[0] === id);

G.drawKidExtra = who => {
  if (who === 'Remi') { circle(-17, -22, 7, '#7a4a22'); circle(17, -22, 7, '#7a4a22'); circle(-17, -22, 3, '#ff6fae'); circle(17, -22, 3, '#ff6fae'); }
  g.beginPath(); g.arc(0, -16, 19, Math.PI * 1.05, Math.PI * 1.95); g.strokeStyle = '#333'; g.lineWidth = 4; g.stroke();
  circle(-17, -12, 6, '#333'); circle(17, -12, 6, '#333');
};

/* the helicopter, facing right. o: { t (time, spins the rotors), tilt, who (pilot), col, mud: [[x,y,r]...] in local units, noPilot } */
G.drawHeli = (x, y, s, o = {}) => {
  const t = o.t || 0, col = o.col || CFG.heli || '#e8453c';
  g.save(); g.translate(x, y); g.scale(s, s); g.rotate(o.tilt || 0);
  // tail boom + fin + tail rotor
  g.fillStyle = col; g.beginPath(); g.moveTo(-50, -14); g.lineTo(-132, -10); g.lineTo(-132, 0); g.lineTo(-50, 10); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(-122, -10); g.lineTo(-140, -38); g.lineTo(-128, -38); g.lineTo(-110, -10); g.fill();
  const tr = t * 30; g.strokeStyle = '#555'; g.lineWidth = 5; g.beginPath(); g.moveTo(-134 + Math.cos(tr) * 16, -10 + Math.sin(tr) * 16); g.lineTo(-134 - Math.cos(tr) * 16, -10 - Math.sin(tr) * 16); g.stroke();
  circle(-134, -10, 4, '#333');
  // skids
  g.strokeStyle = '#444'; g.lineWidth = 6; g.lineCap = 'round';
  g.beginPath(); g.moveTo(-30, 30); g.lineTo(-38, 52); g.moveTo(30, 30); g.lineTo(36, 52); g.stroke();
  g.beginPath(); g.moveTo(-60, 52); g.lineTo(52, 52); g.quadraticCurveTo(66, 52, 70, 42); g.stroke();
  // body
  g.beginPath(); g.ellipse(0, 0, 62, 40, 0, 0, Math.PI * 2); g.fillStyle = col; g.fill();
  g.beginPath(); g.ellipse(0, 18, 54, 14, 0, 0, Math.PI); g.fillStyle = '#ffffff55'; g.fill();
  // window with the pilot
  g.save(); g.beginPath(); g.ellipse(24, -12, 28, 20, 0, 0, Math.PI * 2); g.fillStyle = '#bfe9ff'; g.fill(); g.clip();
  if (!o.noPilot) G.drawKid(22, 4, .75, o.who);
  g.fillStyle = '#ffffff66'; g.beginPath(); g.ellipse(36, -22, 10, 5, -.5, 0, Math.PI * 2); g.fill();
  g.restore();
  g.beginPath(); g.ellipse(24, -12, 28, 20, 0, 0, Math.PI * 2); g.strokeStyle = '#00000033'; g.lineWidth = 3; g.stroke();
  // Whirly's face on the nose
  circle(44, 16, 6, '#fff'); circle(56, 12, 5, '#fff'); circle(45.5, 16.5, 3, '#222'); circle(57, 12.5, 2.6, '#222');
  g.beginPath(); g.arc(50, 22, 8, .3, Math.PI - .5); g.strokeStyle = '#222'; g.lineWidth = 2.5; g.stroke();
  // mud splats (wash game)
  if (o.mud) for (const m of o.mud) if (!m.clean) { circle(m.x, m.y, m.r, '#7a5230'); circle(m.x + m.r * .5, m.y - m.r * .4, m.r * .5, '#8a6038'); }
  // mast + main rotor (a spinning blade is a line that grows and shrinks)
  rr(-5, -52, 10, 14, 3, '#555');
  const L = 120 * Math.abs(Math.cos(t * 18)) + 20;
  g.globalAlpha = .25; g.beginPath(); g.ellipse(0, -54, 140, 6, 0, 0, Math.PI * 2); g.fillStyle = '#333'; g.fill(); g.globalAlpha = 1;
  g.strokeStyle = '#333'; g.lineWidth = 7; g.beginPath(); g.moveTo(-L, -54); g.lineTo(L, -54); g.stroke();
  circle(0, -54, 6, '#222');
  g.restore();
};

/* ---------- side-on scenery, one look per level ---------- */
const SKY = { home: ['#7fcbff', '#dff5ff'], harbour: ['#6fc0f2', '#d3f0ff'], mindil: ['#ff8f57', '#ffd98f'], litchfield: ['#86cff7', '#e6f7ff'],
  kakadu: ['#94d6ee', '#eaf8e2'], tiwi: ['#5dbdf0', '#cdf2ff'], night: ['#08143a', '#28407a'] };
function cloud(x, y, s) { g.fillStyle = '#ffffffdd'; for (const [dx, dy, r] of [[0, 0, 26], [24, -10, 30], [52, 0, 24], [26, 8, 24]]) { g.beginPath(); g.arc(x + dx * s, y + dy * s, r * s, 0, Math.PI * 2); g.fill(); } }
function palm(x, y, h) {
  g.strokeStyle = '#8a5a2b'; g.lineWidth = 8; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 10, y - h / 2, x + 4, y - h); g.stroke();
  g.strokeStyle = '#2e8b3d'; g.lineWidth = 7;
  for (const a of [-2.6, -2, -1.2, -.5, .1]) { g.beginPath(); g.moveTo(x + 4, y - h); g.quadraticCurveTo(x + 4 + Math.cos(a) * 30, y - h + Math.sin(a) * 30 - 10, x + 4 + Math.cos(a) * 52, y - h + Math.sin(a) * 30 + 14); g.stroke(); }
}
function house(x, y, w, roof, lit) {
  rr(x - w / 2 + 6, y - 30, 8, 30, 2, '#8a6a4a'); rr(x + w / 2 - 14, y - 30, 8, 30, 2, '#8a6a4a'); // Top End house on stilts
  rr(x - w / 2, y - 30 - w * .55, w, w * .55, 4, lit ? '#e6d8b8' : '#fff4dc');
  g.fillStyle = roof; g.beginPath(); g.moveTo(x - w / 2 - 10, y - 30 - w * .55); g.lineTo(x, y - 30 - w * .95); g.lineTo(x + w / 2 + 10, y - 30 - w * .55); g.closePath(); g.fill();
  rr(x - w * .3, y - 22 - w * .45, w * .2, w * .2, 3, lit ? '#ffd84d' : '#7fc6ee'); rr(x + w * .1, y - 22 - w * .45, w * .2, w * .2, 3, lit ? '#ffd84d' : '#7fc6ee');
}
function waves(y, col, t) { g.strokeStyle = col; g.lineWidth = 3; for (let r = 0; r < 3; r++) { g.beginPath(); for (let x = -20; x < W + 20; x += 40) { const yy = y + 20 + r * 26; g.moveTo(x + ((t * 20 + r * 17) % 40), yy); g.quadraticCurveTo(x + 10 + ((t * 20 + r * 17) % 40), yy - 6, x + 20 + ((t * 20 + r * 17) % 40), yy); } g.stroke(); } }
G.skyOf = id => SKY[id] || SKY.home;
G.drawScene = (id, t = 0, o = {}) => {
  id = id || G.curLevel().id; const sky = SKY[id] || SKY.home, gy = G.GROUND;
  const gr = g.createLinearGradient(0, 0, 0, gy); gr.addColorStop(0, sky[0]); gr.addColorStop(1, sky[1]); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  if (o.noSun) {} else if (id === 'night') {
    for (let i = 0; i < 40; i++) { const sx = (i * 137) % W, sy = 80 + (i * 89) % (gy - 200); g.globalAlpha = .5 + .5 * Math.sin(t * 2 + i); circle(sx, sy, 2, '#fff'); } g.globalAlpha = 1;
    circle(W - 110, 150, 40, '#fff6c8'); circle(W - 94, 140, 36, sky[0]);
  } else {
    if (id === 'mindil') circle(W / 2, gy - 10, 70, '#ffdb4d');
    else circle(W - 90, 120, 38, '#ffe14d');
    if (!o.noClouds) for (let i = 0; i < 3; i++) cloud(((i * 260 + t * 14) % (W + 200)) - 140, 120 + i * 70, .9 + (i % 2) * .3);
  }
  if (id === 'harbour' || id === 'tiwi') {
    g.fillStyle = '#1f7fbf'; g.fillRect(0, gy - 40, W, H); waves(gy - 40, '#ffffff55', t);
    if (id === 'tiwi') { g.fillStyle = '#e9cf8a'; g.beginPath(); g.ellipse(W * .78, gy - 34, 150, 30, 0, Math.PI, 0); g.fill(); palm(W * .74, gy - 52, 90); palm(W * .84, gy - 48, 70); }
    else { rr(40, gy - 70, 120, 26, 8, '#fff'); rr(70, gy - 92, 50, 22, 6, '#e8453c'); rr(W - 200, gy - 60, 150, 20, 4, '#8a6a4a'); for (let i = 0; i < 6; i++) rr(W - 196 + i * 28, gy - 40, 6, 60, 2, '#6a4a2a'); }
  } else if (id === 'mindil') {
    g.fillStyle = '#2a8fc9'; g.fillRect(0, gy - 60, W, 40); waves(gy - 80, '#ffffff44', t);
    g.fillStyle = '#f2d38b'; g.fillRect(0, gy - 20, W, H); palm(80, gy - 10, 130); palm(W - 90, gy, 110);
  } else if (id === 'litchfield') {
    g.fillStyle = '#b5532e'; g.beginPath(); g.moveTo(W - 230, gy); g.lineTo(W - 210, gy - 330); g.lineTo(W, gy - 350); g.lineTo(W, gy); g.fill();
    g.fillStyle = '#ffffffcc'; for (let i = 0; i < 3; i++) { const wx = W - 160 + i * 22; g.fillRect(wx, gy - 330 + ((t * 120 + i * 30) % 20), 14, 320); }
    g.fillStyle = '#c8643c'; g.fillRect(0, gy, W, H);
    for (const [mx, mh] of [[70, 90], [170, 60], [300, 110]]) { g.fillStyle = '#a8603a'; g.beginPath(); g.moveTo(mx - 24, gy + 4); g.quadraticCurveTo(mx - 10, gy - mh, mx, gy - mh); g.quadraticCurveTo(mx + 12, gy - mh, mx + 24, gy + 4); g.fill(); }
  } else if (id === 'kakadu') {
    g.fillStyle = '#c0703f'; g.beginPath(); g.moveTo(0, gy - 120); g.lineTo(160, gy - 160); g.lineTo(300, gy - 130); g.lineTo(300, gy); g.lineTo(0, gy); g.fill();
    g.fillStyle = '#3a8fb7'; g.fillRect(0, gy - 10, W, H); waves(gy - 10, '#ffffff33', t);
    for (let i = 0; i < 6; i++) { const lx = 60 + i * 115; g.fillStyle = '#3f9f4f'; g.beginPath(); g.ellipse(lx, gy + 50 + (i % 2) * 20, 26, 9, 0, 0, Math.PI * 2); g.fill(); circle(lx + 8, gy + 44 + (i % 2) * 20, 6, '#ff8fc8'); }
    g.strokeStyle = '#2f6b3a'; g.lineWidth = 3; for (let i = 0; i < 30; i++) { const rx = (i * 53) % W; g.beginPath(); g.moveTo(rx, gy); g.lineTo(rx + 4, gy - 30 - (i % 3) * 10); g.stroke(); }
  } else if (id === 'night') {
    g.fillStyle = '#1d4a2a'; g.fillRect(0, gy, W, H); house(W - 150, gy, 150, '#3a3a5a', true);
  } else { // home
    g.fillStyle = '#5cb85c'; g.fillRect(0, gy, W, H); house(W - 150, gy, 150, '#c0392b');
    g.fillStyle = '#7a4a22'; g.fillRect(90, gy - 110, 18, 110); circle(100, gy - 140, 60, '#2e8b3d'); circle(70, gy - 120, 40, '#38a04a'); circle(135, gy - 115, 40, '#38a04a');
    g.strokeStyle = '#999'; g.lineWidth = 4; g.beginPath(); g.moveTo(260, gy); g.lineTo(260, gy - 100); g.moveTo(200, gy - 100); g.lineTo(320, gy - 100); g.stroke(); // the clothesline
  }
  return gy;
};
/* the H landing pad */
G.drawPad = (x, y, w = 170) => { g.globalAlpha = .9; g.beginPath(); g.ellipse(x, y, w / 2, w / 7, 0, 0, Math.PI * 2); g.fillStyle = '#ffe14d'; g.fill(); g.globalAlpha = 1; g.save(); g.translate(x, y); g.scale(1, .3); txt('H', 0, 4, 110, '#123b5c'); g.restore(); };

/* ---------- the friends: Charlie the buffalo, Joshie the turtle, Samuel the frog, Tutu the baby doll ---------- */
/* Each stop has a host (level.host) who says hello at the start, helps when a child is stuck, and cheers at the end.
   Their lines are keyed <id>_hi / _help / _yay so voices.json gives each friend their own voice. */
G.friend = id => (C.friends || []).find(f => f.id === id);
G.host = () => G.friend(G.curLevel().host) || (C.friends || [])[0];
G.hostKey = what => { const h = G.host(); return h ? h.id + '_' + what : null; };
function doll(x, y, s) { // Tutu (Remi's real doll): soft mint onesie + hood, rainbow on the chest, sleepy eyes, a tuft of hair, tissue nappy
  const MINT = '#a8cdb4', MINT2 = '#93bba0', CREAM = '#f3e3c8';
  g.save(); g.translate(x, y); g.scale(s, s); g.lineCap = 'round';
  const limb = (x1, y1, x2, y2, w, col) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); };
  limb(-8, 26, -11, 44, 13, MINT); limb(8, 26, 11, 44, 13, MINT);          // footed legs
  limb(-11, 41, -11, 45, 13, MINT2); limb(11, 41, 11, 45, 13, MINT2);
  limb(-13, 6, -28, 22, 10, MINT); limb(13, 6, 28, 22, 10, MINT);           // arms out, cream hands
  circle(-29, 24, 5.5, CREAM); circle(29, 24, 5.5, CREAM);
  rr(-16, 0, 32, 30, 11, MINT);                                              // onesie
  g.fillStyle = '#e0a640'; for (const [dx, dy] of [[-9, 18], [8, 8], [5, 22], [-4, 4], [11, 16]]) { g.beginPath(); g.moveTo(dx, dy); g.lineTo(dx + 3, dy + 1); g.lineTo(dx + 1, dy + 3); g.fill(); }
  for (const [r, c] of [[5.5, '#e74c3c'], [4.3, '#ff9f1a'], [3.1, '#f1c40f'], [1.9, '#3fa34d']]) { g.beginPath(); g.arc(-7, 10, r, Math.PI, 0); g.strokeStyle = c; g.lineWidth = 1.3; g.stroke(); } // the rainbow
  rr(-17, 19, 34, 15, 7, '#ffffff'); g.strokeStyle = '#d8d8d8'; g.lineWidth = 1; g.beginPath(); g.moveTo(-12, 24); g.lineTo(12, 27); g.stroke(); // tissue nappy
  circle(0, -17, 21, MINT); circle(0, -15, 17, CREAM);                       // hood + face
  g.strokeStyle = '#7a5a3a'; g.lineWidth = 1.8;
  g.beginPath(); g.arc(-7, -19, 4, .3, Math.PI - .3); g.stroke(); g.beginPath(); g.arc(7, -19, 4, .3, Math.PI - .3); g.stroke(); // sleepy eyes
  circle(0, -12, 3, '#e8d2b0'); g.strokeStyle = '#cbb08a'; g.lineWidth = 1; g.beginPath(); g.arc(0, -12, 3, 0, Math.PI * 2); g.stroke();
  g.strokeStyle = '#e27a9a'; g.lineWidth = 1.8; g.beginPath(); g.moveTo(-2.5, -6); g.lineTo(2.5, -6); g.stroke();
  g.strokeStyle = '#d9b36a'; g.lineWidth = 1.4; for (const a of [-.9, -.4, .1]) { g.beginPath(); g.moveTo(-2, -30); g.quadraticCurveTo(-2 + Math.sin(a) * 5, -34, -2 + Math.sin(a) * 9, -33); g.stroke(); } // tuft of hair
  g.restore();
}
G.drawFriend = (id, x, y, size, t = 0) => {
  const f = G.friend(id); if (!f) return;
  const bob = Math.sin(t * 3 + x) * size * .05;
  g.globalAlpha = .2; g.beginPath(); g.ellipse(x, y + size * .45, size * .4, size * .1, 0, 0, Math.PI * 2); g.fillStyle = '#000'; g.fill(); g.globalAlpha = 1;
  if (id === 'doll') doll(x, y + bob - size * .05, size / 90);
  else txt(f.emoji, x, y + bob, size, '#000');
};
/* the stop's host in the bottom-left corner of every mini game; on the night flight home all four friends wave goodbye */
G.drawHost = (t = 0) => {
  const lv = G.curLevel();
  if (lv.id === 'night') { (C.friends || []).forEach((f, i) => G.drawFriend(f.id, 54 + i * 70, G.GROUND - 26, 58, t)); return; }
  if (lv.host) G.drawFriend(lv.host, 58, G.GROUND - 34, 76, t);
};
const startLevel0 = G.startLevel; // say the host's hello after the stop's intro
G.startLevel = idx => { startLevel0(idx); const h = G.friend(C.levels[idx].host); if (h) G.say(h.id + '_hi'); };
const sayNow0 = G.sayNow; // ... and their cheer after "You did it!"
G.sayNow = (...keys) => { if (keys[0] === 'level_done' && G.run) keys.splice(1, 0, G.hostKey('yay')); return sayNow0(...keys); };
})();
