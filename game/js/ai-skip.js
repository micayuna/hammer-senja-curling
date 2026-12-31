// ai-skip.js — Bimo the AI skip: reads the house, calls draw/guard/takeout
import { SHEET, distToButton, inHouse, weightForSpeed } from './config.js';
import { scoreHouse } from './physics.js';

// Returns {aimY, weight, curl, call} for the rival's next stone.
export function planAiShot(stones, stonesThrown, errorScale, rng = Math.random) {
  const err = () => (rng() * 2 - 1) * errorScale;
  const standing = scoreHouse(stones);
  const yourBest = stones.filter((s) => s.team === 'you' && inHouse(s))
    .sort((a, b) => distToButton(a) - distToButton(b))[0];
  const myGuard = stones.some((s) => s.team === 'rival' && s.x > SHEET.hogX && !inHouse(s));
  const late = stonesThrown >= 11;

  // Takeout: you hold shot stone late, or sit on the button any time.
  if (yourBest && (late || distToButton(yourBest) < 0.8) && stonesThrown >= 4) {
    const speed = Math.sqrt(2 * 0.55 * (yourBest.x - SHEET.hackX)) * 1.28;
    return { aimY: yourBest.y + err() * 0.8, weight: weightForSpeed(speed) + err() * 22,
             curl: yourBest.y >= 0 ? -1 : 1, call: 'TAKEOUT — Bimo removes your shot stone!' };
  }
  // Guard: protect a scoring position early.
  if (standing.team === 'rival' && !myGuard && stonesThrown < 8) {
    return { aimY: (standing.shot?.y ?? 0) + err(), weight: 47 + err() * 30,
             curl: 1, call: 'GUARD — Bimo covers the house.' };
  }
  // Draw: to the button, offset from traffic, curling in.
  const side = rng() < 0.5 ? -1 : 1;
  const targetY = side * (0.35 + rng() * 0.5);
  return { aimY: targetY + err(), weight: 62 + err() * 26, curl: -side,
           call: late ? 'DRAW — Bimo hunts the button with the hammer.' : 'DRAW — Bimo draws to the house.' };
}
