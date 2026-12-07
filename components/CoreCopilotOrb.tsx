'use client';

import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowUpRight,
  Compass,
  RotateCcw,
  Terminal,
  X,
} from 'lucide-react';
import { useSpatialExperience } from '@/components/SpatialExperienceProvider';
import {
  CORE_TERMINAL_PROTOCOLS,
  CoreTerminalProtocol,
  NEURAL_INTENTS,
  NeuralIntentId,
  NeuralIntentJumpTarget,
} from '@/lib/neural-intent-data';
import { useSafeReducedMotion } from '@/hooks/use-safe-reduced-motion';
import { useSpecularGlass } from '@/hooks/use-specular-glass';
import { SpatialCornerBrackets } from '@/components/ui/SpatialCornerBrackets';
import { ScrambleText } from '@/components/ui/ScrambleText';

interface CoreCopilotOrbProps {
  onExecuteJump: (
    target: NeuralIntentJumpTarget,
    intent?: NeuralIntentId
  ) => void;
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const value = parseInt(clean, 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

interface ProceduralMiniOrbProps {
  primaryHex: string;
  secondaryHex: string;
  size?: number;
  active?: boolean;
}

function ProceduralMiniOrb({
  primaryHex,
  secondaryHex,
  size = 38,
  active = false,
}: ProceduralMiniOrbProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const prefersReducedMotion = useSafeReducedMotion();
  const targetPrimaryRef = useRef<[number, number, number]>(
    hexToRgb(primaryHex)
  );
  const targetSecondaryRef = useRef<[number, number, number]>(
    hexToRgb(secondaryHex)
  );
  const activeRef = useRef(active);

  useEffect(() => {
    targetPrimaryRef.current = hexToRgb(primaryHex);
    targetSecondaryRef.current = hexToRgb(secondaryHex);
  }, [primaryHex, secondaryHex]);

  useEffect(() => {
    activeRef.current = active;
  }, [active]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const curPrimary: [number, number, number] = [...targetPrimaryRef.current];
    const curSecondary: [number, number, number] = [
      ...targetSecondaryRef.current,
    ];

    let rafId = 0;
    let t = 0;
    let lastTime = performance.now();

    const draw = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const speedMult = activeRef.current ? 1.55 : 1;
      t += dt * speedMult;

      for (let i = 0; i < 3; i++) {
        curPrimary[i] += (targetPrimaryRef.current[i] - curPrimary[i]) * 0.1;
        curSecondary[i] +=
          (targetSecondaryRef.current[i] - curSecondary[i]) * 0.1;
      }

      const [r1, g1, b1] = curPrimary.map(Math.round);
      const [r2, g2, b2] = curSecondary.map(Math.round);

      const cx = size / 2;
      const cy = size / 2;
      const radius = size * 0.34;

      ctx.clearRect(0, 0, size, size);

      // Soft outer halo
      const halo = ctx.createRadialGradient(
        cx,
        cy,
        radius * 0.35,
        cx,
        cy,
        size * 0.5
      );
      halo.addColorStop(0, `rgba(${r1}, ${g1}, ${b1}, 0.55)`);
      halo.addColorStop(0.6, `rgba(${r2}, ${g2}, ${b2}, 0.22)`);
      halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, size * 0.5, 0, Math.PI * 2);
      ctx.fill();

      // Rotating 3D back orbital ring
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(t * 0.72);
      ctx.strokeStyle = `rgba(${r2}, ${g2}, ${b2}, 0.65)`;
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      ctx.ellipse(0, 0, radius * 1.32, radius * 0.46, 0.35, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Core 3D Fresnel sphere
      const lightOffsetX = Math.cos(t * 1.1) * radius * 0.32;
      const lightOffsetY = Math.sin(t * 0.9) * radius * 0.32;
      const coreGrad = ctx.createRadialGradient(
        cx - radius * 0.28 + lightOffsetX * 0.35,
        cy - radius * 0.3 + lightOffsetY * 0.35,
        radius * 0.08,
        cx,
        cy,
        radius
      );
      coreGrad.addColorStop(0, '#FFFFFF');
      coreGrad.addColorStop(0.28, `rgba(${r2}, ${g2}, ${b2}, 0.96)`);
      coreGrad.addColorStop(0.7, `rgba(${r1}, ${g1}, ${b1}, 0.92)`);
      coreGrad.addColorStop(1, 'rgba(11, 13, 28, 0.96)');

      ctx.fillStyle = coreGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fill();

      // Crisp inner Fresnel rim
      ctx.strokeStyle = `rgba(255, 255, 255, 0.45)`;
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.arc(cx, cy, radius - 0.4, 0, Math.PI * 2);
      ctx.stroke();

      // Front tilted gyroscopic ring + orbiting micro-node
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-t * 0.95);
      ctx.strokeStyle = `rgba(${r1}, ${g1}, ${b1}, 0.85)`;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.ellipse(0, 0, radius * 1.24, radius * 0.42, -0.55, 0, Math.PI * 2);
      ctx.stroke();

      // Orbiting energy node on the ring
      const nodeAngle = t * 2.1;
      const nx = Math.cos(nodeAngle) * radius * 1.24;
      const ny = Math.sin(nodeAngle) * radius * 0.42;
      const cosR = Math.cos(-0.55);
      const sinR = Math.sin(-0.55);
      const rx = nx * cosR - ny * sinR;
      const ry = nx * sinR + ny * cosR;
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(rx, ry, 1.7, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      if (!prefersReducedMotion && !document.hidden) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    if (prefersReducedMotion) {
      draw(performance.now());
      return;
    }

    const handleVisibility = () => {
      if (document.hidden) {
        window.cancelAnimationFrame(rafId);
      } else {
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(draw);
      }
    };

    rafId = window.requestAnimationFrame(draw);
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      window.cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [prefersReducedMotion, size]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: size, height: size }}
      aria-hidden="true"
      className="block shrink-0"
    />
  );
}

export function CoreCopilotOrb({ onExecuteJump }: CoreCopilotOrbProps) {
  const { neuralIntent, playClick } = useSpatialExperience();
  const prefersReducedMotion = useSafeReducedMotion();
  const drawerGlassHandlers = useSpecularGlass<HTMLDivElement>();
  const [open, setOpen] = useState(false);
  const [selectedProtocol, setSelectedProtocol] =
    useState<CoreTerminalProtocol | null>(null);
  const [revealedChars, setRevealedChars] = useState(0);

  const activeConfig = NEURAL_INTENTS[neuralIntent];
  const fullStreamText = selectedProtocol
    ? selectedProtocol.lines.join('\n')
    : '';
  const effectiveRevealedChars = prefersReducedMotion
    ? fullStreamText.length
    : revealedChars;
  const isStreamingComplete =
    !selectedProtocol || effectiveRevealedChars >= fullStreamText.length;

  // Escape key closes the Spatial Terminal Drawer
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open]);

  // Character-by-character terminal text streaming (setState only inside interval callback)
  useEffect(() => {
    if (!selectedProtocol || prefersReducedMotion) {
      return;
    }

    const totalLen = selectedProtocol.lines.join('\n').length;
    let current = 0;
    const interval = window.setInterval(() => {
      current += 3;
      if (current >= totalLen) {
        setRevealedChars(totalLen);
        window.clearInterval(interval);
      } else {
        setRevealedChars(current);
      }
    }, 16);

    return () => window.clearInterval(interval);
  }, [selectedProtocol, prefersReducedMotion]);

  const handleToggleDrawer = () => {
    playClick();
    setOpen((prev) => !prev);
  };

  const handleSelectProtocol = (protocol: CoreTerminalProtocol) => {
    playClick();
    setRevealedChars(0);
    setSelectedProtocol(protocol);
  };

  const handleJump = (
    target: NeuralIntentJumpTarget,
    intent?: NeuralIntentId
  ) => {
    playClick();
    setOpen(false);
    onExecuteJump(target, intent);
  };

  const streamedLines = selectedProtocol
    ? fullStreamText.slice(0, effectiveRevealedChars).split('\n')
    : [];

  return (
    <>
      {/* Expandable Spatial Terminal Drawer */}
      <AnimatePresence>
        {open && (
          <motion.aside
            role="dialog"
            aria-label="InteractUp Core Spatial Terminal"
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-x-3 bottom-[126px] z-[64] sm:inset-x-auto sm:bottom-[136px] sm:right-5 sm:w-[448px]"
          >
            <div
              {...drawerGlassHandlers}
              className="glass-refraction relative flex max-h-[min(74dvh,560px)] flex-col overflow-hidden rounded-2xl border border-slate-300/85 bg-white/95 shadow-[0_28px_72px_-20px_rgba(15,23,42,0.45)] backdrop-blur-2xl saturate-150 dark:border-white/[0.14] dark:bg-[#0B0C14]/94 dark:shadow-[0_32px_90px_-20px_rgba(0,0,0,0.88)]"
            >
              <div aria-hidden="true" className="glass-refraction-sheen" />
              <SpatialCornerBrackets
                tone={
                  neuralIntent === 'dean'
                    ? 'amber'
                    : neuralIntent === 'orator'
                      ? 'cyan'
                      : neuralIntent === 'wellness'
                        ? 'emerald'
                        : 'violet'
                }
                insetClass="inset-1.5"
              />

              {/* Top Persona Hairline Accent */}
              <div
                aria-hidden="true"
                className={`h-[2px] w-full shrink-0 ${activeConfig.progressBarClass}`}
              />

              {/* Spatial Terminal Header */}
              <div className="relative flex shrink-0 items-center justify-between gap-3 overflow-hidden border-b border-slate-200/80 bg-slate-50/90 px-4 py-3 dark:border-white/[0.08] dark:bg-[#080910]/90">
                <div aria-hidden="true" className="glass-header-holo-grid" />
                <div className="relative z-10 flex min-w-0 items-center gap-2.5">
                  <ProceduralMiniOrb
                    primaryHex={activeConfig.hexPrimary}
                    secondaryHex={activeConfig.hexSecondary}
                    size={30}
                    active
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono-tabular text-[11px] font-bold uppercase tracking-[0.14em] text-slate-950 dark:text-white">
                        <ScrambleText
                          text="INTERACTUP CORE"
                          trigger="inView"
                        />
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono-tabular text-[9px] font-bold uppercase tracking-[0.12em] ${activeConfig.spotlightBadgeClass}`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${activeConfig.hudDotClass}`}
                        />
                        <span>{activeConfig.code}</span>
                      </span>
                    </div>
                    <p className="truncate font-mono-tabular text-[10px] text-slate-500 dark:text-[#A1A1AA]">
                      SPATIAL GUIDANCE TERMINAL · 1-CLICK CAMERA ROUTING
                    </p>
                  </div>
                </div>

                <div className="relative z-10 flex shrink-0 items-center gap-1">
                  {selectedProtocol && (
                    <button
                      type="button"
                      onClick={() => {
                        playClick();
                        setRevealedChars(0);
                        setSelectedProtocol(null);
                      }}
                      title="Reset terminal output"
                      aria-label="Reset terminal output"
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200/80 bg-white/80 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4] dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300 dark:hover:bg-white/[0.09] dark:hover:text-white"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      playClick();
                      setOpen(false);
                    }}
                    aria-label="Close InteractUp Core terminal"
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200/80 bg-white/80 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4] dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300 dark:hover:bg-white/[0.09] dark:hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Scrollable Terminal Body */}
              <div className="flex-1 overflow-y-auto p-4">
                {/* Quick-Intent Chips */}
                <div>
                  <p className="font-mono-tabular text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-[#A1A1AA]">
                    Select a Quick-Intent Protocol
                  </p>
                  <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {CORE_TERMINAL_PROTOCOLS.map((protocol) => {
                      const isSelected = selectedProtocol?.id === protocol.id;
                      const protocolIntent =
                        NEURAL_INTENTS[protocol.intentToActivate];
                      return (
                        <button
                          key={protocol.id}
                          type="button"
                          onClick={() => handleSelectProtocol(protocol)}
                          className={`group flex min-h-[42px] items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left text-xs font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4] ${
                            isSelected
                              ? `${protocolIntent.spotlightBadgeClass} shadow-sm`
                              : 'border-slate-200/85 bg-slate-50/90 text-slate-800 hover:border-slate-300 hover:bg-white dark:border-white/[0.09] dark:bg-white/[0.04] dark:text-slate-200 dark:hover:border-white/20 dark:hover:bg-white/[0.08]'
                          }`}
                        >
                          <span className="leading-snug">
                            {protocol.chipLabel}
                          </span>
                          <span
                            className={`h-2 w-2 shrink-0 rounded-full transition-transform group-hover:scale-125 ${protocolIntent.hudDotClass}`}
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Monospace Streaming Console Output */}
                <div className="mt-4 rounded-xl border border-slate-200/90 bg-slate-950 p-3.5 font-mono-tabular text-xs leading-relaxed text-slate-100 shadow-inner dark:border-white/[0.1] dark:bg-[#05060B]">
                  {selectedProtocol ? (
                    <div>
                      <div className="flex items-center gap-2 border-b border-white/10 pb-2 text-[11px] text-cyan-300">
                        <Terminal className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">
                          $ {selectedProtocol.command}
                        </span>
                      </div>
                      <div className="mt-2.5 space-y-2 text-[11.5px] leading-relaxed">
                        {streamedLines.map((line, index) => (
                          <p
                            key={`${selectedProtocol.id}-line-${index}`}
                            className={
                              index === 0
                                ? 'font-bold tracking-wide text-amber-300'
                                : 'text-slate-200'
                            }
                          >
                            {line}
                            {!isStreamingComplete &&
                              index === streamedLines.length - 1 && (
                                <span
                                  aria-hidden="true"
                                  className="ml-1 inline-block h-3.5 w-2 animate-pulse bg-cyan-400 align-middle"
                                />
                              )}
                          </p>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-1.5 text-[11.5px] text-slate-300">
                      <div className="flex items-center gap-2 text-cyan-300">
                        <Terminal className="h-3.5 w-3.5 shrink-0" />
                        <span>$ core.status --persona={activeConfig.code}</span>
                      </div>
                      <p className="text-slate-300">
                        SYSTEM READY // {activeConfig.lightingSummary}.
                      </p>
                      <p className="text-slate-400">
                        Choose any protocol chip above to stream concise
                        guidance and trigger a 1-click camera jump directly to
                        that module.
                      </p>
                    </div>
                  )}
                </div>

                {/* 1-Click Camera-Scroll / Warp Portal Jump Actions */}
                {selectedProtocol && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2 }}
                    className="mt-3.5 flex flex-col gap-2 sm:flex-row"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        handleJump(
                          selectedProtocol.jumpTarget,
                          selectedProtocol.intentToActivate
                        )
                      }
                      className={`inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition-all duration-150 hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4] ${
                        NEURAL_INTENTS[selectedProtocol.intentToActivate]
                          .pillActiveClass
                      }`}
                    >
                      <Compass className="h-3.5 w-3.5 shrink-0" />
                      <span>{selectedProtocol.jumpLabel}</span>
                      <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
                    </button>

                    {selectedProtocol.secondaryJumpLabel &&
                      selectedProtocol.secondaryTarget && (
                        <button
                          type="button"
                          onClick={() =>
                            handleJump(
                              selectedProtocol.secondaryTarget!,
                              selectedProtocol.intentToActivate
                            )
                          }
                          className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-slate-200/90 bg-slate-100/80 px-3.5 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-200/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4] dark:border-white/12 dark:bg-white/[0.06] dark:text-slate-100 dark:hover:bg-white/[0.12]"
                        >
                          <span>{selectedProtocol.secondaryJumpLabel}</span>
                          <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
                        </button>
                      )}
                  </motion.div>
                )}
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Floating Pulsing 3D Canvas Mini-Orb Trigger (Positioned cleanly above Spatial Audio toggle) */}
      <div className="fixed bottom-[70px] right-4 z-[62] sm:bottom-[76px] sm:right-5">
        <button
          type="button"
          onClick={handleToggleDrawer}
          aria-expanded={open}
          aria-label={
            open
              ? 'Close InteractUp Core Spatial Terminal'
              : 'Open InteractUp Core Spatial Terminal'
          }
          className="group relative flex min-h-[46px] items-center gap-2 rounded-full border border-slate-300/85 bg-white/92 py-1 pl-1.5 pr-3.5 text-left shadow-[0_14px_34px_-12px_rgba(15,23,42,0.4)] backdrop-blur-xl transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4] dark:border-white/[0.16] dark:bg-[#0D0E16]/90 dark:shadow-[0_16px_38px_-12px_rgba(0,0,0,0.85)] dark:hover:border-white/30"
        >
          {/* Ambient pulsing aura synced to active Neural Intent */}
          <span
            aria-hidden="true"
            style={{ backgroundColor: activeConfig.hexGlowRgba }}
            className={`pointer-events-none absolute -inset-0.5 -z-10 rounded-full opacity-55 blur-md transition-opacity duration-300 group-hover:opacity-85 ${
              prefersReducedMotion ? '' : 'animate-pulse'
            }`}
          />

          <ProceduralMiniOrb
            primaryHex={activeConfig.hexPrimary}
            secondaryHex={activeConfig.hexSecondary}
            size={36}
            active={open}
          />

          <div className="flex flex-col">
            <span className="font-mono-tabular text-[10px] font-extrabold uppercase tracking-[0.14em] text-slate-950 dark:text-white">
              INTERACTUP CORE
            </span>
            <span className="hidden font-mono-tabular text-[9px] font-semibold uppercase tracking-[0.1em] text-slate-500 dark:text-[#A1A1AA] sm:inline">
              {open ? 'Terminal Open' : `${activeConfig.code} · Guide`}
            </span>
          </div>
        </button>
      </div>
    </>
  );
}
