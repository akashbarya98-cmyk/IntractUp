'use client';

/**
 * Procedural Web Audio API Sci-Fi Soundscape Engine (Zero external audio files or dependencies).
 * Strictly opt-in: AudioContext is never instantiated until unlockSpatialAudio() is called
 * from an explicit user click gesture.
 */

type AudioContextCtor = typeof AudioContext;

let sharedCtx: AudioContext | null = null;
let sharedNoiseBuffer: AudioBuffer | null = null;

function getAudioContextConstructor(): AudioContextCtor | null {
  if (typeof window === 'undefined') return null;
  const win = window as Window & {
    webkitAudioContext?: AudioContextCtor;
  };
  return window.AudioContext || win.webkitAudioContext || null;
}

function getOrCreateContext(): AudioContext | null {
  if (sharedCtx) return sharedCtx;
  const Ctor = getAudioContextConstructor();
  if (!Ctor) return null;
  try {
    sharedCtx = new Ctor();
    return sharedCtx;
  } catch {
    return null;
  }
}

function getNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (sharedNoiseBuffer && sharedNoiseBuffer.sampleRate === ctx.sampleRate) {
    return sharedNoiseBuffer;
  }
  const durationSec = 0.85;
  const length = Math.floor(ctx.sampleRate * durationSec);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const channel = buffer.getChannelData(0);

  // Soft pink-tinted noise (3-pole smoothing) for silky sci-fi air rather than harsh static
  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  for (let i = 0; i < length; i++) {
    const white = Math.random() * 2 - 1;
    b0 = 0.997 * b0 + white * 0.029;
    b1 = 0.985 * b1 + white * 0.032;
    b2 = 0.95 * b2 + white * 0.048;
    channel[i] = Math.max(-1, Math.min(1, (b0 + b1 + b2 + white * 0.08) * 1.4));
  }
  sharedNoiseBuffer = buffer;
  return buffer;
}

/**
 * Unlocks/resumes the Web Audio API context. Must only be invoked inside a user click gesture.
 */
export function unlockSpatialAudio(): boolean {
  const ctx = getOrCreateContext();
  if (!ctx) return false;
  try {
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }
    return true;
  } catch {
    return false;
  }
}

/**
 * Soft glassy sine-wave micro-click for tab switches, filters, and dock interactions.
 */
export function playGlassyClick(): void {
  if (!sharedCtx) return;
  const ctx = sharedCtx;
  try {
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }
    const now = ctx.currentTime;

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.0001, now);
    masterGain.gain.exponentialRampToValueAtTime(0.045, now + 0.005);
    masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.068);
    masterGain.connect(ctx.destination);

    // Primary glassy sine pulse
    const osc1 = ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(860, now);
    osc1.frequency.exponentialRampToValueAtTime(1180, now + 0.055);
    osc1.connect(masterGain);

    // Delicate fifth overtone shimmer
    const osc2 = ctx.createOscillator();
    const overtoneGain = ctx.createGain();
    overtoneGain.gain.setValueAtTime(0.32, now);
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(1720, now);
    osc2.frequency.exponentialRampToValueAtTime(2120, now + 0.048);
    osc2.connect(overtoneGain);
    overtoneGain.connect(masterGain);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 0.075);
    osc2.stop(now + 0.075);
  } catch {
    // Silently ignore Web Audio errors on restricted devices
  }
}

/**
 * Subtle ascending crystalline harmonic chord sweep (Cmaj9 shimmer) for Streak Rank promotions
 * and Circle Match Quiz completions.
 */
export function playRankUpChord(): void {
  if (!sharedCtx) return;
  const ctx = sharedCtx;
  try {
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }
    const now = ctx.currentTime;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1150, now);
    filter.frequency.exponentialRampToValueAtTime(4200, now + 0.36);
    filter.frequency.exponentialRampToValueAtTime(1800, now + 0.85);
    filter.Q.setValueAtTime(1.1, now);

    const bus = ctx.createGain();
    bus.gain.setValueAtTime(0.048, now);
    filter.connect(bus);
    bus.connect(ctx.destination);

    // C5 -> E5 -> G5 -> B5 -> D6 crystalline progression
    const freqs = [523.25, 659.25, 783.99, 987.77, 1174.66];
    freqs.forEach((freq, idx) => {
      const start = now + idx * 0.048;
      const noteGain = ctx.createGain();
      noteGain.gain.setValueAtTime(0.0001, start);
      noteGain.gain.exponentialRampToValueAtTime(0.28, start + 0.018);
      noteGain.gain.exponentialRampToValueAtTime(0.0001, start + 0.52);

      const osc = ctx.createOscillator();
      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, start);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.004, start + 0.45);

      osc.connect(noteGain);
      noteGain.connect(filter);

      osc.start(start);
      osc.stop(start + 0.56);
    });
  } catch {
    // Silently ignore
  }
}

/**
 * Gentle sci-fi whoosh filter sweep for 3D Portal transitions to/from University Immersion.
 */
export function playPortalSweep(
  direction: 'immersion' | 'community' = 'immersion'
): void {
  if (!sharedCtx) return;
  const ctx = sharedCtx;
  try {
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }
    const now = ctx.currentTime;

    // 1. Bandpass-filtered silk air whoosh
    const noiseSrc = ctx.createBufferSource();
    noiseSrc.buffer = getNoiseBuffer(ctx);

    const bandpass = ctx.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.Q.setValueAtTime(2.4, now);
    if (direction === 'immersion') {
      bandpass.frequency.setValueAtTime(240, now);
      bandpass.frequency.exponentialRampToValueAtTime(1950, now + 0.3);
      bandpass.frequency.exponentialRampToValueAtTime(520, now + 0.68);
    } else {
      bandpass.frequency.setValueAtTime(1550, now);
      bandpass.frequency.exponentialRampToValueAtTime(480, now + 0.34);
      bandpass.frequency.exponentialRampToValueAtTime(280, now + 0.66);
    }

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.0001, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.055, now + 0.18);
    noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.72);

    noiseSrc.connect(bandpass);
    bandpass.connect(noiseGain);
    noiseGain.connect(ctx.destination);

    noiseSrc.start(now);
    noiseSrc.stop(now + 0.76);

    // 2. Resonant sub-harmonic portal glide
    const toneOsc = ctx.createOscillator();
    toneOsc.type = 'sine';
    if (direction === 'immersion') {
      toneOsc.frequency.setValueAtTime(164.81, now); // E3
      toneOsc.frequency.exponentialRampToValueAtTime(329.63, now + 0.36); // E4
      toneOsc.frequency.exponentialRampToValueAtTime(246.94, now + 0.65); // B3
    } else {
      toneOsc.frequency.setValueAtTime(293.66, now); // D4
      toneOsc.frequency.exponentialRampToValueAtTime(196.0, now + 0.38); // G3
      toneOsc.frequency.exponentialRampToValueAtTime(220.0, now + 0.62); // A3
    }

    const toneGain = ctx.createGain();
    toneGain.gain.setValueAtTime(0.0001, now);
    toneGain.gain.exponentialRampToValueAtTime(0.032, now + 0.14);
    toneGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.68);

    toneOsc.connect(toneGain);
    toneGain.connect(ctx.destination);

    toneOsc.start(now);
    toneOsc.stop(now + 0.72);
  } catch {
    // Silently ignore
  }
}
