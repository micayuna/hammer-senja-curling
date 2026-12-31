// rink-art.js — top-down lantern rink: ice, house, stones, sweepers, trail
import { SHEET, TEAMS, distToButton } from './config.js';

const W = 1280, H = 600, OX = 56, OY = 300, SCALE = 48.5;
export const toPx = (x, y) => [OX + x * SCALE, OY + y * SCALE];
const pebbles = Array.from({ length: 900 }, (_, i) => {
  const r = (n) => { const v = Math.sin(i * 127.1 + n * 311.7) * 43758.5; return v - Math.floor(v); };
  return [r(1) * SHEET.length, (r(2) * 2 - 1) * SHEET.halfWidth, 0.6 + r(3) * 1.5];
});
const crowd = Array.from({ length: 150 }, (_, i) => {
  const r = (n) => { const v = Math.sin(i * 71.3 + n * 197.9) * 28001.8; return v - Math.floor(v); };
  return { x: 30 + r(1) * 1220, top: i % 2 === 0, off: r(2) * 46, hue: Math.floor(r(3) * 360), bob: r(4) * 6.28 };
});

function drawSurroundings(ctx, t) {
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#bfe0ea'); sky.addColorStop(0.5, '#e8f2ec'); sky.addColorStop(1, '#a8cdb8');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
  // Soft hills + pines along both edges — rink character, sheet stays hero.
  for (const flip of [0, 1]) {
    ctx.save(); if (flip) { ctx.translate(0, H); ctx.scale(1, -1); }
    ctx.fillStyle = '#7fa8a0'; ctx.beginPath(); ctx.moveTo(0, 92);
    for (let x = 0; x <= W; x += 80) ctx.lineTo(x, 62 + Math.sin(x * 0.011 + flip * 2) * 20);
    ctx.lineTo(W, 92); ctx.closePath(); ctx.fill();
    for (let x = 24; !flip && x < W; x += 64) {
      const h = 34 + ((x * 7) % 23);
      ctx.fillStyle = '#2e6b4f';
      if (flip) { ctx.beginPath(); ctx.moveTo(x, 30); ctx.lineTo(x - 13, 30 + h); ctx.lineTo(x + 13, 30 + h); ctx.closePath(); ctx.fill(); }
      else { ctx.beginPath(); ctx.moveTo(x, 96 - h); ctx.lineTo(x - 13, 96); ctx.lineTo(x + 13, 96); ctx.closePath(); ctx.fill(); }
      ctx.fillStyle = '#5a4030'; ctx.fillRect(x - 2, flip ? 24 : 94, 4, 8);
    }
    ctx.restore();
  }
  for (let x = 24; x < W; x += 64) { // upright pines along the bottom edge
    const h = 30 + ((x * 7) % 20);
    ctx.fillStyle = '#2e6b4f';
    ctx.beginPath(); ctx.moveTo(x, H - 34 - h); ctx.lineTo(x - 12, H - 34); ctx.lineTo(x + 12, H - 34); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#5a4030'; ctx.fillRect(x - 2, H - 36, 4, 8);
  }
  // Crowd rows + lantern strings framing the sheet.
  for (const c of crowd) {
    const y = c.top ? 104 + c.off : H - 104 - c.off;
    const bob = Math.sin(t * 3 + c.bob) * 2;
    ctx.fillStyle = `hsl(${c.hue} 55% 55%)`;
    ctx.beginPath(); ctx.arc(c.x, y + bob, 7, 0, 7); ctx.fill();
    ctx.fillStyle = '#f2c9a0'; ctx.beginPath(); ctx.arc(c.x, y - 8 + bob, 4.4, 0, 7); ctx.fill();
  }
  for (const yBase of [128, H - 128]) {
    ctx.strokeStyle = '#33566b88'; ctx.lineWidth = 2; ctx.beginPath();
    for (let x = 20; x <= 1260; x += 20) ctx.lineTo(x, yBase + Math.sin(x * 0.02) * 7);
    ctx.stroke();
    for (let x = 60; x <= 1240; x += 98) {
      const y = yBase + Math.sin(x * 0.02) * 7 + 13;
      const glow = ctx.createRadialGradient(x, y, 2, x, y, 30);
      glow.addColorStop(0, 'rgba(255,190,80,.85)'); glow.addColorStop(1, 'rgba(255,190,80,0)');
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(x, y, 30, 0, 7); ctx.fill();
      ctx.fillStyle = '#e8862e'; ctx.beginPath(); ctx.ellipse(x, y, 9, 12, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#ffd75e'; ctx.fillRect(x - 9, y - 2, 18, 4);
    }
  }
}

function drawSheet(ctx) {
  const [x0, y0] = toPx(0, -SHEET.halfWidth), [x1, y1] = toPx(SHEET.length, SHEET.halfWidth);
  ctx.fillStyle = '#00000030'; ctx.beginPath(); ctx.roundRect(x0 - 14, y0 - 10, x1 - x0 + 28, y1 - y0 + 30, 18); ctx.fill();
  const board = ctx.createLinearGradient(0, y0 - 16, 0, y1 + 16);
  board.addColorStop(0, '#8a5a34'); board.addColorStop(0.5, '#a9713f'); board.addColorStop(1, '#7c4f2c');
  ctx.fillStyle = board; ctx.beginPath(); ctx.roundRect(x0 - 16, y0 - 16, x1 - x0 + 32, y1 - y0 + 32, 16); ctx.fill();
  const ice = ctx.createLinearGradient(x0, y0, x1, y1);
  ice.addColorStop(0, '#eef8fb'); ice.addColorStop(0.55, '#d9eef6'); ice.addColorStop(1, '#c4e4f0');
  ctx.fillStyle = ice; ctx.beginPath(); ctx.roundRect(x0, y0, x1 - x0, y1 - y0, 10); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.roundRect(x0, y0, x1 - x0, y1 - y0, 10); ctx.clip();
  ctx.fillStyle = '#ffffff90';
  for (const [px, py, r] of pebbles) { const [cx, cy] = toPx(px, py); ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill(); }
  // Free-guard zone tint + centre line
  const [fgx] = toPx(SHEET.hogX, 0), [fgx2] = toPx(SHEET.teeX - SHEET.houseR, 0);
  ctx.fillStyle = '#f2b70522'; ctx.fillRect(fgx, y0, fgx2 - fgx, y1 - y0);
  ctx.strokeStyle = '#3a7ca555'; ctx.lineWidth = 3; ctx.setLineDash([14, 10]);
  ctx.beginPath(); ctx.moveTo(x0, OY); ctx.lineTo(x1, OY); ctx.stroke(); ctx.setLineDash([]);
  // House rings — big, saturated, readable at thumbnail size.
  const [hx, hy] = toPx(SHEET.teeX, 0);
  const rings = [[SHEET.houseR, '#2456a6'], [1.62, '#f7fbfd'], [0.95, '#d63a2f'], [0.34, '#f7fbfd']];
  for (const [r, col] of rings) {
    ctx.fillStyle = '#00000018'; ctx.beginPath(); ctx.arc(hx + 3, hy + 5, r * SCALE, 0, 7); ctx.fill();
    ctx.fillStyle = col; ctx.beginPath(); ctx.arc(hx, hy, r * SCALE, 0, 7); ctx.fill();
  }
  ctx.strokeStyle = '#173a5e'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(hx - SHEET.houseR * SCALE, hy); ctx.lineTo(hx + SHEET.houseR * SCALE, hy); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(hx, hy - SHEET.houseR * SCALE); ctx.lineTo(hx, hy + SHEET.houseR * SCALE); ctx.stroke();
  ctx.fillStyle = '#173a5e'; ctx.beginPath(); ctx.arc(hx, hy, 7, 0, 7); ctx.fill();
  // Hog line, back line, hack
  const line = (x, col, w) => { const [lx] = toPx(x, 0); ctx.strokeStyle = col; ctx.lineWidth = w;
    ctx.beginPath(); ctx.moveTo(lx, y0); ctx.lineTo(lx, y1); ctx.stroke(); };
  line(SHEET.hogX, '#d63a2f', 7); line(SHEET.backX, '#2456a6', 5);
  const [hackX] = toPx(SHEET.hackX, 0);
  ctx.fillStyle = '#33566b'; ctx.fillRect(hackX - 16, OY - 26, 10, 52);
  ctx.fillStyle = '#f2b705'; ctx.fillRect(hackX - 16, OY - 4, 10, 8);
  ctx.restore();
  ctx.font = '900 19px system-ui'; ctx.textAlign = 'center';
  ctx.fillStyle = '#b02a20'; ctx.fillText('HOG LINE', ...toPx(SHEET.hogX, SHEET.halfWidth - 0.28));
  ctx.fillStyle = '#8a6a00'; ctx.fillText('FREE-GUARD ZONE', ...toPx((SHEET.hogX + SHEET.teeX - SHEET.houseR) / 2, -SHEET.halfWidth + 0.42));
  ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#173a5e'; ctx.lineWidth = 4;
  const [tx, ty] = toPx(SHEET.teeX, -SHEET.houseR - 0.42);
  ctx.strokeText('THE HOUSE', tx, ty); ctx.fillText('THE HOUSE', tx, ty);
  ctx.fillStyle = '#33566b'; ctx.fillText('HACK', hackX, OY + 58);
  // Far-end house (faint) + waiting stones fill the delivery end.
  const [fx2, fy2] = toPx(3.4, 0);
  for (const [r, col] of [[1.55, '#2456a633'], [1.05, '#ffffff55'], [0.6, '#d63a2f33']]) {
    ctx.fillStyle = col; ctx.beginPath(); ctx.arc(fx2, fy2, r * SCALE, 0, 7); ctx.fill();
  }
  ctx.fillStyle = '#33566b'; ctx.font = '900 15px system-ui';
  ctx.fillText('DELIVERY END', fx2, OY - 92);
  for (let i = 0; i < 6; i++) {
    const wx = 92 + i * 42;
    ctx.fillStyle = '#12303f44'; ctx.beginPath(); ctx.ellipse(wx + 3, 414, 15, 13, 0, 0, 7); ctx.fill();
    ctx.fillStyle = i % 2 ? '#f2b705' : '#e23b2e';
    ctx.beginPath(); ctx.arc(wx, 410, 15, 0, 7); ctx.fill();
    ctx.strokeStyle = '#43565f'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(wx, 410, 4, 0, 7); ctx.fill();
  }
  ctx.fillStyle = '#173a5e'; ctx.font = '900 16px system-ui'; ctx.textAlign = 'left';
  ctx.fillText('ICE −4.5°C · SPEED 24.5s', 74, 452); ctx.textAlign = 'center';
}

export function drawStone(ctx, s, isShot) {
  const [x, y] = toPx(s.x, s.y), r = SHEET.stoneR * SCALE, team = TEAMS[s.team];
  ctx.fillStyle = '#12303f55'; ctx.beginPath(); ctx.ellipse(x + 5, y + 9, r, r * 0.92, 0, 0, 7); ctx.fill();
  const body = ctx.createRadialGradient(x - r * 0.4, y - r * 0.45, r * 0.15, x, y, r);
  body.addColorStop(0, '#f4f7f8'); body.addColorStop(0.55, '#b9c6cc'); body.addColorStop(1, '#6d7f88');
  ctx.fillStyle = body; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  ctx.strokeStyle = '#43565f'; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.fillStyle = '#5d707a';
  for (let i = 0; i < 7; i++) { const a = s.angle + i * 2.4;
    ctx.beginPath(); ctx.arc(x + Math.cos(a) * r * 0.68, y + Math.sin(a) * r * 0.68, 1.8, 0, 7); ctx.fill(); }
  const cap = ctx.createRadialGradient(x - 4, y - 5, 2, x, y, r * 0.72);
  cap.addColorStop(0, team.light); cap.addColorStop(0.6, team.color); cap.addColorStop(1, team.dark);
  ctx.fillStyle = cap; ctx.beginPath(); ctx.arc(x, y, r * 0.7, 0, 7); ctx.fill();
  ctx.strokeStyle = team.dark; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(x, y, r * 0.42, s.angle, s.angle + 2.5); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, 3.4, 0, 7); ctx.fill();
  if (isShot) { ctx.font = '20px system-ui'; ctx.textAlign = 'center'; ctx.fillText('👑', x, y - r - 6); }
}

function drawSweepers(ctx, stone, sweeping, t) {
  if (!stone) return;
  const [x, y] = toPx(stone.x, stone.y);
  for (const side of [-1, 1]) {
    const sx = x + 26, sy = y + side * 34, scrub = sweeping ? Math.sin(t * 26 + side) * 9 : 0;
    ctx.strokeStyle = '#8a5a34'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(x + 12 + scrub, y + side * 12); ctx.stroke();
    ctx.strokeStyle = '#f2b705'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(x + 2 + scrub, y + side * 18); ctx.lineTo(x + 24 + scrub, y + side * 6); ctx.stroke();
    ctx.fillStyle = side < 0 ? '#2456a6' : '#147a5e';
    ctx.beginPath(); ctx.arc(sx, sy, 13, 0, 7); ctx.fill();
    ctx.fillStyle = '#f2c9a0'; ctx.beginPath(); ctx.arc(sx, sy - 3, 7, 0, 7); ctx.fill();
    ctx.fillStyle = '#173a5e'; ctx.beginPath(); ctx.arc(sx, sy - 7, 7, Math.PI, 7); ctx.fill();
  }
  if (sweeping) {
    ctx.font = '900 24px system-ui'; ctx.textAlign = 'center';
    ctx.fillStyle = '#0b6e4f'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 5;
    ctx.strokeText('SWEEP! BENDING IT…', x + 40, y - 58); ctx.fillText('SWEEP! BENDING IT…', x + 40, y - 58);
  }
}

// Full frame. view: {mode:'sheet'|'house'|'follow', focus:stone}
export function drawScene(ctx, state, t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  drawSurroundings(ctx, t);
  ctx.save();
  if (state.camera === 'house') { ctx.translate(W / 2, H / 2); ctx.scale(1.55, 1.55); ctx.translate(-1000, -300); }
  if (state.camera === 'follow' && state.focus) {
    const [fx] = toPx(state.focus.x, 0);
    ctx.translate(Math.max(-560, Math.min(0, W / 2 - fx * 1.35)), 0); ctx.scale(1.35, 1.35); ctx.translate(0, -78);
  }
  drawSheet(ctx);
  // Brush trail — wide polished ribbon where sweeping bent the stone.
  for (const s of state.stones) {
    if (s.trail.length < 2) continue;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (const [w, col] of [[26, '#7ef0c155'], [13, '#a7f3d099'], [5, '#ffffffcc']]) {
      ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath();
      s.trail.forEach((p, i) => { const [x, y] = toPx(p.x, p.y); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
      ctx.stroke();
    }
  }
  // Aim line with predicted curl bend + target ring.
  if (state.aiming) {
    const pts = state.aimPath;
    ctx.strokeStyle = '#173a5e'; ctx.lineWidth = 4; ctx.setLineDash([12, 9]); ctx.beginPath();
    pts.forEach((p, i) => { const [x, y] = toPx(p.x, p.y); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
    ctx.stroke(); ctx.setLineDash([]);
    const end = pts[pts.length - 1], [ex, ey] = toPx(end.x, end.y);
    ctx.strokeStyle = '#e23b2e'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(ex, ey, SHEET.stoneR * SCALE + 5, 0, 7); ctx.stroke();
    ctx.font = '900 19px system-ui'; ctx.textAlign = 'center'; ctx.fillStyle = '#173a5e';
    ctx.fillText(state.curl > 0 ? 'CURL ↻' : '↺ CURL', ...toPx(8.6, state.aimY * 0.55 - 0.75));
  }
  // Replay ghost trail
  if (state.replayPath?.length > 1) {
    ctx.strokeStyle = '#9333ea'; ctx.lineWidth = 5; ctx.setLineDash([4, 8]); ctx.beginPath();
    state.replayPath.forEach((p, i) => { const [x, y] = toPx(p.x, p.y); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
    ctx.stroke(); ctx.setLineDash([]);
  }
  const shot = state.stones.filter((s) => distToButton(s) <= SHEET.houseR + SHEET.stoneR)
    .sort((a, b) => distToButton(a) - distToButton(b))[0];
  for (const s of state.stones) drawStone(ctx, s, s === shot);
  if (state.movingStone) drawSweepers(ctx, state.movingStone, state.sweeping, t);
  // Hit sparks
  for (const p of state.particles) {
    const [x, y] = toPx(p.x, p.y);
    ctx.fillStyle = `rgba(255,215,94,${p.life})`;
    ctx.beginPath(); ctx.arc(x, y, 3 + (1 - p.life) * 9, 0, 7); ctx.fill();
  }
  ctx.restore();
  // Signature mechanic + live projection, clear of the sheet.
  ctx.font = '900 27px system-ui'; ctx.textAlign = 'left';
  ctx.fillStyle = '#173a5e'; ctx.strokeStyle = '#ffffffcc'; ctx.lineWidth = 6;
  ctx.strokeText('SWEEP BENDS THE STONE', 26, 52); ctx.fillText('SWEEP BENDS THE STONE', 26, 52);
  ctx.textAlign = 'right'; ctx.font = '900 23px system-ui';
  const proj = state.projection;
  const txt = proj.team ? `COUNTING: ${TEAMS[proj.team].name} +${proj.points}` : 'HOUSE EMPTY';
  ctx.strokeText(txt, W - 26, 52); ctx.fillText(txt, W - 26, 52);
  ctx.font = '800 18px system-ui'; ctx.fillStyle = '#33566b';
  ctx.fillText(state.statsLine, W - 26, H - 22);
  ctx.textAlign = 'left'; ctx.fillText('DRAW · GUARD · TAKEOUT · FREEZE', 26, H - 22);
}
