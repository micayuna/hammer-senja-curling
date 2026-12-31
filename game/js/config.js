// config.js — sheet geometry, teams and shot-call presets (one job: constants)
export const SHEET = {
  length: 24, halfWidth: 3.4, hackX: 1.5, hogX: 12, teeX: 19.5,
  backX: 22.3, houseR: 2.4, stoneR: 0.36, stonesPerEnd: 8,
};
export const TEAMS = {
  you:   { name: 'YOU',  color: '#e23b2e', dark: '#8f1d14', light: '#ff9a8a' },
  rival: { name: 'BIMO', color: '#f2b705', dark: '#9a7203', light: '#ffe08a' },
};
// Weight is a 30..100 dial; speed maps it onto real slide distance.
export const speedForWeight = (w) => 1.4 + (w / 100) * 5.0;
export const weightForSpeed = (v) => Math.round(((v - 1.4) / 5.0) * 100);
export function weightName(w) {
  if (w < 48) return 'Guard'; if (w < 58) return 'Draw'; if (w < 66) return 'Button';
  if (w < 76) return 'Hit & roll'; if (w < 88) return 'Takeout'; return 'Peel!';
}
export const SHOT_CALLS = {
  draw:    { label: 'DRAW',    weight: 62, blurb: 'Draw to the button — closest stone scores.' },
  guard:   { label: 'GUARD',   weight: 47, blurb: 'Guard the front — protect the house, free-guard rule applies.' },
  takeout: { label: 'TAKEOUT', weight: 84, blurb: 'Takeout — smash their best stone out of the house.' },
  freeze:  { label: 'FREEZE',  weight: 66, blurb: 'Freeze onto a stone — leave them nothing to hit.' },
};
export const distToButton = (s) => Math.hypot(s.x - SHEET.teeX, s.y);
export const inHouse = (s) => distToButton(s) <= SHEET.houseR + SHEET.stoneR;
export const inFreeGuardZone = (s) =>
  s.x > SHEET.hogX && s.x < SHEET.teeX - SHEET.houseR && Math.abs(s.y) < SHEET.houseR && !inHouse(s);
