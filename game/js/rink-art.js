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
  const sky = ctx.createLinearGradient(0, 0, 0, H); // dark arena: ice pops
  sky.addColorStop(0, '#0a2436'); sky.addColorStop(0.5, '#123c52'); sky.addColorStop(1, '#081c2b');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
  for (const cx of [240, 640, 1040]) { // arena spotlights onto the sheet
    const g = ctx.createRadialGradient(cx, 330, 40, cx, 330, 430);
    g.addColorStop(0, 'rgba(190,230,255,.34)'); g.addColorStop(1, 'rgba(190,230,255,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(cx, 330, 430, 300, 0, 0, 7); ctx.fill();
  }
  for (let x = 70; x <= 1240; x += 117) { // one thin lantern row, top only
    const y = 66 + Math.sin(x * 0.018) * 5;
    const glow = ctx.createRadialGradient(x, y, 2, x, y, 30);
    glow.addColorStop(0, 'rgba(255,190,80,.9)'); glow.addColorStop(1, 'rgba(255,190,80,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(x, y, 30, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffb03a'; ctx.beginPath(); ctx.ellipse(x, y, 8, 11, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#5a4030'; ctx.fillRect(x - 4, y - 13, 8, 3); ctx.fillRect(x - 4, y + 10, 8, 3);
  }
  ctx.fillStyle = '#ffd75e'; ctx.font = '900 21px system-ui'; ctx.textAlign = 'center';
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
  stoneAt(ctx, x, y, SHEET.stoneR * SX * (hero ? 1.95 : 1.58), TEAMS[s.team], s.angle, isShot);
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
  ctx.save(); ctx.translate(x, y); ctx.scale(1.28, 1.28); ctx.translate(-x, -y);
  sweeper(ctx, x - 66, y - 82, -1, '#2456a6', t, sweeping);
  sweeper(ctx, x - 66, y + 34, 1, '#147a5e', t, sweeping);
  ctx.restore();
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
  ctx.fillText('BUTTON OR BUST', W / 2, y1 + 23);
  const ice = ctx.createLinearGradient(x0, y0, x1, y1);
  ice.addColorStop(0, '#d9f0fb'); ice.addColorStop(0.38, '#8fc7e6'); ice.addColorStop(0.62, '#eaf7fd'); ice.addColorStop(1, '#6faed6');
  ctx.fillStyle = ice; ctx.beginPath(); ctx.roundRect(x0, y0, x1 - x0, y1 - y0, 10); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.roundRect(x0, y0, x1 - x0, y1 - y0, 10); ctx.clip();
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
  ctx.fillStyle = 'rgba(34,197,141,.16)'; ctx.fillRect(fgx, y0, fgx2 - fgx, y1 - y0);
  ctx.strokeStyle = '#3a7ca566'; ctx.lineWidth = 3; ctx.setLineDash([14, 10]);
  ctx.beginPath(); ctx.moveTo(x0, OY); ctx.lineTo(x1, OY); ctx.stroke(); ctx.setLineDash([]);
  const house = (cx, cy, scale, alpha) => { // elliptical rings, glossy depth
    const rings = [[SHEET.houseR, '#123f86', '#2f6fd0'], [1.62, '#eef6fa', '#ffffff'],
      [0.95, '#b81f16', '#f04438'], [0.34, '#ffffff', '#ffffff']];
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
  house(fx, fy, 0.98, 0.55); // delivery-end house, strong left anchor
  const [hx, hy] = toPx(SHEET.teeX, 0);
  house(hx, hy, 1.3, 1); // THE HOUSE — hero, fills right third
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
    ctx.font = '900 17px system-ui'; ctx.textAlign = 'center'; ctx.fillStyle = '#123f86';
    ctx.fillStyle = '#ffffff'; ctx.fillText('★ THE HOUSE ★', ...toPx(SHEET.teeX, -SHEET.houseR * 1.3 + 0.42));
    // Waiting-stone rack on a wooden bench, bottom-left
    ctx.fillStyle = '#7c4f2c'; ctx.beginPath(); ctx.roundRect(58, 512, 216, 14, 6); ctx.fill();
    ctx.fillRect(70, 526, 12, 20); ctx.fillRect(250, 526, 12, 20);
    for (let i = 0; i < 8; i++)
      stoneAt(ctx, 88 + (i % 4) * 52, 462 + Math.floor(i / 4) * 38, 19, i % 2 ? TEAMS.rival : TEAMS.you, i * 0.7);

    pill(ctx, toPx(SHEET.hogX, 0)[0], 530, 'HOG LINE', '900 16px system-ui', '#ffb3a7', 'center');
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


// Weight -> speed gauge: dial becomes speed; while sweeping it also shows
// the live carry delta (speed saved) and metres of bend, updated per frame.
function speedGauge(ctx, x, y, weight, speed, live, stone) {
  const w = live ? 392 : 230, h = live ? 64 : 46;
  ctx.fillStyle = '#0d2b3ae6'; ctx.beginPath(); ctx.roundRect(x - w / 2, y - h / 2, w, h, 14); ctx.fill();
  ctx.strokeStyle = live ? '#22c58d' : '#f2b705'; ctx.lineWidth = 3; ctx.stroke();
  ctx.textAlign = 'center';
  if (live) {
    const gain = stone?.sweepGain || 0, bend = Math.abs(stone?.bend || 0);
    ctx.fillStyle = '#ffffff'; ctx.font = '900 21px system-ui';
    ctx.fillText(`WEIGHT ${weight} → SPEED ${speed.toFixed(1)} m/s`, x, y - 8);
    ctx.fillStyle = '#5ff5c2'; ctx.font = '900 20px system-ui';
    ctx.fillText(`🧹 Δ +${gain.toFixed(2)} m/s · BEND ${bend.toFixed(2)} m · LIVE ↘`, x, y + 20);
  } else {
    ctx.fillStyle = '#ffffff'; ctx.font = '900 18px system-ui';
    ctx.fillText(`WEIGHT ${weight} → ${speed.toFixed(1)} m/s`, x, y - 4);
    ctx.fillStyle = '#ffffff33'; ctx.beginPath(); ctx.roundRect(x - 96, y + 7, 192, 9, 4); ctx.fill();
    const g = ctx.createLinearGradient(x - 96, 0, x + 96, 0);
    g.addColorStop(0, '#22c58d'); g.addColorStop(0.65, '#ffd75e'); g.addColorStop(1, '#e23b2e');
    ctx.fillStyle = g; ctx.beginPath();
    ctx.roundRect(x - 96, y + 7, Math.max(12, 192 * Math.min(1, speed / 6.4)), 9, 4); ctx.fill();
  }
}
// Live projected curve ahead of the moving stone: where sweep+curl take it.
function liveCurve(ctx, stone, sweeping, side) {
  let { x, y, vx, vy } = stone; const pts = [{ x, y }];
  for (let i = 0; i < 30; i++) {
    const sp = Math.hypot(vx, vy); if (sp < 0.25) break;
    const curl = stone.spin * 0.055 * Math.max(0, 1.15 - sp / 6);
    vx += (-vy / sp) * curl * 0.14; vy += (vx / sp) * curl * 0.14;
    if (sweeping) y += side * 0.24 * 0.14;
    const drag = Math.max(0, sp - 0.5 * 0.14) / sp; vx *= drag; vy *= drag;
    x += vx * 0.14; y += vy * 0.14; pts.push({ x, y });
  }
  if (pts.length < 3) return;
  ctx.strokeStyle = '#00a86b'; ctx.lineWidth = 8; ctx.setLineDash([16, 10]); ctx.lineCap = 'round';
  ctx.beginPath(); pts.forEach((p, i) => { const [px, py] = toPx(p.x, p.y); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); });
  ctx.stroke(); ctx.setLineDash([]);
  const end = pts[pts.length - 1], [ex, ey] = toPx(end.x, end.y);
  ctx.strokeStyle = '#00a86b'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.ellipse(ex, ey, 30, 24, 0, 0, 7); ctx.stroke();
}
// House cam proof: dashed 12 ft ring + measured line shot stone -> button.
function houseMeasure(ctx, shot) {
  const toScreen = (x, y) => { const [px, py] = toPx(x, y);
    return [W / 2 + (px - 802) * 1.45, H / 2 + (py - 330) * 1.45]; };
  const [bx, by] = toScreen(SHEET.teeX, 0);
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4; ctx.setLineDash([14, 10]);
  ctx.beginPath(); ctx.ellipse(bx, by, SHEET.houseR * SX * 1.3 * 1.45, SHEET.houseR * SY * 1.3 * 1.45, 0, 0, 7);
  ctx.stroke(); ctx.setLineDash([]);
  pill(ctx, bx - 150, by - SHEET.houseR * SY * 1.3 * 1.45 + 34, '12 FT RING', '900 19px system-ui', '#ffffff', 'center');
  if (shot) {
    const [sx, sy] = toScreen(shot.x, shot.y);
    ctx.strokeStyle = '#ffd75e'; ctx.lineWidth = 5; ctx.setLineDash([10, 7]);
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(bx, by); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = '#ffd75e'; ctx.beginPath(); ctx.arc(bx, by, 9, 0, 7); ctx.fill();

  }
  ctx.fillStyle = '#0d2b3ae6'; ctx.beginPath(); ctx.roundRect(24, H - 78, 620, 54, 14); ctx.fill();
  ctx.strokeStyle = '#f2b705'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.font = '900 21px system-ui'; ctx.textAlign = 'center';
  ctx.fillText(`📷 HOUSE CAM · 12 FT RING · SHOT ${shot ? distToButton(shot).toFixed(2) : '—'} m TO BUTTON`, 334, H - 43);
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
    for (const [w, col] of [[46, '#00b37a66'], [26, '#00d68fa6'], [11, '#5ff5c2'], [4, '#ffffff']]) {
      ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath();
      s.trail.forEach((p, i) => { const [x, y] = toPx(p.x, p.y); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
      ctx.stroke();
    }
    s.trail.forEach((p, i) => { if (i % 3) return; const [x, y] = toPx(p.x, p.y);
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(x, y - 8 + (i % 5) * 4, 2.2, 0, 7); ctx.fill(); });
  }
  if (state.aiming) { // free-guard zone: first 4 stones may not remove guards here
    const [fx1, fy1] = toPx(SHEET.hogX, -SHEET.houseR), [fx2, fy2] = toPx(SHEET.teeX - SHEET.houseR, SHEET.houseR);
    ctx.fillStyle = 'rgba(34,197,141,.20)'; ctx.fillRect(fx1, fy1, fx2 - fx1, fy2 - fy1);
    ctx.strokeStyle = '#00a86b'; ctx.lineWidth = 3; ctx.setLineDash([10, 8]);
    ctx.strokeRect(fx1, fy1, fx2 - fx1, fy2 - fy1); ctx.setLineDash([]);
    pill(ctx, (fx1 + fx2) / 2, fy1 - 16, '🛡️ FREE-GUARD ZONE', '900 17px system-ui', '#5ff5c2', 'center');
    const pts = state.aimPath;
    ctx.strokeStyle = '#ff7a1a'; ctx.lineWidth = 7; ctx.setLineDash([15, 9]); ctx.beginPath();
    pts.forEach((p, i) => { const [x, y] = toPx(p.x, p.y); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
    ctx.stroke(); ctx.setLineDash([]);
    const end = pts[pts.length - 1]; state._aimEnd = end;
    pts.forEach((p, i) => { if (i % 5 || i === 0) return; const [gx, gy] = toPx(p.x, p.y);
      ctx.strokeStyle = '#ff7a1acc'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(gx, gy, 17, 13.5, 0, 0, 7); ctx.stroke(); });
    const [lx, ly] = toPx(9.7, state.aimY * 0.55 - 1.15);
    ctx.fillStyle = '#b34a00'; ctx.font = '900 14px system-ui'; ctx.textAlign = 'center';
    ctx.fillText(state.curl > 0 ? 'PREDICTED CURL ↻' : '↺ PREDICTED CURL', lx, ly);
  }
  if (state.replayPath?.length > 1) {
    ctx.strokeStyle = 'rgba(147,51,234,.45)'; ctx.lineWidth = 3; ctx.setLineDash([4, 8]); ctx.beginPath();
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
  if (state.camera !== 'house') countingStones(state).forEach((s, i) => { const [x, y] = toPx(s.x, s.y);
    ctx.strokeStyle = '#00a86b'; ctx.lineWidth = 4; ctx.setLineDash([7, 5]);
    ctx.beginPath(); ctx.ellipse(x, y + 4, 42, 34, 0, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = '#00a86b'; ctx.beginPath(); ctx.arc(x + 30, y - 24, 11, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '900 13px system-ui'; ctx.textAlign = 'center';
    ctx.fillText('✓', x + 30, y - 19); });
  if (shot) { const [x, y] = toPx(shot.x, shot.y);
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.ellipse(x, y + 4, 52, 42, 0, 0, 7); ctx.stroke();
    ctx.strokeStyle = TEAMS[shot.team].color; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.ellipse(x, y + 4, 52, 42, 0, 0, 7); ctx.stroke();
    pill(ctx, x, y - 62, '★ SHOT STONE', '900 16px system-ui', '#ffd75e', 'center'); }
  if (state.aiming && state._aimEnd) { const [ex, ey] = toPx(state._aimEnd.x, state._aimEnd.y);
    ctx.strokeStyle = '#e23b2e'; ctx.lineWidth = 5; ctx.setLineDash([8, 6]);
    ctx.beginPath(); ctx.arc(ex, ey, SHEET.stoneR * SX * 1.55, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = '#e23b2e'; ctx.beginPath(); ctx.arc(ex, ey, 5, 0, 7); ctx.fill(); }
  if (state.movingStone) { // rotation made visible: spin arc follows stone angle
    const ms = state.movingStone, [mx, my] = toPx(ms.x, ms.y);
    ctx.strokeStyle = '#ff7a1a'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    const a0 = ms.angle, a1 = ms.angle + ms.spin * 2.1;
    ctx.beginPath(); ctx.ellipse(mx, my + 4, 76, 61, 0, Math.min(a0, a1), Math.max(a0, a1)); ctx.stroke();
    const ea = a1, ex = mx + Math.cos(ea) * 76, ey = my + 4 + Math.sin(ea) * 61;
    ctx.fillStyle = '#ff7a1a'; ctx.save(); ctx.translate(ex, ey);
    ctx.rotate(ea + ms.spin * Math.PI / 2);
    ctx.beginPath(); ctx.moveTo(14, 0); ctx.lineTo(-8, -9); ctx.lineTo(-8, 9); ctx.closePath(); ctx.fill(); ctx.restore();
  }
  if (state.movingStone) liveCurve(ctx, state.movingStone, state.sweeping, state.sweepSide ?? 1);
  if (state.movingStone) drawSweepers(ctx, state.movingStone, state.sweeping, t);
  if (state.aiming) speedGauge(ctx, 252, 196, state.weight, state.aimSpeed, false);
  if (state.movingStone) { const [mx, my] = toPx(state.movingStone.x, state.movingStone.y);
    speedGauge(ctx, mx - 105, my + 118, state.weight,
      Math.hypot(state.movingStone.vx, state.movingStone.vy), true, state.movingStone); }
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
  if (state.camera === 'house') houseMeasure(ctx, shot);
  if (state.trophy) trophy(ctx, t);
  const proj = state.projection; // ONE status strip: mechanic · state · counting · camera
  ctx.fillStyle = '#0d2b3af2'; ctx.beginPath(); ctx.roundRect(14, 6, W - 28, 54, 16); ctx.fill();
  ctx.strokeStyle = '#f2b705'; ctx.lineWidth = 2; ctx.stroke();
  ctx.textAlign = 'left'; ctx.fillStyle = '#ffd75e'; ctx.font = '900 27px system-ui';
  ctx.fillText('SWEEP BENDS THE STONE', 30, 43);
  ctx.textAlign = 'center'; ctx.fillStyle = '#ffffff'; ctx.font = '900 19px system-ui';
  ctx.fillText(state.strip, W / 2 + 110, 42);
  ctx.textAlign = 'right'; ctx.fillStyle = '#7ef0c1'; ctx.font = '900 18px system-ui';
  ctx.fillText(`${proj.team ? `COUNTING ${TEAMS[proj.team].name} +${proj.points}` : 'HOUSE EMPTY'} · 📷 ${state.camera.toUpperCase()} CAM`, W - 30, 42);
}
