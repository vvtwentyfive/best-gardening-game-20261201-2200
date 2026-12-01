// Tiny WebAudio synth for Sunplot Vale: no audio files, no network.
// Sounds start on the first user gesture; every call is guarded so the
// game still runs silently where audio is unavailable.

export function createAudio() {
  let ctx = null;
  let birdTimer = 0;

  function ensure() {
    if (ctx) return true;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      return true;
    } catch {
      return false;
    }
  }

  function tone(freq, dur, type, gain, slideTo) {
    if (!ensure()) return;
    try {
      const t = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
      g.gain.setValueAtTime(gain, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + dur);
    } catch {
      // Silent fallback: audio is decoration, never a blocker.
    }
  }

  function noise(dur, gain) {
    if (!ensure()) return;
    try {
      const t = ctx.currentTime;
      const len = Math.floor(ctx.sampleRate * dur);
      const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      const g = ctx.createGain();
      g.gain.value = gain;
      src.connect(g);
      g.connect(ctx.destination);
      src.start(t);
    } catch {
      // Silent fallback.
    }
  }

  return {
    unlock() { ensure(); },
    pluck() { tone(420, 0.14, 'triangle', 0.12, 640); },
    splash() { noise(0.22, 0.1); tone(300, 0.16, 'sine', 0.05, 180); },
    coin() { tone(880, 0.1, 'square', 0.06); tone(1320, 0.18, 'square', 0.05); },
    spray() { noise(0.18, 0.07); },
    sleep() { tone(520, 0.3, 'sine', 0.08, 340); },
    birds(frame) {
      if (frame - birdTimer < 420) return;
      birdTimer = frame;
      tone(2100, 0.09, 'sine', 0.03, 2600);
      tone(2400, 0.07, 'sine', 0.025, 2900);
    },
  };
}
