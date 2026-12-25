// All music and sound is generated here with WebAudio. No samples, nothing borrowed.
// The score is built on one theme: a slow rising four-note figure, "the sound of something being remembered".
let ctx = null, master, musicBus, sfxBus, reverb, started = false;
const state = { mode: null, step: 0, next: 0, tempo: 72, layer: { pad: null }, intensity: 0, volMusic: 0.6, volSfx: 0.8 };
const MOTIF = [0, 3, 7, 10]; // rising minor-seventh figure

export function initAudio(opts) {
  if (ctx) return;
  try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
  master = ctx.createGain(); master.gain.value = 0.9; master.connect(ctx.destination);
  reverb = ctx.createConvolver(); reverb.buffer = impulse(2.8, 2.2);
  const rvGain = ctx.createGain(); rvGain.gain.value = 0.35; reverb.connect(rvGain); rvGain.connect(master);
  musicBus = ctx.createGain(); musicBus.connect(master); musicBus.connect(reverb);
  sfxBus = ctx.createGain(); sfxBus.connect(master); const sr = ctx.createGain(); sr.gain.value = 0.25; sfxBus.connect(sr); sr.connect(reverb);
  setVolumes(opts?.music ?? 0.6, opts?.sfx ?? 0.8);
  started = true;
  schedule();
}
export function resumeAudio() { if (ctx && ctx.state === 'suspended') ctx.resume(); }
export function setVolumes(m, s) { state.volMusic = m; state.volSfx = s; if (!ctx) return; musicBus.gain.setTargetAtTime(m * 0.55, ctx.currentTime, 0.2); sfxBus.gain.setTargetAtTime(s, ctx.currentTime, 0.05); }

function impulse(sec, decay) {
  const len = ctx.sampleRate * sec, b = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay); }
  return b;
}
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);

function tone({ f, t = ctx.currentTime, dur = 0.3, type = 'sine', vol = 0.2, a = 0.01, r = 0.2, bus = sfxBus, filter = 0, q = 1, glide = 0, vib = 0, detune = 0 }) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (glide) o.frequency.exponentialRampToValueAtTime(Math.max(20, glide), t + dur); o.detune.value = detune;
  let node = o;
  if (vib) { const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = 5.2; lg.gain.value = vib; l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + dur + r); }
  if (filter) { const fl = ctx.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = filter; fl.Q.value = q; o.connect(fl); node = fl; }
  node.connect(g); g.connect(bus);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + a); g.gain.setValueAtTime(vol, t + Math.max(a, dur - r)); g.gain.exponentialRampToValueAtTime(0.0008, t + dur + r);
  o.start(t); o.stop(t + dur + r + 0.05);
}
function noise({ t = ctx.currentTime, dur = 0.2, vol = 0.2, filter = 2000, type = 'bandpass', q = 1, bus = sfxBus, sweep = 0 }) {
  const len = Math.max(1, Math.floor(ctx.sampleRate * (dur + 0.1))), b = ctx.createBuffer(1, len, ctx.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  const s = ctx.createBufferSource(); s.buffer = b; const f = ctx.createBiquadFilter(); f.type = type; f.frequency.setValueAtTime(filter, t); if (sweep) f.frequency.exponentialRampToValueAtTime(sweep, t + dur); f.Q.value = q;
  const g = ctx.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  s.connect(f); f.connect(g); g.connect(bus); s.start(t); s.stop(t + dur + 0.1);
}

// ---------- sound effects ----------
export function sfx(name, v = 1) {
  if (!ctx || !started) return; const t = ctx.currentTime;
  switch (name) {
    case 'hit': noise({ dur: 0.12, vol: 0.35 * v, filter: 900, q: 0.8 }); tone({ f: 120, glide: 60, dur: 0.12, type: 'sine', vol: 0.35 * v }); break;
    case 'heavy': noise({ dur: 0.25, vol: 0.45 * v, filter: 500, q: 0.7 }); tone({ f: 90, glide: 40, dur: 0.25, type: 'triangle', vol: 0.45 * v }); break;
    case 'perfect': tone({ f: 1568, dur: 0.05, type: 'sine', vol: 0.18, r: 0.5 }); tone({ f: 2349, dur: 0.05, type: 'sine', vol: 0.1, r: 0.6 }); noise({ dur: 0.08, vol: 0.25, filter: 1400 }); break;
    case 'parry': [1046, 1567, 2093, 2637].forEach((f, i) => tone({ f, dur: 0.02, type: 'sine', vol: 0.16 / (i + 1), r: 1.4, t: t + 0.002 * i })); noise({ dur: 0.05, vol: 0.2, filter: 5000 }); break;
    case 'break': [130.8, 155.6, 196, 233].forEach((f, i) => tone({ f, dur: 0.1, type: 'sawtooth', vol: 0.12, r: 1.2, filter: 1200, t: t + i * 0.03 })); noise({ dur: 0.4, vol: 0.3, filter: 300, q: 0.5 }); break;
    case 'whiff': noise({ dur: 0.15, vol: 0.12, filter: 1800, sweep: 600, q: 1.5 }); break;
    case 'dodge': noise({ dur: 0.22, vol: 0.14, filter: 600, sweep: 2400, q: 2 }); break;
    case 'hurt': tone({ f: 220, glide: 110, dur: 0.18, type: 'square', vol: 0.12, filter: 900 }); noise({ dur: 0.1, vol: 0.2, filter: 700 }); break;
    case 'rewind': tone({ f: 900, glide: 120, dur: 0.6, type: 'sawtooth', vol: 0.12, filter: 2200 }); tone({ f: 1200, glide: 160, dur: 0.6, type: 'sawtooth', vol: 0.06, filter: 2200, detune: 15 }); noise({ dur: 0.6, vol: 0.08, filter: 3000, sweep: 400 }); break;
    case 'age': noise({ dur: 0.7, vol: 0.18, filter: 300, sweep: 3000, q: 0.6 }); tone({ f: 80, glide: 200, dur: 0.6, type: 'triangle', vol: 0.15 }); break;
    case 'burst': tone({ f: 200, glide: 900, dur: 0.35, type: 'sawtooth', vol: 0.15, filter: 3000 }); noise({ dur: 0.5, vol: 0.3, filter: 1500, sweep: 200 }); break;
    case 'shock': for (let i = 0; i < 6; i++) noise({ t: t + i * 0.04, dur: 0.03, vol: 0.2, filter: 4000 + Math.random() * 3000, q: 4 }); break;
    case 'fire': noise({ dur: 0.8, vol: 0.2, filter: 800, sweep: 300, q: 0.4 }); break;
    case 'freeze': tone({ f: 2600, glide: 1800, dur: 0.3, type: 'sine', vol: 0.1, r: 0.6 }); noise({ dur: 0.3, vol: 0.12, filter: 6000 }); break;
    case 'step': noise({ dur: 0.04, vol: 0.05 * v, filter: 1200, q: 1 }); break;
    case 'ui': tone({ f: 660, dur: 0.03, type: 'triangle', vol: 0.08, r: 0.08 }); break;
    case 'flap': for (let i = 0; i < 5; i++) noise({ t: t + i * 0.025, dur: 0.012, vol: 0.06, filter: 3000, q: 3 }); break;
    case 'pickup': [784, 988, 1175].forEach((f, i) => tone({ f, t: t + i * 0.06, dur: 0.06, type: 'triangle', vol: 0.12, r: 0.25 })); break;
    case 'evidence': [523, 659, 784, 1046].forEach((f, i) => tone({ f, t: t + i * 0.07, dur: 0.08, type: 'triangle', vol: 0.12, r: 0.3 })); break;
    case 'level': MOTIF.concat([12]).forEach((n, i) => tone({ f: mtof(72 + n), t: t + i * 0.11, dur: 0.12, type: 'square', vol: 0.08, filter: 2500, r: 0.4 })); break;
    case 'stamp': noise({ dur: 0.08, vol: 0.4, filter: 400, q: 0.5 }); tone({ f: 60, dur: 0.1, type: 'sine', vol: 0.4 }); break;
    case 'crack': tone({ f: 300, glide: 1200, dur: 0.15, type: 'square', vol: 0.08, filter: 3000 }); noise({ dur: 0.2, vol: 0.2, filter: 2500 }); break;
    case 'wrong': tone({ f: 180, dur: 0.25, type: 'sawtooth', vol: 0.1, filter: 800 }); tone({ f: 170, dur: 0.25, type: 'sawtooth', vol: 0.1, filter: 800, detune: 20 }); break;
    case 'dice': for (let i = 0; i < 3; i++) noise({ t: t + i * 0.02, dur: 0.02, vol: 0.15 * v, filter: 2500 + Math.random() * 2000, q: 5 }); break;
    case 'settle': [659, 988].forEach((f, i) => tone({ f, t: t + i * 0.08, dur: 0.05, type: 'sine', vol: 0.15, r: 0.9 })); break;
    case 'crash': noise({ dur: 1.0, vol: 0.5, filter: 300, q: 0.4 }); tone({ f: 70, glide: 30, dur: 0.8, type: 'sine', vol: 0.5 }); break;
    case 'whistle': tone({ f: 1480, dur: 0.6, type: 'sine', vol: 0.12, vib: 12 }); tone({ f: 1760, dur: 0.6, type: 'sine', vol: 0.08, vib: 12 }); break;
    case 'static': noise({ dur: 0.4, vol: 0.08, filter: 3500, q: 0.3 }); break;
    case 'warp': tone({ f: 120, glide: 1800, dur: 1.4, type: 'sine', vol: 0.15, vib: 30 }); noise({ dur: 1.4, vol: 0.12, filter: 400, sweep: 6000 }); break;
  }
}

// ---------- music ----------
// Modes: concourse, winter, depot, undercroft, combat, boss, train, title, quiet.
export function music(mode) { if (state.mode === mode) return; state.mode = mode; state.step = 0; if (ctx) { state.next = ctx.currentTime + 0.1; startPad(mode); } }
export function intensity(v) { state.intensity = v; }

const KEYS = { still: 44, tribunal: 46, finale: 48, observatory: 49, wood: 44, library: 47, retro: 42, resort: 51, penumbra: 46, hospice: 48, kiln: 40, title: 50, concourse: 50, winter: 45, depot: 43, undercroft: 41, combat: 45, boss: 41, train: 45, quiet: 50, omega: 43 };
function startPad(mode) {
  if (state.layer.pad) { const p = state.layer.pad; p.g.gain.setTargetAtTime(0, ctx.currentTime, 0.8); setTimeout(() => p.oscs.forEach(o => o.stop()), 4000); state.layer.pad = null; }
  if (mode === 'quiet') return;
  const root = KEYS[mode] ?? 50; const g = ctx.createGain(); g.gain.value = 0; const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = mode === 'winter' ? 900 : 600; f.Q.value = 0.5;
  const chord = mode === 'winter' ? [0, 7, 14, 15] : mode === 'boss' || mode === 'combat' ? [0, 7, 12, 13] : [0, 7, 10, 15];
  const oscs = chord.map((n, i) => { const o = ctx.createOscillator(); o.type = i % 2 ? 'sawtooth' : 'triangle'; o.frequency.value = mtof(root - 12 + n); o.detune.value = (i - 1.5) * 7; o.connect(f); o.start(); return o; });
  const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 0.07; lg.gain.value = 250; lfo.connect(lg); lg.connect(f.frequency); lfo.start(); oscs.push(lfo);
  f.connect(g); g.connect(musicBus); g.gain.setTargetAtTime(mode === 'title' ? 0.06 : 0.045, ctx.currentTime, 2);
  state.layer.pad = { g, oscs };
}

function schedule() {
  if (!ctx) return;
  const ahead = 0.25;
  while (state.mode && state.next < ctx.currentTime + ahead) { playStep(state.next, state.step); const beat = 60 / currentTempo(); state.next += beat / 2; state.step++; }
  setTimeout(schedule, 60);
}
function currentTempo() { return { still: 30, tribunal: 76, finale: 64, observatory: 58, wood: 54, library: 62, retro: 70, resort: 88, penumbra: 66, hospice: 52, kiln: 96, combat: 112, boss: 124, train: 132, depot: 80, winter: 60, undercroft: 70 }[state.mode] || state.tempo; }

function playStep(t, step) {
  const m = state.mode; if (!m || m === 'quiet') return;
  const root = KEYS[m] ?? 50; const bar = Math.floor(step / 8), s = step % 8;
  // the theme: four rising notes, every other bar, voiced per location
  const themeVoice = { still: ['sine', 2200], tribunal: ['square', 1000], finale: ['triangle', 2600], observatory: ['sine', 3000], wood: ['triangle', 1600], library: ['square', 900], retro: ['sawtooth', 1200], resort: ['sine', 2400], penumbra: ['sine', 900], hospice: ['sine', 2600], kiln: ['square', 700], concourse: ['square', 1400], title: ['square', 1100], winter: ['sine', 4000], depot: ['sawtooth', 900], undercroft: ['triangle', 1200], combat: ['sawtooth', 1800], boss: ['sawtooth', 2200], train: ['square', 1600], omega: ['sawtooth', 1200] }[m] || ['square', 1200];
  if ((m === 'combat' || m === 'boss' || m === 'train') ? true : bar % 2 === 0) {
    if (s % 2 === 0 && s < 8) { const n = MOTIF[(s / 2 + (bar % 4 === 3 ? 1 : 0)) % 4]; const oct = m === 'winter' ? 24 : 12;
      if (m === 'combat' || m === 'boss' || m === 'train' || bar % 4 !== 1) tone({ t, f: mtof(root + oct + n), dur: (m === 'winter' ? 0.25 : 0.35), type: themeVoice[0], vol: m === 'winter' ? 0.06 : 0.045, filter: themeVoice[1], vib: m === 'concourse' || m === 'title' ? 3 : 0, a: 0.03, r: m === 'winter' ? 1.2 : 0.4, bus: musicBus }); }
  }
  // bass
  if (s === 0 || (m !== 'winter' && s === 4)) tone({ t, f: mtof(root - 24 + (bar % 4 === 2 ? 5 : bar % 4 === 3 ? 3 : 0)), dur: 0.4, type: 'triangle', vol: 0.09, filter: 400, bus: musicBus });
  // percussion
  if (m === 'concourse' || m === 'title') { if (s % 2 === 1) noise({ t, dur: 0.02, vol: 0.025, filter: 3500, q: 4, bus: musicBus }); }
  if (m === 'depot' || m === 'omega') { if (s === 0 || s === 5) tone({ t, f: 55, glide: 35, dur: 0.15, type: 'sine', vol: 0.15, bus: musicBus }); if (s === 2 || s === 6) noise({ t, dur: 0.05, vol: 0.06, filter: 1200, q: 2, bus: musicBus }); }
  if (m === 'combat' || m === 'boss' || m === 'train') {
    if (s % 4 === 0) tone({ t, f: 60, glide: 38, dur: 0.12, type: 'sine', vol: 0.22, bus: musicBus });
    if (s % 4 === 2) noise({ t, dur: 0.09, vol: 0.12, filter: 1800, q: 0.8, bus: musicBus });
    noise({ t, dur: 0.015, vol: 0.03, filter: 7000, q: 2, bus: musicBus });
    if (m === 'boss' && s % 2 === 1) tone({ t, f: mtof(root + (s === 7 ? 13 : 12)), dur: 0.1, type: 'sawtooth', vol: 0.03, filter: 1500, bus: musicBus });
  }
  if (m === 'kiln') { if (s === 0 || s === 3 || s === 6) tone({ t, f: 50, glide: 30, dur: 0.14, type: 'sine', vol: 0.18, bus: musicBus }); if (s === 4) { tone({ t, f: 1320, dur: 0.06, type: 'square', vol: 0.03, filter: 3000, bus: musicBus }); noise({ t, dur: 0.06, vol: 0.07, filter: 2400, q: 3, bus: musicBus }); } }
  if (m === 'penumbra' && s === 1 && bar % 2 === 1) tone({ t, f: mtof(root + 19), glide: mtof(root + 17), dur: 0.9, type: 'sine', vol: 0.035, filter: 1400, bus: musicBus });
  if (m === 'hospice' && s === 0 && bar % 4 === 0) tone({ t, f: mtof(root + 36), dur: 0.08, type: 'sine', vol: 0.03, r: 2.5, bus: musicBus });
  if (m === 'retro' && s === 7) tone({ t, f: mtof(root + 24), glide: mtof(root + 31), dur: 0.5, type: 'sine', vol: 0.03, a: 0.45, r: 0.02, bus: musicBus });
  if (m === 'resort' && (s === 2 || s === 6)) tone({ t, f: mtof(root + 16 + (bar % 2 ? 3 : 0)), dur: 0.2, type: 'triangle', vol: 0.035, bus: musicBus });
  if (m === 'wood' && s === 5 && bar % 3 === 0) tone({ t, f: mtof(root + 31), dur: 0.12, type: 'sine', vol: 0.025, r: 2, bus: musicBus });
  if (m === 'library' && s % 4 === 1) noise({ t, dur: 0.015, vol: 0.02, filter: 5000, q: 6, bus: musicBus });
  // Act III: the Still City ticks once a bar, very slowly; the tribunal has a gavel on the one
  if (m === 'still' && s === 0) { tone({ t, f: mtof(root + 36), dur: 0.04, type: 'sine', vol: 0.03, r: 3, bus: musicBus }); if (bar % 4 === 2) tone({ t, f: mtof(root + 7), dur: 2.5, type: 'sine', vol: 0.04, a: 1.2, r: 2, filter: 900, bus: musicBus }); }
  if (m === 'tribunal' && s === 0 && bar % 2 === 0) { tone({ t, f: 70, glide: 40, dur: 0.12, type: 'sine', vol: 0.2, bus: musicBus }); noise({ t, dur: 0.04, vol: 0.06, filter: 900, q: 2, bus: musicBus }); }
  if (m === 'finale' && (s === 3 || s === 7)) tone({ t, f: mtof(root + 19 + (bar % 4)), dur: 0.5, type: 'sine', vol: 0.03, a: 0.2, r: 1.2, bus: musicBus });
  if (m === 'undercroft' && s === 3 && bar % 2) tone({ t, f: mtof(root + 25), dur: 0.05, type: 'sine', vol: 0.03, r: 1.5, bus: musicBus });
}

// ---------- the Pocket Wireless ----------
let voices = [];
function loadVoices() { try { voices = speechSynthesis.getVoices(); } catch { voices = []; } }
if (typeof speechSynthesis !== 'undefined') { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }
export function speak(text, accent = 'en-GB', rate = 0.92, pitch = 0.9) {
  try {
    if (typeof speechSynthesis === 'undefined') return false;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    const v = voices.find(v => v.lang === accent) || voices.find(v => v.lang?.startsWith(accent.slice(0, 2)));
    if (v) u.voice = v; u.lang = accent; u.rate = rate; u.pitch = pitch; u.volume = state.volMusic * 1.2;
    speechSynthesis.speak(u); return true;
  } catch { return false; }
}
export function stopSpeech() { try { speechSynthesis.cancel(); } catch {} }
