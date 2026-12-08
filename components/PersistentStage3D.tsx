'use client';

import React, { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { useTheme } from '@/components/ThemeProvider';
import { useSpatialExperience } from '@/components/SpatialExperienceProvider';
import { useSafeReducedMotion } from '@/hooks/use-safe-reduced-motion';
import { isWebGLAvailable } from '@/lib/webgl-support';
import {
  mountPersistentStage3D,
  type PersistentStageController,
  type StageViewMode,
} from '@/lib/persistent-stage-3d';

interface PersistentStage3DProps {
  viewMode: StageViewMode;
}

const subscribeNoop = () => () => {};
const getServerWebGLSnapshot = () => false;

class PersistentStageErrorBoundary extends React.Component<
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

function PersistentStageCssFallback({
  viewMode,
}: {
  viewMode: StageViewMode;
}) {
  const { neuralIntent } = useSpatialExperience();
  const isImmersion = viewMode === 'immersion' || neuralIntent === 'dean';

  const radialClass = isImmersion
    ? 'bg-[radial-gradient(circle,rgba(245,158,11,0.2),rgba(99,102,241,0.1)_55%,transparent_75%)]'
    : neuralIntent === 'orator'
      ? 'bg-[radial-gradient(circle,rgba(6,182,212,0.2),rgba(56,189,248,0.1)_55%,transparent_75%)]'
      : neuralIntent === 'wellness'
        ? 'bg-[radial-gradient(circle,rgba(16,185,129,0.2),rgba(20,184,166,0.1)_55%,transparent_75%)]'
        : 'bg-[radial-gradient(circle,rgba(124,58,237,0.2),rgba(99,102,241,0.12)_55%,transparent_75%)]';

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#FAFAFC] transition-colors duration-300 dark:bg-[#07070A]"
    >
      <div
        className={`absolute left-1/2 top-[22%] h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[110px] transition-all duration-500 ${radialClass}`}
      />
    </div>
  );
}

function PersistentStageCanvas({ viewMode }: PersistentStage3DProps) {
  const { theme } = useTheme();
  const { quality3D, neuralIntent, warpPulseId, xrayMode } =
    useSpatialExperience();
  const prefersReducedMotion = useSafeReducedMotion();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<PersistentStageController | null>(null);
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

    let controller: PersistentStageController | null = null;
    try {
      controller = mountPersistentStage3D(
        container,
        theme,
        viewMode,
        prefersReducedMotion,
        quality3D,
        neuralIntent,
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

    const syncScroll = () => {
      if (!controller) return;
      const docEl = document.documentElement;
      const maxScroll = Math.max(1, docEl.scrollHeight - window.innerHeight);
      const progress = Math.max(0, Math.min(1, window.scrollY / maxScroll));
      controller.setScrollProgress(progress);
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (!controller || e.pointerType === 'touch') return;
      const vw = Math.max(1, window.innerWidth);
      const vh = Math.max(1, window.innerHeight);
      const nx = (e.clientX / vw) * 2 - 1;
      const ny = (e.clientY / vh) * 2 - 1;
      controller.setPointer(nx, ny);
    };

    const handleVisibilityChange = () => {
      controller?.setDocumentVisible(document.visibilityState === 'visible');
    };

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

    syncScroll();
    window.addEventListener('scroll', syncScroll, { passive: true });
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.removeEventListener('scroll', syncScroll);
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      resizeObserver?.disconnect();
      controller?.dispose();
      controllerRef.current = null;
    };
    // Mount once when WebGL support resolves; theme, viewMode, intent, xrayMode & reducedMotion sync below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [webglSupported, runtimeFailed]);

  useEffect(() => {
    controllerRef.current?.setTheme(theme);
  }, [theme]);

  useEffect(() => {
    controllerRef.current?.setViewMode(viewMode);
  }, [viewMode]);

  useEffect(() => {
    controllerRef.current?.setIntent(neuralIntent);
  }, [neuralIntent]);

  useEffect(() => {
    controllerRef.current?.setXrayMode(xrayMode);
  }, [xrayMode]);

  useEffect(() => {
    if (warpPulseId > 0) {
      controllerRef.current?.triggerWarpPortal();
    }
  }, [warpPulseId]);

  useEffect(() => {
    controllerRef.current?.setReducedMotion(prefersReducedMotion);
  }, [prefersReducedMotion]);

  useEffect(() => {
    controllerRef.current?.setQuality(quality3D);
  }, [quality3D]);

  if (!webglSupported || runtimeFailed) {
    return <PersistentStageCssFallback viewMode={viewMode} />;
  }

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    />
  );
}

export function PersistentStage3D({ viewMode }: PersistentStage3DProps) {
  return (
    <PersistentStageErrorBoundary
      fallback={<PersistentStageCssFallback viewMode={viewMode} />}
    >
      <PersistentStageCanvas viewMode={viewMode} />
    </PersistentStageErrorBoundary>
  );
}
