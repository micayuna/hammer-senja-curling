// rink-art.js — lantern rink: glossy ice, granite stones w/ handles, full sweepers
import { SHEET, TEAMS, distToButton } from './config.js';

const W = 1280, H = 600, OX = 44, OY = 302, SCALE = 49.5;
export const toPx = (x, y) => [OX + x * SCALE, OY + y * SCALE];
const rnd = (i, n) => { const v = Math.sin(i * 127.1 + n * 311.7) * 43758.5; return v - Math.floor(v); };
const pebbles = Array.from({ length: 1400 }, (_, i) =>
  [rnd(i, 1) * SHEET.length, (rnd(i, 2) * 2 - 1) * SHEET.halfWidth, 0.5 + rnd(i, 3) * 1.8, rnd(i, 4)]);
const scratches = Array.from({ length: 90 }, (_, i) =>
  [rnd(i, 5) * SHEET.length, (rnd(i, 6) * 2 - 1) * SHEET.halfWidth, 0.5 + rnd(i, 7) * 2.2, (rnd(i, 8) - 0.5) * 0.5]);
const crowd = Array.from({ length: 110 }, (_, i) =>
  ({ x: 24 + rnd(i, 9) * 1232, top: i % 2 === 0, off: rnd(i, 10) * 26, hue: Math.floor(rnd(i, 11) * 360), bob: rnd(i, 12) * 6.28 }));

function pill(ctx, x, y, text, font, fg, align = 'left') {
  ctx.font = font; const w = ctx.measureText(text).width + 26;
  const px = align === 'right' ? x - w : align === 'center' ? x - w / 2 : x;
  ctx.fillStyle = '#0d2b3ad9'; ctx.beginPath(); ctx.roundRect(px, y - 25, w, 36, 18); ctx.fill();
  ctx.strokeStyle = '#f2b705'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.fillText(text, px + w / 2, y);
}

function surroundings(ctx, t) {
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#9fc9d8'); sky.addColorStop(0.5, '#dcefe4'); sky.addColorStop(1, '#8fb8a4');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
  for (const flip of [0, 1]) { // hills + pines, thin bands only
    ctx.save(); if (flip) { ctx.translate(0, H); ctx.scale(1, -1); }
    ctx.fillStyle = '#6f9a92'; ctx.beginPath(); ctx.moveTo(0, 78);
    for (let x = 0; x <= W; x += 80) ctx.lineTo(x, 48 + Math.sin(x * 0.011 + flip * 2) * 16);
    ctx.lineTo(W, 78); ctx.closePath(); ctx.fill();
    for (let x = 18; !flip && x < W; x += 52) {
      const h = 30 + ((x * 7) % 20);
      ctx.fillStyle = '#256b4a'; ctx.beginPath();
      ctx.moveTo(x, 82 - h); ctx.lineTo(x - 12, 82); ctx.lineTo(x + 12, 82); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#e8f4f8'; ctx.beginPath();
      ctx.moveTo(x, 82 - h); ctx.lineTo(x - 5, 82 - h + 12); ctx.lineTo(x + 5, 82 - h + 12); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#5a4030'; ctx.fillRect(x - 2, 80, 4, 7);
    }
    ctx.restore();
  }
  for (const c of crowd) { // crowd dots tucked behind boards
    const y = c.top ? 96 + c.off : H - 96 - c.off, bob = Math.sin(t * 3 + c.bob) * 2;
    ctx.fillStyle = `hsl(${c.hue} 55% 52%)`;
    ctx.beginPath(); ctx.arc(c.x, y + bob, 7, 0, 7); ctx.fill();
    ctx.fillStyle = '#f2c9a0'; ctx.beginPath(); ctx.arc(c.x, y - 8 + bob, 4.4, 0, 7); ctx.fill();
  }
  for (const yBase of [112, H - 112]) { // lantern strings
    ctx.strokeStyle = '#33566b88'; ctx.lineWidth = 2; ctx.beginPath();
    for (let x = 20; x <= 1260; x += 20) ctx.lineTo(x, yBase + Math.sin(x * 0.02) * 6);
    ctx.stroke();
    for (let x = 70; x <= 1240; x += 116) {
      const y = yBase + Math.sin(x * 0.02) * 6 + 12;
      const glow = ctx.createRadialGradient(x, y, 2, x, y, 32);
      glow.addColorStop(0, 'rgba(255,190,80,.9)'); glow.addColorStop(1, 'rgba(255,190,80,0)');
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(x, y, 32, 0, 7); ctx.fill();
      ctx.fillStyle = '#e8862e'; ctx.beginPath(); ctx.ellipse(x, y, 9, 12, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#ffd75e'; ctx.fillRect(x - 9, y - 2, 18, 4);
    }
  }
}

// One granite stone with bevel, speckle, coloured gooseneck handle, soft shadow.
export function stoneAt(ctx, x, y, r, team, angle = 0, crown = false) {
  ctx.fillStyle = '#0e2c3d66'; ctx.beginPath(); ctx.ellipse(x + r * 0.22, y + r * 0.34, r * 1.02, r * 0.9, 0, 0, 7); ctx.fill();
  const body = ctx.createRadialGradient(x - r * 0.42, y - r * 0.5, r * 0.1, x, y, r * 1.05);
  body.addColorStop(0, '#e8edef'); body.addColorStop(0.45, '#9fb2ba'); body.addColorStop(0.8, '#5f747f'); body.addColorStop(1, '#3d515c');
  ctx.fillStyle = body; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.clip();
  for (let i = 0; i < 46; i++) { // granite speckle
    const a = rnd(i, 21) * 6.28, d = Math.sqrt(rnd(i, 22)) * r * 0.94;
    ctx.fillStyle = i % 3 ? '#2e4049aa' : '#ffffffb0';
    ctx.beginPath(); ctx.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, 0.8 + rnd(i, 23) * 1.7, 0, 7); ctx.fill();
  }
  ctx.strokeStyle = '#ffffffd9'; ctx.lineWidth = r * 0.13; ctx.lineCap = 'round'; // bevel shine
  ctx.beginPath(); ctx.arc(x, y, r * 0.86, Math.PI * 1.05, Math.PI * 1.62); ctx.stroke();
  ctx.strokeStyle = '#22363f99'; ctx.lineWidth = r * 0.16; // running band shadow
  ctx.beginPath(); ctx.arc(x, y, r * 0.9, Math.PI * 0.08, Math.PI * 0.62); ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = '#2e4049'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke();
  // Coloured cap + raised handle (the part that says "curling stone", not coin)
  const cap = ctx.createRadialGradient(x - r * 0.2, y - r * 0.25, 2, x, y, r * 0.66);
  cap.addColorStop(0, team.light); cap.addColorStop(0.6, team.color); cap.addColorStop(1, team.dark);
  ctx.fillStyle = cap; ctx.beginPath(); ctx.arc(x, y, r * 0.64, 0, 7); ctx.fill();
  ctx.strokeStyle = team.dark; ctx.lineWidth = 2; ctx.stroke();
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle);
  ctx.fillStyle = '#1d2f3866'; ctx.beginPath(); ctx.roundRect(-r * 0.46, -r * 0.02, r * 0.92, r * 0.3, r * 0.15); ctx.fill();
  for (const sx of [-r * 0.36, r * 0.36]) { // handle posts bolted to cap
    ctx.fillStyle = '#43565f'; ctx.beginPath(); ctx.arc(sx, 0, r * 0.15, 0, 7); ctx.fill();
    ctx.fillStyle = '#d7e2e7'; ctx.beginPath(); ctx.arc(sx - r * 0.04, -r * 0.04, r * 0.06, 0, 7); ctx.fill();
  }
  const grip = ctx.createLinearGradient(0, -r * 0.2, 0, r * 0.12);
  grip.addColorStop(0, team.light); grip.addColorStop(0.5, team.color); grip.addColorStop(1, team.dark);
  ctx.fillStyle = grip; ctx.beginPath(); ctx.roundRect(-r * 0.48, -r * 0.19, r * 0.96, r * 0.3, r * 0.15); ctx.fill();
  ctx.strokeStyle = team.dark; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#ffffffb8'; ctx.beginPath(); ctx.roundRect(-r * 0.4, -r * 0.16, r * 0.8, r * 0.09, r * 0.05); ctx.fill();
  ctx.restore();
  if (crown) { ctx.font = `${Math.round(r * 1.15)}px system-ui`; ctx.textAlign = 'center'; ctx.fillText('👑', x, y - r * 1.12); }
}
export function drawStone(ctx, s, isShot, hero = false) {
  const [x, y] = toPx(s.x, s.y);
  stoneAt(ctx, x, y, SHEET.stoneR * SCALE * (hero ? 1.5 : 1.28), TEAMS[s.team], s.angle, isShot);
}

// Full-bodied sweeper: skating legs, jacket, head+hat, arms, wide broom head.
function sweeper(ctx, x, y, side, jacket, t, sweeping) {
  const scrub = sweeping ? Math.sin(t * 24 + side * 2) * 13 : 0;
  const lean = side * 0.32;
  ctx.save(); ctx.translate(x, y); ctx.rotate(lean);
  ctx.fillStyle = '#0e2c3d55'; ctx.beginPath(); ctx.ellipse(4, 40, 26, 8, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = '#22363f'; ctx.lineWidth = 9; ctx.lineCap = 'round'; // legs skating
  ctx.beginPath(); ctx.moveTo(0, 8); ctx.lineTo(-20, 36); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, 8); ctx.lineTo(16, 34); ctx.stroke();
  ctx.strokeStyle = '#d7e2e7'; ctx.lineWidth = 3; // skate blades
  ctx.beginPath(); ctx.moveTo(-28, 40); ctx.lineTo(-12, 40); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(8, 38); ctx.lineTo(25, 38); ctx.stroke();
  const torso = ctx.createLinearGradient(-14, -30, 16, 12);
  torso.addColorStop(0, jacket); torso.addColorStop(1, '#173a5e');
  ctx.fillStyle = torso; ctx.beginPath(); ctx.roundRect(-15, -32, 31, 44, 11); ctx.fill();
  ctx.fillStyle = '#ffd75e'; ctx.fillRect(-15, -6, 31, 6); // team stripe
  ctx.fillStyle = '#f2c9a0'; ctx.beginPath(); ctx.arc(2, -43, 12, 0, 7); ctx.fill(); // head
  ctx.fillStyle = jacket; ctx.beginPath(); ctx.arc(2, -48, 12, Math.PI * 1.02, Math.PI * 1.98); ctx.fill(); // hat cap
  ctx.fillRect(-10, -50, 25, 4);
  ctx.fillStyle = '#22363f'; ctx.beginPath(); ctx.arc(6, -42, 1.8, 0, 7); ctx.fill(); // eye
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(2, -60, 4.5, 0, 7); ctx.fill(); // pom
  ctx.restore();
  // Arms + broom reaching ahead of the stone, scrubbing
  const hx = x + 34 + scrub, hy = y + side * 6;
  ctx.strokeStyle = jacket; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x + 4, y - 18); ctx.lineTo(x + 22 + scrub * 0.6, y - 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 2, y - 8); ctx.lineTo(x + 28 + scrub * 0.8, hy); ctx.stroke();
  ctx.strokeStyle = '#8a5a34'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(x + 16 + scrub * 0.5, y - 14); ctx.lineTo(hx + 16, hy + side * 4); ctx.stroke();
  ctx.save(); ctx.translate(hx + 22, hy + side * 5); ctx.rotate(side * 0.5);
  ctx.fillStyle = '#f2b705'; ctx.beginPath(); ctx.roundRect(-6, -20, 13, 40, 5); ctx.fill(); // broom head
  ctx.strokeStyle = '#c98f04'; ctx.lineWidth = 2;
  for (let i = -16; i <= 16; i += 5) { ctx.beginPath(); ctx.moveTo(7, i); ctx.lineTo(15, i + (sweeping ? Math.sin(t * 30 + i) * 3 : 0)); ctx.stroke(); }
  ctx.restore();
  if (sweeping) for (let i = 0; i < 7; i++) { // ice spray
    const px = hx + 26 + rnd(i, Math.floor(t * 9)) * 26, py = hy + (rnd(i, 31) - 0.5) * 44;
    ctx.fillStyle = '#ffffffd9'; ctx.beginPath(); ctx.arc(px, py, 1.6 + rnd(i, 32) * 2.4, 0, 7); ctx.fill();
  }
}
function drawSweepers(ctx, stone, sweeping, t) {
  if (!stone) return;
  const [x, y] = toPx(stone.x, stone.y);
  sweeper(ctx, x - 24, y - 66, -1, '#2456a6', t, sweeping);
  sweeper(ctx, x - 24, y + 66, 1, '#147a5e', t, sweeping);
  if (sweeping) pill(ctx, x + 10, y - 118, 'SWEEP! BENDING IT…', '900 23px system-ui', '#7ef0c1', 'center');
}

// Thrower lunging at the hack + skip figure: fills the delivery end with people.
function peopleLeft(ctx, t) {
  const [hx, hy] = toPx(SHEET.hackX + 0.55, 0);
  ctx.save(); ctx.translate(hx + 26, hy + 4); ctx.rotate(0.5);
  ctx.fillStyle = '#0e2c3d55'; ctx.beginPath(); ctx.ellipse(0, 44, 34, 8, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = '#22363f'; ctx.lineWidth = 10; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, 6); ctx.lineTo(-34, 38); ctx.stroke(); // trailing leg
  ctx.beginPath(); ctx.moveTo(0, 6); ctx.lineTo(26, 30); ctx.stroke(); // sliding leg
  const torso = ctx.createLinearGradient(-14, -34, 16, 10);
  torso.addColorStop(0, '#e23b2e'); torso.addColorStop(1, '#8f1d14');
  ctx.fillStyle = torso; ctx.beginPath(); ctx.roundRect(-15, -34, 32, 46, 11); ctx.fill();
  ctx.fillStyle = '#ffd75e'; ctx.fillRect(-15, -6, 32, 6);
  ctx.fillStyle = '#f2c9a0'; ctx.beginPath(); ctx.arc(4, -46, 12.5, 0, 7); ctx.fill();
  ctx.fillStyle = '#e23b2e'; ctx.beginPath(); ctx.arc(4, -50, 13, Math.PI, 7); ctx.fill(); ctx.fillRect(-9, -52, 27, 5);
  ctx.strokeStyle = '#e23b2e'; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(8, -20); ctx.lineTo(40, 16); ctx.stroke(); // arm to stone
  ctx.beginPath(); ctx.moveTo(-6, -16); ctx.lineTo(-30, 4); ctx.stroke();
  ctx.restore();
  stoneAt(ctx, hx + 78, hy + 34, 24, TEAMS.you, 0.4);
}

function sheet(ctx, t, zoomed = false) {
  const [x0, y0] = toPx(0, -SHEET.halfWidth), [x1, y1] = toPx(SHEET.length, SHEET.halfWidth);
  ctx.fillStyle = '#00000038'; ctx.beginPath(); ctx.roundRect(x0 - 14, y0 - 8, x1 - x0 + 28, y1 - y0 + 34, 18); ctx.fill();
  const board = ctx.createLinearGradient(0, y0 - 16, 0, y1 + 16);
  board.addColorStop(0, '#96683a'); board.addColorStop(0.5, '#b07c44'); board.addColorStop(1, '#7c4f2c');
  ctx.fillStyle = board; ctx.beginPath(); ctx.roundRect(x0 - 16, y0 - 16, x1 - x0 + 32, y1 - y0 + 32, 16); ctx.fill();
  ctx.strokeStyle = '#5a3a1e'; ctx.lineWidth = 2; // board planks
  for (let x = x0; x < x1; x += 74) { ctx.beginPath(); ctx.moveTo(x, y0 - 16); ctx.lineTo(x, y0 - 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x, y1 + 2); ctx.lineTo(x, y1 + 16); ctx.stroke(); }
  const ice = ctx.createLinearGradient(x0, y0, x1, y1);
  ice.addColorStop(0, '#f2fafc'); ice.addColorStop(0.4, '#cfe9f4'); ice.addColorStop(0.75, '#e6f4f9'); ice.addColorStop(1, '#b9dcee');
  ctx.fillStyle = ice; ctx.beginPath(); ctx.roundRect(x0, y0, x1 - x0, y1 - y0, 10); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.roundRect(x0, y0, x1 - x0, y1 - y0, 10); ctx.clip();
  for (const [px, py, len, ang] of scratches) { // skate scratches
    const [cx, cy] = toPx(px, py);
    ctx.strokeStyle = '#ffffffa8'; ctx.lineWidth = 1.6; ctx.beginPath();
    ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(ang) * len * SCALE, cy + Math.sin(ang) * len * SCALE); ctx.stroke();
  }
  for (const [px, py, r, s] of pebbles) { // pebble + sparkle
    const [cx, cy] = toPx(px, py);
    ctx.fillStyle = s > 0.92 ? '#ffffff' : '#ffffff80';
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill();
    if (s > 0.965) { ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(cx - 6, cy); ctx.lineTo(cx + 6, cy);
      ctx.moveTo(cx, cy - 6); ctx.lineTo(cx, cy + 6); ctx.stroke(); }
  }
  const sheen = ctx.createLinearGradient(x0, y0, x1, y1); // glossy diagonal shine
  sheen.addColorStop(0.18, '#ffffff00'); sheen.addColorStop(0.34, '#ffffff59');
  sheen.addColorStop(0.46, '#ffffff00'); sheen.addColorStop(0.72, '#ffffff40'); sheen.addColorStop(0.84, '#ffffff00');
  ctx.fillStyle = sheen; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
  const [fgx] = toPx(SHEET.hogX, 0), [fgx2] = toPx(SHEET.teeX - SHEET.houseR, 0);
  ctx.fillStyle = '#f2b70526'; ctx.fillRect(fgx, y0, fgx2 - fgx, y1 - y0);
  ctx.strokeStyle = '#3a7ca566'; ctx.lineWidth = 3; ctx.setLineDash([14, 10]);
  ctx.beginPath(); ctx.moveTo(x0, OY); ctx.lineTo(x1, OY); ctx.stroke(); ctx.setLineDash([]);
  // Delivery-end house, strong enough to read (fills left sheet)
  const [fx, fy] = toPx(3.6, 0);
  for (const [r, col] of [[1.9, '#2456a64d'], [1.32, '#ffffff88'], [0.8, '#d63a2f4d'], [0.34, '#ffffff99']]) {
    ctx.fillStyle = col; ctx.beginPath(); ctx.arc(fx, fy, r * SCALE, 0, 7); ctx.fill();
  }
  // THE HOUSE — glossy rings with depth + highlight arc
  const [hx, hy] = toPx(SHEET.teeX, 0);
  const rings = [[SHEET.houseR, '#1d4b96', '#3f74c9'], [1.62, '#eef4f7', '#ffffff'], [0.95, '#c22e24', '#e8564a'], [0.34, '#eef4f7', '#ffffff']];
  for (const [r, dark, light] of rings) {
    ctx.fillStyle = '#0e2c3d30'; ctx.beginPath(); ctx.arc(hx + 4, hy + 7, r * SCALE, 0, 7); ctx.fill();
    const g = ctx.createRadialGradient(hx - r * SCALE * 0.4, hy - r * SCALE * 0.45, r * SCALE * 0.15, hx, hy, r * SCALE);
    g.addColorStop(0, light); g.addColorStop(1, dark);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(hx, hy, r * SCALE, 0, 7); ctx.fill();
    ctx.strokeStyle = '#ffffffb8'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(hx, hy, r * SCALE * 0.93, Math.PI * 1.08, Math.PI * 1.55); ctx.stroke();
  }
  ctx.strokeStyle = '#173a5e99'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(hx - SHEET.houseR * SCALE, hy); ctx.lineTo(hx + SHEET.houseR * SCALE, hy); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(hx, hy - SHEET.houseR * SCALE); ctx.lineTo(hx, hy + SHEET.houseR * SCALE); ctx.stroke();
  ctx.fillStyle = '#173a5e'; ctx.beginPath(); ctx.arc(hx, hy, 7, 0, 7); ctx.fill();
  const line = (x, col, w) => { const [lx] = toPx(x, 0); ctx.strokeStyle = col; ctx.lineWidth = w;
    ctx.beginPath(); ctx.moveTo(lx, y0); ctx.lineTo(lx, y1); ctx.stroke(); };
  line(SHEET.hogX, '#d63a2f', 8); line(SHEET.backX, '#2456a6', 5);
  const [hackX] = toPx(SHEET.hackX, 0);
  ctx.fillStyle = '#33566b'; ctx.fillRect(hackX - 16, OY - 26, 10, 52);
  ctx.fillStyle = '#f2b705'; ctx.fillRect(hackX - 16, OY - 4, 10, 8);
  ctx.restore();
  // Labels on pills, fully inside the sheet — nothing cut, nothing overlapped
  if (!zoomed) {
    pill(ctx, ...toPx(SHEET.hogX, SHEET.halfWidth - 0.52), 'HOG LINE', '900 17px system-ui', '#ffb3a7', 'center');
    pill(ctx, ...toPx(16.1, SHEET.halfWidth - 0.52), 'FREE-GUARD ZONE', '900 16px system-ui', '#ffd75e', 'center');
    pill(ctx, ...toPx(SHEET.teeX, -SHEET.houseR - 0.62), 'THE HOUSE', '900 17px system-ui', '#ffffff', 'center');
  }
  if (!zoomed) { ctx.font = '900 15px system-ui'; ctx.textAlign = 'center'; ctx.fillStyle = '#173a5e';
    ctx.fillText('DELIVERY END', fx, OY - 112); }
  // Waiting stones: two rows of real stones with handles, bottom-left rack
  if (!zoomed) {
    for (let i = 0; i < 8; i++) {
      const wx = 92 + (i % 4) * 48, wy = 400 + Math.floor(i / 4) * 40;
      stoneAt(ctx, wx, wy, 16.5, i % 2 ? TEAMS.rival : TEAMS.you, i * 0.7);
    }
    ctx.fillStyle = '#173a5e'; ctx.font = '900 13px system-ui'; ctx.textAlign = 'left';
    ctx.fillText('WAITING STONES', 72, 378);
    pill(ctx, 300, 462, 'ICE −4.5°C · SPEED 24.5s', '900 15px system-ui', '#bfe3ef');
    peopleLeft(ctx, t);
  }
}

// Big golden cup on a podium + confetti (final scene hero)
function trophy(ctx, t) {
  const cx = 390, cy = 322;
  ctx.fillStyle = '#0d2b3acc'; ctx.beginPath(); ctx.roundRect(cx - 192, cy - 192, 384, 384, 24); ctx.fill();
  ctx.strokeStyle = '#f2b705'; ctx.lineWidth = 3; ctx.stroke();
  for (let i = 0; i < 70; i++) { // confetti
    ctx.fillStyle = `hsl(${Math.floor(rnd(i, 41) * 360)} 80% 62%)`;
    ctx.save(); ctx.translate(cx - 180 + rnd(i, 42) * 360, cy - 182 + rnd(i, 43) * 360);
    ctx.rotate(rnd(i, 44) * 3); ctx.fillRect(-5, -2, 10, 4); ctx.restore();
  }
  const gold = ctx.createLinearGradient(cx - 95, cy - 150, cx + 95, cy + 60);
  gold.addColorStop(0, '#ffe89a'); gold.addColorStop(0.45, '#f2b705'); gold.addColorStop(1, '#b97e04');
  ctx.strokeStyle = gold; ctx.lineWidth = 17; ctx.lineCap = 'round'; // handles
  ctx.beginPath(); ctx.arc(cx - 108, cy - 78, 52, Math.PI * 0.55, Math.PI * 1.5); ctx.stroke();
  ctx.beginPath(); ctx.arc(cx + 108, cy - 78, 52, Math.PI * 1.5, Math.PI * 0.45); ctx.stroke();
  ctx.fillStyle = gold; ctx.beginPath(); // cup body
  ctx.moveTo(cx - 98, cy - 152); ctx.lineTo(cx + 98, cy - 152);
  ctx.quadraticCurveTo(cx + 92, cy - 8, cx + 34, cy + 26);
  ctx.lineTo(cx - 34, cy + 26); ctx.quadraticCurveTo(cx - 92, cy - 8, cx - 98, cy - 152); ctx.fill();
  ctx.fillStyle = '#ffffff88'; ctx.beginPath(); ctx.ellipse(cx - 52, cy - 96, 20, 52, 0.25, 0, 7); ctx.fill();
  ctx.font = '54px system-ui'; ctx.textAlign = 'center'; ctx.fillText('🏮', cx, cy - 62);
  ctx.fillStyle = gold; ctx.fillRect(cx - 17, cy + 26, 34, 44); // stem
  ctx.beginPath(); ctx.roundRect(cx - 62, cy + 68, 124, 22, 8); ctx.fill(); // foot
  const wood = ctx.createLinearGradient(0, cy + 92, 0, cy + 168); // podium
  wood.addColorStop(0, '#a9713f'); wood.addColorStop(1, '#6e4525');
  ctx.fillStyle = wood; ctx.beginPath(); ctx.roundRect(cx - 150, cy + 92, 300, 76, 10); ctx.fill();
  ctx.fillStyle = '#ffd75e'; ctx.font = '900 30px system-ui';
  ctx.fillText('LANTERN CUP', cx, cy + 128);
  ctx.font = '800 19px system-ui'; ctx.fillStyle = '#ffffff';
  ctx.fillText('★ CHAMPION ★', cx, cy + 156);
  stoneAt(ctx, cx - 158, cy + 130, 27, TEAMS.you, 0.5, true);
  stoneAt(ctx, cx + 158, cy + 130, 27, TEAMS.rival, -0.5);
}

export function drawScene(ctx, state, t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  surroundings(ctx, t);
  ctx.save();
  if (state.camera === 'house') { ctx.translate(W / 2, H / 2); ctx.scale(1.45, 1.45); ctx.translate(-1005, -302); }
  if (state.camera === 'follow' && state.focus) {
    const [fx] = toPx(state.focus.x, 0);
    ctx.translate(Math.max(-600, Math.min(0, W / 2 - fx * 1.4)), 0); ctx.scale(1.4, 1.4); ctx.translate(0, -86);
  }
  sheet(ctx, t, state.camera !== 'sheet');
  for (const s of state.stones) { // saturated sparkling brush trail
    if (s.trail.length < 2) continue;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (const [w, col] of [[30, '#00b37a59'], [17, '#00d68f8c'], [7, '#5ff5c2e6'], [3, '#ffffff']]) {
      ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath();
      s.trail.forEach((p, i) => { const [x, y] = toPx(p.x, p.y); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
      ctx.stroke();
    }
    s.trail.forEach((p, i) => { if (i % 3) return; const [x, y] = toPx(p.x, p.y);
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(x, y - 8 + (i % 5) * 4, 2.2, 0, 7); ctx.fill(); });
  }
  if (state.aiming) {
    const pts = state.aimPath;
    ctx.strokeStyle = '#ff7a1a'; ctx.lineWidth = 7; ctx.setLineDash([15, 9]); ctx.beginPath();
    pts.forEach((p, i) => { const [x, y] = toPx(p.x, p.y); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
    ctx.stroke(); ctx.setLineDash([]);
    const end = pts[pts.length - 1]; state._aimEnd = end;
    pill(ctx, ...toPx(8.8, state.aimY * 0.55 - 0.85), state.curl > 0 ? 'CURL ↻ BENDS IN' : '↺ CURL BENDS IN', '900 17px system-ui', '#7ef0c1', 'center');
  }
  if (state.replayPath?.length > 1) {
    ctx.strokeStyle = '#9333ea'; ctx.lineWidth = 5; ctx.setLineDash([4, 8]); ctx.beginPath();
    state.replayPath.forEach((p, i) => { const [x, y] = toPx(p.x, p.y); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
    ctx.stroke(); ctx.setLineDash([]);
  }
  const shot = state.stones.filter((s) => distToButton(s) <= SHEET.houseR + SHEET.stoneR)
    .sort((a, b) => distToButton(a) - distToButton(b))[0];
  for (const s of state.stones) drawStone(ctx, s, s === shot, s === state.movingStone);
  if (state.aiming && state._aimEnd) { const [ex, ey] = toPx(state._aimEnd.x, state._aimEnd.y);
    ctx.strokeStyle = '#e23b2e'; ctx.lineWidth = 5; ctx.setLineDash([8, 6]);
    ctx.beginPath(); ctx.arc(ex, ey, SHEET.stoneR * SCALE * 1.45, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = '#e23b2e'; ctx.beginPath(); ctx.arc(ex, ey, 5, 0, 7); ctx.fill(); }
  if (state.movingStone) drawSweepers(ctx, state.movingStone, state.sweeping, t);
  for (const p of state.particles) { // impact burst: star + ring
    const [x, y] = toPx(p.x, p.y), r = 30 + (1 - p.life) * 46;
    ctx.strokeStyle = `rgba(255,183,5,${p.life})`; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke();
    ctx.fillStyle = `rgba(255,235,160,${p.life})`;
    for (let i = 0; i < 8; i++) { const a = i * 0.785 + 0.4;
      ctx.beginPath(); ctx.arc(x + Math.cos(a) * r * 1.25, y + Math.sin(a) * r * 1.25, 4.5, 0, 7); ctx.fill(); }
    pill(ctx, x, y - r - 26, '💥 TAKEOUT!', '900 24px system-ui', '#ffb3a7', 'center');
  }
  ctx.restore();
  if (state.trophy) trophy(ctx, t);
  // Headline + projection on pills in the top band; stats pill bottom-right.
  // No strip text over trees, nothing overlaps the sheet labels.
  pill(ctx, 22, 46, 'SWEEP BENDS THE STONE', '900 26px system-ui', '#ffd75e');
  const proj = state.projection;
  pill(ctx, W - 22, 46, proj.team ? `COUNTING: ${TEAMS[proj.team].name} +${proj.points}` : 'HOUSE EMPTY',
    '900 22px system-ui', '#7ef0c1', 'right');
  pill(ctx, W - 22, H - 26, state.statsLine, '800 17px system-ui', '#bfe3ef', 'right');
  pill(ctx, 22, H - 26, 'DRAW · GUARD · TAKEOUT · FREEZE', '800 17px system-ui', '#ffffff');
}
