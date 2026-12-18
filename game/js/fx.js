// EMBERFALL feel: drifting embers on canvas, burst particles, floating
// numbers, and a tiny WebAudio synth (no audio files, no network).
const SUIT_COLOURS = { ember: "#ff7a33", tide: "#35c4e8", thorn: "#7ed957", star: "#c792ff" };
let canvas, ctx, particles = [], raf = 0, frozen = false;
export function initFx() {
  canvas = document.getElementById("ember-canvas");
  ctx = canvas.getContext("2d");
  const fit = () => { canvas.width = innerWidth; canvas.height = innerHeight; };
  fit(); addEventListener("resize", fit);
  for (let i = 0; i < 70; i++) particles.push(spawnEmber(true));
  const tick = () => { draw(); raf = requestAnimationFrame(tick); };
  tick();
}
function spawnEmber(anywhere = false) {
  return { x: Math.random() * innerWidth,
           y: anywhere ? Math.random() * innerHeight : innerHeight + 8,
           r: 0.8 + Math.random() * 2.4, vy: -(0.25 + Math.random() * 0.8),
           vx: (Math.random() - 0.5) * 0.35, life: 1, decay: 0,
           colour: ["#ffb03a", "#ff7a33", "#ffe29a", "#c792ff"][Math.floor(Math.random() * 4)] };
}
function draw() {
  if (!ctx) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (const p of particles) {
    ctx.globalAlpha = Math.max(0, Math.min(0.85, p.life));
    ctx.fillStyle = p.colour;
    ctx.shadowColor = p.colour; ctx.shadowBlur = 9;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    if (!frozen) {
      p.x += p.vx + Math.sin((p.y + p.r * 40) / 46) * 0.22;
      p.y += p.vy; p.vy += (p.gravity || 0);
      if (p.decay) p.life -= p.decay;
    }
  }
  ctx.globalAlpha = 1; ctx.shadowBlur = 0;
  particles = particles.filter(p => p.life > 0 && p.y > -16);
  while (particles.filter(p => !p.decay).length < 64) particles.push(spawnEmber());
}
export function freezeFx() { frozen = true; draw(); }
export function burstAt(x, y, suit = "ember", count = 26) {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2, sp = 0.6 + Math.random() * 3.4;
    particles.push({ x, y, r: 1 + Math.random() * 3, vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp - 1.1, gravity: 0.045, life: 1, decay: 0.016 + Math.random() * 0.02,
      colour: SUIT_COLOURS[suit] || "#ffb03a" });
  }
}
export function burstOnElement(el, suit, count) {
  if (!el) return;
  const r = el.getBoundingClientRect();
  burstAt(r.left + r.width / 2, r.top + r.height / 2, suit, count);
}
export function floater(text, el, cls = "") {
  const host = document.getElementById("floaters");
  const stage = document.getElementById("stage");
  if (!host || !el) return;
  const r = el.getBoundingClientRect(), s = stage.getBoundingClientRect();
  const scale = s.width / 1280 || 1;
  const d = document.createElement("div");
  d.className = "floater " + cls;
  d.textContent = text;
  d.style.left = ((r.left + r.width / 2 - s.left) / scale) + "px";
  d.style.top = ((r.top + r.height / 2 - s.top) / scale) + "px";
  host.appendChild(d);
  setTimeout(() => d.remove(), 1150);
}
export function celebrate() {
  for (let i = 0; i < 6; i++) {
    setTimeout(() => burstAt(innerWidth * (0.18 + Math.random() * 0.64),
      innerHeight * (0.2 + Math.random() * 0.4),
      ["ember", "tide", "thorn", "star"][i % 4], 44), i * 170);
  }
}
// ---- synth sfx ----
let audio = null, muted = false;
export function setMuted(value) { muted = value; return muted; }
export function isMuted() { return muted; }
function ensureAudio() {
  if (!audio) {
    try { audio = new (window.AudioContext || window.webkitAudioContext)(); } catch { audio = null; }
  }
  if (audio && audio.state === "suspended") audio.resume();
  return audio;
}
function tone(freq, dur = 0.16, type = "triangle", gain = 0.12, slideTo = null, delay = 0) {
  if (muted || !ensureAudio()) return;
  const t = audio.currentTime + delay;
  const osc = audio.createOscillator(), g = audio.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(audio.destination);
  osc.start(t); osc.stop(t + dur + 0.02);
}
function noise(dur = 0.18, gain = 0.1, delay = 0) {
  if (muted || !ensureAudio()) return;
  const t = audio.currentTime + delay;
  const buffer = audio.createBuffer(1, audio.sampleRate * dur, audio.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const src = audio.createBufferSource(); src.buffer = buffer;
  const filter = audio.createBiquadFilter(); filter.type = "lowpass"; filter.frequency.value = 900;
  const g = audio.createGain(); g.gain.value = gain;
  src.connect(filter).connect(g).connect(audio.destination);
  src.start(t);
}
export const sfx = {
  draw() { tone(660, 0.09, "sine", 0.05, 920); },
  summon() { tone(220, 0.22, "triangle", 0.13, 440); noise(0.14, 0.05); },
  spell() { tone(880, 0.3, "sine", 0.1, 1760); tone(1320, 0.24, "sine", 0.06, 1980, 0.07); },
  attack() { noise(0.16, 0.13); tone(160, 0.18, "sawtooth", 0.07, 70); },
  hurt() { tone(190, 0.2, "square", 0.08, 95); },
  death() { tone(420, 0.4, "triangle", 0.11, 60); noise(0.3, 0.08); },
  heal() { tone(523, 0.2, "sine", 0.09); tone(784, 0.28, "sine", 0.09, null, 0.1); },
  kindle() { noise(0.32, 0.1); tone(330, 0.3, "triangle", 0.08, 660); },
  resonance() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.3, "sine", 0.09, null, i * 0.08)); },
  turn() { tone(392, 0.16, "triangle", 0.08); tone(587, 0.2, "triangle", 0.08, null, 0.1); },
  win() { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.55, "triangle", 0.13, null, i * 0.14)); },
  lose() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.6, "triangle", 0.12, null, i * 0.2)); },
  click() { tone(740, 0.06, "sine", 0.05); },
};
