// DOUBLE DUTY — tiny WebAudio synth. No audio files, no network.
let audioContext = null;
let muted = false;

export function ensureAudio() {
  if (!audioContext && typeof window !== 'undefined' && window.AudioContext) {
    audioContext = new window.AudioContext();
  }
  if (audioContext && audioContext.state === 'suspended') audioContext.resume();
  return audioContext;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}

function tone(freq, startOffset, duration, type = 'sine', gainValue = 0.12) {
  const ctx = ensureAudio();
  if (!ctx || muted) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const start = ctx.currentTime + startOffset;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  gain.gain.setValueAtTime(gainValue, start);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain).connect(ctx.destination);
  osc.start(start);
  osc.stop(start + duration + 0.02);
}

export function playFindSound(chain) {
  const base = 523 + chain * 60;
  tone(base, 0, 0.16, 'triangle');
  tone(base * 1.5, 0.09, 0.22, 'triangle');
}

export function playRevealSound() {
  tone(880, 0, 0.12, 'sine');
  tone(1174, 0.1, 0.12, 'sine');
  tone(1568, 0.2, 0.24, 'sine');
}

export function playBankSound() {
  tone(392, 0, 0.14, 'square', 0.06);
  tone(523, 0.1, 0.14, 'square', 0.06);
  tone(784, 0.2, 0.3, 'square', 0.07);
}

export function playMisclickSound() {
  tone(160, 0, 0.22, 'sawtooth', 0.07);
  tone(120, 0.08, 0.26, 'sawtooth', 0.06);
}

export function playHintSound() {
  tone(1046, 0, 0.18, 'sine', 0.09);
}

export function playWinSound() {
  [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, i * 0.13, 0.34, 'triangle'));
}

export function playTickSound() {
  tone(1200, 0, 0.05, 'square', 0.03);
}
