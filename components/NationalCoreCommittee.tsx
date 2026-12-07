'use client';

import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowUpRight,
  Crown,
  LayoutGrid,
  MoveHorizontal,
  Orbit,
  Pause,
  Play,
  ScrollText,
  Shield,
} from 'lucide-react';
import {
  CORE_COMMITTEE_MEMBERS,
  CoreCommitteeMember,
} from '@/lib/governance-data';
import { ExecutiveCharterDrawer } from '@/components/ExecutiveCharterDrawer';
import { RegistrationTarget } from '@/lib/interactup-data';
import { RevealSection } from '@/components/ui/RevealSection';
import {
  AvatarAccent,
  AvatarMonogramFrame,
} from '@/components/ui/AvatarMonogramFrame';
import { useIsMobile } from '@/hooks/use-mobile';
import { ScrambleText } from '@/components/ui/ScrambleText';
import { useSpatialExperience } from '@/components/SpatialExperienceProvider';

interface NationalCoreCommitteeProps {
  onOpenRegistration: (target: RegistrationTarget) => void;
}

type DirectoryViewMode = 'orbital' | 'grid';

const MEMBER_ACCENT_SEQUENCE: AvatarAccent[] = [
  'amber',
  'violet',
  'cyan',
  'indigo',
  'emerald',
  'rose',
  'cyan',
  'indigo',
  'violet',
  'emerald',
];

function getMemberAvatarAccent(
  member: CoreCommitteeMember,
  index: number
): AvatarAccent {
  if (member.role === 'President') return 'amber';
  return MEMBER_ACCENT_SEQUENCE[index % MEMBER_ACCENT_SEQUENCE.length];
}

function getRolePillClasses(isPresident: boolean, darkStage = false) {
  if (isPresident) {
    return darkStage
      ? 'border-amber-400/40 bg-amber-400/15 text-amber-200'
      : 'border-amber-500/35 bg-amber-500/12 text-amber-800 dark:border-amber-400/35 dark:bg-amber-400/15 dark:text-amber-300';
  }
  return darkStage
    ? 'border-cyan-400/35 bg-cyan-400/12 text-cyan-200'
    : 'border-violet-500/25 bg-violet-500/10 text-violet-700 dark:border-cyan-400/30 dark:bg-cyan-400/10 dark:text-cyan-300';
}

function OrbitalCommitteeStage({
  activeMember,
  activeMemberIndex,
  onSelectMember,
  isOrbitPaused,
  onSetHovered,
  manualPause,
  onToggleManualPause,
}: {
  activeMember: CoreCommitteeMember;
  activeMemberIndex: number;
  onSelectMember: (member: CoreCommitteeMember) => void;
  isOrbitPaused: boolean;
  onSetHovered: (hovered: boolean) => void;
  manualPause: boolean;
  onToggleManualPause: () => void;
}) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const planetariumRef = useRef<HTMLDivElement | null>(null);
  const ringOuterRef = useRef<HTMLDivElement | null>(null);
  const ringInnerRef = useRef<HTMLDivElement | null>(null);
  const nodeRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const angleRef = useRef<number>(Math.PI / 2);
  const velocityRef = useRef<number>(0);
  const targetAngleRef = useRef<number | null>(null);
  const pausedRef = useRef<boolean>(isOrbitPaused);
  const visibleRef = useRef<boolean>(true);

  // Drag-to-spin pointer refs
  const draggingRef = useRef<boolean>(false);
  const dragPointerIdRef = useRef<number | null>(null);
  const lastPointerXRef = useRef<number>(0);
  const lastPointerTimeRef = useRef<number>(0);
  const dragDistanceRef = useRef<number>(0);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    pausedRef.current = isOrbitPaused;
  }, [isOrbitPaused]);

  // Smoothly spin a member to the front foreground when chosen from the Quick Selector Strip
  const spinMemberToFront = (index: number) => {
    const count = CORE_COMMITTEE_MEMBERS.length;
    const desired = Math.PI / 2 - (index / count) * Math.PI * 2;
    const current = angleRef.current;
    // Shortest angular delta (-PI .. PI)
    const twoPi = Math.PI * 2;
    let delta = ((desired - current + Math.PI) % twoPi + twoPi) % twoPi - Math.PI;
    if (delta < -Math.PI) delta += twoPi;
    targetAngleRef.current = current + delta;
    velocityRef.current = 0;
  };

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let lastTime = performance.now();

    const positionNodes = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (!visibleRef.current) {
        rafId = window.requestAnimationFrame(positionNodes);
        return;
      }

      if (!draggingRef.current) {
        if (targetAngleRef.current !== null) {
          const diff = targetAngleRef.current - angleRef.current;
          if (Math.abs(diff) < 0.004) {
            angleRef.current = targetAngleRef.current;
            targetAngleRef.current = null;
          } else {
            angleRef.current += diff * (1 - Math.exp(-7.5 * dt));
          }
        } else {
          // Apply damped drag-to-spin inertia
          if (Math.abs(velocityRef.current) > 0.002) {
            angleRef.current += velocityRef.current * dt;
            velocityRef.current *= Math.exp(-4.2 * dt);
          } else {
            velocityRef.current = 0;
            if (!pausedRef.current && !prefersReducedMotion) {
              angleRef.current += dt * 0.22;
            }
          }
        }
      }

      const stage = stageRef.current;
      const width = stage ? stage.clientWidth : 960;
      const height = stage ? stage.clientHeight : 560;
      const isNarrow = width < 640;

      const radiusX = isNarrow
        ? Math.max(120, Math.min(width * 0.37, 210))
        : Math.min(width * 0.39, 380);
      const radiusY = isNarrow
        ? Math.max(48, Math.min(height * 0.13, 68))
        : Math.min(height * 0.16, 86);
      const radiusZ = isNarrow
        ? Math.max(95, Math.min(width * 0.24, 150))
        : Math.min(width * 0.24, 240);

      // Sync 3D tilted rings subtly with planetarium rotation
      const ringDeg = ((angleRef.current * 180) / Math.PI) % 360;
      if (ringOuterRef.current) {
        ringOuterRef.current.style.width = `${Math.round(radiusX * 2.08)}px`;
        ringOuterRef.current.style.height = `${Math.round(radiusX * 2.08)}px`;
        ringOuterRef.current.style.transform = `translate3d(-50%, -50%, 0px) rotateX(75deg) rotateZ(${ringDeg.toFixed(2)}deg)`;
      }
      if (ringInnerRef.current) {
        ringInnerRef.current.style.width = `${Math.round(radiusX * 1.44)}px`;
        ringInnerRef.current.style.height = `${Math.round(radiusX * 1.44)}px`;
        ringInnerRef.current.style.transform = `translate3d(-50%, -50%, 0px) rotateX(75deg) rotateY(8deg) rotateZ(${(-ringDeg * 0.65).toFixed(2)}deg)`;
      }

      const count = CORE_COMMITTEE_MEMBERS.length;

      for (let i = 0; i < count; i++) {
        const el = nodeRefs.current[i];
        if (!el) continue;

        const theta = angleRef.current + (i / count) * Math.PI * 2;
        const sinT = Math.sin(theta);
        const cosT = Math.cos(theta);

        const x = cosT * radiusX;
        const y = sinT * radiusY;
        const z = sinT * radiusZ; // negative = behind emblem, positive = in front
        const depth = (sinT + 1) / 2; // 0 = far back, 0.5 = emblem plane, 1 = close front

        const scale = isNarrow ? 0.74 + depth * 0.28 : 0.78 + depth * 0.28;
        const opacity = 0.4 + depth * 0.6;
        const brightness = 0.66 + depth * 0.42;
        const blurPx = depth < 0.34 ? (0.34 - depth) * 2.2 : 0;

        el.style.transform = `translate3d(calc(-50% + ${x.toFixed(2)}px), calc(-50% + ${y.toFixed(2)}px), ${z.toFixed(2)}px) scale(${scale.toFixed(3)})`;
        el.style.opacity = opacity.toFixed(3);
        el.style.filter =
          blurPx > 0.08
            ? `brightness(${brightness.toFixed(2)}) blur(${blurPx.toFixed(2)}px)`
            : `brightness(${brightness.toFixed(2)})`;
        // Central emblem sits at zIndex 25; back cards sort 10..24, front cards sort 26..40
        const computedZ = Math.round(10 + depth * 30);
        el.style.zIndex = String(computedZ === 25 ? (sinT >= 0 ? 26 : 24) : computedZ);
      }

      rafId = window.requestAnimationFrame(positionNodes);
    };

    // Pause planetarium animation cleanly when scrolled out of viewport
    const stageEl = stageRef.current;
    const io =
      stageEl && typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              const entry = entries[0];
              if (entry) {
                visibleRef.current = entry.isIntersecting;
              }
            },
            { threshold: 0.04 }
          )
        : null;
    if (stageEl && io) io.observe(stageEl);

    rafId = window.requestAnimationFrame(positionNodes);
    return () => {
      window.cancelAnimationFrame(rafId);
      io?.disconnect();
    };
  }, []);

  const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    // Ignore interactions starting on control buttons or spotlight card
    if (
      (e.target as HTMLElement).closest('[data-planetarium-control="true"]')
    ) {
      return;
    }
    draggingRef.current = true;
    dragPointerIdRef.current = e.pointerId;
    lastPointerXRef.current = e.clientX;
    lastPointerTimeRef.current = performance.now();
    dragDistanceRef.current = 0;
    targetAngleRef.current = null;
    velocityRef.current = 0;
    setIsDragging(true);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore if capture unavailable
    }
  };

  const handleStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current || dragPointerIdRef.current !== e.pointerId) return;
    const now = performance.now();
    const dx = e.clientX - lastPointerXRef.current;
    const dt = Math.max((now - lastPointerTimeRef.current) / 1000, 0.008);

    dragDistanceRef.current += Math.abs(dx);
    const dAngle = dx * 0.0058;
    angleRef.current += dAngle;

    // Clamped instantaneous angular velocity for smooth release inertia
    const instVel = Math.max(-5.5, Math.min(5.5, dAngle / dt));
    velocityRef.current = velocityRef.current * 0.45 + instVel * 0.55;

    lastPointerXRef.current = e.clientX;
    lastPointerTimeRef.current = now;
  };

  const endStageDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current || dragPointerIdRef.current !== e.pointerId) return;
    draggingRef.current = false;
    dragPointerIdRef.current = null;
    setIsDragging(false);
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };

  const activeAccent = getMemberAvatarAccent(activeMember, activeMemberIndex);

  return (
    <div className="space-y-6">
      {/* Main True CSS 3D Depth Planetarium Stage */}
      <div
        ref={stageRef}
        onPointerDown={handleStagePointerDown}
        onPointerMove={handleStagePointerMove}
        onPointerUp={endStageDrag}
        onPointerCancel={endStageDrag}
        className={`surface-elevated relative flex min-h-[540px] w-full select-none items-center justify-center overflow-hidden rounded-2xl border border-slate-900/10 bg-[#07070E] px-4 py-8 text-white touch-pan-y dark:border-white/[0.08] sm:min-h-[580px] ${
          isDragging ? 'cursor-grabbing' : 'cursor-grab'
        }`}
      >
        {/* Subtle Architectural Grid & Ambient Cosmic Core Glow */}
        <div
          aria-hidden="true"
          className="bg-architectural-grid pointer-events-none absolute inset-0 opacity-40"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-[39%] h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-br from-[#7C3AED]/30 via-[#06B6D4]/22 to-transparent blur-[90px] sm:top-[42%] sm:h-80 sm:w-80"
        />

        {/* Top-Left 3D Planetarium Drag Cue */}
        <div
          data-planetarium-control="true"
          className="pointer-events-none absolute left-4 top-4 z-40 hidden items-center gap-2 rounded-full border border-white/10 bg-black/50 px-3 py-1 font-mono-tabular text-[11px] text-slate-300 backdrop-blur-md md:inline-flex sm:left-5 sm:top-5"
        >
          <MoveHorizontal className="h-3.5 w-3.5 text-[#22D3EE]" strokeWidth={1.75} />
          <span>{isDragging ? 'Spinning 3D Orbit…' : 'Drag horizontally to spin 3D orbit'}</span>
        </div>

        {/* Top-Right Pause / Resume Orbit Control */}
        <div
          data-planetarium-control="true"
          className="absolute right-4 top-4 z-40 flex items-center gap-2.5 sm:right-5 sm:top-5"
        >
          <span className="hidden rounded-full border border-white/10 bg-black/50 px-3 py-1 font-mono-tabular text-[11px] text-slate-300 backdrop-blur-md sm:inline">
            {isDragging
              ? 'Manual 3D Spin'
              : isOrbitPaused
              ? 'Orbit Paused · Inspecting'
              : 'Hover executive to pause'}
          </span>
          <button
            type="button"
            onClick={onToggleManualPause}
            aria-label={
              manualPause ? 'Resume orbital motion' : 'Pause orbital motion'
            }
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-3.5 text-xs font-semibold text-slate-200 backdrop-blur-md transition-colors hover:border-[#06B6D4]/50 hover:text-white"
          >
            {manualPause ? (
              <>
                <Play className="h-3.5 w-3.5 fill-current" strokeWidth={1.75} />
                <span>Resume</span>
              </>
            ) : (
              <>
                <Pause className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>Pause</span>
              </>
            )}
          </button>
        </div>

        {/* True CSS 3D Space Container: perspective(1400px) + transform-style: preserve-3d */}
        <div
          ref={planetariumRef}
          className="preserve-3d pointer-events-none absolute inset-0 [perspective:1400px]"
        >
          {/* Tilted 3D Outer Orbital Ring */}
          <div
            ref={ringOuterRef}
            aria-hidden="true"
            style={{
              left: '50%',
              top: '42%',
              width: '760px',
              height: '760px',
              transform: 'translate3d(-50%, -50%, 0px) rotateX(75deg)',
            }}
            className="pointer-events-none absolute rounded-full border border-dashed border-[#22D3EE]/40 shadow-[0_0_40px_rgba(6,182,212,0.16),inset_0_0_32px_rgba(124,58,237,0.14)]"
          >
            {/* Cardinal orbital beacon dots pinned to the 3D tilted ring */}
            <span className="absolute left-1/2 top-0 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#22D3EE] shadow-[0_0_12px_#22D3EE]" />
            <span className="absolute bottom-0 left-1/2 h-2.5 w-2.5 -translate-x-1/2 translate-y-1/2 rounded-full bg-[#A78BFA] shadow-[0_0_12px_#A78BFA]" />
            <span className="absolute left-0 top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-300/90 shadow-[0_0_10px_#FBBF24]" />
            <span className="absolute right-0 top-1/2 h-2 w-2 -translate-y-1/2 translate-x-1/2 rounded-full bg-white/80 shadow-[0_0_10px_#FFFFFF]" />
          </div>

          {/* Tilted 3D Inner Harmonic Orbital Ring */}
          <div
            ref={ringInnerRef}
            aria-hidden="true"
            style={{
              left: '50%',
              top: '42%',
              width: '520px',
              height: '520px',
              transform: 'translate3d(-50%, -50%, 0px) rotateX(75deg) rotateY(8deg)',
            }}
            className="pointer-events-none absolute rounded-full border border-[#A78BFA]/30 shadow-[inset_0_0_24px_rgba(124,58,237,0.16)]"
          />

          {/* Central Glowing 3D InteractUp Emblem at Z=0 (zIndex: 25) */}
          <div
            style={{
              left: '50%',
              top: '42%',
              transform: 'translate3d(-50%, -50%, 0px)',
              zIndex: 25,
            }}
            className="preserve-3d pointer-events-none absolute flex flex-col items-center text-center"
          >
            <div className="relative flex h-24 w-24 items-center justify-center rounded-full border border-white/25 bg-gradient-to-b from-[#1A1A2E] via-[#10101D] to-[#080812] shadow-[inset_0_1px_2px_rgba(255,255,255,0.35),0_0_64px_rgba(124,58,237,0.52),0_0_26px_rgba(6,182,212,0.35)] sm:h-30 sm:w-30">
              {/* Equatorial specular metallic halo */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -inset-2.5 rounded-full border border-dashed border-[#22D3EE]/35"
              />
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-[#7C3AED] via-[#6366F1] to-[#06B6D4] text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.45),0_0_32px_rgba(6,182,212,0.58)] sm:h-15 sm:w-15">
                <ArrowUpRight className="h-6 w-6 sm:h-7 sm:w-7" strokeWidth={1.75} />
              </span>
            </div>
            <p className="font-display mt-3 text-xs font-extrabold tracking-tight text-white sm:text-sm">
              Interact<span className="text-[#06B6D4]">Up</span> Core
            </p>
            <p className="font-mono-tabular text-[10px] text-slate-400 sm:text-[11px]">
              Tenure 2026–2027 · 10 Executives
            </p>
          </div>

          {/* 10 Core Committee Member Cards Positioned in True 3D Orbital Space */}
          {CORE_COMMITTEE_MEMBERS.map((member, index) => {
            const isActive = activeMember.id === member.id;
            const accent = getMemberAvatarAccent(member, index);
            const isPresident = member.role === 'President';

            return (
              <button
                key={member.id}
                ref={(el) => {
                  nodeRefs.current[index] = el;
                }}
                type="button"
                onMouseEnter={() => {
                  if (!draggingRef.current) {
                    onSetHovered(true);
                    onSelectMember(member);
                  }
                }}
                onMouseLeave={() => onSetHovered(false)}
                onFocus={() => {
                  onSetHovered(true);
                  onSelectMember(member);
                }}
                onBlur={() => onSetHovered(false)}
                onClick={(e) => {
                  if (dragDistanceRef.current > 6) {
                    e.preventDefault();
                    return;
                  }
                  onSelectMember(member);
                  spinMemberToFront(index);
                }}
                aria-label={`${member.name}, ${member.role}: ${member.tagline}`}
                style={{
                  left: '50%',
                  top: '42%',
                  willChange: 'transform, opacity, filter',
                }}
                className="no-press-scale pointer-events-auto group absolute flex flex-col items-center focus-visible:outline-none"
              >
                <div
                  className={`flex flex-col items-center rounded-2xl border px-3 py-2.5 transition-colors ${
                    isActive
                      ? 'border-[#22D3EE]/70 bg-[#0E1020]/95 shadow-[inset_0_1px_1px_rgba(255,255,255,0.22),0_16px_34px_-10px_rgba(6,182,212,0.45)]'
                      : 'border-white/12 bg-[#0A0A14]/88 shadow-[inset_0_1px_0_rgba(255,255,255,0.1),0_12px_26px_-12px_rgba(0,0,0,0.85)] group-hover:border-white/35'
                  }`}
                >
                  <AvatarMonogramFrame
                    initials={member.initials}
                    accent={accent}
                    size="md"
                    isPresident={isPresident}
                    isActive={isActive}
                    shape="circle"
                    darkSurface
                  />

                  <span className="mt-2 whitespace-nowrap text-[11px] font-bold tracking-tight text-white">
                    {member.name}
                  </span>
                  <span className="max-w-[118px] truncate font-mono-tabular text-[9px] font-medium text-slate-400">
                    {member.role}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Instant Hover-Pause Spotlight Bio Card */}
        <div
          data-planetarium-control="true"
          onMouseEnter={() => onSetHovered(true)}
          onMouseLeave={() => onSetHovered(false)}
          className="absolute bottom-4 left-4 right-4 z-40 mx-auto max-w-2xl sm:bottom-5"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={activeMember.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
              className="surface-inner rounded-xl border border-white/15 bg-[#0D0D16]/94 p-4 shadow-2xl backdrop-blur-xl sm:p-5"
            >
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div className="flex items-center gap-3.5">
                  <AvatarMonogramFrame
                    initials={activeMember.initials}
                    accent={activeAccent}
                    size="md"
                    isPresident={activeMember.role === 'President'}
                    isActive
                    shape="rounded"
                    darkSurface
                  />

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-display text-lg font-extrabold text-white">
                        {activeMember.name}
                      </h3>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${getRolePillClasses(
                          activeMember.role === 'President',
                          true
                        )}`}
                      >
                        {activeMember.role === 'President' && (
                          <Crown className="h-3 w-3" strokeWidth={1.75} />
                        )}
                        <span>{activeMember.role}</span>
                      </span>
                    </div>
                    <p className="mt-1 text-xs font-medium text-[#C4B5FD]">
                      {activeMember.tagline}
                    </p>
                  </div>
                </div>

                <span className="font-mono-tabular shrink-0 text-[11px] font-semibold text-slate-400">
                  {activeMember.pillar}
                </span>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-slate-300 sm:text-sm">
                {activeMember.bio}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Quick Member Selector Strip (Horizontally scrollable on narrow screens) */}
      <div className="no-scrollbar flex flex-nowrap items-center gap-2 overflow-x-auto pb-1 lg:flex-wrap lg:justify-center">
        {CORE_COMMITTEE_MEMBERS.map((member, index) => {
          const isSelected = activeMember.id === member.id;
          return (
            <button
              key={member.id}
              type="button"
              onClick={() => {
                onSelectMember(member);
                spinMemberToFront(index);
              }}
              className={`relative inline-flex min-h-[44px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-4 py-2 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6D28D9] ${
                isSelected
                  ? 'border-transparent text-white dark:text-slate-950'
                  : 'border-slate-200/80 bg-white text-slate-700 hover:border-[#6D28D9]/45 dark:border-white/10 dark:bg-[#111116] dark:text-slate-300 dark:hover:border-[#06B6D4]/50 dark:hover:text-white'
              }`}
            >
              {isSelected && (
                <motion.span
                  layoutId="ncc-member-pill"
                  transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  className="absolute inset-0 rounded-full bg-[#6D28D9] dark:bg-[#06B6D4]"
                />
              )}
              {member.role === 'President' && (
                <Crown className="relative z-10 h-3 w-3 shrink-0" strokeWidth={1.75} />
              )}
              <span className="relative z-10">{member.name}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function MobileCommitteeCarousel() {
  const [activeIndex, setActiveIndex] = useState(0);
  const trackRef = useRef<HTMLDivElement | null>(null);

  const handleScroll = () => {
    const el = trackRef.current;
    if (!el) return;
    const cardWidth = el.clientWidth * 0.84;
    if (cardWidth <= 0) return;
    const idx = Math.round(el.scrollLeft / cardWidth);
    setActiveIndex(
      Math.max(0, Math.min(CORE_COMMITTEE_MEMBERS.length - 1, idx))
    );
  };

  const scrollToCard = (index: number) => {
    const el = trackRef.current;
    if (!el) return;
    const child = el.children[index] as HTMLElement | undefined;
    if (child) {
      child.scrollIntoView({
        behavior: 'smooth',
        inline: 'start',
        block: 'nearest',
      });
    }
    setActiveIndex(index);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-xs">
        <span className="font-mono-tabular font-semibold text-[#6D28D9] dark:text-[#67E8F9]">
          Swipe to explore · {String(activeIndex + 1).padStart(2, '0')} /{' '}
          {CORE_COMMITTEE_MEMBERS.length}
        </span>
        <span className="text-[11px] text-slate-500 dark:text-[#A1A1AA]">
          Tenure 2026–2027
        </span>
      </div>

      <div
        ref={trackRef}
        onScroll={handleScroll}
        className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2"
      >
        {CORE_COMMITTEE_MEMBERS.map((member, index) => {
          const isPresident = member.role === 'President';
          const accent = getMemberAvatarAccent(member, index);
          return (
            <article
              key={member.id}
              className={`surface-elevated flex w-[84vw] max-w-[340px] shrink-0 snap-start flex-col justify-between rounded-2xl border p-5 ${
                isPresident
                  ? 'border-amber-500/35 bg-gradient-to-br from-amber-500/[0.07] via-white to-[#6D28D9]/[0.05] dark:border-amber-400/25 dark:from-amber-500/10 dark:via-[#111116] dark:to-[#7C3AED]/10'
                  : 'border-slate-200/80 bg-white dark:border-white/[0.08] dark:bg-[#111116]'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <AvatarMonogramFrame
                    initials={member.initials}
                    accent={accent}
                    size="md"
                    isPresident={isPresident}
                    isActive={isPresident}
                    shape="rounded"
                  />
                  <div className="flex flex-col items-end gap-1">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${getRolePillClasses(
                        isPresident
                      )}`}
                    >
                      {isPresident && (
                        <Crown className="h-3 w-3" strokeWidth={1.75} />
                      )}
                      <span>{member.role}</span>
                    </span>
                    <span className="font-mono-tabular text-[11px] font-medium text-slate-400">
                      #{String(index + 1).padStart(2, '0')}
                    </span>
                  </div>
                </div>

                <h3 className="font-display mt-4 text-xl font-extrabold text-[#0F172A] dark:text-white">
                  {member.name}
                </h3>
                <p className="mt-1 text-xs font-semibold text-[#6D28D9] dark:text-[#67E8F9]">
                  {member.tagline}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-[#A1A1AA]">
                  {member.bio}
                </p>
              </div>

              <div className="mt-5 border-t border-slate-200/70 pt-3.5 text-xs font-medium text-slate-500 dark:border-white/[0.08] dark:text-[#A1A1AA]">
                {member.pillar}
              </div>
            </article>
          );
        })}
      </div>

      {/* Tap-friendly dot rail */}
      <div className="flex items-center justify-center gap-1.5">
        {CORE_COMMITTEE_MEMBERS.map((member, index) => {
          const isCurrent = index === activeIndex;
          return (
            <button
              key={member.id}
              type="button"
              onClick={() => scrollToCard(index)}
              aria-label={`View ${member.name}`}
              className="flex h-8 min-w-[20px] items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6D28D9]"
            >
              <span
                className={`block h-2 rounded-full transition-all duration-200 ${
                  isCurrent
                    ? 'w-6 bg-[#6D28D9] dark:bg-[#06B6D4]'
                    : 'w-2 bg-slate-300 dark:bg-white/20'
                }`}
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function NationalCoreCommittee({
  onOpenRegistration,
}: NationalCoreCommitteeProps) {
  const isMobile = useIsMobile();
  const { playClick } = useSpatialExperience();
  const [userViewMode, setUserViewMode] = useState<DirectoryViewMode | null>(
    null
  );
  const viewMode: DirectoryViewMode = userViewMode ?? 'orbital';
  const [activeMember, setActiveMember] = useState<CoreCommitteeMember>(
    CORE_COMMITTEE_MEMBERS[0]
  );
  const [hovered, setHovered] = useState(false);
  const [manualPause, setManualPause] = useState(false);
  const [charterOpen, setCharterOpen] = useState(false);

  const president = CORE_COMMITTEE_MEMBERS[0];
  const coreMembers = CORE_COMMITTEE_MEMBERS.slice(1);
  const activeMemberIndex = Math.max(
    0,
    CORE_COMMITTEE_MEMBERS.findIndex((m) => m.id === activeMember.id)
  );

  return (
    <section id="core-committee" className="scroll-mt-28 py-24 md:py-32">
      <RevealSection className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header + View Switcher + Charter CTA */}
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2.5 text-sm font-semibold text-[#6D28D9] dark:text-[#06B6D4]">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-violet-500/20 bg-violet-500/10 text-violet-600 dark:text-violet-400">
                <Shield className="h-4 w-4" strokeWidth={1.75} />
              </span>
              <ScrambleText
                text="Community Governance · Tenure 2026–2027"
                trigger="inView"
              />
            </div>
            <h2 className="font-display mt-2.5 text-balance text-3xl font-extrabold leading-[1.05] tracking-[-0.03em] text-slate-950 dark:text-white sm:text-4xl lg:text-[2.65rem]">
              National Core Committee Directory
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-[#A1A1AA] sm:text-base">
              Meet the 10 student executives steering InteractUp&apos;s national
              chapters, weekly fluency arenas, and 20-year governance vision.
            </p>
          </div>

          <div className="flex max-w-full flex-wrap items-center gap-3">
            {/* Sleek View Switcher (Swipe Carousel vs 2-Col Grid on Mobile; 3D Orbital vs Grid on Desktop) */}
            <div
              role="tablist"
              aria-label="Core Committee display mode"
              className="no-scrollbar flex max-w-full flex-nowrap items-center gap-1 overflow-x-auto rounded-full border border-slate-200/80 bg-slate-100/90 p-1 dark:border-white/[0.08] dark:bg-[#111116]"
            >
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'orbital'}
                onClick={() => {
                  if (viewMode !== 'orbital') playClick();
                  setUserViewMode('orbital');
                }}
                className={`relative inline-flex min-h-[44px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6D28D9] ${
                  viewMode === 'orbital'
                    ? 'text-white'
                    : 'text-slate-600 hover:text-[#0F172A] dark:text-[#A1A1AA] dark:hover:text-white'
                }`}
              >
                {viewMode === 'orbital' && (
                  <motion.span
                    layoutId="ncc-view-pill"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    className="btn-primary-specular absolute inset-0 rounded-full bg-[#6D28D9] dark:bg-[#7C3AED]"
                  />
                )}
                <Orbit className="relative z-10 h-3.5 w-3.5" strokeWidth={1.75} />
                <span className="relative z-10">
                  {isMobile ? 'Swipe Carousel' : '3D Orbital View'}
                </span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'grid'}
                onClick={() => {
                  if (viewMode !== 'grid') playClick();
                  setUserViewMode('grid');
                }}
                className={`relative inline-flex min-h-[44px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6D28D9] ${
                  viewMode === 'grid'
                    ? 'text-white'
                    : 'text-slate-600 hover:text-[#0F172A] dark:text-[#A1A1AA] dark:hover:text-white'
                }`}
              >
                {viewMode === 'grid' && (
                  <motion.span
                    layoutId="ncc-view-pill"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    className="btn-primary-specular absolute inset-0 rounded-full bg-[#6D28D9] dark:bg-[#7C3AED]"
                  />
                )}
                <LayoutGrid className="relative z-10 h-3.5 w-3.5" strokeWidth={1.75} />
                <span className="relative z-10">Directory Grid View</span>
              </button>
            </div>

            {/* Prominent Executive Benefits Charter Trigger */}
            <button
              type="button"
              onClick={() => setCharterOpen(true)}
              className="inline-flex min-h-[44px] shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-[#0891B2]/45 bg-[#0891B2]/10 px-4 py-2 text-xs font-semibold text-[#0E7490] transition-all duration-200 hover:bg-[#0891B2] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0891B2] dark:border-[#06B6D4]/45 dark:bg-[#06B6D4]/12 dark:text-[#67E8F9] dark:hover:bg-[#06B6D4] dark:hover:text-slate-950 sm:text-sm"
            >
              <ScrollText className="h-4 w-4 shrink-0" strokeWidth={1.75} />
              <span>View Executive Benefits Charter</span>
            </button>
          </div>
        </div>

        {/* Active View Area */}
        <div className="mt-10">
          <AnimatePresence mode="wait" initial={false}>
            {viewMode === 'orbital' ? (
              <motion.div
                key={isMobile ? 'mobile-carousel-view' : 'orbital-view'}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.22 }}
              >
                {isMobile ? (
                  <MobileCommitteeCarousel />
                ) : (
                  <OrbitalCommitteeStage
                    activeMember={activeMember}
                    activeMemberIndex={activeMemberIndex}
                    onSelectMember={setActiveMember}
                    isOrbitPaused={hovered || manualPause}
                    onSetHovered={setHovered}
                    manualPause={manualPause}
                    onToggleManualPause={() => setManualPause((prev) => !prev)}
                  />
                )}
              </motion.div>
            ) : (
              <motion.div
                key="grid-view"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.22 }}
                className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3"
              >
                {/* Presidential Feature Card (Full Top Row) */}
                <article className="surface-elevated relative overflow-hidden rounded-2xl border border-amber-500/35 bg-gradient-to-br from-amber-500/[0.06] via-white to-[#6D28D9]/[0.05] p-6 dark:border-amber-400/25 dark:from-amber-500/10 dark:via-[#111116] dark:to-[#7C3AED]/10 sm:col-span-2 sm:p-8 lg:col-span-3">
                  <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
                    <div className="flex items-start gap-4">
                      <AvatarMonogramFrame
                        initials={president.initials}
                        accent="amber"
                        size="xl"
                        isPresident
                        isActive
                        shape="rounded"
                      />
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${getRolePillClasses(
                              true
                            )}`}
                          >
                            <Crown className="h-3 w-3" strokeWidth={1.75} />
                            <span>President</span>
                          </span>
                          <span className="font-mono-tabular text-xs font-medium text-slate-500 dark:text-[#A1A1AA]">
                            Tenure 2026–2027
                          </span>
                        </div>
                        <h3 className="font-display mt-1.5 text-2xl font-extrabold text-slate-950 dark:text-white">
                          {president.name}
                        </h3>
                        <p className="mt-1 text-sm font-semibold text-[#6D28D9] dark:text-[#C4B5FD]">
                          {president.tagline}
                        </p>
                      </div>
                    </div>

                    <div className="max-w-xl">
                      <p className="text-sm leading-relaxed text-slate-600 dark:text-[#A1A1AA]">
                        {president.bio}
                      </p>
                      <p className="mt-2 font-mono-tabular text-xs font-medium text-slate-500 dark:text-[#A1A1AA]">
                        Mandate: {president.pillar}
                      </p>
                    </div>
                  </div>
                </article>

                {/* 9 Core Members in a Symmetrical 3x3 Directory Grid */}
                {coreMembers.map((member, index) => {
                  const accent = getMemberAvatarAccent(member, index + 1);
                  return (
                    <article
                      key={member.id}
                      className="surface-elevated flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#6D28D9]/45 dark:border-white/[0.08] dark:bg-[#111116] dark:hover:border-[#06B6D4]/40"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-3">
                          <AvatarMonogramFrame
                            initials={member.initials}
                            accent={accent}
                            size="md"
                            shape="rounded"
                          />

                          <div className="flex flex-col items-end gap-1">
                            <span
                              className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${getRolePillClasses(
                                false
                              )}`}
                            >
                              {member.role}
                            </span>
                            <span className="font-mono-tabular text-[11px] font-medium text-slate-400">
                              #{String(index + 2).padStart(2, '0')}
                            </span>
                          </div>
                        </div>

                        <h3 className="font-display mt-4 text-xl font-bold text-slate-950 dark:text-white">
                          {member.name}
                        </h3>
                        <p className="mt-1 text-xs font-semibold text-[#6D28D9] dark:text-[#67E8F9]">
                          {member.tagline}
                        </p>
                        <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-[#A1A1AA]">
                          {member.bio}
                        </p>
                      </div>

                      <div className="mt-5 border-t border-slate-900/8 pt-3.5 text-xs font-medium text-slate-500 dark:border-white/[0.08] dark:text-[#A1A1AA]">
                        {member.pillar}
                      </div>
                    </article>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </RevealSection>

      {/* Editorial Executive Benefits Charter Drawer */}
      <ExecutiveCharterDrawer
        open={charterOpen}
        onClose={() => setCharterOpen(false)}
        onOpenRegistration={onOpenRegistration}
      />
    </section>
  );
}
