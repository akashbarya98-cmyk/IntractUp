'use client';

import React, { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import type { ThemeMode } from '@/components/ThemeProvider';
import { useSpatialExperience } from '@/components/SpatialExperienceProvider';
import { useSecondaryWebGLSlot } from '@/hooks/use-secondary-webgl-slot';
import { isWebGLAvailable } from '@/lib/webgl-support';
import {
  mountSpeakerAudioOrb,
  type SpeakerAudioMode,
  type SpeakerOrbController,
} from '@/lib/speaker-orb-3d';

interface AudioReactiveOrb3DProps {
  analyserRef: React.RefObject<AnalyserNode | null>;
  statusRef: React.RefObject<SpeakerAudioMode>;
  status: SpeakerAudioMode;
  theme: ThemeMode;
  reducedMotion: boolean;
  className?: string;
}

const subscribeNoop = () => () => {};
const getServerWebGLSnapshot = () => false;

class OrbErrorBoundary extends React.Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { fallback: React.ReactNode; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function AudioOrbCssFallback({
  isActive,
  reducedMotion,
}: {
  isActive: boolean;
  reducedMotion: boolean;
}) {
  return (
    <div
      aria-hidden="true"
      className="hero-css-orb-stage relative flex h-full w-full items-center justify-center overflow-hidden"
    >
      <div
        className={`relative flex h-28 w-28 items-center justify-center rounded-full bg-gradient-to-br from-[#7C3AED] via-[#6366F1] to-[#06B6D4] shadow-[0_0_48px_-6px_rgba(124,58,237,0.65)] transition-transform duration-300 ${
          isActive && !reducedMotion ? 'scale-110 animate-pulse' : 'scale-100'
        }`}
      >
        <div className="h-14 w-14 rounded-full bg-gradient-to-tr from-[#22D3EE]/80 to-white/75 blur-[1px]" />
      </div>
      <div className="hero-css-ring-primary pointer-events-none absolute h-36 w-36 rounded-full border border-[#7C3AED]/45 dark:border-[#22D3EE]/50" />
      <div className="hero-css-ring-secondary pointer-events-none absolute h-44 w-44 rounded-full border border-[#0891B2]/35 dark:border-[#A78BFA]/40" />
    </div>
  );
}

function AudioReactiveOrbCanvas({
  analyserRef,
  statusRef,
  status,
  theme,
  reducedMotion,
}: Omit<AudioReactiveOrb3DProps, 'className'>) {
  const { xrayMode } = useSpatialExperience();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<SpeakerOrbController | null>(null);
  const webglSupported = useSyncExternalStore(
    subscribeNoop,
    isWebGLAvailable,
    getServerWebGLSnapshot
  );
  const [runtimeFailed, setRuntimeFailed] = useState(false);

  useEffect(() => {
    if (!webglSupported || runtimeFailed) return;
    const container = containerRef.current;
    if (!container) return;

    let controller: SpeakerOrbController | null = null;
    try {
      controller = mountSpeakerAudioOrb(
        container,
        {
          getAnalyser: () => analyserRef.current,
          getMode: () => statusRef.current,
        },
        theme,
        reducedMotion,
        () => setRuntimeFailed(true)
      );
      controllerRef.current = controller;
      if (xrayMode) {
        controller.setXrayMode(true);
      }
    } catch {
      queueMicrotask(() => setRuntimeFailed(true));
      return;
    }

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver((entries) => {
            const entry = entries[0];
            if (!entry || !controller) return;
            const { width, height } = entry.contentRect;
            if (width > 0 && height > 0) {
              controller.resize(width, height);
            }
          })
        : null;
    resizeObserver?.observe(container);

    const intersectionObserver =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              const entry = entries[0];
              if (!entry || !controller) return;
              controller.setVisible(entry.isIntersecting);
            },
            { threshold: 0.05 }
          )
        : null;
    intersectionObserver?.observe(container);

    return () => {
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
      controller?.dispose();
      controllerRef.current = null;
    };
    // Mount once when WebGL availability resolves; theme & reducedMotion sync below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [webglSupported, runtimeFailed]);

  useEffect(() => {
    controllerRef.current?.setTheme(theme);
  }, [theme]);

  useEffect(() => {
    controllerRef.current?.setReducedMotion(reducedMotion);
  }, [reducedMotion]);

  useEffect(() => {
    controllerRef.current?.setXrayMode(xrayMode);
  }, [xrayMode]);

  const isActive = status === 'recording' || status === 'demo';

  if (!webglSupported || runtimeFailed) {
    return (
      <AudioOrbCssFallback isActive={isActive} reducedMotion={reducedMotion} />
    );
  }

  return (
    <div
      ref={containerRef}
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return;
        const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
        controllerRef.current?.setPointer(nx, ny);
      }}
      onPointerLeave={() => {
        controllerRef.current?.setPointer(0, 0);
      }}
      className="relative h-full w-full cursor-crosshair"
      aria-label="3D audio-reactive liquid vocal sphere"
    />
  );
}

export default function AudioReactiveOrb3D(props: AudioReactiveOrb3DProps) {
  const isActive = props.status === 'recording' || props.status === 'demo';
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const slotActive = useSecondaryWebGLSlot('speaker-orb', wrapperRef);

  return (
    <div
      ref={wrapperRef}
      className={`relative overflow-hidden rounded-xl border border-slate-200/90 bg-gradient-to-b from-white via-[#F8FAFC] to-[#F1F5F9] dark:border-white/[0.07] dark:from-[#0A0A16] dark:via-[#07070F] dark:to-[#05050A] ${
        props.className ?? ''
      }`}
    >
      {/* Subtle radial studio glow behind WebGL canvas */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 transition-opacity duration-500 ${
          isActive ? 'opacity-100' : 'opacity-65'
        } bg-[radial-gradient(circle_at_50%_50%,rgba(124,58,237,0.16),transparent_62%)] dark:bg-[radial-gradient(circle_at_50%_50%,rgba(6,182,212,0.18),rgba(124,58,237,0.1)_40%,transparent_72%)]`}
      />

      <OrbErrorBoundary
        fallback={
          <AudioOrbCssFallback
            isActive={isActive}
            reducedMotion={props.reducedMotion}
          />
        }
      >
        {slotActive ? (
          <AudioReactiveOrbCanvas
            analyserRef={props.analyserRef}
            statusRef={props.statusRef}
            status={props.status}
            theme={props.theme}
            reducedMotion={props.reducedMotion}
          />
        ) : (
          <AudioOrbCssFallback
            isActive={isActive}
            reducedMotion={props.reducedMotion}
          />
        )}
      </OrbErrorBoundary>

      {/* Non-blurred corner telemetry label (zero backdrop-filter over WebGL) */}
      <div className="pointer-events-none absolute bottom-2.5 left-3 right-3 flex items-center justify-between font-mono-tabular text-[10px] font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
        <span className="inline-flex items-center gap-1.5 rounded-md bg-white/90 px-2 py-0.5 shadow-sm dark:bg-[#0B0B14]/90">
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              isActive
                ? 'bg-[#0891B2] dark:bg-[#22D3EE]'
                : 'bg-[#6D28D9] dark:bg-[#A78BFA]'
            }`}
          />
          <span>3D Vocal Core</span>
        </span>
        <span className="rounded-md bg-white/90 px-2 py-0.5 text-slate-500 shadow-sm dark:bg-[#0B0B14]/90 dark:text-slate-400">
          {props.status === 'recording'
            ? 'LIVE FFT'
            : props.status === 'demo'
            ? 'SYNTH FFT'
            : 'STANDBY'}
        </span>
      </div>
    </div>
  );
}
