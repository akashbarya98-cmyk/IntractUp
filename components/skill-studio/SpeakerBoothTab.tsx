'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { AnimatePresence, motion } from 'motion/react';
import { useSafeReducedMotion } from '@/hooks/use-safe-reduced-motion';
import {
  Activity,
  AlertCircle,
  AudioLines,
  AudioWaveform,
  CheckCircle2,
  Columns2,
  ExternalLink,
  Gauge,
  MessageCircle,
  Mic,
  Orbit,
  Play,
  Radio,
  RotateCcw,
  Shuffle,
  SlidersHorizontal,
  Square,
  Target,
  Volume2,
} from 'lucide-react';
import { useTheme } from '@/components/ThemeProvider';
import {
  analyzeTranscript,
  FILLER_WORDS,
  IMPROMPTU_TOPICS,
  SpeechDiagnosticReport,
} from '@/lib/skill-studio-data';
import { buildWhatsAppHref } from '@/lib/interactup-data';
import { ScrambleText } from '@/components/ui/ScrambleText';
import { SpatialCornerBrackets } from '@/components/ui/SpatialCornerBrackets';
import { VocalBiometricsPanel } from '@/components/skill-studio/VocalBiometricsPanel';
import { useSpatialExperience } from '@/components/SpatialExperienceProvider';

const AudioReactiveOrb3D = dynamic(
  () => import('@/components/skill-studio/AudioReactiveOrb3D'),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-48 w-full items-center justify-center rounded-xl border border-slate-200/90 bg-slate-50 dark:border-white/[0.07] dark:bg-[#080810] md:col-span-5" />
    ),
  }
);

interface BrowserSpeechRecognitionEvent {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: {
      isFinal: boolean;
      [altIndex: number]: {
        transcript: string;
      };
    };
  };
}

interface BrowserSpeechRecognition {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: BrowserSpeechRecognitionEvent) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type BrowserSpeechRecognitionCtor = new () => BrowserSpeechRecognition;

type BoothStatus = 'idle' | 'recording' | 'demo' | 'complete';
type VisualizerMode = 'split' | 'orb' | 'wave';

const VIZ_MODE_OPTIONS: ReadonlyArray<{
  id: VisualizerMode;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'split', label: 'Dual Studio', shortLabel: 'Dual', icon: Columns2 },
  { id: 'orb', label: '3D Liquid Orb', shortLabel: '3D Orb', icon: Orbit },
  { id: 'wave', label: '2D Waveform', shortLabel: '2D Wave', icon: AudioWaveform },
];

const TOTAL_SECONDS = 30;
const TIMER_RADIUS = 56;
const TIMER_CIRCUMFERENCE = Number((2 * Math.PI * TIMER_RADIUS).toFixed(2));
const GAUGE_RADIUS = 36;
const GAUGE_CIRCUMFERENCE = Number((2 * Math.PI * GAUGE_RADIUS).toFixed(2));
const BEZEL_TICKS = Array.from({ length: 24 }, (_, idx) => {
  const angle = (idx / 24) * Math.PI * 2;
  const isMajor = idx % 6 === 0;
  const innerR = isMajor ? 60.5 : 62;
  const outerR = 64.5;
  return {
    tick: idx,
    isMajor,
    x1: Number((66 + Math.cos(angle) * innerR).toFixed(2)),
    y1: Number((66 + Math.sin(angle) * innerR).toFixed(2)),
    x2: Number((66 + Math.cos(angle) * outerR).toFixed(2)),
    y2: Number((66 + Math.sin(angle) * outerR).toFixed(2)),
  };
});

function HighlightedTranscript({ text }: { text: string }) {
  if (!text) {
    return (
      <span className="italic text-slate-400 dark:text-slate-500">
        No spoken words were captured in this session. Try Live Mic or Demo
        Simulation Mode.
      </span>
    );
  }

  const pattern = new RegExp(
    `(\\b(?:${FILLER_WORDS.map((w) => w.replace(/\s+/g, '\\s+')).join('|')})\\b)`,
    'gi'
  );
  const parts = text.split(pattern);

  return (
    <>
      {parts.map((segment, idx) => {
        const isFiller = FILLER_WORDS.some(
          (fw) => fw.toLowerCase() === segment.toLowerCase().trim()
        );
        if (isFiller) {
          return (
            <mark
              key={`${segment}-${idx}`}
              className="rounded-md border border-amber-500/35 bg-amber-500/15 px-1.5 py-0.5 font-semibold text-amber-800 dark:border-amber-400/35 dark:bg-amber-400/15 dark:text-amber-200"
            >
              {segment}
            </mark>
          );
        }
        return <React.Fragment key={idx}>{segment}</React.Fragment>;
      })}
    </>
  );
}

interface CircularGaugeProps {
  value: number;
  suffix: string;
  gradientId: string;
  startColor: string;
  endColor: string;
  reducedMotion: boolean;
}

function CircularGauge({
  value,
  suffix,
  gradientId,
  startColor,
  endColor,
  reducedMotion,
}: CircularGaugeProps) {
  const clamped = Math.max(0, Math.min(100, value));
  const targetOffset = Number(
    (GAUGE_CIRCUMFERENCE * (1 - clamped / 100)).toFixed(2)
  );

  return (
    <div className="relative mx-auto flex h-24 w-24 items-center justify-center">
      <svg
        className="h-full w-full -rotate-90"
        viewBox="0 0 88 88"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={startColor} />
            <stop offset="100%" stopColor={endColor} />
          </linearGradient>
        </defs>
        <circle
          cx="44"
          cy="44"
          r={GAUGE_RADIUS}
          fill="none"
          stroke="currentColor"
          strokeWidth="6.5"
          className="text-slate-200/90 dark:text-white/[0.08]"
        />
        <motion.circle
          cx="44"
          cy="44"
          r={GAUGE_RADIUS}
          fill="none"
          stroke={`url(#${gradientId})`}
          strokeWidth="6.5"
          strokeLinecap="round"
          strokeDasharray={GAUGE_CIRCUMFERENCE}
          initial={
            reducedMotion
              ? { strokeDashoffset: targetOffset }
              : { strokeDashoffset: GAUGE_CIRCUMFERENCE }
          }
          animate={{ strokeDashoffset: targetOffset }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-mono-tabular text-2xl font-bold leading-none text-slate-950 dark:text-white">
          {clamped}
        </span>
        <span className="font-mono-tabular mt-1 text-[10px] font-medium text-slate-500 dark:text-[#A1A1AA]">
          {suffix}
        </span>
      </div>
    </div>
  );
}

export function SpeakerBoothTab() {
  const prefersReducedMotion = useSafeReducedMotion();
  const { theme } = useTheme();
  const { playClick } = useSpatialExperience();
  const [topicIndex, setTopicIndex] = useState(0);
  const [status, setStatus] = useState<BoothStatus>('idle');
  const [vizMode, setVizMode] = useState<VisualizerMode>('split');
  const [showBiometrics, setShowBiometrics] = useState(true);
  const [secondsLeft, setSecondsLeft] = useState(TOTAL_SECONDS);
  const [finalTranscript, setFinalTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [micNotice, setMicNotice] = useState<string | null>(null);
  const [report, setReport] = useState<SpeechDiagnosticReport | null>(null);
  const [micBtnHovered, setMicBtnHovered] = useState(false);

  const canvasContainerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const canvasSizeRef = useRef<{ width: number; height: number }>({
    width: 640,
    height: 144,
  });
  const teleprompterRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const timerRef = useRef<number | null>(null);
  const demoStreamRef = useRef<number | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);

  const finalTranscriptRef = useRef('');
  const interimTranscriptRef = useRef('');
  const secondsLeftRef = useRef(TOTAL_SECONDS);
  const statusRef = useRef<BoothStatus>('idle');
  const topicRef = useRef(IMPROMPTU_TOPICS[0]);
  const reducedMotionRef = useRef(prefersReducedMotion);

  const currentTopic = IMPROMPTU_TOPICS[topicIndex];

  useEffect(() => {
    topicRef.current = currentTopic;
  }, [currentTopic]);

  useEffect(() => {
    reducedMotionRef.current = prefersReducedMotion;
  }, [prefersReducedMotion]);

  // Smoothly auto-scroll Apple-style teleprompter to newest spoken words
  useEffect(() => {
    const el = teleprompterRef.current;
    if (!el) return;
    el.scrollTo({
      top: el.scrollHeight,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  }, [finalTranscript, interimTranscript, prefersReducedMotion]);

  const stopMediaResources = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (demoStreamRef.current !== null) {
      window.clearInterval(demoStreamRef.current);
      demoStreamRef.current = null;
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.onend = null;
        recognitionRef.current.stop();
      } catch {
        // Ignore stop errors
      }
      recognitionRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    analyserRef.current = null;
  }, []);

  const finishAndAnalyze = useCallback(() => {
    stopMediaResources();
    const combined = `${finalTranscriptRef.current} ${interimTranscriptRef.current}`
      .replace(/\s+/g, ' ')
      .trim();
    const elapsed = Math.max(1, TOTAL_SECONDS - secondsLeftRef.current);
    const analysis = analyzeTranscript(combined, topicRef.current, elapsed);
    statusRef.current = 'complete';
    setStatus('complete');
    setReport(analysis);
  }, [stopMediaResources]);

  // Multi-layered smooth neon bezier waveform + mirror reflection on HTML5 Canvas with ResizeObserver
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = canvasContainerRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const syncCanvasDimensions = () => {
      const targetEl = container ?? canvas;
      const rect = targetEl.getBoundingClientRect();
      if (rect.width < 10 || rect.height < 10) {
        canvasSizeRef.current = { width: 0, height: 0 };
        return;
      }
      const nextWidth = Math.max(200, Math.round(rect.width));
      const nextHeight = Math.max(112, Math.round(rect.height));
      canvasSizeRef.current = { width: nextWidth, height: nextHeight };
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const pixelW = Math.floor(nextWidth * dpr);
      const pixelH = Math.floor(nextHeight * dpr);
      if (canvas.width !== pixelW || canvas.height !== pixelH) {
        canvas.width = pixelW;
        canvas.height = pixelH;
      }
    };

    syncCanvasDimensions();
    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && container) {
      resizeObserver = new ResizeObserver(() => {
        syncCanvasDimensions();
      });
      resizeObserver.observe(container);
    }

    let phase = 0;
    let smoothedEnergy = 0.08;
    const pointsCount = 60;
    const smoothedCurve = new Float32Array(pointsCount);

    const drawBezierWave = (
      points: Array<{ x: number; y: number }>,
      horizonY: number,
      strokeStyle: CanvasGradient | string,
      fillStyle: CanvasGradient | null,
      lineWidth: number,
      alpha: number,
      glowColor?: string,
      glowBlur = 0
    ) => {
      if (points.length < 2) return;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.moveTo(points[0].x, points[0].y);

      for (let i = 1; i < points.length - 1; i++) {
        const xc = (points[i].x + points[i + 1].x) / 2;
        const yc = (points[i].y + points[i + 1].y) / 2;
        ctx.quadraticCurveTo(points[i].x, points[i].y, xc, yc);
      }
      const last = points[points.length - 1];
      ctx.lineTo(last.x, last.y);

      if (fillStyle) {
        ctx.save();
        ctx.lineTo(last.x, horizonY);
        ctx.lineTo(points[0].x, horizonY);
        ctx.closePath();
        ctx.fillStyle = fillStyle;
        ctx.fill();
        ctx.restore();
      }

      if (glowColor && glowBlur > 0) {
        ctx.shadowColor = glowColor;
        ctx.shadowBlur = glowBlur;
      }
      ctx.strokeStyle = strokeStyle;
      ctx.lineWidth = lineWidth;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke();
      ctx.restore();
    };

    const renderFrame = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const { width, height } = canvasSizeRef.current;
      if (width < 10 || height < 10) {
        rafRef.current = window.requestAnimationFrame(renderFrame);
        return;
      }
      const pixelW = Math.floor(width * dpr);
      const pixelH = Math.floor(height * dpr);

      if (canvas.width !== pixelW || canvas.height !== pixelH) {
        canvas.width = pixelW;
        canvas.height = pixelH;
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, height);

      const horizonY = height * 0.63;
      const maxPrimaryHeight = height * 0.48;
      const activeMode = statusRef.current;
      const isLive = activeMode === 'recording' || activeMode === 'demo';
      const isDark = document.documentElement.classList.contains('dark');
      const analyser = analyserRef.current;

      // Subtle studio calibration reference lines
      ctx.save();
      ctx.strokeStyle = isDark
        ? 'rgba(255, 255, 255, 0.045)'
        : 'rgba(15, 23, 42, 0.06)';
      ctx.lineWidth = 1;
      for (const frac of [0.22, 0.42]) {
        ctx.beginPath();
        ctx.moveTo(0, height * frac);
        ctx.lineTo(width, height * frac);
        ctx.stroke();
      }
      ctx.restore();

      // Compute acoustic energy from Web Audio or simulated cadence
      let targetEnergy = 0.09;
      let timeData: Uint8Array<ArrayBuffer> | null = null;
      let freqData: Uint8Array<ArrayBuffer> | null = null;

      if (activeMode === 'recording' && analyser) {
        timeData = new Uint8Array(new ArrayBuffer(analyser.fftSize));
        freqData = new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount));
        analyser.getByteTimeDomainData(timeData);
        analyser.getByteFrequencyData(freqData);

        let sumSq = 0;
        for (let i = 0; i < timeData.length; i++) {
          const norm = (timeData[i] - 128) / 128;
          sumSq += norm * norm;
        }
        const rms = Math.sqrt(sumSq / timeData.length);
        targetEnergy = Math.min(1, Math.max(0.14, rms * 3.4));
      } else if (activeMode === 'demo') {
        const cadence =
          0.5 +
          0.32 * Math.sin(phase * 1.15) +
          0.18 * Math.sin(phase * 2.7 + 0.6);
        const syllableBurst = 0.68 + 0.32 * Math.abs(Math.sin(phase * 0.45));
        targetEnergy = Math.min(0.95, Math.max(0.22, cadence * syllableBurst));
      }

      smoothedEnergy += (targetEnergy - smoothedEnergy) * 0.16;

      const phaseStep = reducedMotionRef.current
        ? isLive
          ? 0.03
          : 0.008
        : isLive
        ? 0.085
        : 0.022;
      phase += phaseStep;

      // Update smoothed acoustic curve across horizontal control points
      for (let i = 0; i < pointsCount; i++) {
        const t = i / (pointsCount - 1);
        const windowEnv = Math.pow(Math.sin(t * Math.PI), 1.35);
        let sample = 0;

        if (activeMode === 'recording' && timeData && freqData) {
          const tdIdx = Math.floor(t * (timeData.length - 1));
          const fdIdx = Math.floor(t * (freqData.length * 0.55));
          const wave = (timeData[tdIdx] - 128) / 128;
          const spectrum = freqData[fdIdx] / 255;
          sample =
            (Math.abs(wave) * 0.55 + spectrum * 0.72) *
            windowEnv *
            (0.45 + smoothedEnergy * 0.65);
        } else if (activeMode === 'demo') {
          const h1 = Math.sin(t * Math.PI * 3.2 - phase * 1.35);
          const h2 = Math.sin(t * Math.PI * 6.5 + phase * 1.9) * 0.48;
          const h3 = Math.cos(t * Math.PI * 9.0 - phase * 2.4) * 0.22;
          const combined = Math.abs(h1 * 0.65 + h2 + h3);
          sample = combined * windowEnv * smoothedEnergy * 0.92;
        } else {
          const idleBreath =
            0.35 +
            0.35 * Math.sin(t * Math.PI * 2.4 + phase) +
            0.2 * Math.cos(t * Math.PI * 4.2 - phase * 0.8);
          sample = Math.abs(idleBreath) * windowEnv * 0.16;
        }

        smoothedCurve[i] += (sample - smoothedCurve[i]) * 0.24;
      }

      // Build 3 harmonic bezier layers (above horizon) + mirrored reflections (below horizon)
      const layerSpecs = isDark
        ? [
            {
              scale: 0.86,
              phaseOffset: 0.9,
              freqShift: 0.85,
              lineWidth: 1.5,
              alpha: isLive ? 0.52 : 0.24,
              colors: ['#5B21B6', '#7C3AED', '#2563EB'] as const,
              fillAlpha: isLive ? 0.22 : 0.08,
              glow: undefined,
              glowBlur: 0,
            },
            {
              scale: 0.96,
              phaseOffset: -0.55,
              freqShift: 1.15,
              lineWidth: 2,
              alpha: isLive ? 0.75 : 0.34,
              colors: ['#7C3AED', '#C084FC', '#06B6D4'] as const,
              fillAlpha: isLive ? 0.18 : 0.06,
              glow: 'rgba(168, 85, 247, 0.45)',
              glowBlur: isLive ? 10 : 0,
            },
            {
              scale: 1.08,
              phaseOffset: 0,
              freqShift: 1.0,
              lineWidth: 2.4,
              alpha: isLive ? 0.98 : 0.48,
              colors: ['#8B5CF6', '#22D3EE', '#67E8F9'] as const,
              fillAlpha: isLive ? 0.12 : 0.04,
              glow: 'rgba(34, 211, 238, 0.55)',
              glowBlur: isLive ? 12 : 4,
            },
          ]
        : [
            {
              scale: 0.86,
              phaseOffset: 0.9,
              freqShift: 0.85,
              lineWidth: 1.6,
              alpha: isLive ? 0.55 : 0.3,
              colors: ['#4C1D95', '#6D28D9', '#0E7490'] as const,
              fillAlpha: isLive ? 0.14 : 0.06,
              glow: undefined,
              glowBlur: 0,
            },
            {
              scale: 0.96,
              phaseOffset: -0.55,
              freqShift: 1.15,
              lineWidth: 2.1,
              alpha: isLive ? 0.78 : 0.42,
              colors: ['#5B21B6', '#6D28D9', '#0891B2'] as const,
              fillAlpha: isLive ? 0.12 : 0.05,
              glow: 'rgba(109, 40, 217, 0.25)',
              glowBlur: isLive ? 6 : 0,
            },
            {
              scale: 1.08,
              phaseOffset: 0,
              freqShift: 1.0,
              lineWidth: 2.5,
              alpha: isLive ? 0.96 : 0.58,
              colors: ['#6D28D9', '#0891B2', '#0E7490'] as const,
              fillAlpha: isLive ? 0.1 : 0.04,
              glow: 'rgba(8, 145, 178, 0.28)',
              glowBlur: isLive ? 8 : 2,
            },
          ];

      const primaryLayers: Array<Array<{ x: number; y: number }>> = [];
      const reflectionLayers: Array<Array<{ x: number; y: number }>> = [];

      for (const spec of layerSpecs) {
        const pts: Array<{ x: number; y: number }> = [];
        const mirrorPts: Array<{ x: number; y: number }> = [];

        for (let i = 0; i < pointsCount; i++) {
          const t = i / (pointsCount - 1);
          const x = t * width;
          const windowEnv = Math.sin(t * Math.PI);
          const harmonicOffset =
            Math.sin(t * Math.PI * 4.5 * spec.freqShift + phase + spec.phaseOffset) *
            0.16 *
            (isLive ? smoothedEnergy : 0.18) *
            windowEnv;
          const disp = Math.max(
            0.015,
            smoothedCurve[i] * spec.scale + Math.abs(harmonicOffset)
          );
          const peakPx = Math.min(maxPrimaryHeight, disp * maxPrimaryHeight * 1.18);

          pts.push({ x, y: horizonY - peakPx });
          mirrorPts.push({ x, y: horizonY + peakPx * 0.42 });
        }

        primaryLayers.push(pts);
        reflectionLayers.push(mirrorPts);
      }

      // 1. Draw subtle mirror reflection layers underneath the horizon first
      reflectionLayers.forEach((mirrorPts, idx) => {
        const spec = layerSpecs[idx];
        const strokeGrad = ctx.createLinearGradient(0, 0, width, 0);
        strokeGrad.addColorStop(0, spec.colors[0]);
        strokeGrad.addColorStop(0.5, spec.colors[1]);
        strokeGrad.addColorStop(1, spec.colors[2]);

        const fillGrad = ctx.createLinearGradient(0, horizonY, 0, height);
        fillGrad.addColorStop(0, 'rgba(34, 211, 238, 0.14)');
        fillGrad.addColorStop(0.65, 'rgba(124, 58, 237, 0.05)');
        fillGrad.addColorStop(1, 'rgba(6, 6, 11, 0)');

        drawBezierWave(
          mirrorPts,
          horizonY,
          strokeGrad,
          fillGrad,
          Math.max(1, spec.lineWidth - 0.5),
          spec.alpha * 0.28
        );
      });

      // 2. Soft horizon mirror fade mask over the reflection
      const reflectionMask = ctx.createLinearGradient(0, horizonY + 2, 0, height);
      if (isDark) {
        reflectionMask.addColorStop(0, 'rgba(6, 6, 11, 0.15)');
        reflectionMask.addColorStop(0.6, 'rgba(6, 6, 11, 0.65)');
        reflectionMask.addColorStop(1, 'rgba(6, 6, 11, 0.96)');
      } else {
        reflectionMask.addColorStop(0, 'rgba(241, 245, 249, 0.18)');
        reflectionMask.addColorStop(0.6, 'rgba(241, 245, 249, 0.72)');
        reflectionMask.addColorStop(1, 'rgba(241, 245, 249, 0.98)');
      }
      ctx.fillStyle = reflectionMask;
      ctx.fillRect(0, horizonY + 1, width, height - horizonY);

      // 3. Draw glowing horizon hairline
      const horizonGrad = ctx.createLinearGradient(0, 0, width, 0);
      horizonGrad.addColorStop(
        0,
        isDark ? 'rgba(124, 58, 237, 0.06)' : 'rgba(109, 40, 217, 0.08)'
      );
      horizonGrad.addColorStop(
        0.5,
        isLive
          ? isDark
            ? 'rgba(34, 211, 238, 0.42)'
            : 'rgba(8, 145, 178, 0.45)'
          : isDark
          ? 'rgba(148, 163, 184, 0.18)'
          : 'rgba(15, 23, 42, 0.14)'
      );
      horizonGrad.addColorStop(
        1,
        isDark ? 'rgba(6, 182, 212, 0.06)' : 'rgba(8, 145, 178, 0.08)'
      );
      ctx.beginPath();
      ctx.moveTo(0, horizonY);
      ctx.lineTo(width, horizonY);
      ctx.strokeStyle = horizonGrad;
      ctx.lineWidth = 1;
      ctx.stroke();

      // 4. Draw primary 3-layer neon bezier waveforms above horizon
      primaryLayers.forEach((pts, idx) => {
        const spec = layerSpecs[idx];
        const strokeGrad = ctx.createLinearGradient(0, 0, width, 0);
        strokeGrad.addColorStop(0, spec.colors[0]);
        strokeGrad.addColorStop(0.5, spec.colors[1]);
        strokeGrad.addColorStop(1, spec.colors[2]);

        const fillGrad = ctx.createLinearGradient(
          0,
          horizonY - maxPrimaryHeight,
          0,
          horizonY
        );
        fillGrad.addColorStop(0, `rgba(124, 58, 237, ${spec.fillAlpha})`);
        fillGrad.addColorStop(0.65, `rgba(6, 182, 212, ${spec.fillAlpha * 0.5})`);
        fillGrad.addColorStop(1, 'rgba(6, 182, 212, 0)');

        drawBezierWave(
          pts,
          horizonY,
          strokeGrad,
          fillGrad,
          spec.lineWidth,
          spec.alpha,
          spec.glow,
          spec.glowBlur
        );
      });

      ctx.restore();
      rafRef.current = window.requestAnimationFrame(renderFrame);
    };

    rafRef.current = window.requestAnimationFrame(renderFrame);
    return () => {
      if (resizeObserver) {
        resizeObserver.disconnect();
      }
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
      stopMediaResources();
    };
  }, [stopMediaResources]);

  const startCountdown = useCallback(() => {
    secondsLeftRef.current = TOTAL_SECONDS;
    setSecondsLeft(TOTAL_SECONDS);

    timerRef.current = window.setInterval(() => {
      secondsLeftRef.current -= 1;
      setSecondsLeft(secondsLeftRef.current);
      if (secondsLeftRef.current <= 0) {
        finishAndAnalyze();
      }
    }, 1000);
  }, [finishAndAnalyze]);

  const handleStartLiveRecording = async () => {
    stopMediaResources();
    setMicNotice(null);
    setReport(null);
    finalTranscriptRef.current = '';
    interimTranscriptRef.current = '';
    setFinalTranscript('');
    setInterimTranscript('');

    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices ||
      !navigator.mediaDevices.getUserMedia
    ) {
      setMicNotice(
        'Live microphone capture is unavailable in this browser. Launch Demo Simulation Mode to test the full 30s booth experience.'
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;

      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (AudioCtx) {
        const audioCtx = new AudioCtx();
        const source = audioCtx.createMediaStreamSource(stream);
        const analyser = audioCtx.createAnalyser();
        analyser.fftSize = 256;
        analyser.smoothingTimeConstant = 0.78;
        source.connect(analyser);
        audioCtxRef.current = audioCtx;
        analyserRef.current = analyser;
      }

      const SpeechCtor =
        (
          window as unknown as {
            SpeechRecognition?: BrowserSpeechRecognitionCtor;
            webkitSpeechRecognition?: BrowserSpeechRecognitionCtor;
          }
        ).SpeechRecognition ||
        (
          window as unknown as {
            webkitSpeechRecognition?: BrowserSpeechRecognitionCtor;
          }
        ).webkitSpeechRecognition;

      if (SpeechCtor) {
        const recognition = new SpeechCtor();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = 'en-IN';

        recognition.onresult = (event: BrowserSpeechRecognitionEvent) => {
          let finalChunk = '';
          let interimChunk = '';
          for (let i = event.resultIndex; i < event.results.length; i++) {
            const res = event.results[i];
            const text = res[0]?.transcript ?? '';
            if (res.isFinal) {
              finalChunk += `${text} `;
            } else {
              interimChunk += text;
            }
          }
          if (finalChunk) {
            finalTranscriptRef.current = `${finalTranscriptRef.current} ${finalChunk}`
              .replace(/\s+/g, ' ')
              .trim();
            setFinalTranscript(finalTranscriptRef.current);
          }
          interimTranscriptRef.current = interimChunk;
          setInterimTranscript(interimChunk);
        };

        recognition.onerror = (event) => {
          if (event.error === 'not-allowed') {
            setMicNotice(
              'Speech recognition permission was blocked. You can switch to Demo Simulation Mode anytime.'
            );
          }
        };

        recognition.onend = () => {
          if (statusRef.current === 'recording' && recognitionRef.current) {
            try {
              recognitionRef.current.start();
            } catch {
              // Ignore rapid restart exception
            }
          }
        };

        recognitionRef.current = recognition;
        try {
          recognition.start();
        } catch {
          // Ignore startup race
        }
      } else {
        setMicNotice(
          'Your microphone waveform is live, but this browser does not support Web Speech transcription. Try Chrome/Edge or use Demo Simulation Mode for full transcript scoring.'
        );
      }

      statusRef.current = 'recording';
      setStatus('recording');
      startCountdown();
    } catch {
      setMicNotice(
        'Microphone access was denied or unavailable. Click "Demo Simulation Mode" below to experience the full live waveform, streaming transcript, and scorecard.'
      );
    }
  };

  const handleStartDemoSimulation = () => {
    stopMediaResources();
    setMicNotice(null);
    setReport(null);
    finalTranscriptRef.current = '';
    interimTranscriptRef.current = '';
    setFinalTranscript('');
    setInterimTranscript('');

    statusRef.current = 'demo';
    setStatus('demo');
    startCountdown();

    const words = topicRef.current.demoTranscript.split(' ');
    let cursor = 0;

    demoStreamRef.current = window.setInterval(() => {
      if (cursor >= words.length) {
        if (demoStreamRef.current !== null) {
          window.clearInterval(demoStreamRef.current);
          demoStreamRef.current = null;
        }
        return;
      }
      const nextSlice = words.slice(cursor, cursor + 2).join(' ');
      cursor += 2;
      finalTranscriptRef.current = `${finalTranscriptRef.current} ${nextSlice}`
        .replace(/\s+/g, ' ')
        .trim();
      setFinalTranscript(finalTranscriptRef.current);
    }, 360);
  };

  const handleShuffleTopic = () => {
    if (status === 'recording' || status === 'demo') {
      stopMediaResources();
    }
    statusRef.current = 'idle';
    setStatus('idle');
    setReport(null);
    setMicNotice(null);
    setSecondsLeft(TOTAL_SECONDS);
    secondsLeftRef.current = TOTAL_SECONDS;
    finalTranscriptRef.current = '';
    interimTranscriptRef.current = '';
    setFinalTranscript('');
    setInterimTranscript('');
    setTopicIndex((prev) => (prev + 1) % IMPROMPTU_TOPICS.length);
  };

  const handleReset = () => {
    stopMediaResources();
    statusRef.current = 'idle';
    setStatus('idle');
    setReport(null);
    setMicNotice(null);
    setSecondsLeft(TOTAL_SECONDS);
    secondsLeftRef.current = TOTAL_SECONDS;
    finalTranscriptRef.current = '';
    interimTranscriptRef.current = '';
    setFinalTranscript('');
    setInterimTranscript('');
  };

  const isRunning = status === 'recording' || status === 'demo';
  const progressRatio = secondsLeft / TOTAL_SECONDS;
  const strokeDashoffset = Number(
    (TIMER_CIRCUMFERENCE * (1 - progressRatio)).toFixed(2)
  );
  const elapsedSeconds = TOTAL_SECONDS - secondsLeft;
  const formattedClock = `00:${String(secondsLeft).padStart(2, '0')}`;
  const formattedElapsed = `00:${String(elapsedSeconds).padStart(2, '0')}`;
  const isCriticalTime = secondsLeft <= 5 && isRunning;

  const shareScorecardHref = report
    ? buildWhatsAppHref(
        [
          `I just tested my impromptu speaking in the InteractUp 30s Speaker Booth!`,
          ``,
          `*Topic:* "${currentTopic.prompt}"`,
          `*Fluency Score:* ${report.fluencyScore}/100`,
          `*Topic Relevance:* ${report.topicRelevance}%`,
          `*Speaking Pace:* ${report.wpm} WPM (${report.paceLabel})`,
          `*Filler Words:* ${report.fillerCount}`,
          ``,
          `Try beating my score at InteractUp!`,
        ].join('\n')
      )
    : '#';

  // WPM speed gauge position (mapped from 60 to 210 WPM => 0% to 100%)
  const wpmPercent = report
    ? Math.max(4, Math.min(96, ((report.wpm - 60) / (210 - 60)) * 100))
    : 50;

  return (
    <div className="space-y-6">
      {/* Studio Audio Console Chassis */}
      <div className="group relative overflow-hidden rounded-2xl border border-slate-900/12 bg-gradient-to-b from-slate-100/95 via-white to-slate-50/90 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.85),0_18px_40px_-24px_rgba(15,23,42,0.28)] dark:border-white/[0.09] dark:bg-gradient-to-b dark:from-[#15151E] dark:via-[#101017] dark:to-[#0A0A10] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.09),0_22px_50px_-26px_rgba(0,0,0,0.85)]">
        <SpatialCornerBrackets tone="violet" insetClass="inset-2" />
        {/* Hardware Top Utility Rail */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-900/10 bg-slate-200/55 px-5 py-3 dark:border-white/[0.08] dark:bg-[#0D0D14]/90 sm:px-6">
          <div className="flex flex-wrap items-center gap-3">
            {/* Glowing Pulsing REC / STANDBY Hardware Pill */}
            <div
              className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 font-mono-tabular text-[11px] font-bold tracking-wider transition-all ${
                isRunning
                  ? 'border-rose-500/50 bg-rose-500/15 text-rose-600 shadow-[0_0_18px_-3px_rgba(244,63,94,0.6)] dark:border-rose-400/45 dark:bg-rose-500/20 dark:text-rose-300'
                  : status === 'complete'
                  ? 'border-emerald-500/40 bg-emerald-500/12 text-emerald-700 dark:border-emerald-400/35 dark:bg-emerald-500/15 dark:text-emerald-300'
                  : 'border-slate-900/12 bg-white/80 text-slate-600 dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-300'
              }`}
            >
              <span className="relative flex h-2.5 w-2.5 items-center justify-center">
                {isRunning && !prefersReducedMotion && (
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-rose-500 opacity-75" />
                )}
                <span
                  className={`relative inline-flex h-2 w-2 rounded-full ${
                    isRunning
                      ? 'bg-rose-500 shadow-[0_0_8px_#F43F5E]'
                      : status === 'complete'
                      ? 'bg-emerald-500'
                      : 'bg-slate-400 dark:bg-slate-500'
                  }`}
                />
              </span>
              <ScrambleText
                text={
                  status === 'recording'
                    ? 'REC · LIVE MIC'
                    : status === 'demo'
                    ? 'REC · DEMO SIM'
                    : status === 'complete'
                    ? 'TAKE ANALYZED'
                    : 'STANDBY'
                }
                trigger="change"
              />
            </div>

            <span className="hidden items-center gap-1.5 font-mono-tabular text-[11px] font-medium tracking-wider text-slate-500 dark:text-slate-400 sm:inline-flex">
              <SlidersHorizontal className="h-3.5 w-3.5 text-[#7C3AED] dark:text-[#06B6D4]" />
              <span>IU-CONSOLE // CH-01</span>
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="font-mono-tabular text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              PROMPT {String(topicIndex + 1).padStart(2, '0')}/
              {String(IMPROMPTU_TOPICS.length).padStart(2, '0')}
            </span>

            <button
              type="button"
              onClick={handleShuffleTopic}
              className="inline-flex min-h-[34px] items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-900/12 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.9)] transition-all hover:border-[#7C3AED]/45 hover:text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED] dark:border-white/10 dark:bg-[#171722] dark:text-slate-200 dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08)] dark:hover:border-[#06B6D4]/50 dark:hover:text-white"
            >
              <Shuffle className="h-3.5 w-3.5" />
              <span>New Topic</span>
            </button>
          </div>
        </div>

        {/* Deck Row: Prompt Console + Precision Digital Timer Ring */}
        <div className="flex flex-col divide-y divide-slate-900/10 dark:divide-white/[0.08] lg:flex-row lg:divide-x lg:divide-y-0">
          {/* Prompt Module & Tactile Transport Controls */}
          <div className="flex flex-1 flex-col justify-between p-5 sm:p-7">
            <div>
              <div className="flex items-center gap-2 font-mono-tabular text-[11px] font-semibold uppercase tracking-wider text-[#6D28D9] dark:text-[#67E8F9]">
                <Radio className="h-3.5 w-3.5" />
                <span>{currentTopic.category}</span>
              </div>

              <h3 className="font-display mt-3.5 break-words text-balance text-xl font-extrabold leading-[1.08] tracking-[-0.03em] text-slate-950 dark:text-white sm:text-3xl">
                &ldquo;{currentTopic.prompt}&rdquo;
              </h3>

              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-[#A1A1AA]">
                Deliver a crisp 30-second take: open with a decisive stance,
                anchor it with one sharp example, and close with a memorable
                takeaway.
              </p>
            </div>

            {/* Hardware Transport Buttons */}
            <div className="mt-6 flex flex-col items-stretch gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
              {!isRunning ? (
                <>
                  <button
                    type="button"
                    onClick={handleStartLiveRecording}
                    onMouseEnter={() => setMicBtnHovered(true)}
                    onMouseLeave={() => setMicBtnHovered(false)}
                    className="btn-primary-specular inline-flex min-h-[46px] w-full shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#6D28D9] px-5 py-2.5 text-sm font-semibold text-white transition-all duration-200 hover:bg-[#5B21B6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0891B2] dark:bg-[#7C3AED] dark:hover:bg-[#6D28D9] sm:w-auto"
                  >
                    <Mic className="h-4 w-4 shrink-0" />
                    <ScrambleText
                      text="Start 30s Mic Booth"
                      trigger="hover"
                      hovered={micBtnHovered}
                      lockWidth
                    />
                  </button>

                  <button
                    type="button"
                    onClick={handleStartDemoSimulation}
                    className="inline-flex min-h-[46px] w-full shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full border border-[#0891B2]/45 bg-[#0891B2]/10 px-5 py-2.5 text-sm font-semibold text-[#0E7490] transition-all duration-200 hover:bg-[#0891B2]/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0891B2] dark:border-[#06B6D4]/40 dark:bg-[#06B6D4]/15 dark:text-[#67E8F9] dark:hover:bg-[#06B6D4]/25 sm:w-auto"
                  >
                    <Play className="h-4 w-4 shrink-0" />
                    <span>Demo Simulation Mode</span>
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={finishAndAnalyze}
                  className="inline-flex min-h-[46px] w-full shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-rose-600 px-6 py-2.5 text-sm font-semibold text-white shadow-[inset_0_1px_0_0_rgba(255,255,255,0.22),0_8px_22px_-6px_rgba(225,29,72,0.55)] transition-all duration-200 hover:bg-rose-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 sm:w-auto"
                >
                  <Square className="h-4 w-4 shrink-0 fill-current" />
                  <span>Stop &amp; Analyze</span>
                </button>
              )}

              {status === 'complete' && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex min-h-[46px] w-full shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-slate-900/12 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-100 dark:border-white/10 dark:bg-[#161620] dark:text-slate-200 dark:hover:bg-white/[0.08] sm:w-auto"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>Reset Booth</span>
                </button>
              )}
            </div>

            {micNotice && (
              <div
                role="status"
                className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs leading-relaxed text-amber-900 dark:text-amber-200"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
                <span>{micNotice}</span>
              </div>
            )}
          </div>

          {/* Precision Digital 00:30 Timer Bezel */}
          <div className="flex shrink-0 flex-col items-center justify-center bg-slate-100/60 p-6 dark:bg-[#0B0B11]/85 lg:w-72">
            <div className="relative flex h-40 w-40 items-center justify-center rounded-full border border-slate-900/10 bg-white/90 shadow-[inset_0_2px_10px_rgba(15,23,42,0.06)] dark:border-white/[0.08] dark:bg-[#08080D] dark:shadow-[inset_0_2px_16px_rgba(0,0,0,0.85)]">
              <svg
                className="h-full w-full -rotate-90 p-2"
                viewBox="0 0 132 132"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient
                    id="boothTimerGradient"
                    x1="0%"
                    y1="0%"
                    x2="100%"
                    y2="100%"
                  >
                    <stop
                      offset="0%"
                      stopColor={isCriticalTime ? '#F43F5E' : '#7C3AED'}
                    />
                    <stop
                      offset="100%"
                      stopColor={isCriticalTime ? '#FB923C' : '#06B6D4'}
                    />
                  </linearGradient>
                </defs>

                {/* Precision hardware tick ring */}
                {BEZEL_TICKS.map(({ tick, isMajor, x1, y1, x2, y2 }) => (
                  <line
                    key={tick}
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke="currentColor"
                    strokeWidth={isMajor ? 1.4 : 0.9}
                    className="text-slate-300 dark:text-white/15"
                  />
                ))}

                <circle
                  cx="66"
                  cy="66"
                  r={TIMER_RADIUS}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="7"
                  className="text-slate-200/90 dark:text-white/[0.08]"
                />
                <circle
                  cx="66"
                  cy="66"
                  r={TIMER_RADIUS}
                  fill="none"
                  stroke="url(#boothTimerGradient)"
                  strokeWidth="7"
                  strokeLinecap="round"
                  strokeDasharray={TIMER_CIRCUMFERENCE}
                  strokeDashoffset={strokeDashoffset}
                  className="transition-[stroke-dashoffset] duration-300 ease-linear"
                />
              </svg>

              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span
                  className={`font-mono-tabular text-[1.75rem] font-bold tracking-tight ${
                    isCriticalTime
                      ? 'text-rose-600 dark:text-rose-400'
                      : 'text-slate-950 dark:text-white'
                  }`}
                >
                  {formattedClock}
                </span>
                <span className="font-mono-tabular mt-1 text-[10px] font-semibold uppercase tracking-widest text-slate-500 dark:text-[#A1A1AA]">
                  {status === 'recording'
                    ? 'LIVE MIC'
                    : status === 'demo'
                    ? 'DEMO SIM'
                    : status === 'complete'
                    ? 'ANALYZED'
                    : 'ARMED'}
                </span>
              </div>
            </div>

            <p className="font-mono-tabular mt-3 text-center text-[11px] font-medium text-slate-500 dark:text-[#A1A1AA]">
              {isRunning
                ? 'AUTO-ANALYZES AT 00:00'
                : '30S IMPROMPTU DECK · WEB AUDIO'}
            </p>
          </div>
        </div>

        {/* Acoustic Oscilloscope Bay + 3D Audio-Reactive Liquid Orb + Teleprompter */}
        <div className="border-t border-slate-200/80 bg-[#F4F6FA] p-5 text-[#0F172A] dark:border-white/[0.08] dark:bg-[#06060B] dark:text-white sm:p-6">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <span className="inline-flex items-center gap-2 font-semibold text-[#0F172A] dark:text-slate-200">
                <Volume2 className="h-4 w-4 text-[#0891B2] dark:text-[#22D3EE]" />
                <span>
                  {status === 'recording'
                    ? 'Live 3D Vocal Orb & Bezier Scope'
                    : status === 'demo'
                    ? 'Simulated Vocal Orb & Bezier Scope'
                    : 'Studio 3D Acoustic Monitor'}
                </span>
              </span>
              <span
                className={`font-mono-tabular text-[11px] ${
                  isRunning
                    ? 'font-semibold text-[#0891B2] dark:text-[#67E8F9]'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {isRunning
                  ? `${formattedElapsed} / 00:30 · CAPTURING`
                  : 'IDLE · READY FOR INPUT'}
              </span>
            </div>

            {/* Shared-Element Spring Switcher + Biometric Telemetry Toggle */}
            <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
              <button
                type="button"
                onClick={() => {
                  playClick();
                  setShowBiometrics((prev) => !prev);
                }}
                aria-pressed={showBiometrics}
                className={`inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 py-1.5 text-[11px] font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0891B2] ${
                  showBiometrics
                    ? 'border-[#0891B2]/50 bg-[#0891B2]/12 text-[#0E7490] shadow-sm dark:border-[#22D3EE]/45 dark:bg-[#06B6D4]/18 dark:text-[#67E8F9]'
                    : 'border-slate-900/10 bg-white/90 text-slate-600 hover:text-slate-950 dark:border-white/[0.09] dark:bg-[#0F0F18] dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                <AudioLines className="h-3.5 w-3.5 shrink-0" />
                <span>Biometric Telemetry</span>
                <span className="font-mono-tabular text-[10px] opacity-80">
                  {showBiometrics ? 'ON' : 'OFF'}
                </span>
              </button>

              <div
                role="group"
                aria-label="Acoustic visualizer display mode"
                className="inline-flex items-center gap-1 rounded-full border border-slate-900/10 bg-white/90 p-1 shadow-sm dark:border-white/[0.09] dark:bg-[#0F0F18]"
              >
                {VIZ_MODE_OPTIONS.map((option) => {
                  const Icon = option.icon;
                  const active = vizMode === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => {
                        if (vizMode !== option.id) playClick();
                        setVizMode(option.id);
                      }}
                      aria-pressed={active}
                      className={`relative inline-flex min-h-[32px] items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 text-[11px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0891B2] ${
                        active
                          ? 'text-white'
                          : 'text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="speaker-viz-mode"
                          transition={
                            prefersReducedMotion
                              ? { duration: 0.01 }
                              : { type: 'spring', stiffness: 380, damping: 30 }
                          }
                          className="absolute inset-0 rounded-full bg-gradient-to-r from-[#6D28D9] to-[#0891B2] dark:from-[#7C3AED] dark:to-[#06B6D4]"
                        />
                      )}
                      <Icon className="relative z-10 h-3.5 w-3.5 shrink-0" />
                      <span className="relative z-10 hidden sm:inline">
                        {option.label}
                      </span>
                      <span className="relative z-10 sm:hidden">
                        {option.shortLabel}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Interactive 3D Audio-Reactive Liquid Orb & 2D Bezier Waveform Stage */}
          <div
            className={`mt-3.5 grid gap-3 ${
              vizMode === 'split'
                ? 'grid-cols-1 md:grid-cols-12'
                : 'grid-cols-1'
            }`}
          >
            {vizMode !== 'wave' && (
              <AudioReactiveOrb3D
                analyserRef={analyserRef}
                statusRef={statusRef}
                status={status}
                theme={theme}
                reducedMotion={prefersReducedMotion}
                className={
                  vizMode === 'orb'
                    ? 'h-56 w-full sm:h-64'
                    : 'h-48 w-full md:col-span-5 md:h-48'
                }
              />
            )}

            {/* Multi-layered Bezier Waveform Canvas with Mirror Reflection (kept mounted so ResizeObserver & mic stay intact) */}
            <div
              ref={canvasContainerRef}
              className={`relative overflow-hidden rounded-xl border border-slate-200/90 bg-gradient-to-b from-white via-[#F8FAFC] to-[#F1F5F9] dark:border-white/[0.07] dark:from-[#0A0A14] dark:via-[#07070D] dark:to-[#050508] ${
                vizMode === 'orb'
                  ? 'hidden'
                  : vizMode === 'split'
                  ? 'h-36 w-full md:col-span-7 md:h-48'
                  : 'h-36 w-full sm:h-44'
              }`}
            >
              <canvas
                ref={canvasRef}
                aria-label="Real-time multi-layered vocal waveform visualizer"
                className="block h-full w-full"
              />
            </div>
          </div>

          {/* Toggleable 3D Vocal Biometrics & Live Spectrogram Waterfall Panel */}
          <AnimatePresence initial={false}>
            {showBiometrics && (
              <motion.div
                key="vocal-biometrics-panel"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                className="overflow-hidden"
              >
                <VocalBiometricsPanel
                  analyserRef={analyserRef}
                  statusRef={statusRef}
                  status={status}
                  transcript={`${finalTranscript} ${interimTranscript}`.trim()}
                  theme={theme}
                  reducedMotion={prefersReducedMotion}
                />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Apple-Style Live Caption Teleprompter with Top/Bottom Fade Mask */}
          <div className="mt-5 rounded-xl border border-slate-200/90 bg-white px-4 py-3.5 shadow-[0_1px_6px_rgba(15,23,42,0.03)] dark:border-white/[0.07] dark:bg-[#0B0B12]/90 dark:shadow-none sm:px-5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono-tabular text-[10px] font-semibold uppercase tracking-[0.16em] text-[#0891B2] dark:text-[#67E8F9]">
                Live Caption Teleprompter
              </span>
              <span className="font-mono-tabular text-[10px] text-slate-500 dark:text-slate-400">
                {finalTranscript
                  ? `${finalTranscript.trim().split(/\s+/).length} words`
                  : 'Awaiting voice'}
              </span>
            </div>

            <div
              ref={teleprompterRef}
              aria-live="polite"
              className="mt-2 h-24 overflow-y-auto scroll-smooth pr-1 [mask-image:linear-gradient(to_bottom,transparent_0%,black_24%,black_78%,transparent_100%)] sm:h-28"
            >
              <div className="py-5 text-base font-medium leading-relaxed tracking-[-0.01em] text-[#0F172A] dark:text-white/95 sm:text-lg">
                {finalTranscript || interimTranscript ? (
                  <>
                    <span>{finalTranscript}</span>
                    {interimTranscript && (
                      <span className="text-slate-500 dark:text-slate-400">
                        {finalTranscript ? ' ' : ''}
                        {interimTranscript}
                      </span>
                    )}
                    {isRunning && (
                      <span
                        aria-hidden="true"
                        className="ml-1 inline-block h-4 w-0.5 animate-pulse bg-[#0891B2] align-middle dark:bg-[#22D3EE]"
                      />
                    )}
                  </>
                ) : (
                  <p className="text-sm font-normal text-slate-500 dark:text-slate-500 sm:text-base">
                    Your live captions will glide through this studio
                    teleprompter as you speak—or launch{' '}
                    <span className="font-semibold text-[#0891B2] dark:text-[#67E8F9]">
                      Demo Simulation Mode
                    </span>{' '}
                    to preview a full 30-second run.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Upgraded Diagnostic Scorecard — 4 Visual Gauge Cards */}
      {status === 'complete' && report && (
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
          className="surface-inner rounded-2xl border border-[#6D28D9]/25 bg-gradient-to-br from-[#6D28D9]/[0.05] via-white to-[#0891B2]/[0.05] p-6 dark:border-[#06B6D4]/30 dark:from-[#7C3AED]/12 dark:via-[#0D0D14] dark:to-[#06B6D4]/10 sm:p-7"
        >
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className="font-mono-tabular text-xs font-semibold text-[#6D28D9] dark:text-[#67E8F9]">
                Diagnostic Scorecard · {report.durationSeconds}s Spoken ·{' '}
                {report.wordCount} Words
              </p>
              <h4 className="font-display mt-1 text-2xl font-extrabold text-[#0F172A] dark:text-white">
                Your Speaking Breakdown
              </h4>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <a
                href={shareScorecardHref}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary-specular inline-flex min-h-[44px] shrink-0 items-center gap-2 whitespace-nowrap rounded-full bg-[#6D28D9] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#5B21B6] dark:bg-[#7C3AED] dark:hover:bg-[#6D28D9]"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                <span>Share Scorecard on WhatsApp</span>
                <ExternalLink className="h-3 w-3 opacity-80" />
              </a>

              <button
                type="button"
                onClick={handleReset}
                className="inline-flex min-h-[42px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-slate-900/12 bg-white px-4 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-100 dark:border-white/12 dark:bg-[#14141C] dark:text-slate-100 dark:hover:bg-white/[0.08]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Try Again</span>
              </button>
            </div>
          </div>

          {/* 4 Visual Gauge Cards */}
          <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {/* Gauge 1: Fluency Circular Ring */}
            <div className="surface-inner flex flex-col justify-between rounded-xl border border-slate-900/10 bg-white p-4 dark:border-white/[0.08] dark:bg-[#111118]">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-600 dark:text-slate-300">
                <span>Fluency Score</span>
                <Activity className="h-4 w-4 text-[#7C3AED] dark:text-[#A78BFA]" />
              </div>
              <div className="my-3">
                <CircularGauge
                  value={report.fluencyScore}
                  suffix="/ 100"
                  gradientId="fluencyGaugeGrad"
                  startColor="#7C3AED"
                  endColor="#06B6D4"
                  reducedMotion={prefersReducedMotion}
                />
              </div>
              <p className="text-center text-[11px] font-medium text-slate-500 dark:text-[#A1A1AA]">
                {report.fluencyScore >= 82
                  ? 'Executive-ready delivery'
                  : report.fluencyScore >= 65
                  ? 'Strong conversational flow'
                  : 'Needs steadier pacing'}
              </p>
            </div>

            {/* Gauge 2: Topic Relevance Circular Ring */}
            <div className="surface-inner flex flex-col justify-between rounded-xl border border-slate-900/10 bg-white p-4 dark:border-white/[0.08] dark:bg-[#111118]">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-600 dark:text-slate-300">
                <span>Topic Relevance</span>
                <Target className="h-4 w-4 text-[#0891B2] dark:text-[#22D3EE]" />
              </div>
              <div className="my-3">
                <CircularGauge
                  value={report.topicRelevance}
                  suffix="% MATCH"
                  gradientId="relevanceGaugeGrad"
                  startColor="#06B6D4"
                  endColor="#6366F1"
                  reducedMotion={prefersReducedMotion}
                />
              </div>
              <p className="text-center text-[11px] font-medium text-slate-500 dark:text-[#A1A1AA]">
                Prompt concept alignment
              </p>
            </div>

            {/* Gauge 3: Speaking Pace Speed Indicator Bar */}
            <div className="surface-inner flex flex-col justify-between rounded-xl border border-slate-900/10 bg-white p-4 dark:border-white/[0.08] dark:bg-[#111118]">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-600 dark:text-slate-300">
                <span>Speaking Pace</span>
                <Gauge className="h-4 w-4 text-indigo-500 dark:text-indigo-400" />
              </div>

              <div className="my-3">
                <div className="flex items-baseline justify-between">
                  <p className="font-mono-tabular text-3xl font-bold text-slate-950 dark:text-white">
                    {report.wpm}
                    <span className="ml-1 text-xs font-medium text-slate-400">
                      WPM
                    </span>
                  </p>
                  <span className="rounded-md bg-indigo-500/10 px-2 py-0.5 text-[11px] font-semibold text-indigo-700 dark:bg-indigo-400/15 dark:text-indigo-300">
                    {report.paceLabel}
                  </span>
                </div>

                {/* Horizontal Speed Spectrum Bar with Optimal Sweet-Spot Zone */}
                <div className="relative mt-4">
                  <div className="relative h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
                    {/* Optimal Zone: 115–160 WPM out of 60–210 WPM => left 36.7%, width 30% */}
                    <div
                      aria-hidden="true"
                      className="absolute inset-y-0 left-[36.7%] w-[30%] bg-gradient-to-r from-emerald-500/75 via-cyan-400/85 to-emerald-500/75"
                    />
                  </div>
                  <motion.div
                    initial={
                      prefersReducedMotion
                        ? { left: `${wpmPercent}%` }
                        : { left: '0%' }
                    }
                    animate={{ left: `${wpmPercent}%` }}
                    transition={{ type: 'spring', stiffness: 220, damping: 24 }}
                    className="absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-[#7C3AED] shadow-[0_0_10px_rgba(124,58,237,0.75)] dark:border-[#0D0D14] dark:bg-[#22D3EE]"
                  />
                </div>

                <div className="font-mono-tabular mt-2 flex justify-between text-[10px] text-slate-400">
                  <span>Slow</span>
                  <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                    115–160
                  </span>
                  <span>Fast</span>
                </div>
              </div>

              <p className="text-[11px] text-slate-500 dark:text-[#A1A1AA]">
                Sweet spot for executive clarity
              </p>
            </div>

            {/* Gauge 4: Detected Filler Word Pill Tags */}
            <div className="surface-inner flex flex-col justify-between rounded-xl border border-slate-900/10 bg-white p-4 dark:border-white/[0.08] dark:bg-[#111118]">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-600 dark:text-slate-300">
                <span>Filler Words</span>
                {report.fillerCount === 0 ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                ) : (
                  <AlertCircle className="h-4 w-4 text-amber-500" />
                )}
              </div>

              <div className="my-3">
                <p className="font-mono-tabular text-3xl font-bold text-slate-950 dark:text-white">
                  {report.fillerCount}
                  <span className="ml-1.5 text-xs font-medium text-slate-400">
                    detected
                  </span>
                </p>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {report.fillerBreakdown.length > 0 ? (
                    report.fillerBreakdown.map((item) => (
                      <span
                        key={item.word}
                        className="inline-flex items-center gap-1 rounded-full border border-amber-500/35 bg-amber-500/12 px-2.5 py-0.5 font-mono-tabular text-[11px] font-semibold text-amber-800 dark:border-amber-400/35 dark:bg-amber-400/15 dark:text-amber-200"
                      >
                        <span>&ldquo;{item.word}&rdquo;</span>
                        <span className="opacity-75">×{item.count}</span>
                      </span>
                    ))
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/35 bg-emerald-500/12 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:border-emerald-400/30 dark:bg-emerald-500/15 dark:text-emerald-300">
                      <CheckCircle2 className="h-3 w-3" />
                      <span>0 Fillers · Clean Take</span>
                    </span>
                  )}
                </div>
              </div>

              <p className="text-[11px] text-slate-500 dark:text-[#A1A1AA]">
                Highlighted in transcript below
              </p>
            </div>
          </div>

          {/* Captured Transcript & Actionable Coaching Note */}
          <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div className="surface-inner rounded-xl border border-slate-900/8 bg-white p-5 dark:border-white/[0.08] dark:bg-[#111118] lg:col-span-8">
              <p className="text-xs font-semibold text-slate-500 dark:text-[#A1A1AA]">
                Captured Transcript (Filler Words Highlighted)
              </p>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-800 dark:text-slate-200">
                <HighlightedTranscript text={report.transcript} />
              </p>
            </div>

            <div className="surface-inner flex flex-col justify-between rounded-xl border border-slate-900/8 bg-white p-5 dark:border-white/[0.08] dark:bg-[#111118] lg:col-span-4">
              <div>
                <p className="text-xs font-semibold text-[#6D28D9] dark:text-[#06B6D4]">
                  Mentor Coaching Tip
                </p>
                <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  {report.summaryTip}
                </p>
              </div>
              <p className="font-mono-tabular mt-4 border-t border-slate-900/8 pt-3 text-xs text-slate-500 dark:border-white/[0.08] dark:text-[#A1A1AA]">
                Optimal range: 115–160 WPM · &lt; 2 fillers per 30s
              </p>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
