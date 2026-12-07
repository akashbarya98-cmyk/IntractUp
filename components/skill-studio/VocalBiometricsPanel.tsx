'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Activity, AlertTriangle, AudioLines, Radio, ShieldCheck } from 'lucide-react';
import type { ThemeMode } from '@/components/ThemeProvider';
import { FILLER_WORDS } from '@/lib/skill-studio-data';
import type { SpeakerAudioMode } from '@/lib/speaker-orb-3d';

interface VocalBiometricsPanelProps {
  analyserRef: React.RefObject<AnalyserNode | null>;
  statusRef: React.RefObject<SpeakerAudioMode>;
  status: SpeakerAudioMode;
  transcript: string;
  theme: ThemeMode;
  reducedMotion: boolean;
}

interface LiveTelemetryReadout {
  decibelPeak: number;
  currentDb: number;
  cadenceStability: number;
  dominantPitchHz: number;
}

const HISTORY_SLICES = 34;
const FREQ_BINS = 44;

function scanTranscriptFillers(text: string): {
  count: number;
  latestWord: string | null;
} {
  const cleaned = text.trim();
  if (!cleaned) {
    return { count: 0, latestWord: null };
  }
  const escaped = FILLER_WORDS.map((w) => w.replace(/\s+/g, '\\s+')).join('|');
  const regex = new RegExp(`\\b(${escaped})\\b`, 'gi');
  const matches = cleaned.match(regex);
  if (!matches || matches.length === 0) {
    return { count: 0, latestWord: null };
  }
  return {
    count: matches.length,
    latestWord: matches[matches.length - 1].toLowerCase(),
  };
}

export function VocalBiometricsPanel({
  analyserRef,
  statusRef,
  status,
  transcript,
  theme,
  reducedMotion,
}: VocalBiometricsPanelProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sizeRef = useRef<{ width: number; height: number }>({
    width: 480,
    height: 192,
  });
  const themeRef = useRef<ThemeMode>(theme);
  const reducedMotionRef = useRef<boolean>(reducedMotion);

  const [telemetry, setTelemetry] = useState<LiveTelemetryReadout>({
    decibelPeak: 38.4,
    currentDb: 36.0,
    cadenceStability: 94,
    dominantPitchHz: 185,
  });

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    reducedMotionRef.current = reducedMotion;
  }, [reducedMotion]);

  const fillerRadar = useMemo(
    () => scanTranscriptFillers(transcript),
    [transcript]
  );

  // Real-time 3D Scrolling Frequency Waterfall / Spectrogram on High-DPI Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const syncDimensions = () => {
      const target = container ?? canvas;
      const rect = target.getBoundingClientRect();
      if (rect.width < 12 || rect.height < 12) return;
      const nextW = Math.max(220, Math.round(rect.width));
      const nextH = Math.max(144, Math.round(rect.height));
      sizeRef.current = { width: nextW, height: nextH };
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const pw = Math.floor(nextW * dpr);
      const ph = Math.floor(nextH * dpr);
      if (canvas.width !== pw || canvas.height !== ph) {
        canvas.width = pw;
        canvas.height = ph;
      }
    };

    syncDimensions();
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && container) {
      ro = new ResizeObserver(() => syncDimensions());
      ro.observe(container);
    }

    // Ring buffer of historical frequency slices (newest at index 0)
    const history: Float32Array[] = Array.from(
      { length: HISTORY_SLICES },
      () => new Float32Array(FREQ_BINS)
    );
    const liveSlice = new Float32Array(FREQ_BINS);
    const energyWindow = new Float32Array(28);
    let energyCursor = 0;

    let rafId = 0;
    let phase = 0;
    let sliceAccumulator = 0;
    let hudAccumulator = 0;
    let sessionPeakDb = 42.0;
    let lastMode: SpeakerAudioMode = statusRef.current;
    let lastTimestamp = performance.now();

    const sampleSpectrum = (
      mode: SpeakerAudioMode,
      tPhase: number,
      target: Float32Array
    ): { rmsDb: number; peakBin: number; energy: number } => {
      const analyser = analyserRef.current;

      if (mode === 'recording' && analyser) {
        const freqBuf = new Uint8Array(analyser.frequencyBinCount);
        const timeBuf = new Uint8Array(analyser.fftSize);
        analyser.getByteFrequencyData(freqBuf);
        analyser.getByteTimeDomainData(timeBuf);

        let sumSq = 0;
        for (let i = 0; i < timeBuf.length; i++) {
          const v = (timeBuf[i] - 128) / 128;
          sumSq += v * v;
        }
        const rms = Math.sqrt(sumSq / timeBuf.length);
        const dbSpl = Math.min(92, Math.max(36, 36 + Math.pow(rms, 0.58) * 68));

        let maxVal = 0;
        let peakBin = 8;
        const usableBins = Math.max(FREQ_BINS, Math.floor(freqBuf.length * 0.62));
        for (let b = 0; b < FREQ_BINS; b++) {
          const binIdx = Math.min(
            freqBuf.length - 1,
            Math.floor((b / FREQ_BINS) * usableBins)
          );
          const raw = freqBuf[binIdx] / 255;
          const windowBell = Math.sin(((b + 0.5) / FREQ_BINS) * Math.PI);
          const shaped = Math.min(1, raw * (0.65 + 0.55 * windowBell));
          target[b] = target[b] * 0.45 + shaped * 0.55;
          if (target[b] > maxVal) {
            maxVal = target[b];
            peakBin = b;
          }
        }
        return { rmsDb: dbSpl, peakBin, energy: rms };
      }

      if (mode === 'demo') {
        // Synthesize realistic human vocal formants (fundamental + F1/F2/F3 resonance peaks)
        const syllableGate =
          0.52 +
          0.32 * Math.sin(tPhase * 2.15) +
          0.22 * Math.sin(tPhase * 4.7 + 0.9);
        const phraseBreath = 0.72 + 0.28 * Math.sin(tPhase * 0.62);
        const f1Center = 0.22 + 0.06 * Math.sin(tPhase * 1.4);
        const f2Center = 0.5 + 0.11 * Math.cos(tPhase * 1.85 + 0.5);
        const f3Center = 0.76 + 0.05 * Math.sin(tPhase * 2.4);

        let maxVal = 0;
        let peakBin = 10;
        let energySum = 0;

        for (let b = 0; b < FREQ_BINS; b++) {
          const u = b / (FREQ_BINS - 1);
          const g1 = Math.exp(-Math.pow((u - f1Center) / 0.095, 2)) * 0.96;
          const g2 = Math.exp(-Math.pow((u - f2Center) / 0.12, 2)) * 0.78;
          const g3 = Math.exp(-Math.pow((u - f3Center) / 0.1, 2)) * 0.44;
          const ripple =
            0.09 * Math.abs(Math.sin(u * 26 - tPhase * 3.4)) * phraseBreath;
          const edgeTaper = Math.pow(Math.sin(u * Math.PI), 0.55);

          const amp = Math.min(
            0.98,
            Math.max(0.03, (g1 + g2 + g3 + ripple) * syllableGate * phraseBreath * edgeTaper)
          );
          target[b] = target[b] * 0.35 + amp * 0.65;
          energySum += target[b];
          if (target[b] > maxVal) {
            maxVal = target[b];
            peakBin = b;
          }
        }
        const avgEnergy = energySum / FREQ_BINS;
        const dbSpl = Math.min(84.5, 48 + avgEnergy * 62);
        return { rmsDb: dbSpl, peakBin, energy: avgEnergy };
      }

      // Idle / complete serene acoustic horizon
      for (let b = 0; b < FREQ_BINS; b++) {
        const u = b / (FREQ_BINS - 1);
        const edge = Math.sin(u * Math.PI);
        const gentle =
          (0.08 +
            0.055 * Math.sin(u * Math.PI * 3.2 + tPhase * 0.9) +
            0.035 * Math.cos(u * Math.PI * 5.8 - tPhase * 1.2)) *
          edge;
        target[b] = target[b] * 0.75 + Math.max(0.015, gentle) * 0.25;
      }
      return { rmsDb: 36.2, peakBin: 9, energy: 0.08 };
    };

    const drawWaterfall = (now: number) => {
      const dt = Math.min((now - lastTimestamp) / 1000, 0.05);
      lastTimestamp = now;

      const mode = statusRef.current;
      const isLive = mode === 'recording' || mode === 'demo';
      if (mode !== lastMode) {
        if (mode === 'recording' || mode === 'demo' || mode === 'idle') {
          sessionPeakDb = 42.0;
        }
        lastMode = mode;
      }

      const speed = reducedMotionRef.current ? 0.35 : 1.0;
      phase += dt * (isLive ? 2.4 : 0.9) * speed;
      sliceAccumulator += dt;
      hudAccumulator += dt;

      const sample = sampleSpectrum(mode, phase, liveSlice);
      if (isLive) {
        sessionPeakDb = Math.max(sessionPeakDb * 0.9985, sample.rmsDb);
        energyWindow[energyCursor % energyWindow.length] = sample.energy;
        energyCursor += 1;
      }

      // Shift spectrogram rows backward along Z-depth at ~18Hz
      const sliceInterval = reducedMotionRef.current ? 0.16 : 0.055;
      if (sliceAccumulator >= sliceInterval) {
        sliceAccumulator = 0;
        const recycled = history.pop()!;
        recycled.set(liveSlice);
        history.unshift(recycled);
      } else {
        history[0].set(liveSlice);
      }

      // Update React HUD readouts smoothly at ~8Hz
      if (hudAccumulator >= 0.125) {
        hudAccumulator = 0;
        let stability = 94;
        if (isLive) {
          let mean = 0;
          for (let i = 0; i < energyWindow.length; i++) mean += energyWindow[i];
          mean /= energyWindow.length;
          let variance = 0;
          for (let i = 0; i < energyWindow.length; i++) {
            const d = energyWindow[i] - mean;
            variance += d * d;
          }
          const stdDev = Math.sqrt(variance / energyWindow.length);
          stability = Math.round(
            Math.max(62, Math.min(99, 98 - stdDev * 110))
          );
        } else if (mode === 'complete') {
          stability = 91;
        }

        const pitchHz = Math.round(115 + (sample.peakBin / FREQ_BINS) * 340);
        setTelemetry({
          decibelPeak: Number((isLive ? sessionPeakDb : 38.4).toFixed(1)),
          currentDb: Number(sample.rmsDb.toFixed(1)),
          cadenceStability: stability,
          dominantPitchHz: pitchHz,
        });
      }

      // Draw crisp High-DPI 3D perspective topographic waterfall
      const { width, height } = sizeRef.current;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const pw = Math.floor(width * dpr);
      const ph = Math.floor(height * dpr);
      if (canvas.width !== pw || canvas.height !== ph) {
        canvas.width = pw;
        canvas.height = ph;
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, height);

      const isDark = themeRef.current === 'dark';

      // Subtle atmospheric perspective grid floor
      const topY = height * 0.21;
      const bottomY = height * 0.91;
      const horizonInsetX = width * 0.15;
      const frontInsetX = width * 0.03;

      ctx.save();
      ctx.strokeStyle = isDark
        ? 'rgba(34, 211, 238, 0.08)'
        : 'rgba(109, 40, 217, 0.08)';
      ctx.lineWidth = 1;
      for (let g = 0; g <= 6; g++) {
        const u = g / 6;
        const xTop = horizonInsetX + u * (width - horizonInsetX * 2);
        const xBot = frontInsetX + u * (width - frontInsetX * 2);
        ctx.beginPath();
        ctx.moveTo(xTop, topY);
        ctx.lineTo(xBot, bottomY);
        ctx.stroke();
      }
      ctx.restore();

      // Render slices back-to-front (painter's algorithm for true 3D ridge occlusion)
      const maxRidgeHeight = height * 0.42;

      for (let s = HISTORY_SLICES - 1; s >= 0; s--) {
        const depthNorm = s / (HISTORY_SLICES - 1); // 0 = front (newest), 1 = back (oldest)
        // Perspective foreshortening curve
        const persp = 1 - Math.pow(depthNorm, 0.82);
        const baseY = topY + persp * (bottomY - topY);
        const insetX =
          horizonInsetX + persp * (frontInsetX - horizonInsetX);
        const spanW = width - insetX * 2;
        const rowAmpScale = (0.34 + persp * 0.66) * maxRidgeHeight;
        const slice = history[s];

        ctx.beginPath();
        for (let b = 0; b < FREQ_BINS; b++) {
          const u = b / (FREQ_BINS - 1);
          const x = insetX + u * spanW;
          const y = baseY - slice[b] * rowAmpScale;
          if (b === 0) {
            ctx.moveTo(x, y);
          } else {
            const prevU = (b - 1) / (FREQ_BINS - 1);
            const prevX = insetX + prevU * spanW;
            const prevY = baseY - slice[b - 1] * rowAmpScale;
            const cx = (prevX + x) * 0.5;
            const cy = (prevY + y) * 0.5;
            ctx.quadraticCurveTo(prevX, prevY, cx, cy);
          }
        }
        const lastX = insetX + spanW;
        const lastY = baseY - slice[FREQ_BINS - 1] * rowAmpScale;
        ctx.lineTo(lastX, lastY);

        // Occluding topographic fill beneath each ridge
        ctx.save();
        ctx.lineTo(lastX, baseY + 6);
        ctx.lineTo(insetX, baseY + 6);
        ctx.closePath();
        const fillGrad = ctx.createLinearGradient(0, baseY - rowAmpScale, 0, baseY + 4);
        if (isDark) {
          fillGrad.addColorStop(
            0,
            s < 6
              ? `rgba(6, 182, 212, ${0.26 * persp})`
              : `rgba(124, 58, 237, ${0.18 * persp})`
          );
          fillGrad.addColorStop(0.55, 'rgba(10, 11, 22, 0.92)');
          fillGrad.addColorStop(1, 'rgba(6, 6, 12, 0.98)');
        } else {
          fillGrad.addColorStop(
            0,
            s < 6
              ? `rgba(8, 145, 178, ${0.24 * persp})`
              : `rgba(109, 40, 217, ${0.16 * persp})`
          );
          fillGrad.addColorStop(0.6, 'rgba(244, 246, 250, 0.92)');
          fillGrad.addColorStop(1, 'rgba(241, 245, 249, 0.98)');
        }
        ctx.fillStyle = fillGrad;
        ctx.fill();
        ctx.restore();

        // Glowing cyan → electric violet topographic ridge stroke
        const strokeGrad = ctx.createLinearGradient(insetX, 0, lastX, 0);
        const alpha = (0.14 + persp * 0.86) * (isLive ? 1 : 0.72);
        if (isDark) {
          strokeGrad.addColorStop(0, `rgba(124, 58, 237, ${alpha * 0.78})`);
          strokeGrad.addColorStop(0.32, `rgba(139, 92, 246, ${alpha})`);
          strokeGrad.addColorStop(0.65, `rgba(6, 182, 212, ${alpha})`);
          strokeGrad.addColorStop(1, `rgba(103, 232, 249, ${alpha * 0.88})`);
        } else {
          strokeGrad.addColorStop(0, `rgba(91, 33, 182, ${alpha * 0.82})`);
          strokeGrad.addColorStop(0.42, `rgba(109, 40, 217, ${alpha})`);
          strokeGrad.addColorStop(0.75, `rgba(8, 145, 178, ${alpha})`);
          strokeGrad.addColorStop(1, `rgba(14, 116, 144, ${alpha * 0.9})`);
        }

        ctx.save();
        if (s < 3 && isLive) {
          ctx.shadowColor = isDark
            ? 'rgba(34, 211, 238, 0.7)'
            : 'rgba(8, 145, 178, 0.45)';
          ctx.shadowBlur = s === 0 ? 10 : 5;
        }
        ctx.strokeStyle = strokeGrad;
        ctx.lineWidth = s === 0 ? 2.1 : s < 5 ? 1.45 : 0.95;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.stroke();
        ctx.restore();
      }

      // Subtle axis scale markers along the front horizon
      ctx.font = '600 9px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.fillStyle = isDark
        ? 'rgba(148, 163, 184, 0.68)'
        : 'rgba(71, 85, 105, 0.75)';
      const labels = ['100Hz', '400Hz', '1.2kHz', '3.0kHz', '6.0kHz'];
      labels.forEach((lbl, idx) => {
        const u = idx / (labels.length - 1);
        const x = frontInsetX + u * (width - frontInsetX * 2);
        ctx.textAlign =
          idx === 0 ? 'left' : idx === labels.length - 1 ? 'right' : 'center';
        ctx.fillText(lbl, x, height - 4);
      });

      ctx.restore();
      rafId = window.requestAnimationFrame(drawWaterfall);
    };

    rafId = window.requestAnimationFrame(drawWaterfall);

    return () => {
      ro?.disconnect();
      window.cancelAnimationFrame(rafId);
    };
  }, [analyserRef, statusRef]);

  const isRunning = status === 'recording' || status === 'demo';
  const dbFillPercent = Math.max(
    8,
    Math.min(100, ((telemetry.currentDb - 34) / 56) * 100)
  );

  return (
    <div className="mt-3.5 overflow-hidden rounded-xl border border-slate-200/90 bg-white/95 shadow-[inset_0_1px_0_rgba(255,255,255,0.85)] dark:border-white/[0.08] dark:bg-[#090A13]/95 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
      {/* Top Biometric Telemetry Strip + Glowing Neural-Status Badge */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-slate-200/80 bg-slate-50/90 px-4 py-2.5 dark:border-white/[0.07] dark:bg-[#0D0E19]/90">
        <div className="flex items-center gap-2">
          <AudioLines className="h-3.5 w-3.5 text-[#0891B2] dark:text-[#22D3EE]" />
          <span className="font-mono-tabular text-[11px] font-bold uppercase tracking-[0.12em] text-slate-900 dark:text-white">
            3D Vocal Biometrics &amp; Spectrogram Waterfall
          </span>
        </div>

        {/* Glowing Pulsing Neural-Status Badge */}
        <div
          className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 font-mono-tabular text-[10px] font-bold uppercase tracking-[0.14em] transition-all ${
            isRunning
              ? 'border-[#06B6D4]/55 bg-[#06B6D4]/14 text-[#0E7490] shadow-[0_0_20px_-4px_rgba(6,182,212,0.65)] dark:border-[#22D3EE]/50 dark:bg-[#06B6D4]/18 dark:text-[#67E8F9]'
              : status === 'complete'
                ? 'border-emerald-500/40 bg-emerald-500/12 text-emerald-700 dark:border-emerald-400/35 dark:bg-emerald-500/15 dark:text-emerald-300'
                : 'border-slate-300/80 bg-white text-slate-600 dark:border-white/12 dark:bg-white/[0.04] dark:text-slate-300'
          }`}
        >
          <span className="relative flex h-2 w-2 items-center justify-center">
            {isRunning && !reducedMotion && (
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#06B6D4] opacity-75 dark:bg-[#22D3EE]" />
            )}
            <span
              className={`relative inline-flex h-1.5 w-1.5 rounded-full ${
                isRunning
                  ? 'bg-[#0891B2] shadow-[0_0_8px_#22D3EE] dark:bg-[#22D3EE]'
                  : status === 'complete'
                    ? 'bg-emerald-500'
                    : 'bg-slate-400 dark:bg-slate-500'
              }`}
            />
          </span>
          <span>
            {isRunning
              ? 'ANALYZING VOCAL PATTERNS...'
              : status === 'complete'
                ? 'VOCAL SIGNATURE LOCKED'
                : 'BIOMETRIC ENGINE ARMED'}
          </span>
        </div>
      </div>

      {/* Main Split: 3D Topographic Waterfall Canvas + Live Monospace HUD Readouts */}
      <div className="grid grid-cols-1 divide-y divide-slate-200/80 dark:divide-white/[0.07] lg:grid-cols-12 lg:divide-x lg:divide-y-0">
        {/* 3D Scrolling Frequency Waterfall Canvas */}
        <div
          ref={containerRef}
          className="relative h-48 w-full overflow-hidden bg-gradient-to-b from-slate-100 via-[#F4F6FA] to-[#EDF1F7] dark:from-[#06060D] dark:via-[#080914] dark:to-[#05050A] lg:col-span-7 lg:h-52"
        >
          <canvas
            ref={canvasRef}
            aria-label="3D scrolling vocal frequency spectrogram waterfall"
            className="block h-full w-full"
          />
          <div className="pointer-events-none absolute left-3 top-2.5 flex items-center gap-2 font-mono-tabular text-[10px] font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
            <span className="rounded bg-white/88 px-1.5 py-0.5 shadow-sm dark:bg-[#0B0C16]/88">
              FFT WATERFALL · {telemetry.dominantPitchHz} HZ PEAK
            </span>
          </div>
          <div className="pointer-events-none absolute right-3 top-2.5 font-mono-tabular text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <span className="rounded bg-white/88 px-1.5 py-0.5 shadow-sm dark:bg-[#0B0C16]/88">
              T-0.0s → T-2.0s
            </span>
          </div>
        </div>

        {/* Live Monospace HUD Telemetry Readouts */}
        <div className="grid grid-cols-1 divide-y divide-slate-200/75 bg-white/75 dark:divide-white/[0.07] dark:bg-[#0B0C15]/80 sm:grid-cols-3 sm:divide-x sm:divide-y-0 lg:col-span-5 lg:grid-cols-1 lg:divide-x-0 lg:divide-y">
          {/* Readout 1: DECIBEL PEAK */}
          <div className="flex flex-col justify-between p-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono-tabular text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                DECIBEL PEAK
              </span>
              <Radio className="h-3.5 w-3.5 text-[#0891B2] dark:text-[#22D3EE]" />
            </div>
            <div className="mt-1.5 flex items-baseline justify-between gap-2">
              <span className="font-mono-tabular text-xl font-extrabold text-slate-950 dark:text-white">
                {telemetry.decibelPeak.toFixed(1)}
                <span className="ml-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  dB SPL
                </span>
              </span>
              <span className="font-mono-tabular text-[11px] font-semibold text-[#0E7490] dark:text-[#67E8F9]">
                LIVE {telemetry.currentDb.toFixed(0)} dB
              </span>
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200/90 dark:bg-white/[0.08]">
              <div
                style={{ width: `${dbFillPercent}%` }}
                className="h-full rounded-full bg-gradient-to-r from-[#6D28D9] via-[#06B6D4] to-[#67E8F9] transition-[width] duration-150"
              />
            </div>
          </div>

          {/* Readout 2: CADENCE STABILITY */}
          <div className="flex flex-col justify-between p-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono-tabular text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                CADENCE STABILITY
              </span>
              <Activity className="h-3.5 w-3.5 text-[#6D28D9] dark:text-[#A78BFA]" />
            </div>
            <div className="mt-1.5 flex items-baseline justify-between gap-2">
              <span className="font-mono-tabular text-xl font-extrabold text-slate-950 dark:text-white">
                {telemetry.cadenceStability}%
              </span>
              <span
                className={`font-mono-tabular text-[11px] font-semibold ${
                  telemetry.cadenceStability >= 85
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : 'text-amber-700 dark:text-amber-300'
                }`}
              >
                {telemetry.cadenceStability >= 88
                  ? 'STEADY FLOW'
                  : telemetry.cadenceStability >= 76
                    ? 'DYNAMIC PACE'
                    : 'MODULATE PACE'}
              </span>
            </div>
          </div>

          {/* Readout 3: FILLER DETECTION RADAR */}
          <div className="flex flex-col justify-between p-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono-tabular text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                FILLER DETECTION RADAR
              </span>
              {fillerRadar.count === 0 ? (
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <AlertTriangle className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
              )}
            </div>
            <div className="mt-1.5 flex items-baseline justify-between gap-2">
              <span
                className={`font-mono-tabular text-xl font-extrabold ${
                  fillerRadar.count === 0
                    ? 'text-emerald-700 dark:text-emerald-300'
                    : 'text-amber-700 dark:text-amber-300'
                }`}
              >
                {fillerRadar.count}
                <span className="ml-1 text-[11px] font-semibold opacity-80">
                  {fillerRadar.count === 1 ? 'FLAG' : 'FLAGS'}
                </span>
              </span>
              <span className="truncate font-mono-tabular text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                {fillerRadar.latestWord
                  ? `LAST: "${fillerRadar.latestWord.toUpperCase()}"`
                  : isRunning
                    ? 'SCANNING CLEAN'
                    : '0 DETECTED'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
