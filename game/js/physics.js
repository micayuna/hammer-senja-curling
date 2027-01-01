// physics.js — sliding, curl, sweeping bend, stone collisions (one job: motion)
import { SHEET } from './config.js';

export function launchStone(team, aimY, weightSpeed, curlDir) {
  const dx = SHEET.teeX - SHEET.hackX, dy = aimY;
  const len = Math.hypot(dx, dy);
  return {
    team, x: SHEET.hackX, y: 0, vx: (dx / len) * weightSpeed, vy: (dy / len) * weightSpeed,
    spin: curlDir, angle: 0, moving: true, thrown: true, touched: false, trail: [],
    launchSpeed: weightSpeed, sweepGain: 0, bend: 0,
  };
}

// One physics step. Sweeping: less friction (carries farther) + a visible
// lateral bend toward the broom side — the game's signature mechanic.
export function stepStones(stones, dt, iceFriction, sweep) {
  const events = [];
  for (const s of stones) {
    if (!s.moving) continue;
    const speed = Math.hypot(s.vx, s.vy);
    if (speed <= 0.02) { s.vx = s.vy = 0; s.moving = false; continue; }
    const swept = sweep.active && s === sweep.stone;
    const friction = iceFriction * (swept ? 0.86 : 1);
    // Curl grows as the stone slows — believable late break.
    const curlAccel = s.spin * 0.055 * Math.max(0, 1.15 - speed / 6);
    const px = -s.vy / speed, py = s.vx / speed;
    s.vx += px * curlAccel * dt; s.vy += py * curlAccel * dt;
    if (swept) { // broom bend: push sideways toward the sweep side
      s.sweepGain = (s.sweepGain || 0) + iceFriction * 0.14 * dt; // speed saved vs unswept
      s.bend = (s.bend || 0) + sweep.side * 0.24 * dt; // metres of live bend
      s.y += sweep.side * 0.24 * dt; // broom bend: line shifts, speed stays honest
      s.trail.push({ x: s.x, y: s.y, life: 1 });
    }
    const drag = Math.max(0, speed - friction * dt) / speed;
    s.vx *= drag; s.vy *= drag;
    s.x += s.vx * dt; s.y += s.vy * dt;
    s.angle += s.spin * dt * 1.4;
    if (Math.hypot(s.vx, s.vy) <= 0.03) { s.vx = s.vy = 0; s.moving = false; }
  }
  // Equal-mass elastic collisions with a little energy loss.
  for (let i = 0; i < stones.length; i++) for (let j = i + 1; j < stones.length; j++) {
    const a = stones[i], b = stones[j];
    const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), min = SHEET.stoneR * 2;
    if (d === 0 || d >= min) continue;
    const nx = dx / d, ny = dy / d, overlap = (min - d) / 2;
    a.x -= nx * overlap; a.y -= ny * overlap; b.x += nx * overlap; b.y += ny * overlap;
    const rel = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
    if (rel <= 0) continue;
    const impulse = rel * 0.94;
    a.vx -= impulse * nx; a.vy -= impulse * ny;
    b.vx += impulse * nx; b.vy += impulse * ny;
    a.moving = b.moving = true; a.touched = b.touched = true;
    events.push({ type: 'hit', x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, power: rel });
  }
  return events;
}

export const anyMoving = (stones) => stones.some((s) => s.moving);

// Stones that leave the sheet, cross the back line, or stop short of the
// hog line without touching anything are removed, as in real curling.
export function removeDeadStones(stones, thrownStone) {
  const kept = [], removed = [];
  for (const s of stones) {
    const out = Math.abs(s.y) > SHEET.halfWidth + SHEET.stoneR || s.x > SHEET.backX + SHEET.stoneR;
    const hogged = s === thrownStone && !s.touched && s.x + SHEET.stoneR < SHEET.hogX;
    (out || hogged ? removed : kept).push(s);
  }
  return { kept, removed };
}

// Only the team with the closest stone scores; count theirs inside the
// rival's best distance.
export function scoreHouse(stones) {
  const inPlay = stones
    .map((s) => ({ s, d: Math.hypot(s.x - SHEET.teeX, s.y) }))
    .filter((o) => o.d <= SHEET.houseR + SHEET.stoneR)
    .sort((a, b) => a.d - b.d);
  if (!inPlay.length) return { team: null, points: 0, shot: null };
  const winner = inPlay[0].s.team;
  const rivalBest = inPlay.find((o) => o.s.team !== winner)?.d ?? Infinity;
  const points = inPlay.filter((o) => o.s.team === winner && o.d < rivalBest).length;
  return { team: winner, points, shot: inPlay[0].s };
}
