// audio.js — WebAudio stone rumble, hit click, sweep scrub, score chime
let ctx = null, muted = false;
const ac = () => (ctx ??= new (window.AudioContext || window.webkitAudioContext)());
export const toggleMute = () => (muted = !muted);
function tone(freq, dur, type = 'sine', gain = 0.12, slide = 0) {
  if (muted) return;
  const a = ac(), o = a.createOscillator(), g = a.createGain(), t = a.currentTime;
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
  g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur);
}
function noise(dur, freq, gain) {
  if (muted) return;
  const a = ac(), len = a.sampleRate * dur, buf = a.createBuffer(1, len, a.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = a.createBufferSource(); src.buffer = buf;
  const f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq;
  const g = a.createGain(); g.gain.value = gain;
  src.connect(f).connect(g).connect(a.destination); src.start();
}
export const soundThrow = () => { noise(0.7, 320, 0.10); tone(90, 0.5, 'sine', 0.06, -40); };
export const soundHit = (power) => { tone(1400 + power * 300, 0.09, 'triangle', 0.16); noise(0.08, 2400, 0.12); };
export const soundSweep = () => noise(0.16, 900, 0.05);
export const soundScore = (good) => [523, 659, 784].forEach((f, i) =>
  setTimeout(() => tone(good ? f : f / 1.5, 0.28, 'triangle', 0.12), i * 130));
export const soundClick = () => tone(700, 0.05, 'square', 0.04);
