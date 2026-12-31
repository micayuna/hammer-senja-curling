// rink-art.js — lantern rink, tilted top-down: glossy ice, cylinder granite
// stones with raised handles, anatomically posed sweepers + delivery thrower.
import { SHEET, TEAMS, distToButton } from './config.js';

const W = 1280, H = 660, OX = 40, OY = 330, SX = 50, SY = 61; // SY>SX: sheet tilt
export const toPx = (x, y) => [OX + x * SX, OY + y * SY];
const rnd = (i, n) => { const v = Math.sin(i * 127.1 + n * 311.7) * 43758.5; return v - Math.floor(v); };
const pebbles = Array.from({ length: 1500 }, (_, i) =>
  [rnd(i, 1) * SHEET.length, (rnd(i, 2) * 2 - 1) * SHEET.halfWidth, 0.5 + rnd(i, 3) * 1.8, rnd(i, 4)]);
const scratches = Array.from({ length: 110 }, (_, i) =>
  [rnd(i, 5) * SHEET.length, (rnd(i, 6) * 2 - 1) * SHEET.halfWidth, 0.5 + rnd(i, 7) * 2.4, (rnd(i, 8) - 0.5) * 0.45]);
const crowd = Array.from({ length: 130 }, (_, i) =>
  ({ x: 16 + rnd(i, 9) * 1248, top: i % 2 === 0, off: rnd(i, 10) * 18, hue: Math.floor(rnd(i, 11) * 360), bob: rnd(i, 12) * 6.28 }));

function pill(ctx, x, y, text, font, fg, align = 'left') {
  ctx.font = font; const w = ctx.measureText(text).width + 26;
  const px = align === 'right' ? x - w : align === 'center' ? x - w / 2 : x;
  ctx.fillStyle = '#0d2b3ad9'; ctx.beginPath(); ctx.roundRect(px, y - 25, w, 36, 18); ctx.fill();
  ctx.strokeStyle = '#f2b705'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.fillText(text, px + w / 2, y);
}
const limb = (ctx, pts, w, col) => { // jointed limb: shoulder-elbow-hand / hip-knee-foot
  ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
  ctx.stroke();
};
function head(ctx, x, y, r, hat, flip = 1) {
  ctx.fillStyle = '#e8b98d'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); // face
  ctx.fillStyle = '#d69c6c'; ctx.beginPath(); ctx.arc(x - flip * r * 0.82, y + r * 0.12, r * 0.24, 0, 7); ctx.fill(); // ear
  ctx.fillStyle = '#22363f'; ctx.beginPath(); ctx.arc(x + flip * r * 0.42, y - r * 0.05, r * 0.13, 0, 7); ctx.fill(); // eye
  ctx.strokeStyle = '#b97e52'; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(x + flip * r * 0.35, y + r * 0.38, r * 0.34, 0.25, 1.5); ctx.stroke(); // smile
  ctx.fillStyle = '#5a4030'; ctx.beginPath(); // hair peeking under beanie, behind ear
  ctx.ellipse(x - flip * r * 0.78, y + r * 0.42, r * 0.3, r * 0.48, flip * 0.3, 0, 7); ctx.fill();
  const g = ctx.createLinearGradient(x, y - r * 1.25, x, y - r * 0.2); // beanie
  g.addColorStop(0, hat); g.addColorStop(1, '#173a5e');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y - r * 0.28, r * 1.04, Math.PI * 0.98, Math.PI * 2.02); ctx.fill();
  ctx.fillStyle = '#ffd75e'; ctx.beginPath(); ctx.roundRect(x - r * 1.05, y - r * 0.52, r * 2.1, r * 0.34, r * 0.16); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y - r * 1.32, r * 0.36, 0, 7); ctx.fill(); // pom
}
function torso(ctx, x, y, w, h, jacket, lean = 0) { // tapered jacket, zipper, stripe, collar
  ctx.save(); ctx.translate(x, y); ctx.rotate(lean);
  const g = ctx.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2);
  g.addColorStop(0, jacket); g.addColorStop(0.55, jacket); g.addColorStop(1, '#122f47');
  ctx.fillStyle = g; ctx.beginPath();
  ctx.moveTo(-w * 0.5, -h * 0.42); ctx.quadraticCurveTo(0, -h * 0.58, w * 0.5, -h * 0.42);
  ctx.lineTo(w * 0.4, h * 0.5); ctx.quadraticCurveTo(0, h * 0.6, -w * 0.4, h * 0.5);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffffff2e'; ctx.beginPath(); // fold shading
  ctx.moveTo(-w * 0.5, -h * 0.42); ctx.lineTo(-w * 0.12, -h * 0.5); ctx.lineTo(-w * 0.2, h * 0.52);
  ctx.lineTo(-w * 0.4, h * 0.5); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd75e'; ctx.fillRect(-w * 0.44, h * 0.12, w * 0.88, h * 0.13); // team stripe
  ctx.strokeStyle = '#0d2b3a'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(0, -h * 0.48); ctx.lineTo(0, h * 0.52); ctx.stroke(); // zipper
  ctx.fillStyle = '#0d2b3a'; ctx.beginPath(); ctx.roundRect(-w * 0.3, -h * 0.62, w * 0.6, h * 0.2, 5); ctx.fill(); // collar
  ctx.restore();
}
function shoe(ctx, x, y, flip = 1) {
  ctx.fillStyle = '#22363f'; ctx.beginPath();
  ctx.moveTo(x - 9 * flip, y - 7); ctx.lineTo(x + 4 * flip, y - 7);
  ctx.quadraticCurveTo(x + 15 * flip, y - 4, x + 15 * flip, y); ctx.lineTo(x - 9 * flip, y);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#d7e2e7'; ctx.lineWidth = 2.6; ctx.lineCap = 'round'; // blade
  ctx.beginPath(); ctx.moveTo(x - 11 * flip, y + 3); ctx.lineTo(x + 16 * flip, y + 3); ctx.stroke();
}

function surroundings(ctx, t) {
  const sky = ctx.createLinearGradient(0, 0, 0, H); // soft dusk, true colours
  sky.addColorStop(0, '#7fb2c9'); sky.addColorStop(0.45, '#cfe6dd'); sky.addColorStop(1, '#7fae9b');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#5d8a96'; ctx.beginPath(); ctx.moveTo(0, 92); // mountain ridge
  for (let x = 0; x <= W; x += 64) ctx.lineTo(x, 58 + Math.sin(x * 0.013) * 17 - (x % 192 === 0 ? 14 : 0));
  ctx.lineTo(W, 92); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#eef6f8'; // snow caps
  for (let x = 0; x <= W; x += 192) { ctx.beginPath(); ctx.moveTo(x, 27); ctx.lineTo(x - 13, 46); ctx.lineTo(x + 13, 46); ctx.closePath(); ctx.fill(); }
  for (let x = 14; x < W; x += 44) { // pine row, snow-dusted, layered
    const h = 34 + ((x * 7) % 22), base = 98;
    ctx.fillStyle = '#5a4030'; ctx.fillRect(x - 2.5, base - 6, 5, 8);
    for (const [w, yy] of [[17, 0], [13, -h * 0.42], [9, -h * 0.78]]) {
      ctx.fillStyle = '#1f5f43'; ctx.beginPath();
      ctx.moveTo(x, base - h + (yy === 0 ? h * 0.42 : 0) + yy + h * 0.1);
      ctx.lineTo(x - w, base + yy); ctx.lineTo(x + w, base + yy); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = '#e8f4f8'; ctx.beginPath();
    ctx.moveTo(x, base - h); ctx.lineTo(x - 5, base - h + 11); ctx.lineTo(x + 5, base - h + 11); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#e6f0ee'; ctx.fillRect(0, H - 92, W, 92); // snow ground bottom
  ctx.fillStyle = '#cfe0dc';
  for (let x = 0; x < W; x += 90) { ctx.beginPath(); ctx.ellipse(x + 40, H - 30 + (x % 3) * 9, 62, 13, 0, 0, 7); ctx.fill(); }
  for (const c of crowd) { // crowd behind boards, heads + shoulders
    const y = c.top ? 84 + c.off : H - 84 - c.off, bob = Math.sin(t * 3 + c.bob) * 2;
    ctx.fillStyle = `hsl(${c.hue} 50% 46%)`;
    ctx.beginPath(); ctx.roundRect(c.x - 8, y + bob, 16, 13, 6); ctx.fill();
    ctx.fillStyle = '#e8b98d'; ctx.beginPath(); ctx.arc(c.x, y - 5 + bob, 5.4, 0, 7); ctx.fill();
    ctx.fillStyle = `hsl(${(c.hue + 140) % 360} 60% 40%)`;
    ctx.beginPath(); ctx.arc(c.x, y - 8 + bob, 5.6, Math.PI, 7); ctx.fill();
  }
  for (const yBase of [66, H - 66]) { // lantern strings with glow
    ctx.strokeStyle = '#33566b99'; ctx.lineWidth = 2; ctx.beginPath();
    for (let x = 16; x <= 1264; x += 20) ctx.lineTo(x, yBase + Math.sin(x * 0.018) * 7);
    ctx.stroke();
    for (let x = 64; x <= 1240; x += 104) {
      const y = yBase + Math.sin(x * 0.018) * 7 + 13;
      const glow = ctx.createRadialGradient(x, y, 2, x, y, 36);
      glow.addColorStop(0, 'rgba(255,190,80,.95)'); glow.addColorStop(1, 'rgba(255,190,80,0)');
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(x, y, 36, 0, 7); ctx.fill();
      const lg = ctx.createLinearGradient(x - 10, y, x + 10, y);
      lg.addColorStop(0, '#c95f16'); lg.addColorStop(0.5, '#ffb03a'); lg.addColorStop(1, '#c95f16');
      ctx.fillStyle = lg; ctx.beginPath(); ctx.ellipse(x, y, 10, 13.5, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = '#8f1d1466'; ctx.lineWidth = 1.4;
      for (const dx of [-5, 0, 5]) { ctx.beginPath(); ctx.ellipse(x + dx * 0.4, y, Math.abs(dx) + 2, 13.5, 0, 0, 7); ctx.stroke(); }
      ctx.fillStyle = '#5a4030'; ctx.fillRect(x - 5, y - 16, 10, 4); ctx.fillRect(x - 5, y + 12, 10, 4);
    }
  }
}

// Cylinder granite stone: side wall + running band, elliptical top face,
// coloured cap, RAISED handle (two posts + horizontal grip, shadowed).
export function stoneAt(ctx, x, y, r, team, angle = 0, crown = false) {
  const ry = r * 0.8, wall = r * 0.34;
  ctx.fillStyle = '#0e2c3d59'; ctx.beginPath(); // contact shadow
  ctx.ellipse(x + r * 0.2, y + wall + ry * 0.72, r * 1.06, ry * 0.82, 0, 0, 7); ctx.fill();
  const side = ctx.createLinearGradient(x - r, y, x + r, y); // granite side wall
  side.addColorStop(0, '#465c67'); side.addColorStop(0.3, '#8299a4');
  side.addColorStop(0.62, '#5f747f'); side.addColorStop(1, '#2e4049');
  ctx.fillStyle = side; ctx.beginPath();
  ctx.moveTo(x - r, y); ctx.lineTo(x - r, y + wall);
  ctx.ellipse(x, y + wall, r, ry, 0, Math.PI, 0, true);
  ctx.lineTo(x + r, y); ctx.ellipse(x, y, r, ry, 0, 0, Math.PI, false);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#1d2f38'; ctx.lineWidth = r * 0.13; ctx.lineCap = 'round'; // running band
  ctx.beginPath(); ctx.ellipse(x, y + wall * 0.92, r * 0.99, ry * 0.99, 0, Math.PI * 0.08, Math.PI * 0.92); ctx.stroke();
  ctx.strokeStyle = '#ffffff99'; ctx.lineWidth = 2; // wall highlight
  ctx.beginPath(); ctx.ellipse(x, y + wall * 0.4, r * 0.99, ry * 0.99, 0, Math.PI * 0.62, Math.PI * 0.95); ctx.stroke();
  const body = ctx.createRadialGradient(x - r * 0.42, y - ry * 0.55, r * 0.1, x, y, r * 1.05); // top face
  body.addColorStop(0, '#eef2f4'); body.addColorStop(0.45, '#aebfc7'); body.addColorStop(0.82, '#718691'); body.addColorStop(1, '#465c67');
  ctx.fillStyle = body; ctx.beginPath(); ctx.ellipse(x, y, r, ry, 0, 0, 7); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.ellipse(x, y, r, ry, 0, 0, 7); ctx.clip();
  for (let i = 0; i < 60; i++) { // granite speckle
    const a = rnd(i, 21) * 6.28, d = Math.sqrt(rnd(i, 22)) * r * 0.94;
    ctx.fillStyle = i % 3 ? '#2e4049aa' : '#ffffffc0';
    ctx.beginPath(); ctx.arc(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.8, 0.8 + rnd(i, 23) * 1.8, 0, 7); ctx.fill();
  }
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = r * 0.12; ctx.lineCap = 'round'; // bevel shine
  ctx.beginPath(); ctx.ellipse(x, y, r * 0.88, ry * 0.88, 0, Math.PI * 1.04, Math.PI * 1.6); ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = '#2e4049'; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.ellipse(x, y, r, ry, 0, 0, 7); ctx.stroke();
  const cap = ctx.createRadialGradient(x - r * 0.2, y - ry * 0.3, 2, x, y, r * 0.68); // team cap
  cap.addColorStop(0, team.light); cap.addColorStop(0.55, team.color); cap.addColorStop(1, team.dark);
  ctx.fillStyle = cap; ctx.beginPath(); ctx.ellipse(x, y, r * 0.66, ry * 0.66, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = team.dark; ctx.lineWidth = 2; ctx.stroke();
  // Raised gooseneck handle, rotated by stone angle (foreshortened in y)
  ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.82); ctx.rotate(angle);
  const lift = r * 0.42;
  ctx.fillStyle = '#1d2f3855'; ctx.beginPath(); // handle shadow on cap
  ctx.roundRect(-r * 0.5, -lift * 0.25, r * 1.04, r * 0.3, r * 0.15); ctx.fill();
  for (const sx of [-r * 0.38, r * 0.38]) { // posts rising from cap to grip
    const pg = ctx.createLinearGradient(sx - r * 0.1, 0, sx + r * 0.1, 0);
    pg.addColorStop(0, '#2e4049'); pg.addColorStop(0.45, '#c9d6dd'); pg.addColorStop(1, '#43565f');
    ctx.fillStyle = pg; ctx.beginPath();
    ctx.roundRect(sx - r * 0.1, -lift, r * 0.2, lift + r * 0.08, r * 0.09); ctx.fill();
    ctx.fillStyle = '#43565f'; ctx.beginPath(); ctx.ellipse(sx, r * 0.05, r * 0.16, r * 0.11, 0, 0, 7); ctx.fill(); // bolt foot
    ctx.fillStyle = '#e8f0f3'; ctx.beginPath(); ctx.arc(sx, r * 0.03, r * 0.055, 0, 7); ctx.fill();
  }
  const grip = ctx.createLinearGradient(0, -lift - r * 0.17, 0, -lift + r * 0.15); // horizontal grip bar
  grip.addColorStop(0, team.light); grip.addColorStop(0.45, team.color); grip.addColorStop(1, team.dark);
  ctx.fillStyle = grip; ctx.beginPath();
  ctx.roundRect(-r * 0.56, -lift - r * 0.16, r * 1.12, r * 0.32, r * 0.16); ctx.fill();
  ctx.strokeStyle = team.dark; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#ffffffc8'; ctx.beginPath(); // grip top highlight
  ctx.roundRect(-r * 0.48, -lift - r * 0.14, r * 0.96, r * 0.1, r * 0.05); ctx.fill();
  for (const sx of [-r * 0.56, r * 0.56]) { // grip end knobs
    ctx.fillStyle = team.dark; ctx.beginPath(); ctx.arc(sx, -lift, r * 0.15, 0, 7); ctx.fill();
    ctx.fillStyle = team.light; ctx.beginPath(); ctx.arc(sx - r * 0.04, -lift - r * 0.05, r * 0.06, 0, 7); ctx.fill();
  }
  ctx.restore();
  if (crown) { ctx.font = `${Math.round(r * 1.2)}px system-ui`; ctx.textAlign = 'center'; ctx.fillText('👑', x, y - r * 1.25); }
}
export function drawStone(ctx, s, isShot, hero = false) {
  const [x, y] = toPx(s.x, s.y);
  stoneAt(ctx, x, y, SHEET.stoneR * SX * (hero ? 1.62 : 1.34), TEAMS[s.team], s.angle, isShot);
}

// Real curling broom: long shaft, hands gripping it, rectangular head + pad.
function broom(ctx, headX, headY, hand1, hand2, t, sweeping) {
  const topX = hand2[0] - (hand1[0] - hand2[0]) * 0.55, topY = hand2[1] - (hand1[1] - hand2[1]) * 0.55;
  ctx.strokeStyle = '#0e2c3d44'; ctx.lineWidth = 5; ctx.lineCap = 'round'; // shaft shadow
  ctx.beginPath(); ctx.moveTo(topX + 5, topY + 9); ctx.lineTo(headX + 5, headY + 8); ctx.stroke();
  const shaft = ctx.createLinearGradient(topX, topY, headX, headY);
  shaft.addColorStop(0, '#d8b07a'); shaft.addColorStop(1, '#8a5a34');
  ctx.strokeStyle = shaft; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(topX, topY); ctx.lineTo(headX, headY - 6); ctx.stroke();
  ctx.strokeStyle = '#f4e2c0'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(topX, topY - 2); ctx.lineTo(headX, headY - 8); ctx.stroke();
  const scrub = sweeping ? Math.sin(t * 26) * 4 : 0;
  ctx.save(); ctx.translate(headX, headY); ctx.rotate(0.1 + scrub * 0.01);
  ctx.fillStyle = '#0e2c3d55'; ctx.beginPath(); ctx.ellipse(3, 13, 30, 7, 0, 0, 7); ctx.fill();
  const hg = ctx.createLinearGradient(0, -13, 0, 9); // head block (perspective)
  hg.addColorStop(0, '#2b7f9e'); hg.addColorStop(0.6, '#17475e'); hg.addColorStop(1, '#0d2b3a');
  ctx.fillStyle = hg; ctx.beginPath();
  ctx.moveTo(-27, -8); ctx.lineTo(24, -13); ctx.lineTo(29, 2); ctx.lineTo(-22, 7); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd75e'; ctx.fillRect(-24, -4, 48, 4); // head stripe
  ctx.fillStyle = '#3a2e22'; ctx.beginPath(); // brush pad under head
  ctx.moveTo(-22, 7); ctx.lineTo(29, 2); ctx.lineTo(28, 10); ctx.lineTo(-20, 14); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#6b5636'; ctx.lineWidth = 1.6; // pad fibres
  for (let i = -18; i <= 24; i += 4) { ctx.beginPath(); ctx.moveTo(i, 11 - i * 0.08); ctx.lineTo(i + scrub * 0.5, 16 - i * 0.08); ctx.stroke(); }
  ctx.restore();
  for (const [hx, hy] of [hand1, hand2]) { // hands wrapped on shaft
    ctx.fillStyle = '#e8b98d'; ctx.beginPath(); ctx.arc(hx, hy, 6.4, 0, 7); ctx.fill();
    ctx.strokeStyle = '#c98f5e'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(hx, hy, 4.4, 0.4, 2.6); ctx.stroke();
  }
  if (sweeping) for (let i = 0; i < 9; i++) { // ice spray off the pad
    const px = headX + 18 + rnd(i, Math.floor(t * 9)) * 34, py = headY + 8 + (rnd(i, 31) - 0.5) * 30;
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(px, py, 1.5 + rnd(i, 32) * 2.6, 0, 7); ctx.fill();
  }
}

// Sweeper in full stride: bent knees, leaning torso, both arms down the shaft.
function sweeper(ctx, x, y, side, jacket, t, sweeping) {
  const bob = sweeping ? Math.abs(Math.sin(t * 13 + side)) * 3 : 0;
  const hip = [x, y + 6 - bob], sho = [x + 13, y - 34 - bob];
  ctx.fillStyle = '#0e2c3d50'; ctx.beginPath(); ctx.ellipse(x + 8, y + 52, 36, 8, 0, 0, 7); ctx.fill();
  limb(ctx, [hip[0], hip[1], x - 15, y + 30, x - 27, y + 48], 11, '#22363f'); // back leg extended
  limb(ctx, [hip[0], hip[1], x + 19, y + 27 - bob, x + 15, y + 49], 11, '#2e4049'); // front leg bent
  shoe(ctx, x - 29, y + 50, -1); shoe(ctx, x + 17, y + 51, 1);
  torso(ctx, (hip[0] + sho[0]) / 2, (hip[1] + sho[1]) / 2, 37, 52, jacket, 0.3);
  head(ctx, sho[0] + 7, sho[1] - 17, 12.5, jacket, 1);
  const scrub = sweeping ? Math.sin(t * 26 + side * 2) * 9 : 0;
  const headX = x + 74 + scrub, headY = y + 44 + side * 5;
  const hand1 = [x + 47 + scrub * 0.7, y + 12 - bob]; // lower hand
  const hand2 = [x + 30 + scrub * 0.45, y - 12 - bob]; // upper hand
  limb(ctx, [sho[0] + 4, sho[1] + 4, x + 34, y - 2 - bob, hand1[0], hand1[1]], 9.5, jacket); // far arm
  broom(ctx, headX, headY, hand1, hand2, t, sweeping);
  limb(ctx, [sho[0] - 3, sho[1] + 8, x + 20, y - 14 - bob, hand2[0], hand2[1]], 9.5, jacket); // near arm over shaft
  ctx.fillStyle = '#e8b98d'; ctx.beginPath(); ctx.arc(hand2[0], hand2[1], 6.2, 0, 7); ctx.fill();
}
function drawSweepers(ctx, stone, sweeping, t) {
  if (!stone) return;
  const [x, y] = toPx(stone.x, stone.y);
  sweeper(ctx, x - 58, y - 74, -1, '#2456a6', t, sweeping);
  sweeper(ctx, x - 58, y + 30, 1, '#147a5e', t, sweeping);
}

// Delivery thrower: low slide, trailing leg straight, arm down to the handle.
function thrower(ctx, t) {
  const [hx, hy] = toPx(SHEET.hackX + 0.4, 0);
  const x = hx + 58, y = hy + 26, bob = Math.sin(t * 2.2) * 1.6;
  ctx.fillStyle = '#0e2c3d50'; ctx.beginPath(); ctx.ellipse(x + 16, y + 46, 66, 10, 0, 0, 7); ctx.fill();
  limb(ctx, [x - 2, y + 8, x - 44, y + 22, x - 78, y + 34], 12, '#22363f'); // trailing leg straight back
  shoe(ctx, x - 82, y + 36, -1);
  limb(ctx, [x - 2, y + 8, x + 30, y + 16, x + 34, y + 42], 12, '#2e4049'); // sliding leg, shin down
  shoe(ctx, x + 38, y + 44, 1);
  torso(ctx, x + 8, y - 16 + bob, 40, 56, '#e23b2e', 0.52); // torso leaning into slide
  head(ctx, x + 30, y - 48 + bob, 13.5, '#e23b2e', 1);
  limb(ctx, [x - 4, y - 30 + bob, x - 34, y - 12, x - 52, y + 8], 10, '#e23b2e'); // balance arm back
  ctx.fillStyle = '#e8b98d'; ctx.beginPath(); ctx.arc(x - 53, y + 9, 6.4, 0, 7); ctx.fill();
  stoneAt(ctx, x + 84, y + 30, 27, TEAMS.you, 0.35);
  limb(ctx, [x + 22, y - 26 + bob, x + 52, y - 2, x + 78, y + 12], 10, '#e23b2e'); // delivery arm to handle
  ctx.fillStyle = '#e8b98d'; ctx.beginPath(); ctx.arc(x + 79, y + 13, 6.6, 0, 7); ctx.fill();
}
// Standing teammate holding broom upright (fills mid-left, gives scale)
function teammate(ctx, x, y, jacket, t) {
  const bob = Math.sin(t * 2.6 + x) * 1.8;
  ctx.fillStyle = '#0e2c3d50'; ctx.beginPath(); ctx.ellipse(x, y + 54, 30, 7.5, 0, 0, 7); ctx.fill();
  limb(ctx, [x, y + 8, x - 10, y + 30, x - 13, y + 50], 11, '#22363f');
  limb(ctx, [x, y + 8, x + 11, y + 30, x + 14, y + 50], 11, '#2e4049');
  shoe(ctx, x - 14, y + 52, -1); shoe(ctx, x + 16, y + 52, 1);
  torso(ctx, x, y - 16 + bob, 38, 54, jacket, 0.04);
  head(ctx, x + 2, y - 56 + bob, 13, jacket, 1);
  broom(ctx, x + 34, y + 46, [x + 27, y + 14], [x + 21, y - 16 + bob], t, false);
  limb(ctx, [x + 12, y - 34 + bob, x + 26, y - 20, x + 21, y - 16 + bob], 9.5, jacket);
  limb(ctx, [x - 13, y - 32 + bob, x - 24, y - 8, x - 20, y + 12], 9.5, jacket);
  ctx.fillStyle = '#e8b98d'; ctx.beginPath(); ctx.arc(x - 20, y + 13, 6, 0, 7); ctx.fill();
}

function sheet(ctx, t, zoomed = false, people = true) {
  const [x0, y0] = toPx(0, -SHEET.halfWidth), [x1, y1] = toPx(SHEET.length, SHEET.halfWidth);
  ctx.fillStyle = '#00000040'; ctx.beginPath(); ctx.roundRect(x0 - 16, y0 - 4, x1 - x0 + 32, y1 - y0 + 48, 18); ctx.fill();
  const board = ctx.createLinearGradient(0, y0 - 18, 0, y1 + 30); // boards + side wall
  board.addColorStop(0, '#a9713f'); board.addColorStop(0.5, '#96683a'); board.addColorStop(1, '#5f3d20');
  ctx.fillStyle = board; ctx.beginPath(); ctx.roundRect(x0 - 18, y0 - 18, x1 - x0 + 36, y1 - y0 + 48, 16); ctx.fill();
  ctx.strokeStyle = '#5a3a1e88'; ctx.lineWidth = 2;
  for (let x = x0; x < x1; x += 72) {
    ctx.beginPath(); ctx.moveTo(x, y0 - 18); ctx.lineTo(x, y0 - 3); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x, y1 + 3); ctx.lineTo(x, y1 + 30); ctx.stroke();
  }
  ctx.fillStyle = '#ffd75e'; ctx.font = '900 14px system-ui'; ctx.textAlign = 'center';
  ctx.fillText('🏮 LANTERN CUP · BUTTON OR BUST · SWEEP BENDS THE STONE 🏮', W / 2, y1 + 23);
  const ice = ctx.createLinearGradient(x0, y0, x1, y1);
  ice.addColorStop(0, '#f4fbfd'); ice.addColorStop(0.38, '#c9e6f2'); ice.addColorStop(0.72, '#e8f5fa'); ice.addColorStop(1, '#aed6ea');
  ctx.fillStyle = ice; ctx.beginPath(); ctx.roundRect(x0, y0, x1 - x0, y1 - y0, 10); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.roundRect(x0, y0, x1 - x0, y1 - y0, 10); ctx.clip();
  // Painted centre-ice logo under the surface (fills mid-left, originality)
  ctx.save(); ctx.translate(520, OY); ctx.scale(1, 0.8);
  ctx.strokeStyle = '#2456a633'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.arc(0, 0, 118, 0, 7); ctx.stroke();
  ctx.strokeStyle = '#d63a2f2e'; ctx.beginPath(); ctx.arc(0, 0, 76, 0, 7); ctx.stroke();
  ctx.fillStyle = '#173a5e30'; ctx.font = '900 34px system-ui'; ctx.textAlign = 'center';
  ctx.fillText('BUTTON', 0, -6); ctx.fillText('OR BUST', 0, 34);
  ctx.font = '44px system-ui'; ctx.fillText('🏮', 0, -52);
  ctx.restore();
  for (const [px, py, len, ang] of scratches) {
    const [cx, cy] = toPx(px, py);
    ctx.strokeStyle = '#ffffffa8'; ctx.lineWidth = 1.6; ctx.beginPath();
    ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(ang) * len * SX, cy + Math.sin(ang) * len * SY); ctx.stroke();
  }
  for (const [px, py, r, s] of pebbles) {
    const [cx, cy] = toPx(px, py);
    ctx.fillStyle = s > 0.92 ? '#ffffff' : '#ffffff80';
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill();
    if (s > 0.965) { ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(cx - 6, cy); ctx.lineTo(cx + 6, cy);
      ctx.moveTo(cx, cy - 6); ctx.lineTo(cx, cy + 6); ctx.stroke(); }
  }
  for (let x = 110; x < W; x += 104) { // lantern reflections streaking on ice
    const g = ctx.createLinearGradient(0, y0, 0, y0 + 130);
    g.addColorStop(0, 'rgba(255,176,58,.30)'); g.addColorStop(1, 'rgba(255,176,58,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, y0 + 58, 13, 62, 0, 0, 7); ctx.fill();
    const g2 = ctx.createLinearGradient(0, y1, 0, y1 - 130);
    g2.addColorStop(0, 'rgba(255,176,58,.26)'); g2.addColorStop(1, 'rgba(255,176,58,0)');
    ctx.fillStyle = g2; ctx.beginPath(); ctx.ellipse(x + 40, y1 - 58, 13, 62, 0, 0, 7); ctx.fill();
  }
  const sheen = ctx.createLinearGradient(x0, y0, x1, y1);
  sheen.addColorStop(0.16, '#ffffff00'); sheen.addColorStop(0.33, '#ffffff59');
  sheen.addColorStop(0.46, '#ffffff00'); sheen.addColorStop(0.72, '#ffffff40'); sheen.addColorStop(0.85, '#ffffff00');
  ctx.fillStyle = sheen; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
  const [fgx] = toPx(SHEET.hogX, 0), [fgx2] = toPx(SHEET.teeX - SHEET.houseR, 0);
  ctx.fillStyle = '#f2b70524'; ctx.fillRect(fgx, y0, fgx2 - fgx, y1 - y0);
  ctx.strokeStyle = '#3a7ca566'; ctx.lineWidth = 3; ctx.setLineDash([14, 10]);
  ctx.beginPath(); ctx.moveTo(x0, OY); ctx.lineTo(x1, OY); ctx.stroke(); ctx.setLineDash([]);
  const house = (cx, cy, scale, alpha) => { // elliptical rings, glossy depth
    const rings = [[SHEET.houseR, '#1d4b96', '#4a82d4'], [1.62, '#dfe9ee', '#ffffff'],
      [0.95, '#c22e24', '#f0665a'], [0.34, '#dfe9ee', '#ffffff']];
    ctx.save(); ctx.globalAlpha = alpha;
    for (const [r, dark, light] of rings) {
      const rx = r * SX * scale, ry = r * SY * scale;
      ctx.fillStyle = '#0e2c3d2e'; ctx.beginPath(); ctx.ellipse(cx + 4, cy + 7, rx, ry, 0, 0, 7); ctx.fill();
      const g = ctx.createRadialGradient(cx - rx * 0.4, cy - ry * 0.45, rx * 0.15, cx, cy, rx);
      g.addColorStop(0, light); g.addColorStop(1, dark);
      ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = '#ffffffc4'; ctx.lineWidth = 3; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.ellipse(cx, cy, rx * 0.93, ry * 0.93, 0, Math.PI * 1.08, Math.PI * 1.55); ctx.stroke();
      ctx.strokeStyle = '#0e2c3d33'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, 7); ctx.stroke();
    }
    ctx.strokeStyle = '#173a5e99'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(cx - SHEET.houseR * SX * scale, cy); ctx.lineTo(cx + SHEET.houseR * SX * scale, cy); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx, cy - SHEET.houseR * SY * scale); ctx.lineTo(cx, cy + SHEET.houseR * SY * scale); ctx.stroke();
    ctx.fillStyle = '#173a5e'; ctx.beginPath(); ctx.ellipse(cx, cy, 8, 9.5, 0, 0, 7); ctx.fill();
    ctx.restore();
  };
  const [fx, fy] = toPx(3.4, 0);
  house(fx, fy, 0.82, 0.5); // delivery-end house, strong left anchor
  const [hx, hy] = toPx(SHEET.teeX, 0);
  house(hx, hy, 1, 1); // THE HOUSE
  const line = (x, col, w) => { const [lx] = toPx(x, 0); ctx.strokeStyle = col; ctx.lineWidth = w;
    ctx.beginPath(); ctx.moveTo(lx, y0); ctx.lineTo(lx, y1); ctx.stroke(); };
  line(SHEET.hogX, '#d63a2f', 8); line(SHEET.backX, '#2456a6', 5);
  const [hackX] = toPx(SHEET.hackX, 0); // hack footholds
  for (const dy of [-30, 30]) {
    ctx.fillStyle = '#33566b'; ctx.beginPath(); ctx.roundRect(hackX - 20, OY + dy - 9, 26, 18, 5); ctx.fill();
    ctx.fillStyle = '#f2b705'; ctx.fillRect(hackX - 20, OY + dy - 3, 26, 6);
  }
  ctx.restore();
  if (!zoomed) {
    ctx.font = '800 11px system-ui'; ctx.textAlign = 'center'; ctx.fillStyle = '#173a5e99';
    ctx.fillText('HOG LINE', ...toPx(SHEET.hogX, SHEET.halfWidth - 0.22));
    ctx.fillText('FREE-GUARD ZONE', ...toPx(15.9, SHEET.halfWidth - 0.22));
    ctx.fillText('THE HOUSE', ...toPx(SHEET.teeX, -SHEET.houseR - 0.32));
    ctx.fillText('DELIVERY END', fx, OY - 126);
    // Waiting-stone rack on a wooden bench, bottom-left
    ctx.fillStyle = '#7c4f2c'; ctx.beginPath(); ctx.roundRect(58, 512, 216, 14, 6); ctx.fill();
    ctx.fillRect(70, 526, 12, 20); ctx.fillRect(250, 526, 12, 20);
    for (let i = 0; i < 8; i++)
      stoneAt(ctx, 88 + (i % 4) * 52, 462 + Math.floor(i / 4) * 38, 16, i % 2 ? TEAMS.rival : TEAMS.you, i * 0.7);
    ctx.fillStyle = '#173a5e'; ctx.font = '800 11px system-ui'; ctx.textAlign = 'left';
    ctx.fillText('WAITING STONES', 62, 440);
    ctx.fillStyle = '#173a5e99'; ctx.font = '800 11px system-ui'; ctx.textAlign = 'left'; ctx.fillText('ICE −4.5°C · SPEED 24.5s', 306, 520);
    if (people) { teammate(ctx, 392, 196, '#2456a6', t); thrower(ctx, t); }
  }
}

// Big golden cup on a podium + confetti (final scene hero)
function trophy(ctx, t) {
  const cx = 390, cy = 344;
  ctx.fillStyle = '#0d2b3acc'; ctx.beginPath(); ctx.roundRect(cx - 192, cy - 192, 384, 384, 24); ctx.fill();
  ctx.strokeStyle = '#f2b705'; ctx.lineWidth = 3; ctx.stroke();
  for (let i = 0; i < 70; i++) {
    ctx.fillStyle = `hsl(${Math.floor(rnd(i, 41) * 360)} 80% 62%)`;
    ctx.save(); ctx.translate(cx - 180 + rnd(i, 42) * 360, cy - 182 + rnd(i, 43) * 360);
    ctx.rotate(rnd(i, 44) * 3); ctx.fillRect(-5, -2, 10, 4); ctx.restore();
  }
  const gold = ctx.createLinearGradient(cx - 95, cy - 150, cx + 95, cy + 60);
  gold.addColorStop(0, '#ffe89a'); gold.addColorStop(0.45, '#f2b705'); gold.addColorStop(1, '#b97e04');
  ctx.strokeStyle = gold; ctx.lineWidth = 17; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(cx - 108, cy - 78, 52, Math.PI * 0.55, Math.PI * 1.5); ctx.stroke();
  ctx.beginPath(); ctx.arc(cx + 108, cy - 78, 52, Math.PI * 1.5, Math.PI * 0.45); ctx.stroke();
  ctx.fillStyle = gold; ctx.beginPath();
  ctx.moveTo(cx - 98, cy - 152); ctx.lineTo(cx + 98, cy - 152);
  ctx.quadraticCurveTo(cx + 92, cy - 8, cx + 34, cy + 26);
  ctx.lineTo(cx - 34, cy + 26); ctx.quadraticCurveTo(cx - 92, cy - 8, cx - 98, cy - 152); ctx.fill();
  ctx.fillStyle = '#ffffff88'; ctx.beginPath(); ctx.ellipse(cx - 52, cy - 96, 20, 52, 0.25, 0, 7); ctx.fill();
  ctx.font = '54px system-ui'; ctx.textAlign = 'center'; ctx.fillText('🏮', cx, cy - 62);
  ctx.fillStyle = gold; ctx.fillRect(cx - 17, cy + 26, 34, 44);
  ctx.beginPath(); ctx.roundRect(cx - 62, cy + 68, 124, 22, 8); ctx.fill();
  const wood = ctx.createLinearGradient(0, cy + 92, 0, cy + 168);
  wood.addColorStop(0, '#a9713f'); wood.addColorStop(1, '#6e4525');
  ctx.fillStyle = wood; ctx.beginPath(); ctx.roundRect(cx - 150, cy + 92, 300, 76, 10); ctx.fill();
  ctx.fillStyle = '#ffd75e'; ctx.font = '900 30px system-ui';
  ctx.fillText('LANTERN CUP', cx, cy + 128);
  ctx.font = '800 19px system-ui'; ctx.fillStyle = '#ffffff';
  ctx.fillText('★ CHAMPION ★', cx, cy + 156);
  stoneAt(ctx, cx - 158, cy + 130, 27, TEAMS.you, 0.5, true);
  stoneAt(ctx, cx + 158, cy + 130, 27, TEAMS.rival, -0.5);
}


// Weight -> speed gauge: the dial number visibly becomes stone speed.
function speedGauge(ctx, x, y, weight, speed, live) {
  const w = 196, h = 40;
  ctx.fillStyle = '#0d2b3ae6'; ctx.beginPath(); ctx.roundRect(x - w / 2, y - h / 2, w, h, 12); ctx.fill();
  ctx.strokeStyle = '#f2b705'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.font = '900 15px system-ui'; ctx.textAlign = 'center';
  ctx.fillText(`${live ? 'SPEED' : 'WEIGHT ' + weight + ' →'} ${speed.toFixed(1)} m/s`, x, y - 3);
  ctx.fillStyle = '#ffffff33'; ctx.beginPath(); ctx.roundRect(x - 82, y + 6, 164, 8, 4); ctx.fill();
  const g = ctx.createLinearGradient(x - 82, 0, x + 82, 0);
  g.addColorStop(0, '#22c58d'); g.addColorStop(0.65, '#ffd75e'); g.addColorStop(1, '#e23b2e');
  ctx.fillStyle = g; ctx.beginPath();
  ctx.roundRect(x - 82, y + 6, Math.max(10, 164 * Math.min(1, speed / 6.4)), 8, 4); ctx.fill();
}
function countingStones(state) {
  const inPlay = state.stones.map((s) => ({ s, d: distToButton(s) }))
    .filter((o) => o.d <= SHEET.houseR + SHEET.stoneR).sort((p, q) => p.d - q.d);
  if (!inPlay.length) return [];
  const winner = inPlay[0].s.team;
  const rivalBest = inPlay.find((o) => o.s.team !== winner)?.d ?? Infinity;
  return inPlay.filter((o) => o.s.team === winner && o.d < rivalBest).map((o) => o.s);
}
export function drawScene(ctx, state, t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  surroundings(ctx, t);
  ctx.save();
  if (state.camera === 'house') { ctx.translate(W / 2, H / 2); ctx.scale(1.45, 1.45); ctx.translate(-802, -330); }
  if (state.camera === 'follow' && state.focus) {
    const [fx] = toPx(state.focus.x, 0);
    ctx.translate(Math.max(-600, Math.min(0, W / 2 - fx * 1.4)), 0); ctx.scale(1.4, 1.4); ctx.translate(0, -86);
  }
  sheet(ctx, t, state.camera !== 'sheet', !state.trophy);
  for (const s of state.stones) { // saturated sparkling brush trail
    if (s.trail.length < 2) continue;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (const [w, col] of [[32, '#00b37a59'], [18, '#00d68f8c'], [8, '#5ff5c2e6'], [3, '#ffffff']]) {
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
    pts.forEach((p, i) => { if (i % 5 || i === 0) return; const [gx, gy] = toPx(p.x, p.y);
      ctx.strokeStyle = '#ff7a1acc'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(gx, gy, 17, 13.5, 0, 0, 7); ctx.stroke(); });
    const [lx, ly] = toPx(10.6, state.aimY * 0.55 - 1.15);
    ctx.fillStyle = '#b34a00'; ctx.font = '900 14px system-ui'; ctx.textAlign = 'center';
    ctx.fillText(state.curl > 0 ? 'PREDICTED CURL ↻' : '↺ PREDICTED CURL', lx, ly);
  }
  if (state.replayPath?.length > 1) {
    ctx.strokeStyle = '#9333ea'; ctx.lineWidth = 5; ctx.setLineDash([4, 8]); ctx.beginPath();
    state.replayPath.forEach((p, i) => { const [x, y] = toPx(p.x, p.y); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
    ctx.stroke(); ctx.setLineDash([]);
    const rp = state.replayPath[Math.floor(state.replayPath.length * 0.5)];
    const [rx, ry] = toPx(rp.x, rp.y);
    ctx.fillStyle = '#7e22ce'; ctx.font = '900 14px system-ui'; ctx.textAlign = 'center';
    ctx.fillText('↩ REPLAY GHOST', rx, ry - 26);
  }
  const shot = state.stones.filter((s) => distToButton(s) <= SHEET.houseR + SHEET.stoneR)
    .sort((a, b) => distToButton(a) - distToButton(b))[0];
  for (const s of state.stones) drawStone(ctx, s, s === shot, s === state.movingStone);
  countingStones(state).forEach((s, i) => { const [x, y] = toPx(s.x, s.y);
    ctx.strokeStyle = '#00a86b'; ctx.lineWidth = 4; ctx.setLineDash([7, 5]);
    ctx.beginPath(); ctx.ellipse(x, y + 4, 34, 27, 0, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = '#00a86b'; ctx.beginPath(); ctx.arc(x + 30, y - 24, 11, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '900 13px system-ui'; ctx.textAlign = 'center';
    ctx.fillText('✓', x + 30, y - 19); });
  if (shot) { const [x, y] = toPx(shot.x, shot.y);
    ctx.strokeStyle = '#f2b705'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(x, y + 4, 40, 32, 0, 0, 7); ctx.stroke();
    pill(ctx, x, y - 52, '★ SHOT STONE', '900 12px system-ui', '#ffd75e', 'center'); }
  if (state.aiming && state._aimEnd) { const [ex, ey] = toPx(state._aimEnd.x, state._aimEnd.y);
    ctx.strokeStyle = '#e23b2e'; ctx.lineWidth = 5; ctx.setLineDash([8, 6]);
    ctx.beginPath(); ctx.arc(ex, ey, SHEET.stoneR * SX * 1.55, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = '#e23b2e'; ctx.beginPath(); ctx.arc(ex, ey, 5, 0, 7); ctx.fill(); }
  if (state.movingStone) drawSweepers(ctx, state.movingStone, state.sweeping, t);
  if (state.aiming) speedGauge(ctx, 252, 196, state.weight, state.aimSpeed, false);
  if (state.movingStone) { const [mx, my] = toPx(state.movingStone.x, state.movingStone.y);
    speedGauge(ctx, mx, my + 104, state.weight,
      Math.hypot(state.movingStone.vx, state.movingStone.vy), true); }
  for (const p of state.particles) {
    const [x, y] = toPx(p.x, p.y), r = 32 + (1 - p.life) * 48;
    ctx.strokeStyle = `rgba(255,183,5,${p.life})`; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke();
    ctx.fillStyle = `rgba(255,235,160,${p.life})`;
    for (let i = 0; i < 8; i++) { const a = i * 0.785 + 0.4;
      ctx.beginPath(); ctx.arc(x + Math.cos(a) * r * 1.25, y + Math.sin(a) * r * 1.25, 4.5, 0, 7); ctx.fill(); }
    pill(ctx, x, y - r - 20, '💥 HIT!', '900 18px system-ui', '#ffb3a7', 'center');
  }
  ctx.restore();
  if (state.trophy) trophy(ctx, t);
  const proj = state.projection; // ONE status strip: mechanic · state · counting · camera
  ctx.fillStyle = '#0d2b3ae8'; ctx.beginPath(); ctx.roundRect(14, 8, W - 28, 42, 14); ctx.fill();
  ctx.strokeStyle = '#f2b705'; ctx.lineWidth = 2; ctx.stroke();
  ctx.textAlign = 'left'; ctx.fillStyle = '#ffd75e'; ctx.font = '900 20px system-ui';
  ctx.fillText('🏮 SWEEP BENDS THE STONE', 30, 37);
  ctx.textAlign = 'center'; ctx.fillStyle = '#ffffff'; ctx.font = '900 18px system-ui';
  ctx.fillText(state.strip, W / 2 + 60, 37);
  ctx.textAlign = 'right'; ctx.fillStyle = '#7ef0c1'; ctx.font = '900 17px system-ui';
  ctx.fillText(`${proj.team ? `COUNTING ${TEAMS[proj.team].name} +${proj.points}` : 'HOUSE EMPTY'} · 📷 ${state.camera.toUpperCase()} CAM`, W - 30, 37);
}
