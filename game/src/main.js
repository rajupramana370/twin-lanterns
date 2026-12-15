// Twin Lanterns — a spot-the-difference game in three hand-drawn scenes.
// Two near-identical pictures sit side by side; click a difference in either
// one (or steer the lantern cursor with the arrow keys and press Enter).
// Seven differences per scene, three minutes on the clock, a wrong guess
// costs five seconds, and H spends score on a hint that rings the region.

import { LEVELS, PANEL_W, PANEL_H } from './scenes.js';

const W = 1280, H = 720;
const LEFT = { x: 34, y: 140 };
const RIGHT = { x: W - 34 - PANEL_W, y: 140 };
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');

const state = {
  mode: 'title', // title | play | clear | over | win
  level: 0,
  found: new Set(),
  score: 0,
  mistakes: 0,
  hints: 0,
  timeLeft: LEVELS[0].time,
  cursor: { x: W / 2, y: 360 },
  keys: new Set(),
  flash: null,      // {x, y, ok, until}
  hintRing: null,   // {diff, until}
  banner: '',
  bannerUntil: 0,
  startedAt: performance.now(),
};

function announce(text) { status.textContent = text; }
function level() { return LEVELS[state.level]; }
function remaining() { return level().diffs.length - state.found.size; }

function startLevel(i) {
  state.level = i;
  state.found = new Set();
  state.timeLeft = level().time;
  state.hintRing = null;
  state.flash = null;
  state.mode = 'play';
  announce(`${level().name}. Find ${level().diffs.length} differences.`);
}
function startGame() {
  state.score = 0; state.mistakes = 0; state.hints = 0;
  startLevel(0);
}

/* ---------- sound: tiny WebAudio chimes, no assets ---------- */
let audio = null;
function tone(freq, dur, type = 'sine', gain = 0.12, when = 0) {
  try {
    audio ??= new (window.AudioContext || window.webkitAudioContext)();
    const t0 = audio.currentTime + when;
    const osc = audio.createOscillator(), g = audio.createGain();
    osc.type = type; osc.frequency.value = freq;
    g.gain.setValueAtTime(gain, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(g).connect(audio.destination);
    osc.start(t0); osc.stop(t0 + dur);
  } catch { /* silent is fine */ }
}
const sfx = {
  found() { tone(880, 0.16); tone(1318, 0.22, 'sine', 0.1, 0.09); },
  wrong() { tone(196, 0.2, 'triangle', 0.14); },
  hint() { tone(1174, 0.14); tone(1568, 0.18, 'sine', 0.08, 0.1); },
  clear() { [659, 880, 1108, 1318].forEach((f, i) => tone(f, 0.24, 'sine', 0.11, i * 0.11)); },
  over() { [392, 330, 262].forEach((f, i) => tone(f, 0.3, 'triangle', 0.12, i * 0.16)); },
};

/* ---------- guessing ---------- */
function panelAt(x, y) {
  for (const [name, p] of [['left', LEFT], ['right', RIGHT]]) {
    if (x >= p.x && x < p.x + PANEL_W && y >= p.y && y < p.y + PANEL_H) {
      return { name, lx: x - p.x, ly: y - p.y };
    }
  }
  return null;
}
function guess(x, y) {
  if (state.mode !== 'play') return;
  const hit = panelAt(x, y);
  if (!hit) return;
  const now = performance.now();
  let best = -1, bestD = Infinity;
  level().diffs.forEach((d, i) => {
    if (state.found.has(i)) return;
    const dist = Math.hypot(d.x - hit.lx, d.y - hit.ly);
    if (dist < d.r && dist < bestD) { best = i; bestD = dist; }
  });
  if (best >= 0) {
    state.found.add(best);
    const gained = 100 + Math.round(state.timeLeft / 6);
    state.score += gained;
    state.flash = { x, y, ok: true, until: now + 650 };
    state.banner = `Found: ${level().diffs[best].label}  (+${gained})`;
    state.bannerUntil = now + 2200;
    sfx.found();
    announce(`${state.banner}. ${remaining()} to go.`);
    if (remaining() === 0) {
      const bonus = Math.round(state.timeLeft) * 2;
      state.score += bonus;
      state.mode = state.level === LEVELS.length - 1 ? 'win' : 'clear';
      sfx.clear();
      announce(state.mode === 'win'
        ? `You win with ${state.score} points.`
        : `${level().name} clear. Time bonus ${bonus}. Press Enter for the next scene.`);
    }
  } else {
    state.mistakes++;
    state.timeLeft = Math.max(0, state.timeLeft - 5);
    state.score = Math.max(0, state.score - 25);
    state.flash = { x, y, ok: false, until: now + 650 };
    state.banner = 'Not a difference — five seconds gone.';
    state.bannerUntil = now + 1600;
    sfx.wrong();
    announce(state.banner);
  }
}
function hint() {
  if (state.mode !== 'play' || remaining() === 0) return;
  const open = level().diffs.map((d, i) => i).filter((i) => !state.found.has(i));
  const pick = open[Math.floor(Math.random() * open.length)];
  state.hintRing = { diff: level().diffs[pick], until: performance.now() + 2600 };
  state.hints++;
  state.score = Math.max(0, state.score - 60);
  sfx.hint();
  announce('A hint rings one difference for a moment.');
}

/* ---------- input ---------- */
function toGame(ev) {
  const r = canvas.getBoundingClientRect();
  const scale = Math.min(r.width / W, r.height / H);
  const ox = (r.width - W * scale) / 2, oy = (r.height - H * scale) / 2;
  return { x: (ev.clientX - r.left - ox) / scale, y: (ev.clientY - r.top - oy) / scale };
}
canvas.addEventListener('pointerdown', (ev) => {
  const p = toGame(ev);
  state.cursor = p;
  if (state.mode === 'title' || state.mode === 'over' || state.mode === 'win') startGame();
  else if (state.mode === 'clear') startLevel(state.level + 1);
  else guess(p.x, p.y);
});
canvas.addEventListener('pointermove', (ev) => { state.cursor = toGame(ev); });
addEventListener('keydown', (ev) => {
  const k = ev.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) ev.preventDefault();
  state.keys.add(k);
  if (k === 'enter' || k === ' ') {
    if (state.mode === 'title' || state.mode === 'over' || state.mode === 'win') startGame();
    else if (state.mode === 'clear') startLevel(state.level + 1);
    else guess(state.cursor.x, state.cursor.y);
  }
  if (k === 'h') hint();
  if (k === 'r' && state.mode === 'play') startLevel(state.level);
});
addEventListener('keyup', (ev) => state.keys.delete(ev.key.toLowerCase()));

/* ---------- drawing ---------- */
function fit() {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  canvas.width = innerWidth * dpr;
  canvas.height = innerHeight * dpr;
}
addEventListener('resize', fit);
fit();

function panelFrame(p, label) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 22; ctx.shadowOffsetY = 8;
  ctx.fillStyle = '#1b2338';
  ctx.beginPath(); ctx.roundRect(p.x - 7, p.y - 7, PANEL_W + 14, PANEL_H + 14, 14); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = '#e8b45a'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.roundRect(p.x - 7, p.y - 7, PANEL_W + 14, PANEL_H + 14, 14); ctx.stroke();
  ctx.fillStyle = '#f7d154';
  ctx.font = '700 17px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, p.x + PANEL_W / 2, p.y - 16);
}
function drawPanel(p, alt, t) {
  ctx.save();
  ctx.beginPath(); ctx.roundRect(p.x, p.y, PANEL_W, PANEL_H, 8); ctx.clip();
  ctx.translate(p.x, p.y);
  level().paint(ctx, alt, t);
  ctx.restore();
}
function marker(x, y, t, color = '#2ecc71') {
  const pulse = 1 + Math.sin(t * 4) * 0.05;
  ctx.save();
  ctx.strokeStyle = color; ctx.lineWidth = 4;
  ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 6;
  ctx.beginPath(); ctx.arc(x, y, 30 * pulse, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.arc(x, y, 35 * pulse, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
}
function hud(t) {
  ctx.textAlign = 'left';
  ctx.fillStyle = '#fdf6e9';
  ctx.font = '700 34px Georgia, serif';
  ctx.fillText('Twin Lanterns', 34, 52);
  ctx.font = '400 17px Georgia, serif';
  ctx.fillStyle = '#c9d4ea';
  ctx.fillText(`Scene ${state.level + 1} of ${LEVELS.length} — ${level().name}`, 36, 80);
  // remaining counter, centre stage
  const rem = remaining();
  ctx.textAlign = 'center';
  ctx.fillStyle = rem ? '#f7d154' : '#2ecc71';
  ctx.font = '700 46px Georgia, serif';
  ctx.fillText(rem ? `${rem} to find` : 'All found!', W / 2, 58);
  // progress lanterns
  level().diffs.forEach((d, i) => {
    const x = W / 2 + (i - (level().diffs.length - 1) / 2) * 34, y = 84;
    ctx.beginPath(); ctx.ellipse(x, y, 9, 12, 0, 0, Math.PI * 2);
    ctx.fillStyle = state.found.has(i) ? '#f7d154' : 'rgba(160,175,205,0.35)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(20,16,40,0.7)'; ctx.lineWidth = 1.4; ctx.stroke();
  });
  // clock + score, right
  const secs = Math.max(0, Math.ceil(state.timeLeft));
  ctx.textAlign = 'right';
  ctx.fillStyle = secs <= 20 && state.mode === 'play' ? '#e74c3c' : '#fdf6e9';
  ctx.font = '700 36px Georgia, serif';
  ctx.fillText(`${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`, W - 34, 54);
  ctx.font = '400 17px Georgia, serif';
  ctx.fillStyle = '#c9d4ea';
  ctx.fillText(`Score ${state.score}   ·   Mistakes ${state.mistakes}   ·   Hints ${state.hints}`, W - 36, 82);
  // time bar
  const frac = Math.max(0, state.timeLeft / level().time);
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.beginPath(); ctx.roundRect(34, 96, W - 68, 8, 4); ctx.fill();
  ctx.fillStyle = frac < 0.12 ? '#e74c3c' : '#e8b45a';
  ctx.beginPath(); ctx.roundRect(34, 96, (W - 68) * frac, 8, 4); ctx.fill();
  // footer help + banner
  ctx.textAlign = 'center';
  ctx.font = '400 16.5px Georgia, serif';
  ctx.fillStyle = '#9fb0d0';
  ctx.fillText('Click a difference in either picture · Arrow keys + Enter also work · H = hint (−60) · R = restart scene · Wrong guess −5s', W / 2, H - 22);
  if (performance.now() < state.bannerUntil) {
    ctx.font = '700 21px Georgia, serif';
    ctx.fillStyle = '#fdf6e9';
    ctx.shadowColor = 'rgba(0,0,0,0.7)'; ctx.shadowBlur = 8;
    ctx.fillText(state.banner, W / 2, H - 54);
    ctx.shadowBlur = 0;
  }
}
function overlay(title, lines) {
  ctx.fillStyle = 'rgba(10,14,28,0.72)';
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f7d154';
  ctx.font = '700 64px Georgia, serif';
  ctx.fillText(title, W / 2, 268);
  ctx.fillStyle = '#fdf6e9';
  ctx.font = '400 23px Georgia, serif';
  lines.forEach((s, i) => ctx.fillText(s, W / 2, 330 + i * 38));
}
function draw(now) {
  const t = (now - state.startedAt) / 1000;
  const scale = Math.min(canvas.width / W, canvas.height / H);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#0d1220';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale, 0, 0, scale,
    (canvas.width - W * scale) / 2, (canvas.height - H * scale) / 2);
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#16203c'); bg.addColorStop(1, '#0d1220');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

  panelFrame(LEFT, 'THE ORIGINAL');
  panelFrame(RIGHT, 'THE TWIN');
  drawPanel(LEFT, false, t);
  drawPanel(RIGHT, true, t);

  // found markers on both pictures
  for (const i of state.found) {
    const d = level().diffs[i];
    marker(LEFT.x + d.x, LEFT.y + d.y, t);
    marker(RIGHT.x + d.x, RIGHT.y + d.y, t);
  }
  // hint ring on the twin only
  if (state.hintRing && now < state.hintRing.until) {
    const d = state.hintRing.diff;
    const left = (state.hintRing.until - now) / 2600;
    marker(RIGHT.x + d.x, RIGHT.y + d.y, t * 2.2, `rgba(247,209,84,${0.35 + left * 0.65})`);
  }
  // click flash
  if (state.flash && now < state.flash.until) {
    const { x, y, ok } = state.flash;
    ctx.strokeStyle = ok ? '#2ecc71' : '#e74c3c';
    ctx.lineWidth = 4; ctx.lineCap = 'round';
    if (ok) {
      ctx.beginPath();
      ctx.moveTo(x - 13, y); ctx.lineTo(x - 4, y + 10); ctx.lineTo(x + 15, y - 12);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(x - 11, y - 11); ctx.lineTo(x + 11, y + 11);
      ctx.moveTo(x + 11, y - 11); ctx.lineTo(x - 11, y + 11);
      ctx.stroke();
    }
  }
  hud(t);

  // lantern cursor
  if (state.mode === 'play') {
    const { x, y } = state.cursor;
    ctx.strokeStyle = 'rgba(247,209,84,0.95)'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.arc(x, y, 15, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - 22, y); ctx.lineTo(x - 8, y);
    ctx.moveTo(x + 8, y); ctx.lineTo(x + 22, y);
    ctx.moveTo(x, y - 22); ctx.lineTo(x, y - 8);
    ctx.moveTo(x, y + 8); ctx.lineTo(x, y + 22);
    ctx.stroke();
    ctx.fillStyle = '#f7d154';
    ctx.beginPath(); ctx.arc(x, y, 2.6, 0, Math.PI * 2); ctx.fill();
  }

  if (state.mode === 'title') {
    overlay('Twin Lanterns', [
      'Two pictures, seven quiet differences in each.',
      'Harbor Dawn · Night Market · Mountain Village',
      'Three minutes a scene. A wrong guess costs five seconds.',
      '',
      'Click, or press Enter, to light the lanterns.',
    ]);
  } else if (state.mode === 'clear') {
    overlay(`${level().name} — clear!`, [
      `Score ${state.score} · Mistakes ${state.mistakes} · Hints ${state.hints}`,
      `Next: ${LEVELS[state.level + 1].name}`,
      '',
      'Click, or press Enter, to continue.',
    ]);
  } else if (state.mode === 'over') {
    overlay('The lanterns dim…', [
      `Time ran out in ${level().name} with ${remaining()} still hidden.`,
      `Score ${state.score}`,
      '',
      'Click, or press Enter, to try again.',
    ]);
  } else if (state.mode === 'win') {
    overlay('Every difference found!', [
      `Final score ${state.score} · Mistakes ${state.mistakes} · Hints ${state.hints}`,
      'Harbor, market and village all match again.',
      '',
      'Click, or press Enter, to play again.',
    ]);
  }
}

/* ---------- loop ---------- */
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (state.mode === 'play' && !shot) {
    state.timeLeft -= dt;
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      state.mode = 'over';
      sfx.over();
      announce(`Time ran out with ${remaining()} differences still hidden.`);
    }
    const speed = 460 * dt;
    if (state.keys.has('arrowleft')) state.cursor.x -= speed;
    if (state.keys.has('arrowright')) state.cursor.x += speed;
    if (state.keys.has('arrowup')) state.cursor.y -= speed;
    if (state.keys.has('arrowdown')) state.cursor.y += speed;
    state.cursor.x = Math.max(0, Math.min(W, state.cursor.x));
    state.cursor.y = Math.max(0, Math.min(H, state.cursor.y));
  }
  draw(now);
  requestAnimationFrame(frame);
}

/* ---------- screenshot poses (real renders of this same code) ---------- */
if (shot === 'play') {
  startGame();
  state.found = new Set([0, 2, 5]);
  state.score = 412; state.timeLeft = 121;
  state.banner = 'Found: the sail band changed colour  (+130)';
  state.bannerUntil = performance.now() + 60000;
  state.cursor = { x: RIGHT.x + 392, y: RIGHT.y + 402 };
} else if (shot === 'market') {
  startGame(); startLevel(1);
  state.found = new Set([0, 4]);
  state.score = 768; state.timeLeft = 96; state.mistakes = 1;
  state.banner = 'Found: the sign lost its star  (+116)';
  state.bannerUntil = performance.now() + 60000;
  state.cursor = { x: LEFT.x + 462, y: LEFT.y + 396 };
} else if (shot === 'village') {
  startGame(); startLevel(2);
  state.found = new Set([0, 2, 5, 6]);
  state.score = 1490; state.timeLeft = 74; state.hints = 1;
  state.banner = 'Found: the snow cap melted  (+112)';
  state.bannerUntil = performance.now() + 60000;
  state.cursor = { x: RIGHT.x + 440, y: RIGHT.y + 420 };
} else if (shot === 'win') {
  startGame(); startLevel(2);
  state.found = new Set([0, 1, 2, 3, 4, 5, 6]);
  state.score = 2214; state.timeLeft = 58; state.mistakes = 2; state.hints = 1;
  state.mode = 'win';
}
requestAnimationFrame(frame);
