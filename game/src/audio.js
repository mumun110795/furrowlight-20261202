// Tiny synthesized feedback sounds — no audio files, just a WebAudio oscillator with an
// envelope per action. Created lazily on the first click (browsers require a gesture), and
// every failure is swallowed: a silent farm is better than a broken one.

let audioCtx = null;

export function ensureAudio() {
  try {
    if (!audioCtx) {
      const Ctor = window.AudioContext || window.webkitAudioContext;
      if (Ctor) audioCtx = new Ctor();
    }
    if (audioCtx && audioCtx.state === 'suspended') void audioCtx.resume();
  } catch {
    audioCtx = null;
  }
}

function tone(freqFrom, freqTo, seconds, type = 'sine', gain = 0.07, delay = 0) {
  if (!audioCtx) return;
  try {
    const t = audioCtx.currentTime + delay;
    const osc = audioCtx.createOscillator();
    const amp = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqFrom, t);
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqTo), t + seconds);
    amp.gain.setValueAtTime(gain, t);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
    osc.connect(amp).connect(audioCtx.destination);
    osc.start(t);
    osc.stop(t + seconds + 0.03);
  } catch {
    /* a missed note is not an error worth surfacing */
  }
}

/** The sound for an action kind; a refused action gets the low buzz. */
export function soundFor(kind, ok = true) {
  if (!ok) {
    tone(150, 105, 0.13, 'square', 0.045);
    return;
  }
  switch (kind) {
    case 'plant': tone(320, 540, 0.12, 'triangle'); break;
    case 'water': tone(720, 230, 0.3, 'sine', 0.055); break;
    case 'compost': tone(190, 300, 0.16, 'triangle', 0.06); break;
    case 'harvest': tone(470, 780, 0.16, 'triangle'); break;
    case 'collect': tone(520, 900, 0.14, 'sine'); break;
    case 'coin':
      tone(880, 880, 0.07, 'square', 0.035);
      tone(1318, 1318, 0.11, 'square', 0.035, 0.06);
      break;
    case 'day':
      tone(392, 392, 0.12, 'sine');
      tone(523, 523, 0.18, 'sine', 0.07, 0.11);
      break;
    default: tone(440, 440, 0.06, 'sine', 0.03);
  }
}
