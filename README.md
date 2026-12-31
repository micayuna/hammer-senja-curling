# BUTTON OR BUST — Curling: Sweep Bends the Stone

![make.fun](https://make.fun/badge/best-curling-game-20261228-2125.svg)
![rank](https://make.fun/badge/best-curling-game-20261228-2125/micayuna/hammer-senja-curling/rank.svg)
![reward](https://make.fun/badge/best-curling-game-20261228-2125/micayuna/hammer-senja-curling/reward.svg)

[make.fun competition](https://make.fun/c/best-curling-game-20261228-2125)

A complete curling game in the browser: 8 ends against Bimo the AI skip,
hammer and last-stone advantage, free-guard rule, hog line, draw / guard /
takeout / freeze shot calls, curl you can read on the aim line — and the
signature mechanic: **sweeping bends the stone** toward your broom side
while carrying it farther, leaving a polished brush trail on the ice.

v3 polish: one status strip, weight→speed gauge by the stone, predicted-curl ghosts, shot/counting stone markers, House/Follow cams + replay ghost in frame.

Play: open `game/index.html` (no network, no build step). Mouse aims,
↑/↓ weight, Q/E curl, SPACE throws, hold S to sweep, C camera
(Sheet/House/Follow), R replay ghost, H help.

Source split by job: `game/js/config.js` (sheet + shot calls),
`physics.js` (slide, curl, sweep bend, collisions, scoring),
`ai-skip.js` (Bimo reads the house), `rink-art.js` (top-down lantern rink),
`hud.js` (scoreboard), `audio.js` (WebAudio), `main-game.js` (match flow).

MIT licensed. Original names, art and sounds.
