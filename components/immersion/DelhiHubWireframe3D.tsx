'use client';

import React, { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Compass, MapPin, Navigation } from 'lucide-react';
import { useSafeReducedMotion } from '@/hooks/use-safe-reduced-motion';
import { useSecondaryWebGLSlot } from '@/hooks/use-secondary-webgl-slot';
import { useSpatialExperience } from '@/components/SpatialExperienceProvider';
import { XrayNodeTag } from '@/components/ui/XrayNodeTag';
import { isWebGLAvailable } from '@/lib/webgl-support';
import {
  DELHI_HUB_LANDMARKS,
  mountDelhiHubWireframe,
  type DelhiHubController,
  type DelhiHubLandmark,
  type LandmarkHoverPayload,
} from '@/lib/delhi-hub-3d';

const subscribeNoop = () => () => {};
const getServerWebGLSnapshot = () => false;

class DelhiHubErrorBoundary extends React.Component<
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

function DelhiTopographyCssFallback() {
  return (
    <div
      aria-hidden="true"
      className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#070813]"
    >
      <div className="relative flex h-44 w-64 items-center justify-center rounded-full border border-amber-400/40 bg-gradient-to-br from-[#131730] via-[#0B0D1D] to-[#1A1308] shadow-[0_0_56px_-10px_rgba(245,158,11,0.4)]">
        <div className="h-32 w-48 rounded-full border border-dashed border-amber-300/40" />
        <div className="absolute h-20 w-32 rounded-full border border-amber-400/25" />
        <span className="absolute left-12 top-12 h-2.5 w-2.5 rounded-full bg-amber-300 shadow-[0_0_12px_#FBBF24]" />
        <span className="absolute right-14 top-14 h-2.5 w-2.5 rounded-full bg-amber-400 shadow-[0_0_12px_#F59E0B]" />
        <span className="absolute bottom-11 left-16 h-2.5 w-2.5 rounded-full bg-amber-300 shadow-[0_0_12px_#FBBF24]" />
        <span className="absolute bottom-12 right-12 h-2.5 w-2.5 rounded-full bg-amber-200 shadow-[0_0_12px_#FDE68A]" />
      </div>
    </div>
  );
}

function DelhiHubCanvas({
  activeLandmarkId,
  reducedMotion,
  onHoverChange,
  onSelectLandmark,
}: {
  activeLandmarkId: DelhiHubLandmark['id'];
  reducedMotion: boolean;
  onHoverChange: (hover: LandmarkHoverPayload | null) => void;
  onSelectLandmark: (id: DelhiHubLandmark['id']) => void;
}) {
  const { xrayMode } = useSpatialExperience();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<DelhiHubController | null>(null);
  const onHoverChangeRef = useRef(onHoverChange);
  const hoveredIdRef = useRef<DelhiHubLandmark['id'] | null>(null);
  const draggingRef = useRef(false);
  const dragDistanceRef = useRef(0);
  const lastPosRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [isHoveringPin, setIsHoveringPin] = useState(false);

  const webglSupported = useSyncExternalStore(
    subscribeNoop,
    isWebGLAvailable,
    getServerWebGLSnapshot
  );
  const [runtimeFailed, setRuntimeFailed] = useState(false);

  useEffect(() => {
    onHoverChangeRef.current = onHoverChange;
  }, [onHoverChange]);

  useEffect(() => {
    if (!webglSupported || runtimeFailed) return;
    const container = containerRef.current;
    if (!container) return;

    let controller: DelhiHubController | null = null;
    try {
      controller = mountDelhiHubWireframe(
        container,
        activeLandmarkId,
        reducedMotion,
        (payload) => {
          hoveredIdRef.current = payload ? payload.id : null;
          setIsHoveringPin(Boolean(payload));
          onHoverChangeRef.current(payload);
        },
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
    // Mount once on WebGL availability; landmark focus & reducedMotion sync below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [webglSupported, runtimeFailed]);

  useEffect(() => {
    controllerRef.current?.focusLandmark(activeLandmarkId);
  }, [activeLandmarkId]);

  useEffect(() => {
    controllerRef.current?.setReducedMotion(reducedMotion);
  }, [reducedMotion]);

  useEffect(() => {
    controllerRef.current?.setXrayMode(xrayMode);
  }, [xrayMode]);

  if (!webglSupported || runtimeFailed) {
    return <DelhiTopographyCssFallback />;
  }

  return (
    <div
      ref={containerRef}
      onPointerDown={(e) => {
        draggingRef.current = true;
        dragDistanceRef.current = 0;
        setIsDragging(true);
        lastPosRef.current = { x: e.clientX, y: e.clientY };
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // ignore
        }
      }}
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        if (draggingRef.current) {
          const dx = e.clientX - lastPosRef.current.x;
          const dy = e.clientY - lastPosRef.current.y;
          dragDistanceRef.current += Math.hypot(dx, dy);
          lastPosRef.current = { x: e.clientX, y: e.clientY };
          controllerRef.current?.applyDrag(dx, dy);
          return;
        }
        if (rect.width <= 0 || rect.height <= 0) return;
        const ndcX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        const ndcY = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
        controllerRef.current?.setPointer(ndcX, -ndcY);

        // Enable interactive Three.js Raycaster hover detection on desktop fine pointers
        if (e.pointerType === 'mouse' || e.pointerType === 'pen') {
          controllerRef.current?.setHoverPointer(ndcX, ndcY);
        }
      }}
      onPointerUp={(e) => {
        const wasClick = dragDistanceRef.current < 6;
        draggingRef.current = false;
        setIsDragging(false);
        try {
          e.currentTarget.releasePointerCapture(e.pointerId);
        } catch {
          // ignore
        }
        if (wasClick && hoveredIdRef.current) {
          onSelectLandmark(hoveredIdRef.current);
        }
      }}
      onPointerCancel={() => {
        draggingRef.current = false;
        setIsDragging(false);
      }}
      onPointerLeave={() => {
        if (!draggingRef.current) {
          controllerRef.current?.setPointer(0, 0);
          controllerRef.current?.clearHover();
        }
      }}
      className={`relative h-full w-full select-none touch-pan-y ${
        isDragging
          ? 'cursor-grabbing'
          : isHoveringPin
          ? 'cursor-pointer'
          : 'cursor-grab'
      }`}
      aria-label="Interactive 3D architectural topography of New Delhi landmarks: India Gate, Qutub Minar, Lotus Temple, and Connaught Place"
    />
  );
}

export function DelhiHubWireframe3D() {
  const prefersReducedMotion = useSafeReducedMotion();
  const stageRef = useRef<HTMLDivElement | null>(null);
  const slotActive = useSecondaryWebGLSlot('delhi-hub', stageRef);
  const [activeId, setActiveId] = useState<DelhiHubLandmark['id']>('india-gate');
  const [hoverPayload, setHoverPayload] = useState<LandmarkHoverPayload | null>(
    null
  );

  const activeLandmark =
    DELHI_HUB_LANDMARKS.find((l) => l.id === activeId) ?? DELHI_HUB_LANDMARKS[0];
  const hoveredLandmark = hoverPayload
    ? DELHI_HUB_LANDMARKS.find((l) => l.id === hoverPayload.id) ?? null
    : null;
  const readoutLandmark = hoveredLandmark ?? activeLandmark;

  return (
    <div className="relative flex flex-col overflow-hidden rounded-2xl border border-amber-400/22 bg-[#070814] shadow-[inset_0_1px_1px_rgba(255,255,255,0.12),0_22px_50px_-24px_rgba(0,0,0,0.88)]">
      {/* Top Architectural Telemetry Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] px-4 py-2.5 font-mono-tabular text-[10px] font-semibold uppercase tracking-wider text-amber-200/90">
        <span className="inline-flex items-center gap-1.5">
          <Compass className="h-3.5 w-3.5 text-amber-400" strokeWidth={1.75} />
          <span>New Delhi Topography · 3D Architectural Circuit</span>
        </span>
        <span className="text-slate-400">{readoutLandmark.coords}</span>
      </div>

      {/* 3D WebGL Topographic Stage (zero backdrop-filter over canvas) */}
      <div ref={stageRef} className="relative h-64 w-full sm:h-72 lg:h-80">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_52%,rgba(245,158,11,0.14),rgba(99,102,241,0.06)_50%,transparent_78%)]"
        />
        <XrayNodeTag
          label="MODULE // IMMERSION_TOPO"
          className="right-3 top-3"
        />

        <DelhiHubErrorBoundary fallback={<DelhiTopographyCssFallback />}>
          {slotActive ? (
            <DelhiHubCanvas
              activeLandmarkId={activeId}
              reducedMotion={prefersReducedMotion}
              onHoverChange={setHoverPayload}
              onSelectLandmark={setActiveId}
            />
          ) : (
            <DelhiTopographyCssFallback />
          )}
        </DelhiHubErrorBoundary>

        {/* Crisp Floating HUD Tooltip driven by Three.js Raycaster (no backdrop-filter) */}
        {hoverPayload && hoveredLandmark && (
          <div
            role="status"
            aria-live="polite"
            style={{
              left: `${hoverPayload.xPct}%`,
              top: `${hoverPayload.yPct}%`,
            }}
            className="pointer-events-none absolute z-20 w-56 -translate-x-1/2 -translate-y-[calc(100%+12px)] rounded-xl border border-amber-400/60 bg-[#090B18] px-3.5 py-2.5 shadow-[0_14px_34px_-8px_rgba(0,0,0,0.92),0_0_24px_-6px_rgba(245,158,11,0.45)]"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-200">
                <Navigation
                  className="h-3 w-3 shrink-0 text-amber-400"
                  strokeWidth={2}
                />
                <span>{hoveredLandmark.name}</span>
              </span>
              <span className="font-mono-tabular text-[9px] font-semibold uppercase tracking-wider text-amber-400/85">
                Active Arc
              </span>
            </div>
            <p className="mt-1 text-[11px] leading-snug text-slate-200">
              {hoveredLandmark.module}
            </p>
            <p className="mt-1 font-mono-tabular text-[9px] text-slate-400">
              {hoveredLandmark.coords}
            </p>
          </div>
        )}
      </div>

      {/* Interactive Landmark Selector & Active Immersion Module Readout */}
      <div className="border-t border-white/[0.08] bg-[#080917] p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5">
          <div className="min-w-0">
            <p className="text-xs font-bold text-white">
              {readoutLandmark.name}
            </p>
            <p className="truncate text-[11px] text-amber-200/85">
              {readoutLandmark.module}
            </p>
          </div>
          <span className="font-mono-tabular shrink-0 rounded-md border border-amber-400/25 bg-amber-400/10 px-2 py-0.5 text-[10px] font-semibold text-amber-300">
            Hover Pin · Drag Orbit
          </span>
        </div>

        <div
          role="group"
          aria-label="New Delhi architectural immersion landmarks"
          className="grid grid-cols-2 gap-1.5"
        >
          {DELHI_HUB_LANDMARKS.map((landmark) => {
            const isSelected = landmark.id === activeId;
            const isHovered = hoverPayload?.id === landmark.id;
            return (
              <button
                key={landmark.id}
                type="button"
                onClick={() => setActiveId(landmark.id)}
                aria-pressed={isSelected}
                className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-left text-[11px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                  isSelected || isHovered
                    ? 'border-amber-400/60 bg-amber-400/18 text-amber-200 shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]'
                    : 'border-white/[0.08] bg-white/[0.03] text-slate-300 hover:border-amber-400/35 hover:text-white'
                }`}
              >
                <MapPin
                  className={`h-3.5 w-3.5 shrink-0 ${
                    isSelected || isHovered
                      ? 'text-amber-300'
                      : 'text-amber-500/70'
                  }`}
                  strokeWidth={1.75}
                />
                <span className="truncate">{landmark.name}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
