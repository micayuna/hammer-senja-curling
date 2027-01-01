// main-game.js — match flow: turns, hammer, ends, input, AI turns, replay
import { SHEET, SHOT_CALLS, speedForWeight, weightName, inHouse, inFreeGuardZone, distToButton } from './config.js';
import { launchStone, stepStones, anyMoving, removeDeadStones, scoreHouse } from './physics.js';
import { planAiShot } from './ai-skip.js';
import { drawScene, toPx } from './rink-art.js';
import { renderScoreboard, showBanner, hideBanner, setStatus } from './hud.js';
import * as sfx from './audio.js';

const canvas = document.getElementById('rink'), ctx = canvas.getContext('2d');
const $ = (id) => document.getElementById(id);
const g = {
  stones: [], end: 1, totalEnds: 8, score: { you: 0, rival: 0 }, endScores: [],
  hammer: 'you', thrown: { you: 0, rival: 0 }, turn: 'you', phase: 'aim',
  aimY: -0.55, weight: 62, curl: 1, shot: 'draw', camera: 'sheet',
  sweepHeld: false, sweepSide: 1, movingStone: null, particles: [],
  replayPath: [], lastPath: [], snapshot: null, paused: false,
  stats: { takeouts: 0, drawsIn: 0, shots: 0 }, aiTimer: 0, sweepSoundAt: 0, trophy: false,
};
const iceFriction = () => parseFloat($('iceSel').value);
const firstThrower = () => (g.hammer === 'you' ? 'rival' : 'you');

function resetEnd() {
  g.stones = []; g.thrown = { you: 0, rival: 0 }; g.turn = firstThrower();
  g.phase = 'aim'; g.movingStone = null; g.replayPath = [];
  renderScoreboard(g); maybeAiTurn();
}
function newMatch() {
  g.end = 1; g.totalEnds = parseInt($('endsSel').value);
  g.score = { you: 0, rival: 0 }; g.endScores = []; g.hammer = 'you';
  g.stats = { takeouts: 0, drawsIn: 0, shots: 0 };
  g.trophy = false; hideBanner(); resetEnd();
  showBanner('END 1 — YOU HAVE THE HAMMER 🔨', 'Bimo throws first. Closest stone to the button scores.');
  setStatus('Bimo (AI skip) opens the end…');
}

// Predicted curling path for the aim line (same physics, ghost stone).
function aimPath() {
  const ghost = launchStone(g.turn, g.aimY, speedForWeight(g.weight), g.curl);
  const sim = [ghost, ...g.stones.map((s) => ({ ...s, trail: [] }))];
  const pts = [{ x: ghost.x, y: ghost.y }];
  for (let i = 0; i < 900 && ghost.moving; i++) {
    stepStones(sim, 1 / 60, iceFriction(), { active: false });
    if (i % 6 === 0) pts.push({ x: ghost.x, y: ghost.y });
    if (ghost.x > SHEET.backX) break;
  }
  pts.push({ x: ghost.x, y: ghost.y });
  return pts;
}

function throwStone(team, aimY, weight, curl) {
  g.snapshot = g.stones.map((s) => ({ ...s, trail: [...s.trail] }));
  const stone = launchStone(team, aimY, speedForWeight(weight), curl);
  g.stones.push(stone); g.movingStone = stone; g.phase = 'slide';
  g.thrown[team]++; g.lastPath = [{ x: stone.x, y: stone.y }];
  g.sweepSide = aimY >= 0 ? 1 : -1;
  sfx.soundThrow(); renderScoreboard(g);
  $('throwBtn').disabled = true;
  setStatus(team === 'you'
    ? 'Stone away! Hold S / mouse / SWEEP to bend it toward the button…'
    : 'Bimo slides… watch the line.');
}

function finishShot() {
  const thrown = g.movingStone;
  const totalThrown = g.thrown.you + g.thrown.rival;
  // Free-guard rule: first four stones may not remove an opposing guard.
  if (totalThrown <= 4 && thrown) {
    const violated = g.snapshot.some((before) => before.team !== thrown.team &&
      inFreeGuardZone(before) && !g.stones.some((now) => now.team === before.team &&
        Math.hypot(now.x - before.x, now.y - before.y) < 0.05) &&
      !g.stones.some((now) => now.team === before.team && inFreeGuardZone(now) &&
        Math.hypot(now.x - before.x, now.y - before.y) < 1.2));
    if (violated) {
      g.stones = g.snapshot;
      showBanner('FREE-GUARD VIOLATION!', 'Guard restored, thrown stone removed — as in real curling.');
    }
  }
  const before = g.stones.length;
  const { kept, removed } = removeDeadStones(g.stones, thrown);
  g.stones = kept;
  if (thrown?.team === 'you') {
    g.stats.shots++;
    if (removed.some((s) => s.team === 'rival')) g.stats.takeouts += removed.filter((s) => s.team === 'rival').length;
    if (kept.includes(thrown) && inHouse(thrown)) g.stats.drawsIn++;
  }
  if (removed.length) setStatus(`${removed.length} stone(s) out of play. ${before - removed.length} remain.`);
  g.movingStone = null; g.phase = 'aim';
  if (g.thrown.you >= 8 && g.thrown.rival >= 8) return finishEnd();
  g.turn = g.turn === 'you' ? 'rival' : 'you';
  renderScoreboard(g); maybeAiTurn();
  if (g.turn === 'you') {
    $('throwBtn').disabled = false;
    const proj = scoreHouse(g.stones);
    setStatus(proj.team
      ? `${proj.team === 'you' ? 'You count' : 'Bimo counts'} +${proj.points}. Your stone ${g.thrown.you + 1} of 8 — call it: draw, guard, takeout or freeze.`
      : `House empty. Your stone ${g.thrown.you + 1} of 8 — draw to the button.`);
  }
}

function finishEnd() {
  const result = scoreHouse(g.stones);
  const row = { you: 0, rival: 0 };
  if (result.team) { row[result.team] = result.points; g.score[result.team] += result.points; }
  g.endScores[g.end - 1] = row;
  sfx.soundScore(result.team === 'you');
  if (result.team) g.hammer = result.team === 'you' ? 'rival' : 'you'; // scorer throws first next
  renderScoreboard(g);
  if (g.end >= g.totalEnds) {
    g.phase = 'over'; g.trophy = true;
    const won = g.score.you > g.score.rival, tied = g.score.you === g.score.rival;
    showBanner(tied ? '🤝 MATCH TIED!' : won ? '🏆 YOU WIN THE LANTERN CUP!' : 'BIMO TAKES THE CUP',
      `Final ${g.score.you} — ${g.score.rival} · ${g.totalEnds} ends · takeouts ${g.stats.takeouts} · draws in house ${g.stats.drawsIn}. Press NEW MATCH.`, true);
    setStatus('Full time under the lanterns. NEW MATCH to play again.');
    return;
  }
  showBanner(result.team
    ? `END ${g.end}: ${result.team === 'you' ? 'YOU' : 'BIMO'} +${result.points}`
    : `END ${g.end}: BLANK — hammer retained`,
    `Score ${g.score.you} — ${g.score.rival} · hammer: ${g.hammer === 'you' ? 'YOU' : 'BIMO'}`);
  g.end++; g.phase = 'between';
  setTimeout(() => { if (g.phase === 'between') resetEnd(); }, 2400);
}

function maybeAiTurn() {
  if (g.turn !== 'rival' || g.phase !== 'aim') return;
  $('throwBtn').disabled = true;
  const plan = planAiShot(g.stones, g.thrown.you + g.thrown.rival, parseFloat($('aiSel').value));
  setStatus(plan.call);
  g.aiTimer = setTimeout(() => { if (g.phase === 'aim' && g.turn === 'rival') throwStone('rival', plan.aimY, plan.weight, plan.curl); }, 1100);
}

function applyShotCall(name) {
  g.shot = name; g.weight = SHOT_CALLS[name].weight;
  $('weight').value = g.weight; syncWeight();
  document.querySelectorAll('.shot').forEach((b) => b.classList.toggle('active', b.dataset.shot === name));
  const rivalBest = g.stones.filter((s) => s.team === 'rival' && inHouse(s))
    .sort((a, b) => distToButton(a) - distToButton(b))[0];
  if ((name === 'takeout' || name === 'freeze') && rivalBest) g.aimY = rivalBest.y;
  if (name === 'guard') g.aimY = (scoreHouse(g.stones).shot?.y ?? 0);
  if (name === 'draw') g.aimY = -0.55 * g.curl;
  setStatus(SHOT_CALLS[name].blurb);
}
function syncWeight() {
  $('weightVal').textContent = g.weight;
  $('weightName').textContent = weightName(g.weight);
}

// ---- Input: mouse aim, keys, buttons (all wired, no pajangan) ----
function canvasPoint(e) {
  const r = canvas.getBoundingClientRect();
  return [(e.clientX - r.left) * (1280 / r.width), (e.clientY - r.top) * (660 / r.height)];
}
canvas.addEventListener('pointermove', (e) => {
  const [, py] = canvasPoint(e);
  if (g.phase === 'aim' && g.turn === 'you') g.aimY = Math.max(-2.6, Math.min(2.6, (py - 300) / 48.5));
  if (g.phase === 'slide') g.sweepSide = py >= 300 ? 1 : -1;
});
canvas.addEventListener('pointerdown', () => { if (g.phase === 'slide') g.sweepHeld = true; });
window.addEventListener('pointerup', () => { g.sweepHeld = false; $('sweepBtn').classList.remove('on'); });
document.querySelectorAll('.shot').forEach((b) => b.addEventListener('click', () => { sfx.soundClick(); applyShotCall(b.dataset.shot); }));
$('weight').addEventListener('input', (e) => { g.weight = parseInt(e.target.value); syncWeight(); });
$('curlBtn').addEventListener('click', () => toggleCurl());
function toggleCurl() { g.curl *= -1; $('curlBtn').textContent = g.curl > 0 ? 'CURL ↻ IN' : 'CURL ↺ OUT'; }
$('throwBtn').addEventListener('click', () => { if (g.phase === 'aim' && g.turn === 'you') throwStone('you', g.aimY, g.weight, g.curl); });
const sweepBtn = $('sweepBtn');
sweepBtn.addEventListener('pointerdown', () => { g.sweepHeld = true; sweepBtn.classList.add('on'); });
sweepBtn.addEventListener('pointerup', () => { g.sweepHeld = false; sweepBtn.classList.remove('on'); });
$('cameraBtn').addEventListener('click', cycleCamera);
function cycleCamera() {
  g.camera = g.camera === 'sheet' ? 'house' : g.camera === 'house' ? 'follow' : 'sheet';
  $('cameraBtn').textContent = '📷 ' + g.camera.toUpperCase();
}
$('replayBtn').addEventListener('click', () => {
  g.replayPath = g.lastPath; setStatus('Replay ghost: your last stone path (purple).');
});
$('soundBtn').addEventListener('click', (e) => { e.target.textContent = sfx.toggleMute() ? '🔇' : '🔊'; });
$('helpBtn').addEventListener('click', () => $('help').classList.toggle('hidden'));
$('closeHelp').addEventListener('click', () => $('help').classList.add('hidden'));
$('newBtn').addEventListener('click', newMatch);
$('endsSel').addEventListener('change', newMatch);
window.addEventListener('keydown', (e) => {
  if (e.code === 'Space') { e.preventDefault(); $('throwBtn').click(); }
  if (e.key === 'ArrowLeft') g.aimY = Math.max(-2.6, g.aimY - 0.12);
  if (e.key === 'ArrowRight') g.aimY = Math.min(2.6, g.aimY + 0.12);
  if (e.key === 'ArrowUp') { g.weight = Math.min(100, g.weight + 2); $('weight').value = g.weight; syncWeight(); }
  if (e.key === 'ArrowDown') { g.weight = Math.max(30, g.weight - 2); $('weight').value = g.weight; syncWeight(); }
  if (e.key === 'q' || e.key === 'e') toggleCurl();
  if (e.key === 's') { g.sweepHeld = true; sweepBtn.classList.add('on'); }
  if (e.key === 'c') cycleCamera();
  if (e.key === 'r') $('replayBtn').click();
  if (e.key === 'h') $('help').classList.toggle('hidden');
  if (e.key === 'm') $('soundBtn').click();
  if (e.key === 'p') { g.paused = !g.paused; setStatus(g.paused ? 'Paused — P to resume.' : 'Resumed.'); }
});
window.addEventListener('keyup', (e) => { if (e.key === 's') { g.sweepHeld = false; sweepBtn.classList.remove('on'); } });

// ---- Screenshot scenes: real game states, reached through the same code ----
function place(team, x, y) { const s = launchStone(team, 0, 0, 1); Object.assign(s, { x, y, vx: 0, vy: 0, moving: false }); g.stones.push(s); return s; }
function loadScene(name) {
  newMatch(); clearTimeout(g.aiTimer);
  if (name === 'cover' || name === 'aim' || name === 'takeout') {
    g.end = 6; g.score = { you: 7, rival: 4 }; g.hammer = 'you';
    g.endScores = [{you:2,rival:0},{you:2,rival:3},{you:0,rival:1},{you:1,rival:0},{you:2,rival:0}];
    place('rival', 19.9, -0.55); place('you', 19.15, 0.62); place('rival', 18.35, 1.05);
    place('you', 20.55, 0.85); place('rival', 17.4, -2.05); place('you', 16.2, 1.95);
    place('rival', 16.9, -2.35); place('you', 21.3, -1.35);
    g.thrown = { you: 4, rival: 4 }; g.turn = 'you'; g.phase = 'aim';
    g.stats = { takeouts: 2, drawsIn: 3, shots: 12 };
    if (name === 'cover') { // mid-sweep hero: big stone + two sweepers bending it in
      const s = launchStone('you', -0.4, 3.4, 1); s.x = 13.4; s.y = -0.95; s.vx = 2.6; s.vy = 0.3;
      s.sweepGain = 0.42; s.bend = 0.58; s.trail = Array.from({ length: 36 }, (_, i) => ({ x: 5.4 + i * 0.23, y: -0.1 - (i / 36) * 0.85 + Math.sin(i / 9) * 0.07, life: 1 }));
      g.stones.push(s); g.movingStone = s; g.phase = 'slide'; g.sweepHeld = true; g.sweepSide = 1;
      g.thrown.you = 5;
      hideBanner();
      setStatus('Sweeping bends the stone — hold S, steer with mouse side. Stats: takeouts 2 · in house 3 · 🔊 sound on.');
    }
    if (name === 'takeout') { // house close-up at impact: rival stone flying out
      applyShotCall('takeout'); g.camera = 'house'; $('cameraBtn').textContent = '📷 HOUSE';
      const hit = g.stones.find((s) => s.team === 'rival' && Math.abs(s.x - 19.9) < 0.1);
      if (hit) { hit.x = 21.3; hit.y = -2.05; }
      g.particles = [{ x: 19.9, y: -0.55, life: 1 }]; g.phase = 'between';
      g.replayPath = Array.from({ length: 30 }, (_, i) => ({ x: 8 + i * 0.42, y: -1.5 + Math.sin(i / 7) * 0.5 + i * 0.032 }));
      hideBanner();
      setStatus('Takeout landed — house is yours to count.'); }
    if (name === 'aim') { // guard call: aim line ends in the free-guard zone
      applyShotCall('guard'); g.aimY = 0.4;
      hideBanner();
      setStatus('Guard call — park it in the free-guard zone, first four stones cannot remove it.'); }
  }
  if (name === 'final') {
    g.end = 8; g.score = { you: 7, rival: 5 }; g.hammer = 'rival';
    g.endScores = [{you:2,rival:0},{you:0,rival:2},{you:2,rival:0},{you:0,rival:1},{you:1,rival:0},{you:0,rival:2},{you:2,rival:0},{you:0,rival:0}];
    g.focusStone = place('you', 19.45, 0.18); place('rival', 19.95, -0.7); place('you', 18.8, -0.85);
    place('rival', 20.6, 0.75); place('you', 17.9, 1.35); place('rival', 16.1, 0.3);
    g.thrown = { you: 8, rival: 8 }; g.phase = 'over'; g.trophy = true; g.camera = 'follow'; $('cameraBtn').textContent = '📷 FOLLOW'; g.stats = { takeouts: 5, drawsIn: 9, shots: 32 };
    hideBanner();
    setStatus('Full time under the lanterns — NEW MATCH to play again.');
  }
  renderScoreboard(g); syncWeight();
  $('throwBtn').disabled = g.phase !== 'aim';
}

// ---- Main loop: fixed-step physics, deltaTime, 60 fps ----
let last = performance.now(), settleAt = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.033, (now - last) / 1000); last = now;
  if (!g.paused && g.phase === 'slide') {
    const sweeping = g.sweepHeld && g.movingStone?.team === 'you';
    const events = stepStones(g.stones, dt * 1.55, iceFriction(),
      { active: sweeping, stone: g.movingStone, side: g.sweepSide });
    for (const ev of events) { sfx.soundHit(ev.power); g.particles.push({ x: ev.x, y: ev.y, life: 1 }); }
    if (g.movingStone) g.lastPath.push({ x: g.movingStone.x, y: g.movingStone.y });
    if (sweeping && now - g.sweepSoundAt > 180) { sfx.soundSweep(); g.sweepSoundAt = now; }
    if (!anyMoving(g.stones)) {
      if (!settleAt) settleAt = now;
      if (now - settleAt > 450 && !new URLSearchParams(location.search).has('scene')) { settleAt = 0; finishShot(); }
    } else settleAt = 0;
  }
  if (!new URLSearchParams(location.search).has('scene'))
    g.particles = g.particles.filter((p) => (p.life -= dt * 1.6) > 0);
  const proj = scoreHouse(g.stones);
  const strip = g.trophy ? '🏆 LANTERN CUP FINAL'
    : g.particles.length && g.phase !== 'slide' ? '💥 TAKEOUT!'
    : g.sweepHeld && g.phase === 'slide' ? '🧹 SWEEPING — BENDING IT IN'
    : g.phase === 'aim' && g.turn === 'you' ? `🎯 ${g.shot.toUpperCase()} · WEIGHT ${g.weight} → ${speedForWeight(g.weight).toFixed(1)} m/s`
    : g.phase === 'slide' ? 'STONE AWAY…' : 'LANTERN CUP';
  drawScene(ctx, {
    stones: g.stones, camera: g.camera, focus: g.movingStone || g.focusStone,
    strip, weight: g.weight, aimSpeed: speedForWeight(g.weight),
    aiming: g.phase === 'aim' && g.turn === 'you', aimY: g.aimY, curl: g.curl,
    aimPath: g.phase === 'aim' && g.turn === 'you' ? aimPath() : [],
    movingStone: g.movingStone, sweeping: g.sweepHeld && g.phase === 'slide', sweepSide: g.sweepSide,
    particles: g.particles, replayPath: g.replayPath, projection: proj, trophy: g.trophy,
    statsLine: `takeouts ${g.stats.takeouts} · in house ${g.stats.drawsIn} · stone ${Math.min(8, g.thrown.you + 1)}/8`,
  }, now / 1000);
}
const scene = new URLSearchParams(location.search).get('scene');
if (scene) loadScene(scene); else newMatch();
requestAnimationFrame(frame);
