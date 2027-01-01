// hud.js — scoreboard, stone pips, end table, banner and status line
const $ = (id) => document.getElementById(id);
export function renderScoreboard(g) {
  $('endLabel').textContent = `${Math.min(g.end, g.totalEnds)} / ${g.totalEnds}`;
  $('scoreYou').textContent = g.score.you;
  $('scoreRival').textContent = g.score.rival;
  $('hammerLabel').textContent = g.hammer === 'you' ? 'YOU' : 'BIMO';
  const pips = (team) => Array.from({ length: 8 }, (_, i) =>
    `<span style="color:${i < g.thrown[team] ? '#5b7c8c' : team === 'you' ? '#ff8a7a' : '#ffd75e'}">●</span>`).join('');
  $('pipsYou').innerHTML = pips('you');
  $('pipsRival').innerHTML = pips('rival');
  let rows = '<table><tr><th>END</th>' +
    Array.from({ length: g.totalEnds }, (_, i) => `<th>${i + 1}</th>`).join('') + '<th>Σ</th></tr>';
  for (const team of ['you', 'rival']) {
    rows += `<tr><td>${team === 'you' ? 'YOU' : 'BIMO'}${g.hammer === team ? ' 🔨' : ''}</td>` +
      Array.from({ length: g.totalEnds }, (_, i) => `<td>${g.endScores[i]?.[team] ?? '·'}</td>`).join('') +
      `<td><b>${g.score[team]}</b></td></tr>`;
  }
  $('endTable').innerHTML = rows + '</table>';
}
let bannerTimer = 0;
export function showBanner(title, sub = '', sticky = false) {
  const b = $('banner');
  b.innerHTML = title + (sub ? `<small>${sub}</small>` : '');
  b.classList.remove('hidden');
  clearTimeout(bannerTimer);
  if (!sticky) bannerTimer = setTimeout(() => b.classList.add('hidden'), 2600);
}
export const hideBanner = () => $('banner').classList.add('hidden');
export const setStatus = (text) => { $('statusLine').textContent = text; };
