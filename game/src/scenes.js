// Twin Lanterns — the three hand-drawn scenes.
// Every scene is painted twice from the same code: once as the original and
// once with `alt` set, which flips exactly the seven listed differences.
// Coordinates are panel-local: each picture is 590 x 470.

export const PANEL_W = 590;
export const PANEL_H = 470;

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
}
function circ(c, x, y, r, fill) {
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { c.fillStyle = fill; c.fill(); }
}
function poly(c, pts, fill) {
  c.beginPath();
  c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath();
  c.fillStyle = fill; c.fill();
}
function line(c, x1, y1, x2, y2, stroke, w = 2) {
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
  c.strokeStyle = stroke; c.lineWidth = w; c.lineCap = 'round'; c.stroke();
}
// Deterministic scatter so both panels share identical decoration.
function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
function sky(c, top, mid, bot) {
  const g = c.createLinearGradient(0, 0, 0, PANEL_H);
  g.addColorStop(0, top); g.addColorStop(0.55, mid); g.addColorStop(1, bot);
  c.fillStyle = g; c.fillRect(0, 0, PANEL_W, PANEL_H);
}
function stars(c, seed, n, ymax) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const x = r() * PANEL_W, y = r() * ymax, s = 0.8 + r() * 1.8;
    c.globalAlpha = 0.35 + r() * 0.6;
    circ(c, x, y, s, '#fff6d8');
  }
  c.globalAlpha = 1;
}
function cloud(c, x, y, s, fill) {
  c.fillStyle = fill;
  for (const [dx, dy, r] of [[0, 0, 26], [24, 4, 20], [-26, 5, 18], [6, -10, 18]]) {
    c.beginPath(); c.arc(x + dx * s, y + dy * s, r * s, 0, Math.PI * 2); c.fill();
  }
  rr(c, x - 44 * s, y, 92 * s, 16 * s, 8 * s); c.fill();
}
function lantern(c, x, y, color, lit = true, s = 1) {
  line(c, x, y - 26 * s, x, y - 12 * s, '#2b2118', 2);
  if (lit) {
    const g = c.createRadialGradient(x, y, 2, x, y, 34 * s);
    g.addColorStop(0, 'rgba(255,214,120,0.55)');
    g.addColorStop(1, 'rgba(255,214,120,0)');
    c.fillStyle = g; circ(c, x, y, 34 * s, g);
  }
  c.beginPath(); c.ellipse(x, y, 11 * s, 14 * s, 0, 0, Math.PI * 2);
  c.fillStyle = lit ? color : '#4a4238'; c.fill();
  c.strokeStyle = 'rgba(60,30,10,0.55)'; c.lineWidth = 1.4;
  for (const k of [-0.55, 0, 0.55]) {
    c.beginPath(); c.ellipse(x, y, Math.abs(11 * k) * s + 0.5, 14 * s, 0, 0, Math.PI * 2); c.stroke();
  }
  rr(c, x - 6 * s, y - 17 * s, 12 * s, 5 * s, 2); c.fillStyle = '#8a5a2b'; c.fill();
  rr(c, x - 6 * s, y + 12 * s, 12 * s, 5 * s, 2); c.fill();
  line(c, x, y + 17 * s, x, y + 26 * s, '#c0392b', 2.4);
}
function crate(c, x, y, s = 1) {
  rr(c, x, y, 34 * s, 30 * s, 3); c.fillStyle = '#9c6b3f'; c.fill();
  c.strokeStyle = '#6e4a26'; c.lineWidth = 2; c.stroke();
  line(c, x, y + 10 * s, x + 34 * s, y + 10 * s, '#6e4a26', 2);
  line(c, x, y + 20 * s, x + 34 * s, y + 20 * s, '#6e4a26', 2);
}
function barrel(c, x, y, s = 1) {
  c.beginPath(); c.ellipse(x, y, 15 * s, 20 * s, 0, 0, Math.PI * 2);
  c.fillStyle = '#7d5230'; c.fill();
  c.strokeStyle = '#54371e'; c.lineWidth = 2;
  for (const dy of [-11, 0, 11]) {
    c.beginPath(); c.ellipse(x, y + dy * s, 14.4 * s, 4.5 * s, 0, 0, Math.PI); c.stroke();
  }
}
function gull(c, x, y, s = 1) {
  c.strokeStyle = '#f4f7fa'; c.lineWidth = 3 * s; c.lineCap = 'round';
  c.beginPath(); c.arc(x - 11 * s, y, 11 * s, Math.PI * 1.15, Math.PI * 1.95); c.stroke();
  c.beginPath(); c.arc(x + 11 * s, y, 11 * s, Math.PI * 1.05, Math.PI * 1.85); c.stroke();
}
function pine(c, x, y, s = 1, dark = '#1e4d3a') {
  rr(c, x - 4 * s, y - 26 * s, 8 * s, 26 * s, 3); c.fillStyle = '#5d3d22'; c.fill();
  for (let i = 0; i < 3; i++) {
    const w = (46 - i * 11) * s, top = y - (96 - i * 26) * s;
    poly(c, [[x - w / 2, top + 34 * s], [x + w / 2, top + 34 * s], [x, top]], dark);
  }
}
function person(c, x, y, shirt, s = 1) {
  circ(c, x, y - 34 * s, 8 * s, '#e8b48c');
  rr(c, x - 9 * s, y - 27 * s, 18 * s, 24 * s, 6 * s); c.fillStyle = shirt; c.fill();
  line(c, x - 4 * s, y - 3 * s, x - 6 * s, y + 14 * s, '#33415c', 5 * s);
  line(c, x + 4 * s, y - 3 * s, x + 7 * s, y + 14 * s, '#33415c', 5 * s);
}

/* ---------------- Level 1: Harbor Dawn ---------------- */
function harbor(c, alt, t) {
  sky(c, '#2e4a7a', '#e88ca0', '#f7c873');
  // sun (difference 1: gold with rays -> small pink disc)
  const sx = 468, sy = 84;
  if (!alt) {
    c.strokeStyle = 'rgba(255,205,90,0.8)'; c.lineWidth = 4; c.lineCap = 'round';
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + t * 0.05;
      line(c, sx + Math.cos(a) * 40, sy + Math.sin(a) * 40,
        sx + Math.cos(a) * 54, sy + Math.sin(a) * 54, 'rgba(255,205,90,0.8)', 4);
    }
    circ(c, sx, sy, 34, '#ffd65c');
    circ(c, sx, sy, 27, '#ffe89a');
  } else {
    circ(c, sx, sy, 24, '#f2a0b5');
    circ(c, sx, sy, 18, '#f7c3d0');
  }
  cloud(c, 110, 66, 1, 'rgba(255,235,225,0.9)');
  cloud(c, 300, 44, 0.75, 'rgba(255,225,215,0.85)');
  cloud(c, 396, 176, 0.55, 'rgba(255,240,230,0.75)');
  // distant headland + lighthouse
  poly(c, [[0, 250], [120, 196], [230, 250]], '#3d5a80');
  poly(c, [[380, 252], [500, 205], [590, 252]], '#46648c');
  rr(c, 528, 150, 16, 58, 3); c.fillStyle = '#e8e3d8'; c.fill();
  rr(c, 528, 166, 16, 12, 0); c.fillStyle = '#c0392b'; c.fill();
  rr(c, 528, 188, 16, 12, 0); c.fill();
  poly(c, [[524, 152], [548, 152], [536, 136]], '#8c2f26');
  circ(c, 536, 146, 4, '#ffe89a');
  // sea
  const sea = c.createLinearGradient(0, 252, 0, PANEL_H);
  sea.addColorStop(0, '#3f7ea6'); sea.addColorStop(1, '#1d4e6e');
  c.fillStyle = sea; c.fillRect(0, 252, PANEL_W, PANEL_H - 252);
  const r = rng(41);
  c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 2; c.lineCap = 'round';
  for (let i = 0; i < 46; i++) {
    const x = r() * PANEL_W, y = 262 + r() * 195, w = 12 + r() * 26;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y); c.stroke();
  }
  // sun glitter path
  c.fillStyle = 'rgba(255,205,90,0.28)';
  for (let i = 0; i < 16; i++) {
    const y = 262 + i * 13, w = 26 + i * 4;
    rr(c, sx - w / 2 + Math.sin(i * 2.1 + t * 2) * 6, y, w, 4, 2); c.fill();
  }
  // gulls (difference 5: the middle gull vanishes)
  gull(c, 250, 108, 1); gull(c, 392, 140, 0.8);
  if (!alt) gull(c, 322, 88, 1.15);
  // harbour house, left (difference 6: lit window goes dark)
  rr(c, 26, 268, 104, 92, 4); c.fillStyle = '#f0e2cc'; c.fill();
  poly(c, [[16, 272], [140, 272], [78, 228]], '#a44a3a');
  rr(c, 66, 314, 26, 46, 3); c.fillStyle = '#6e4a26'; c.fill();
  circ(c, 86, 338, 3, '#ffd65c');
  rr(c, 38, 288, 24, 26, 3); c.fillStyle = alt ? '#33415c' : '#ffd65c'; c.fill();
  c.strokeStyle = '#6e4a26'; c.lineWidth = 2.4; c.stroke();
  line(c, 50, 288, 50, 314, '#6e4a26', 2);
  rr(c, 100, 288, 20, 22, 3); c.fillStyle = '#ffd65c'; c.fill(); c.stroke();
  // fishing boat, centre
  const bob = Math.sin(t * 1.4) * 3;
  c.save(); c.translate(0, bob);
  line(c, 238, 176, 238, 322, '#5d3d22', 5);
  // sail (difference 3: teal band -> orange band)
  poly(c, [[246, 190], [246, 312], [330, 312]], '#fdf6e9');
  poly(c, [[246, 252], [246, 282], [296, 282], [282, 252]], alt ? '#e67e22' : '#1abc9c');
  poly(c, [[230, 206], [230, 312], [168, 312]], '#f6ead2');
  // mast flag (difference 2: red -> blue)
  poly(c, [[238, 176], [272, 186], [238, 197]], alt ? '#2e6fd8' : '#d63b2f');
  // hull
  poly(c, [[150, 322], [356, 322], [326, 362], [182, 362]], '#8c4a2f');
  rr(c, 150, 314, 206, 12, 5); c.fillStyle = '#a85f3a'; c.fill();
  circ(c, 210, 340, 8, '#fdf6e9'); circ(c, 210, 340, 4.5, '#d63b2f');
  circ(c, 292, 340, 8, '#fdf6e9'); circ(c, 292, 340, 4.5, '#d63b2f');
  person(c, 196, 300, '#2e6fd8', 0.9);
  crate(c, 300, 288, 0.8);
  c.restore();
  // pier, right (difference 4: the far lantern is unlit)
  c.fillStyle = '#6e4a26';
  c.fillRect(430, 356, 160, 12);
  for (const x of [442, 492, 542, 578]) c.fillRect(x, 356, 10, 66);
  for (let i = 0; i < 6; i++) line(c, 436 + i * 26, 356, 436 + i * 26, 368, '#54371e', 2);
  line(c, 452, 356, 452, 292, '#4a3320', 5);
  lantern(c, 452, 282, '#e74c3c', true);
  line(c, 556, 356, 556, 292, '#4a3320', 5);
  lantern(c, 556, 282, '#e74c3c', !alt);
  crate(c, 470, 324, 0.95); barrel(c, 528, 338, 0.95);
  person(c, 500, 330, '#c0392b', 0.95);
  // jumping fish (difference 7: fish gone, splash remains)
  c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 2.4;
  for (const dx of [-16, -6, 5, 15]) {
    c.beginPath(); c.arc(392 + dx, 424, 7, Math.PI, Math.PI * 2); c.stroke();
  }
  if (!alt) {
    c.save(); c.translate(392, 398); c.rotate(-0.5);
    c.beginPath(); c.ellipse(0, 0, 24, 10, 0, 0, Math.PI * 2);
    c.fillStyle = '#f39c4a'; c.fill();
    poly(c, [[-22, 0], [-38, -11], [-38, 11]], '#e67e22');
    circ(c, 13, -3, 3, '#22303f');
    c.restore();
  }
  // foreground quay
  c.fillStyle = '#54443a'; c.fillRect(0, 428, 200, 42);
  crate(c, 18, 396, 1); barrel(c, 78, 412, 1); crate(c, 108, 400, 0.85);
}

/* ---------------- Level 2: Night Market ---------------- */
function market(c, alt, t) {
  sky(c, '#141b38', '#27356b', '#4a3a6e');
  stars(c, 97, 90, 210);
  // moon (difference 1: crescent -> full)
  if (!alt) {
    circ(c, 498, 72, 30, '#f7e8b0');
    circ(c, 514, 62, 26, '#1a2348');
  } else {
    circ(c, 498, 72, 30, '#f7e8b0');
    circ(c, 488, 64, 6, '#e5d194'); circ(c, 508, 84, 4.5, '#e5d194');
  }
  cloud(c, 120, 58, 0.9, 'rgba(70,84,140,0.85)');
  cloud(c, 330, 40, 0.65, 'rgba(70,84,140,0.8)');
  // rooftops silhouette
  c.fillStyle = '#1c2447';
  c.fillRect(0, 196, 150, 120); c.fillRect(150, 172, 170, 144);
  c.fillRect(320, 190, 140, 126); c.fillRect(460, 164, 130, 152);
  poly(c, [[-6, 198], [156, 198], [75, 158]], '#161d3a');
  poly(c, [[142, 174], [328, 174], [235, 128]], '#161d3a');
  poly(c, [[452, 166], [596, 166], [524, 124]], '#161d3a');
  const r = rng(7);
  for (let i = 0; i < 26; i++) {
    const x = 14 + r() * 560, y = 190 + r() * 96;
    rr(c, x, y, 13, 17, 2);
    c.fillStyle = r() > 0.3 ? 'rgba(255,205,90,0.9)' : 'rgba(90,110,170,0.7)';
    c.fill();
  }
  // street
  const g = c.createLinearGradient(0, 316, 0, PANEL_H);
  g.addColorStop(0, '#3a3358'); g.addColorStop(1, '#241f42');
  c.fillStyle = g; c.fillRect(0, 316, PANEL_W, PANEL_H - 316);
  c.strokeStyle = 'rgba(255,255,255,0.10)'; c.lineWidth = 2;
  for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(0, 336 + i * 20); c.lineTo(PANEL_W, 336 + i * 20); c.stroke(); }
  // lantern strings (difference 2: one lantern changes colour)
  const cols = ['#e74c3c', '#f39c4a', '#f7d154', '#e86a92'];
  for (const [y0, sag, seed] of [[96, 44, 3], [150, 38, 5]]) {
    c.strokeStyle = 'rgba(20,16,40,0.9)'; c.lineWidth = 2.4;
    c.beginPath(); c.moveTo(-6, y0);
    c.quadraticCurveTo(PANEL_W / 2, y0 + sag * 2, PANEL_W + 6, y0 - 8); c.stroke();
    for (let i = 0; i < 9; i++) {
      const u = (i + 0.5) / 9;
      const x = u * PANEL_W;
      const y = (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * (y0 + sag * 2) + u * u * (y0 - 8);
      let col = cols[(i + seed) % cols.length];
      if (alt && y0 === 96 && i === 3) col = '#2ecc71';
      lantern(c, x, y + 24, col, true, 0.92);
    }
  }
  // left stall (difference 3: awning stripe colour)
  rr(c, 30, 300, 168, 96, 4); c.fillStyle = '#5d3d22'; c.fill();
  rr(c, 22, 288, 184, 16, 5); c.fillStyle = '#7d5230'; c.fill();
  for (let i = 0; i < 6; i++) {
    poly(c, [[24 + i * 31, 224], [55 + i * 31, 224], [48 + i * 31, 258], [30 + i * 31, 258]],
      i % 2 ? (alt ? '#2e6fd8' : '#e74c3c') : '#fdf6e9');
  }
  line(c, 36, 224, 36, 396, '#4a3320', 5); line(c, 192, 224, 192, 396, '#4a3320', 5);
  // jars of sweets on the counter
  const jarCols = ['#e86a92', '#f7d154', '#2ecc71', '#5dade2', '#e67e22'];
  jarCols.forEach((col, i) => {
    const x = 48 + i * 32;
    rr(c, x, 258, 24, 30, 5); c.fillStyle = 'rgba(220,240,255,0.35)'; c.fill();
    rr(c, x + 3, 268, 18, 17, 4); c.fillStyle = col; c.fill();
    rr(c, x + 2, 254, 20, 6, 3); c.fillStyle = '#8a5a2b'; c.fill();
  });
  person(c, 218, 368, '#8e44ad', 1.05);
  // hanging sign (difference 5: the star emblem vanishes)
  line(c, 300, 196, 300, 222, '#2b2118', 3); line(c, 352, 196, 352, 222, '#2b2118', 3);
  rr(c, 272, 222, 108, 56, 8); c.fillStyle = '#7d2e35'; c.fill();
  c.strokeStyle = '#f7d154'; c.lineWidth = 3; c.stroke();
  if (!alt) {
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const rad = i % 2 ? 8 : 19;
      const x = 326 + Math.cos(a) * rad, y = 250 + Math.sin(a) * rad;
      i ? c.lineTo(x, y) : c.moveTo(x, y);
    }
    c.closePath(); c.fillStyle = '#f7d154'; c.fill();
  } else {
    circ(c, 326, 250, 12, '#f7d154'); circ(c, 326, 250, 6, '#7d2e35');
  }
  // right stall with umbrella (difference 6: umbrella colour)
  rr(c, 404, 312, 160, 84, 4); c.fillStyle = '#4a3520'; c.fill();
  rr(c, 396, 300, 176, 15, 5); c.fillStyle = '#6e4a26'; c.fill();
  line(c, 484, 300, 484, 208, '#4a3320', 5);
  for (let i = 0; i < 8; i++) {
    const a1 = Math.PI + (i / 8) * Math.PI, a2 = Math.PI + ((i + 1) / 8) * Math.PI;
    poly(c, [[484, 208],
      [484 + Math.cos(a1) * 104, 208 + Math.sin(a1) * 52],
      [484 + Math.cos(a2) * 104, 208 + Math.sin(a2) * 52]],
      i % 2 ? (alt ? '#16a085' : '#e86a92') : '#fdf6e9');
  }
  // fruit piles
  for (const [fx, col] of [[432, '#e67e22'], [484, '#c0392b'], [536, '#f7d154']]) {
    for (let i = 0; i < 6; i++) circ(c, fx - 18 + (i % 3) * 17, 292 - Math.floor(i / 3) * 14, 9, col);
    circ(c, fx, 268, 9, col);
  }
  person(c, 448, 362, '#16a085', 1);
  person(c, 250, 386, '#e67e22', 1.1);
  person(c, 330, 398, '#2e6fd8', 1.15);
  // basket of oranges (difference 7: one orange fewer / extra)
  poly(c, [[216, 428], [282, 428], [270, 462], [228, 462]], '#9c6b3f');
  const oranges = alt ? 4 : 6;
  for (let i = 0; i < oranges; i++) circ(c, 232 + (i % 3) * 18, 420 - Math.floor(i / 3) * 15, 10, '#f39c4a');
  // cat on a crate (difference 4: cat gone)
  crate(c, 440, 414, 1.15);
  if (!alt) {
    const cx = 460, cy = 398;
    c.beginPath(); c.ellipse(cx, cy, 17, 12, 0, 0, Math.PI * 2);
    c.fillStyle = '#e8913a'; c.fill();
    circ(c, cx + 15, cy - 9, 9.5, '#e8913a');
    poly(c, [[cx + 8, cy - 15], [cx + 11, cy - 24], [cx + 15, cy - 15]], '#e8913a');
    poly(c, [[cx + 17, cy - 16], [cx + 22, cy - 24], [cx + 24, cy - 14]], '#e8913a');
    circ(c, cx + 12, cy - 10, 1.8, '#f7d154'); circ(c, cx + 19, cy - 10, 1.8, '#f7d154');
    c.strokeStyle = '#e8913a'; c.lineWidth = 5; c.lineCap = 'round';
    c.beginPath(); c.arc(cx - 20, cy - 4, 12, Math.PI * 0.4, Math.PI * 1.5); c.stroke();
  }
  barrel(c, 52, 436, 1.05); crate(c, 88, 428, 1);
}

/* ---------------- Level 3: Mountain Village ---------------- */
function village(c, alt, t) {
  sky(c, '#7ec8e3', '#bfe6f2', '#fdf3d8');
  circ(c, 84, 70, 30, '#ffd65c'); circ(c, 84, 70, 23, '#ffe89a');
  cloud(c, 240, 58, 0.9, 'rgba(255,255,255,0.95)');
  cloud(c, 470, 92, 0.7, 'rgba(255,255,255,0.9)');
  // kite (difference 7: kite colour)
  const kx = 384 + Math.sin(t * 0.9) * 6, ky = 84 + Math.cos(t * 1.1) * 5;
  poly(c, [[kx, ky - 26], [kx + 20, ky], [kx, ky + 30], [kx - 20, ky]], alt ? '#8e44ad' : '#e74c3c');
  poly(c, [[kx, ky - 26], [kx + 20, ky], [kx, ky]], alt ? '#bb8fce' : '#f1948a');
  c.strokeStyle = 'rgba(60,60,80,0.6)'; c.lineWidth = 1.6;
  c.beginPath(); c.moveTo(kx, ky + 30);
  c.quadraticCurveTo(kx - 30, ky + 90, kx - 74, ky + 168); c.stroke();
  for (let i = 1; i <= 3; i++) {
    const bx = kx - i * 9, by = ky + 30 + i * 20;
    poly(c, [[bx, by], [bx - 10, by - 5], [bx - 10, by + 6]], '#f7d154');
    poly(c, [[bx, by], [bx + 10, by - 5], [bx + 10, by + 6]], '#2ecc71');
  }
  // peaks (difference 1: snow cap melts away)
  poly(c, [[-20, 300], [150, 96], [320, 300]], '#5b7fa6');
  if (!alt) poly(c, [[112, 142], [150, 96], [188, 142], [168, 132], [150, 148], [132, 132]], '#ffffff');
  poly(c, [[240, 300], [420, 130], [610, 300]], '#6d90b8');
  poly(c, [[386, 164], [420, 130], [454, 164], [436, 154], [420, 168], [404, 154]], '#ffffff');
  poly(c, [[120, 300], [300, 186], [480, 300]], '#4a7a5e');
  // meadow
  const g = c.createLinearGradient(0, 296, 0, PANEL_H);
  g.addColorStop(0, '#69b06a'); g.addColorStop(1, '#3f7d44');
  c.fillStyle = g; c.fillRect(0, 296, PANEL_W, PANEL_H - 296);
  const r = rng(23);
  for (let i = 0; i < 70; i++) {
    const x = r() * PANEL_W, y = 306 + r() * 156;
    circ(c, x, y, 2.2, ['#fdf6e9', '#f7d154', '#e86a92'][i % 3]);
  }
  // stream + bridge (difference 4: bridge lantern unlit)
  c.fillStyle = '#5dade2';
  c.beginPath();
  c.moveTo(196, PANEL_H); c.quadraticCurveTo(250, 386, 238, 316);
  c.lineTo(306, 316); c.quadraticCurveTo(318, 392, 376, PANEL_H);
  c.closePath(); c.fill();
  c.strokeStyle = 'rgba(255,255,255,0.55)'; c.lineWidth = 2.4;
  for (let i = 0; i < 6; i++) {
    c.beginPath(); c.moveTo(246 + i * 6, 336 + i * 22);
    c.lineTo(282 + i * 8, 336 + i * 22); c.stroke();
  }
  c.strokeStyle = '#8a5a2b'; c.lineWidth = 9; c.lineCap = 'round';
  c.beginPath(); c.arc(272, 392, 74, Math.PI * 1.08, Math.PI * 1.92); c.stroke();
  c.strokeStyle = '#6e4a26'; c.lineWidth = 4;
  c.beginPath(); c.arc(272, 392, 88, Math.PI * 1.1, Math.PI * 1.9); c.stroke();
  for (let i = 0; i <= 6; i++) {
    const a = Math.PI * (1.1 + (i / 6) * 0.8);
    line(c, 272 + Math.cos(a) * 74, 392 + Math.sin(a) * 74,
      272 + Math.cos(a) * 88, 392 + Math.sin(a) * 88, '#6e4a26', 4);
  }
  line(c, 272, 306, 272, 276, '#4a3320', 4);
  lantern(c, 272, 330, '#f39c4a', !alt, 0.95);
  // left cottage (difference 6: round window -> square)
  rr(c, 44, 300, 118, 88, 4); c.fillStyle = '#fdf6e9'; c.fill();
  poly(c, [[32, 304], [174, 304], [103, 252]], '#a44a3a');
  rr(c, 92, 340, 26, 48, 3); c.fillStyle = '#6e4a26'; c.fill();
  circ(c, 112, 366, 3, '#ffd65c');
  if (!alt) {
    circ(c, 66, 330, 13, '#ffd65c');
    c.strokeStyle = '#6e4a26'; c.lineWidth = 3;
    c.beginPath(); c.arc(66, 330, 13, 0, Math.PI * 2); c.stroke();
    line(c, 53, 330, 79, 330, '#6e4a26', 2.4); line(c, 66, 317, 66, 343, '#6e4a26', 2.4);
  } else {
    rr(c, 53, 317, 26, 26, 3); c.fillStyle = '#ffd65c'; c.fill();
    c.strokeStyle = '#6e4a26'; c.lineWidth = 3; c.stroke();
    line(c, 66, 317, 66, 343, '#6e4a26', 2.4);
  }
  rr(c, 130, 322, 20, 22, 3); c.fillStyle = '#aed6f1'; c.fill();
  c.strokeStyle = '#6e4a26'; c.lineWidth = 2.4; c.stroke();
  // right cottage (difference 3: chimney smoke)
  rr(c, 404, 292, 112, 84, 4); c.fillStyle = '#f6ead2'; c.fill();
  poly(c, [[392, 296], [528, 296], [460, 244]], '#7d4a63');
  rr(c, 484, 252, 18, 34, 2); c.fillStyle = '#9c6b3f'; c.fill();
  if (!alt) {
    for (let i = 0; i < 4; i++) {
      const yy = 238 - i * 20 - ((t * 9 + i * 7) % 9);
      circ(c, 493 + Math.sin(i * 1.7 + t) * 5 + i * 4, yy, 8 + i * 3.4, 'rgba(255,255,255,0.85)');
    }
  }
  rr(c, 446, 332, 26, 44, 3); c.fillStyle = '#5d3d22'; c.fill();
  rr(c, 416, 314, 20, 22, 3); c.fillStyle = '#ffd65c'; c.fill();
  c.strokeStyle = '#6e4a26'; c.lineWidth = 2.4; c.stroke();
  rr(c, 486, 314, 20, 22, 3); c.fillStyle = '#ffd65c'; c.fill(); c.stroke();
  // pines (difference 2: the tall pine shrinks)
  pine(c, 196, 348, 1.05);
  pine(c, 356, 340, 0.9);
  pine(c, 548, 392, alt ? 0.72 : 1.25);
  pine(c, 30, 430, 0.85);
  // fence + path
  for (let i = 0; i < 5; i++) {
    rr(c, 150 + i * 24, 398, 6, 30, 2); c.fillStyle = '#8a5a2b'; c.fill();
  }
  line(c, 146, 408, 262, 408, '#8a5a2b', 4);
  poly(c, [[96, 388], [122, 388], [150, PANEL_H], [60, PANEL_H]], '#e8d9b0');
  // goat (difference 5: goat gone)
  if (!alt) {
    const gx = 438, gy = 424;
    c.beginPath(); c.ellipse(gx, gy, 24, 14, 0, 0, Math.PI * 2);
    c.fillStyle = '#f4f1ea'; c.fill();
    circ(c, gx + 26, gy - 12, 10, '#f4f1ea');
    c.strokeStyle = '#b8a88a'; c.lineWidth = 3.4; c.lineCap = 'round';
    c.beginPath(); c.arc(gx + 22, gy - 22, 8, Math.PI * 0.9, Math.PI * 1.9); c.stroke();
    circ(c, gx + 29, gy - 13, 2, '#22303f');
    poly(c, [[gx + 24, gy - 4], [gx + 30, gy - 4], [gx + 27, gy + 8]], '#e5ddca');
    for (const dx of [-16, -7, 10, 18]) line(c, gx + dx, gy + 10, gx + dx, gy + 28, '#e5ddca', 5);
    line(c, gx - 23, gy - 6, gx - 32, gy - 18, '#f4f1ea', 5);
  }
  person(c, 178, 420, '#c0392b', 1);
  barrel(c, 516, 430, 0.95); crate(c, 540, 420, 0.9);
  gull(c, 150, 120, 0.9); gull(c, 520, 150, 0.75);
}

export const LEVELS = [
  {
    name: 'Harbor Dawn', paint: harbor, time: 180,
    diffs: [
      { x: 468, y: 84, r: 52, label: 'the sun lost its rays' },
      { x: 255, y: 186, r: 34, label: 'the mast flag changed colour' },
      { x: 272, y: 267, r: 40, label: 'the sail band changed colour' },
      { x: 556, y: 282, r: 40, label: 'the pier lantern went dark' },
      { x: 322, y: 88, r: 38, label: 'a gull flew away' },
      { x: 50, y: 301, r: 34, label: 'the house window went dark' },
      { x: 392, y: 402, r: 44, label: 'the jumping fish vanished' },
    ],
  },
  {
    name: 'Night Market', paint: market, time: 180,
    diffs: [
      { x: 498, y: 72, r: 46, label: 'the crescent moon filled in' },
      { x: 229, y: 146, r: 40, label: 'one string lantern turned green' },
      { x: 114, y: 241, r: 62, label: 'the awning stripes changed colour' },
      { x: 462, y: 396, r: 42, label: 'the cat slipped away' },
      { x: 326, y: 250, r: 46, label: 'the sign lost its star' },
      { x: 484, y: 196, r: 78, label: 'the umbrella changed colour' },
      { x: 249, y: 416, r: 42, label: 'oranges went missing' },
    ],
  },
  {
    name: 'Mountain Village', paint: village, time: 180,
    diffs: [
      { x: 150, y: 122, r: 48, label: 'the snow cap melted' },
      { x: 548, y: 340, r: 56, label: 'the tall pine shrank' },
      { x: 500, y: 206, r: 52, label: 'the chimney smoke stopped' },
      { x: 272, y: 330, r: 42, label: 'the bridge lantern went dark' },
      { x: 440, y: 420, r: 48, label: 'the goat wandered off' },
      { x: 66, y: 330, r: 34, label: 'the round window squared up' },
      { x: 384, y: 84, r: 46, label: 'the kite changed colour' },
    ],
  },
];
