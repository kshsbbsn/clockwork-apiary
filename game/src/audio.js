// Tiny synthesised sounds with WebAudio — no audio files, no network.
// The context is created on the first user gesture, as browsers require.

let ctx = null;
let muted = false;

export function setMuted(value) {
  muted = value;
}
export function isMuted() {
  return muted;
}

function ensureCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, start, length, type = 'sine', gain = 0.08) {
  const ac = ensureCtx();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const t = ac.currentTime + start;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  amp.gain.setValueAtTime(gain, t);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + length);
  osc.connect(amp).connect(ac.destination);
  osc.start(t);
  osc.stop(t + length + 0.02);
}

export function playSound(name) {
  if (muted) return;
  switch (name) {
    case 'click': tone(660, 0, 0.07, 'triangle', 0.05); break;
    case 'card': tone(520, 0, 0.1, 'triangle', 0.07); tone(780, 0.05, 0.1, 'triangle', 0.05); break;
    case 'hit': tone(180, 0, 0.14, 'sawtooth', 0.07); tone(90, 0, 0.18, 'square', 0.04); break;
    case 'block': tone(340, 0, 0.12, 'square', 0.045); break;
    case 'heal': tone(523, 0, 0.16, 'sine', 0.07); tone(659, 0.1, 0.16, 'sine', 0.07); tone(784, 0.2, 0.22, 'sine', 0.07); break;
    case 'hurt': tone(220, 0, 0.16, 'sawtooth', 0.08); tone(165, 0.08, 0.2, 'sawtooth', 0.06); break;
    case 'coin': tone(988, 0, 0.09, 'square', 0.04); tone(1319, 0.07, 0.14, 'square', 0.04); break;
    case 'relic': [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.09, 0.2, 'triangle', 0.07)); break;
    case 'victory': [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, i * 0.13, 0.26, 'triangle', 0.08)); break;
    case 'defeat': [392, 330, 262, 196].forEach((f, i) => tone(f, i * 0.18, 0.3, 'sine', 0.08)); break;
    case 'turn': tone(440, 0, 0.08, 'triangle', 0.05); break;
    default: break;
  }
}
