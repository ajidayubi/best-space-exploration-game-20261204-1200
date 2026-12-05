// Tiny synthesized sound: WebAudio bleeps, no audio files, no network.
// Everything is an oscillator, so the game ships zero sound assets.

export function createAudio() {
  return { ctx: null, muted: false };
}

function ensureCtx(audio) {
  if (!audio.ctx) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      audio.ctx = new AC();
    } catch {
      audio.ctx = null;
    }
  }
  if (audio.ctx && audio.ctx.state === 'suspended') audio.ctx.resume();
  return audio.ctx;
}

function blip(audio, freq, dur, type, gain) {
  if (audio.muted) return;
  const ctx = ensureCtx(audio);
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type || 'sine';
  osc.frequency.value = freq;
  g.gain.setValueAtTime(gain || 0.08, ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
  osc.connect(g);
  g.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + dur);
}

export function playThrustTick(audio) {
  blip(audio, 90, 0.08, 'sawtooth', 0.02);
}

export function playScan(audio) {
  blip(audio, 660, 0.18, 'sine', 0.07);
  setTimeout(() => blip(audio, 880, 0.18, 'sine', 0.07), 120);
}

export function playDiscovery(audio) {
  blip(audio, 523, 0.16, 'triangle', 0.09);
  setTimeout(() => blip(audio, 659, 0.16, 'triangle', 0.09), 130);
  setTimeout(() => blip(audio, 784, 0.3, 'triangle', 0.09), 260);
}

export function playAlarm(audio) {
  blip(audio, 220, 0.25, 'square', 0.06);
}

export function playDock(audio) {
  blip(audio, 392, 0.2, 'sine', 0.08);
  setTimeout(() => blip(audio, 523, 0.25, 'sine', 0.08), 150);
}

export function toggleMute(audio) {
  audio.muted = !audio.muted;
  return audio.muted;
}
