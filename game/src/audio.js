// The Keeper's Lamp: small sounds, synthesised with WebAudio — no sound files
// are loaded, so the game still plays with no network request. The context is
// made on the first user gesture, as browsers require.
let context = null;

export function ensureAudio() {
  if (!context) {
    try {
      const AudioContext = window.AudioContext ?? window.webkitAudioContext;
      context = new AudioContext();
    } catch {
      context = null;
    }
  }
  if (context && context.state === 'suspended') context.resume().catch(() => {});
  return context;
}

function tone(frequency, start, length, type, gainValue) {
  const ctx = ensureAudio();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = frequency;
  gain.gain.setValueAtTime(gainValue, ctx.currentTime + start);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + start + length);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(ctx.currentTime + start);
  osc.stop(ctx.currentTime + start + length + 0.05);
}

export function createSounds() {
  return {
    // A soft click for any tap, so the game answers at once.
    unlock() {
      tone(660, 0, 0.08, 'sine', 0.05);
    },
    // A bright two-note chime when something is picked up or solved.
    pickup() {
      tone(523, 0, 0.12, 'triangle', 0.08);
      tone(784, 0.09, 0.18, 'triangle', 0.08);
    },
    // The lamp catching: a rising arpeggio.
    light() {
      tone(392, 0, 0.14, 'triangle', 0.09);
      tone(523, 0.1, 0.14, 'triangle', 0.09);
      tone(659, 0.2, 0.2, 'triangle', 0.09);
      tone(784, 0.32, 0.4, 'sine', 0.1);
    },
  };
}
