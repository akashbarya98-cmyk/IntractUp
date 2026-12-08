'use client';

import React, { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import {
  ArrowUpRight,
  Compass,
  MapPin,
  Network,
  Sparkles,
  Users,
} from 'lucide-react';
import { useTheme } from '@/components/ThemeProvider';
import { useSpatialExperience } from '@/components/SpatialExperienceProvider';
import { useSafeReducedMotion } from '@/hooks/use-safe-reduced-motion';
import { useSecondaryWebGLSlot } from '@/hooks/use-secondary-webgl-slot';
import { isWebGLAvailable } from '@/lib/webgl-support';
import { RegistrationTarget } from '@/lib/interactup-data';
import { SpatialCornerBrackets } from '@/components/ui/SpatialCornerBrackets';
import { ScrambleText } from '@/components/ui/ScrambleText';
import { XrayNodeTag } from '@/components/ui/XrayNodeTag';
import {
  CONSTELLATION_NODES,
  ConstellationNodeData,
  mountSynapticConstellation,
  PEER_ARCHETYPES,
  PeerArchetypeId,
  ProjectedNodeHud,
  SynapticConstellationController,
} from '@/lib/synaptic-constellation-3d';

interface SynapticConstellationGlobeProps {
  onOpenRegistration: (target: RegistrationTarget) => void;
}

const ARCHETYPE_FILTERS: Array<{
  id: PeerArchetypeId | 'all';
  label: string;
  colorHex?: string;
}> = [
  { id: 'all', label: 'All 5,000+ Peers' },
  { id: 'students', label: 'Students', colorHex: PEER_ARCHETYPES.students.colorHex },
  { id: 'mbas', label: 'MBAs', colorHex: PEER_ARCHETYPES.mbas.colorHex },
  { id: 'cas', label: 'CAs', colorHex: PEER_ARCHETYPES.cas.colorHex },
  {
    id: 'builders',
    label: 'Tech Builders',
    colorHex: PEER_ARCHETYPES.builders.colorHex,
  },
  { id: 'creatives', label: 'Creatives', colorHex: PEER_ARCHETYPES.creatives.colorHex },
];

const subscribeNoop = () => () => {};
const getServerSnapshot = () => false;

class ConstellationErrorBoundary extends React.Component<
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

function ConstellationFallbackGrid({
  selectedNode,
  onSelectNode,
}: {
  selectedNode: ConstellationNodeData;
  onSelectNode: (node: ConstellationNodeData) => void;
}) {
  return (
    <div className="flex h-full w-full flex-col justify-center gap-3 p-5">
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
        {CONSTELLATION_NODES.slice(0, 6).map((node) => {
          const meta = PEER_ARCHETYPES[node.archetype];
          const active = node.id === selectedNode.id;
          return (
            <button
              key={node.id}
              type="button"
              onClick={() => onSelectNode(node)}
              className={`rounded-xl border p-3 text-left transition-colors ${
                active
                  ? 'border-[#06B6D4] bg-white shadow-sm dark:border-[#22D3EE] dark:bg-[#141625]'
                  : 'border-slate-200/80 bg-white/80 hover:border-slate-300 dark:border-white/10 dark:bg-[#0E101B]'
              }`}
            >
              <div className="flex items-center gap-2 text-[11px] font-semibold">
                <span
                  style={{ backgroundColor: meta.colorHex }}
                  className="h-2 w-2 rounded-full"
                />
                <span className="text-slate-600 dark:text-slate-300">
                  {meta.label}
                </span>
              </div>
              <p className="mt-1 truncate text-xs font-bold text-slate-950 dark:text-white">
                {node.chapter}
              </p>
              <p className="mt-0.5 truncate text-[11px] text-slate-500 dark:text-slate-400">
                {node.city}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function SynapticConstellationGlobe({
  onOpenRegistration,
}: SynapticConstellationGlobeProps) {
  const { theme } = useTheme();
  const { playClick, xrayMode } = useSpatialExperience();
  const prefersReducedMotion = useSafeReducedMotion();

  const viewportRef = useRef<HTMLDivElement | null>(null);
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<SynapticConstellationController | null>(null);

  const webglSupported = useSyncExternalStore(
    subscribeNoop,
    isWebGLAvailable,
    getServerSnapshot
  );
  const [runtimeFailed, setRuntimeFailed] = useState(false);
  const slotActive = useSecondaryWebGLSlot(
    'synaptic-globe',
    viewportRef,
    webglSupported && !runtimeFailed
  );
  const [activeFilter, setActiveFilter] = useState<PeerArchetypeId | 'all'>('all');
  const [hudState, setHudState] = useState<ProjectedNodeHud | null>(null);
  const [selectedNode, setSelectedNode] = useState<ConstellationNodeData>(
    CONSTELLATION_NODES[0]
  );
  const [viewportSize, setViewportSize] = useState<{ w: number; h: number }>({
    w: 720,
    h: 440,
  });

  useEffect(() => {
    if (!webglSupported || runtimeFailed || !slotActive) return;
    const mountEl = canvasMountRef.current;
    const outerEl = viewportRef.current;
    if (!mountEl || !outerEl) return;

    let controller: SynapticConstellationController | null = null;
    try {
      controller = mountSynapticConstellation(mountEl, {
        initialTheme: theme,
        initialReducedMotion: prefersReducedMotion,
        onHudUpdate: (hud) => {
          setHudState(hud);
        },
        onNodeActivate: (node) => {
          playClick();
          setSelectedNode(node);
        },
        onContextLost: () => {
          setRuntimeFailed(true);
        },
      });
      controllerRef.current = controller;
      if (activeFilter !== 'all') {
        controller.setFilterArchetype(activeFilter);
      }
      if (xrayMode) {
        controller.setXrayMode(true);
      }
    } catch {
      queueMicrotask(() => setRuntimeFailed(true));
      return;
    }

    const ro =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver((entries) => {
            const entry = entries[0];
            if (!entry || !controller) return;
            const { width, height } = entry.contentRect;
            if (width > 10 && height > 10) {
              setViewportSize({ w: width, h: height });
              controller.resize(width, height);
            }
          })
        : null;
    ro?.observe(outerEl);

    const io =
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
    io?.observe(outerEl);

    return () => {
      ro?.disconnect();
      io?.disconnect();
      controller?.dispose();
      controllerRef.current = null;
    };
    // Mount WebGL scene lazily when visible and granted the secondary WebGL slot; theme/motion synced below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [webglSupported, runtimeFailed, slotActive]);

  useEffect(() => {
    controllerRef.current?.setTheme(theme);
  }, [theme]);

  useEffect(() => {
    controllerRef.current?.setReducedMotion(prefersReducedMotion);
  }, [prefersReducedMotion]);

  useEffect(() => {
    controllerRef.current?.setXrayMode(xrayMode);
  }, [xrayMode]);

  const handleSelectFilter = (filterId: PeerArchetypeId | 'all') => {
    playClick();
    setActiveFilter(filterId);
    controllerRef.current?.setFilterArchetype(filterId);
    if (filterId !== 'all') {
      const firstMatch = CONSTELLATION_NODES.find(
        (n) => n.archetype === filterId
      );
      if (firstMatch) setSelectedNode(firstMatch);
    }
  };

  const handleFocusNode = (node: ConstellationNodeData) => {
    playClick();
    setSelectedNode(node);
    controllerRef.current?.focusNode(node.id);
  };

  const displayNode = hudState?.node ?? selectedNode;
  const displayArchetype = PEER_ARCHETYPES[displayNode.archetype];

  // Clamp floating HUD tooltip inside the 3D viewport frame so it never clips
  const tooltipW = 248;
  const tooltipH = 104;
  const rawX = hudState ? hudState.x + 18 : viewportSize.w * 0.54;
  const rawY = hudState ? hudState.y - tooltipH * 0.55 : viewportSize.h * 0.22;
  const clampedX = Math.max(14, Math.min(viewportSize.w - tooltipW - 14, rawX));
  const clampedY = Math.max(14, Math.min(viewportSize.h - tooltipH - 14, rawY));

  const quickChapters =
    activeFilter === 'all'
      ? CONSTELLATION_NODES.slice(0, 6)
      : CONSTELLATION_NODES.filter((n) => n.archetype === activeFilter);

  return (
    <div className="surface-elevated group relative mt-10 overflow-hidden rounded-2xl border border-slate-200/85 bg-white/95 shadow-[0_24px_60px_-28px_rgba(15,23,42,0.22)] dark:border-white/[0.09] dark:bg-[#0B0C14]/95 dark:shadow-[0_28px_72px_-26px_rgba(0,0,0,0.85)]">
      <SpatialCornerBrackets tone="cyan" insetClass="inset-2" />

      {/* Top Header & Discipline Filter Controls */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200/80 bg-slate-50/90 px-5 py-4 dark:border-white/[0.08] dark:bg-[#0D0E18]/90 sm:px-6 lg:flex-row lg:items-center">
        <div>
          <div className="inline-flex items-center gap-2 font-mono-tabular text-[11px] font-bold uppercase tracking-[0.14em] text-[#0E7490] dark:text-[#67E8F9]">
            <Network className="h-3.5 w-3.5" />
            <ScrambleText
              text="Interactive 3D Synaptic Peer Constellation"
              trigger="inView"
            />
          </div>
          <h3 className="font-display mt-1 text-lg font-extrabold tracking-tight text-slate-950 dark:text-white sm:text-xl">
            5,000+ Cross-Disciplinary Members Connected Live
          </h3>
          <p className="mt-0.5 text-xs text-slate-600 dark:text-[#A1A1AA]">
            Drag to orbit the globe · Hover or click any glowing node to fire a
            synaptic data pulse across neighboring chapters.
          </p>
        </div>

        {/* Interactive Archetype Filter Buttons */}
        <div
          role="group"
          aria-label="Filter peer archetypes in 3D constellation"
          className="no-scrollbar flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-0.5 lg:flex-wrap lg:overflow-visible"
        >
          {ARCHETYPE_FILTERS.map((item) => {
            const active = activeFilter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectFilter(item.id)}
                aria-pressed={active}
                className={`inline-flex min-h-[36px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4] ${
                  active
                    ? 'border-slate-900 bg-slate-950 text-white dark:border-[#22D3EE]/50 dark:bg-[#06B6D4]/20 dark:text-[#67E8F9]'
                    : 'border-slate-200/90 bg-white text-slate-700 hover:border-slate-300 hover:text-slate-950 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300 dark:hover:border-white/20 dark:hover:text-white'
                }`}
              >
                {item.colorHex && (
                  <span
                    aria-hidden="true"
                    style={{ backgroundColor: item.colorHex }}
                    className="h-2 w-2 shrink-0 rounded-full"
                  />
                )}
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Central Unobstructed 3D WebGL Globe Stage */}
      <div
        ref={viewportRef}
        className="relative h-[380px] w-full overflow-hidden bg-[radial-gradient(ellipse_at_center,rgba(99,102,241,0.12),rgba(248,250,252,0.96)_68%)] dark:bg-[radial-gradient(ellipse_at_center,rgba(6,182,212,0.12),rgba(9,10,19,0.98)_65%)] sm:h-[430px] lg:h-[470px]"
      >
        <ConstellationErrorBoundary
          fallback={
            <ConstellationFallbackGrid
              selectedNode={selectedNode}
              onSelectNode={handleFocusNode}
            />
          }
        >
          {webglSupported && !runtimeFailed && slotActive ? (
            <div
              ref={canvasMountRef}
              aria-label="Interactive 3D synaptic peer constellation globe"
              className="h-full w-full"
            />
          ) : (
            <ConstellationFallbackGrid
              selectedNode={selectedNode}
              onSelectNode={handleFocusNode}
            />
          )}
        </ConstellationErrorBoundary>

        {/* Minimal Top-Left Viewport Legend (Zero backdrop-filter over WebGL) */}
        <div className="pointer-events-none absolute left-4 top-3.5 z-10 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg border border-slate-200/90 bg-white/95 px-3 py-1.5 font-mono-tabular text-[10px] font-semibold text-slate-700 shadow-sm dark:border-white/12 dark:bg-[#0D0E18]/95 dark:text-slate-300">
          <span>18 CHAPTER NODES</span>
          <span aria-hidden="true" className="text-slate-400">
            ·
          </span>
          <span>5 DISCIPLINES</span>
          <span aria-hidden="true" className="text-slate-400">
            ·
          </span>
          <span className="text-[#0E7490] dark:text-[#67E8F9]">
            SYNAPTIC PULSES LIVE
          </span>
        </div>
        <XrayNodeTag
          label="NODE_02 // SYNAPTIC_GLOBE"
          className="right-3.5 top-3.5"
        />

        {/* Dynamic Floating HUD Label tracking Hovered / Selected 3D Node (Solid opaque surface, zero backdrop-filter) */}
        {webglSupported && !runtimeFailed && slotActive && hudState && (
          <div
            style={{
              transform: `translate3d(${clampedX}px, ${clampedY}px, 0)`,
              width: tooltipW,
            }}
            className="pointer-events-none absolute left-0 top-0 z-20 hidden rounded-xl border border-slate-300/90 bg-white/96 p-3 shadow-[0_16px_38px_-14px_rgba(15,23,42,0.35)] transition-transform duration-100 ease-out dark:border-white/15 dark:bg-[#0D0F1C]/96 dark:shadow-[0_18px_42px_-12px_rgba(0,0,0,0.85)] sm:block"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-mono-tabular text-[10px] font-bold uppercase tracking-[0.12em] text-slate-800 dark:text-slate-100">
                <span
                  style={{ backgroundColor: displayArchetype.colorHex }}
                  className="h-2 w-2 rounded-full"
                />
                <span>{displayArchetype.label}</span>
              </span>
              <span className="font-mono-tabular text-[10px] font-semibold text-[#0E7490] dark:text-[#67E8F9]">
                {hudState.connectedCount} SYNAPSES
              </span>
            </div>
            <p className="font-display mt-1 truncate text-sm font-bold text-slate-950 dark:text-white">
              {displayNode.chapter}
            </p>
            <p className="mt-0.5 truncate text-[11px] text-slate-600 dark:text-slate-300">
              {displayNode.focusTrack}
            </p>
            <div className="mt-1.5 flex items-center justify-between text-[10px] font-medium text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3 w-3" />
                <span>{displayNode.city}</span>
              </span>
              <span className="font-mono-tabular">{displayNode.activeMembers}</span>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Consolidated Control & Chapter Inspect Bar */}
      <div className="border-t border-slate-200/80 bg-slate-50/90 px-5 py-4 dark:border-white/[0.08] dark:bg-[#0D0E18]/92 sm:px-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          {/* Active Chapter Summary */}
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span
                style={{ backgroundColor: displayArchetype.colorHex }}
                className="h-2.5 w-2.5 shrink-0 rounded-full"
              />
              <span className="font-mono-tabular font-bold uppercase tracking-wider text-slate-900 dark:text-white">
                {displayArchetype.label}
              </span>
              <span aria-hidden="true" className="text-slate-400">
                ·
              </span>
              <span className="font-semibold text-slate-950 dark:text-white">
                {displayNode.chapter}
              </span>
              <span aria-hidden="true" className="text-slate-400">
                ·
              </span>
              <span className="text-slate-600 dark:text-slate-300">
                {displayNode.city}
              </span>
            </div>
            <p className="mt-1 flex flex-wrap items-center gap-x-2 text-xs text-slate-600 dark:text-[#A1A1AA]">
              <span>{displayNode.focusTrack}</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 font-mono-tabular font-medium text-[#0E7490] dark:text-[#67E8F9]">
                <Users className="h-3 w-3" />
                <span>{displayArchetype.memberShare}</span>
              </span>
            </p>
          </div>

          {/* Interactive Actions */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                playClick();
                controllerRef.current?.fireBurstFromActive();
              }}
              className="inline-flex min-h-[42px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-slate-300/90 bg-white px-4 py-2 text-xs font-semibold text-slate-800 transition-colors hover:border-[#06B6D4]/60 hover:text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4] dark:border-white/12 dark:bg-white/[0.06] dark:text-slate-100 dark:hover:border-[#22D3EE]/50 dark:hover:bg-white/[0.1]"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#0891B2] dark:text-[#22D3EE]" />
              <span>Pulse Synapses</span>
            </button>

            <button
              type="button"
              onClick={() =>
                onOpenRegistration({
                  id: `chapter-${displayNode.id}`,
                  title: displayNode.chapter,
                  category: 'community',
                  subtitle: `${displayArchetype.label} Circle · ${displayNode.city} · 100% Free`,
                  defaultNote: `Interested in connecting with ${displayNode.chapter} (${displayNode.focusTrack})`,
                })
              }
              className="btn-primary-specular inline-flex min-h-[42px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-[#6D28D9] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#5B21B6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4] dark:bg-[#7C3AED] dark:hover:bg-[#6D28D9]"
            >
              <Compass className="h-3.5 w-3.5" />
              <span>Join This Chapter</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Accessible Quick-Select Chapter Rail (Mobile & Keyboard Friendly) */}
        <div className="no-scrollbar mt-3.5 flex flex-nowrap items-center gap-1.5 overflow-x-auto border-t border-slate-200/75 pt-3 dark:border-white/[0.07]">
          <span className="mr-1 shrink-0 font-mono-tabular text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Inspect Node:
          </span>
          {quickChapters.map((node) => {
            const meta = PEER_ARCHETYPES[node.archetype];
            const isActive = displayNode.id === node.id;
            return (
              <button
                key={node.id}
                type="button"
                onClick={() => handleFocusNode(node)}
                className={`inline-flex min-h-[32px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4] ${
                  isActive
                    ? 'border-[#06B6D4]/55 bg-[#06B6D4]/12 text-[#0E7490] dark:border-[#22D3EE]/45 dark:bg-[#06B6D4]/18 dark:text-[#67E8F9]'
                    : 'border-slate-200/80 bg-white/85 text-slate-700 hover:border-slate-300 dark:border-white/[0.08] dark:bg-white/[0.03] dark:text-slate-300 dark:hover:border-white/20'
                }`}
              >
                <span
                  aria-hidden="true"
                  style={{ backgroundColor: meta.colorHex }}
                  className="h-1.5 w-1.5 shrink-0 rounded-full"
                />
                <span>{node.chapter}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
