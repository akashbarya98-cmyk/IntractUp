'use client';

import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Scan, X } from 'lucide-react';
import { useSpatialExperience } from '@/components/SpatialExperienceProvider';
import { spatialTelemetryStore } from '@/lib/xray-wireframe';

interface TelemetryReadout {
  fps: number;
  scrollY: number;
  cameraZ: number;
  cameraFov: number;
  renderer: string;
  cursorX: number;
  cursorY: number;
}

function XrayTelemetryMonitor() {
  const { toggleXrayMode } = useSpatialExperience();
  const pointerRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const [stats, setStats] = useState<TelemetryReadout>(() => ({
    fps: 60,
    scrollY: typeof window !== 'undefined' ? Math.round(window.scrollY) : 0,
    cameraZ: spatialTelemetryStore.cameraZ,
    cameraFov: spatialTelemetryStore.cameraFov,
    renderer: spatialTelemetryStore.rendererLabel,
    cursorX: 0,
    cursorY: 0,
  }));

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      pointerRef.current.x = Math.round(e.clientX);
      pointerRef.current.y = Math.round(e.clientY);
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    let rafId = 0;
    let frameCount = 0;
    let windowStart = performance.now();
    let lastEmit = windowStart;
    let measuredFps = 60;

    const sample = (now: number) => {
      frameCount += 1;
      const elapsedWindow = now - windowStart;
      if (elapsedWindow >= 400) {
        measuredFps = Math.min(
          144,
          Math.max(1, Math.round((frameCount * 1000) / elapsedWindow))
        );
        frameCount = 0;
        windowStart = now;
      }

      if (now - lastEmit >= 110) {
        lastEmit = now;
        setStats({
          fps: measuredFps,
          scrollY: Math.round(window.scrollY),
          cameraZ: spatialTelemetryStore.cameraZ,
          cameraFov: spatialTelemetryStore.cameraFov,
          renderer: spatialTelemetryStore.rendererLabel,
          cursorX: pointerRef.current.x,
          cursorY: pointerRef.current.y,
        });
      }

      rafId = window.requestAnimationFrame(sample);
    };

    rafId = window.requestAnimationFrame(sample);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, []);

  return (
    <motion.aside
      role="status"
      aria-label="Live Spatial X-Ray Telemetry Readout"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 10 }}
      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
      className="pointer-events-none fixed inset-x-3 top-[72px] z-[61] sm:inset-x-auto sm:bottom-5 sm:left-5 sm:top-auto sm:max-w-[540px]"
    >
      <div className="pointer-events-auto flex flex-col gap-1.5 rounded-xl border border-cyan-500/45 bg-white/92 px-3 py-2 font-mono-tabular text-[10px] leading-tight text-slate-800 shadow-[0_14px_34px_-12px_rgba(6,182,212,0.35)] backdrop-blur-xl dark:border-cyan-400/45 dark:bg-[#070B14]/92 dark:text-cyan-100 dark:shadow-[0_18px_40px_-12px_rgba(6,182,212,0.45)]">
        {/* Top Row: Active Blueprint Badge + Exit Toggle */}
        <div className="flex items-center justify-between gap-2 border-b border-cyan-500/20 pb-1.5 dark:border-cyan-400/20">
          <div className="flex min-w-0 items-center gap-1.5 font-bold uppercase tracking-[0.14em] text-[#0E7490] dark:text-[#67E8F9]">
            <span className="h-1.5 w-1.5 shrink-0 animate-pulse rounded-full bg-cyan-500 shadow-[0_0_8px_#22D3EE]" />
            <Scan className="h-3 w-3 shrink-0" />
            <span className="truncate">HOLOGRAPHIC X-RAY TELEMETRY</span>
          </div>

          <button
            type="button"
            onClick={toggleXrayMode}
            title="Exit Holographic Blueprint / X-Ray Mode (Shift+X)"
            aria-label="Exit Holographic Blueprint X-Ray Mode"
            className="inline-flex shrink-0 items-center gap-1 rounded-md border border-cyan-500/40 bg-cyan-500/12 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-[#0E7490] transition-colors hover:bg-cyan-500/22 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4] dark:border-cyan-400/40 dark:bg-cyan-400/15 dark:text-cyan-200 dark:hover:bg-cyan-400/25"
          >
            <span>SHIFT+X</span>
            <X className="h-2.5 w-2.5" />
          </button>
        </div>

        {/* Live Telemetry Metrics Grid (zero horizontal overflow on narrow screens) */}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px]">
          <span className="inline-flex items-center gap-1">
            <span className="text-slate-500 dark:text-cyan-400/70">FPS</span>
            <strong className="font-bold text-emerald-700 dark:text-emerald-300">
              {stats.fps}
            </strong>
          </span>

          <span className="inline-flex items-center gap-1">
            <span className="text-slate-500 dark:text-cyan-400/70">
              SCROLL_Z_POS
            </span>
            <strong className="font-bold text-slate-900 dark:text-cyan-100">
              +{stats.scrollY}px / Z:{stats.cameraZ.toFixed(2)}
            </strong>
          </span>

          <span className="inline-flex items-center gap-1">
            <span className="text-slate-500 dark:text-cyan-400/70">
              CAMERA_FOV
            </span>
            <strong className="font-bold text-slate-900 dark:text-cyan-100">
              {stats.cameraFov.toFixed(1)}°
            </strong>
          </span>

          <span className="inline-flex items-center gap-1">
            <span className="text-slate-500 dark:text-cyan-400/70">
              ACTIVE_RENDERER
            </span>
            <strong className="font-bold text-[#0E7490] dark:text-[#67E8F9]">
              {stats.renderer}
            </strong>
          </span>

          <span className="inline-flex items-center gap-1">
            <span className="text-slate-500 dark:text-cyan-400/70">
              CURSOR_XY
            </span>
            <strong className="font-bold text-slate-900 dark:text-cyan-100">
              {stats.cursorX},{stats.cursorY}
            </strong>
          </span>
        </div>
      </div>
    </motion.aside>
  );
}

export function XrayBlueprintOverlay() {
  const { xrayMode } = useSpatialExperience();

  return (
    <AnimatePresence>
      {xrayMode && (
        <React.Fragment key="xray-blueprint-layer">
          {/* Precision 24px Cyan Blueprint Coordinate Grid & Corner Crosshairs (Strictly pointer-events-none) */}
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="pointer-events-none fixed inset-0 z-[52] overflow-hidden"
          >
            {/* 24px Precision Cyan Grid */}
            <div className="xray-grid-overlay absolute inset-0 opacity-65 dark:opacity-75" />

            {/* Subtle Blueprint Vignette Rim */}
            <div className="absolute inset-0 shadow-[inset_0_0_90px_rgba(6,182,212,0.16)] dark:shadow-[inset_0_0_110px_rgba(34,211,238,0.18)]" />

            {/* 4 Viewport Corner Crosshairs */}
            {/* Top-Left */}
            <div className="absolute left-3 top-[70px] hidden h-7 w-7 sm:block">
              <span className="absolute left-0 top-0 h-[1.5px] w-5 bg-cyan-500/75 dark:bg-cyan-300/80" />
              <span className="absolute left-0 top-0 h-5 w-[1.5px] bg-cyan-500/75 dark:bg-cyan-300/80" />
              <span className="absolute left-2.5 top-2.5 font-mono-tabular text-[9px] font-bold text-cyan-600/80 dark:text-cyan-300/75">
                +
              </span>
            </div>

            {/* Top-Right */}
            <div className="absolute right-3 top-[70px] hidden h-7 w-7 sm:block">
              <span className="absolute right-0 top-0 h-[1.5px] w-5 bg-cyan-500/75 dark:bg-cyan-300/80" />
              <span className="absolute right-0 top-0 h-5 w-[1.5px] bg-cyan-500/75 dark:bg-cyan-300/80" />
              <span className="absolute right-2.5 top-2.5 font-mono-tabular text-[9px] font-bold text-cyan-600/80 dark:text-cyan-300/75">
                +
              </span>
            </div>

            {/* Bottom-Left */}
            <div className="absolute bottom-3 left-3 hidden h-7 w-7 sm:block">
              <span className="absolute bottom-0 left-0 h-[1.5px] w-5 bg-cyan-500/75 dark:bg-cyan-300/80" />
              <span className="absolute bottom-0 left-0 h-5 w-[1.5px] bg-cyan-500/75 dark:bg-cyan-300/80" />
            </div>

            {/* Bottom-Right */}
            <div className="absolute bottom-3 right-3 hidden h-7 w-7 sm:block">
              <span className="absolute bottom-0 right-0 h-[1.5px] w-5 bg-cyan-500/75 dark:bg-cyan-300/80" />
              <span className="absolute bottom-0 right-0 h-5 w-[1.5px] bg-cyan-500/75 dark:bg-cyan-300/80" />
            </div>
          </motion.div>

          {/* Live Spatial Telemetry Bar */}
          <XrayTelemetryMonitor />
        </React.Fragment>
      )}
    </AnimatePresence>
  );
}
