'use client';

import React, { useEffect, useState } from 'react';
import type { ActiveViewMode } from '@/components/Navbar';
import { useSpatialExperience } from '@/components/SpatialExperienceProvider';
import { NEURAL_INTENTS } from '@/lib/neural-intent-data';

interface HudSector {
  code: string;
  label: string;
  sectionId: string;
}

const COMMUNITY_SECTORS: HudSector[] = [
  { code: '01', label: 'LOUNGE', sectionId: 'lounge' },
  { code: '02', label: 'SKILL STUDIO', sectionId: 'skill-studio' },
  { code: '03', label: 'CIRCLE MATCH', sectionId: 'find-your-circle' },
  { code: '04', label: 'GALLERY', sectionId: 'gallery' },
  { code: '05', label: 'CORE ORBIT', sectionId: 'core-committee' },
];

const IMMERSION_SECTORS: HudSector[] = [
  { code: '01', label: 'BRIEFING', sectionId: 'immersion-hero' },
  { code: '02', label: 'PEDAGOGY', sectionId: 'pedagogy-heading' },
  { code: '03', label: 'CREDITS', sectionId: 'workshops-heading' },
  { code: '04', label: 'DELHI CIRCUIT', sectionId: 'sightseeing-heading' },
  { code: '05', label: 'ESTIMATOR', sectionId: 'immersion-budget-estimator' },
];

interface SpatialHudRailProps {
  viewMode: ActiveViewMode;
}

/**
 * Wide-desktop-only (xl:) ultra-subtle fixed left-edge 3D Depth & Sector Telemetry Rail.
 * Strictly pointer-events-none and low opacity (~38-44%) to frame the Spatial OS chrome
 * without ever overlapping cards on 1024px-1280px laptops or competing with controls.
 */
export function SpatialHudRail({ viewMode }: SpatialHudRailProps) {
  const { neuralIntent } = useSpatialExperience();
  const sectors =
    viewMode === 'immersion' ? IMMERSION_SECTORS : COMMUNITY_SECTORS;
  const effectiveIntent = viewMode === 'immersion' ? 'dean' : neuralIntent;
  const intentTheme = NEURAL_INTENTS[effectiveIntent];

  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    let rafId = 0;

    const updateTelemetry = () => {
      rafId = 0;
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const progress =
        docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;
      setScrollProgress(progress);

      // Determine active sector based on viewport center/upper-third intersection
      const anchorY = window.innerHeight * 0.36;
      let resolvedIdx = 0;

      for (let i = 0; i < sectors.length; i++) {
        const el = document.getElementById(sectors[i].sectionId);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= anchorY) {
          resolvedIdx = i;
        }
      }

      setActiveIndex(resolvedIdx);
    };

    const onScrollOrResize = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(updateTelemetry);
    };

    updateTelemetry();
    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });

    return () => {
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [sectors]);

  const activeSector = sectors[activeIndex] ?? sectors[0];
  // Compute a refined architectural Z-depth coordinate mapped to scroll progress
  const zDepth = (scrollProgress * -18.5).toFixed(1);
  const laserTopPercent = (scrollProgress * 100).toFixed(2);

  return (
    <aside
      aria-hidden="true"
      className="pointer-events-none fixed left-3 top-1/2 z-30 hidden -translate-y-1/2 select-none flex-col items-start gap-3 opacity-[0.42] transition-opacity duration-300 dark:opacity-[0.44] xl:left-4 xl:flex 2xl:left-6"
    >
      {/* Top Axis Coordinate & Active Persona Readout */}
      <div className="flex items-center gap-1.5 font-mono text-[9px] font-semibold uppercase tracking-[0.18em] text-slate-700 dark:text-slate-300">
        <span
          className={`h-1.5 w-1.5 rounded-full transition-colors duration-300 ${intentTheme.hudDotClass}`}
        />
        <span className="hidden 2xl:inline">
          {intentTheme.code} · Z {zDepth}M
        </span>
        <span className="2xl:hidden">
          {`${activeSector.code} // ${activeSector.label}`}
        </span>
      </div>

      {/* Vertical Telemetry Track + Glowing Laser-Line Progress Indicator */}
      <div className="relative flex items-stretch gap-3">
        {/* Hairline Rail with Smooth Laser Beam */}
        <div className="relative my-1 w-[2px] self-stretch rounded-full bg-slate-400/40 dark:bg-white/15">
          {/* Illuminated Laser Fill */}
          <div
            style={{
              transform: `scaleY(${Math.max(0.04, scrollProgress)})`,
              transformOrigin: 'top',
            }}
            className={`absolute inset-0 rounded-full transition-colors duration-300 will-change-transform ${intentTheme.hudLineClass}`}
          />

          {/* Tracking Laser Reticle Node */}
          <span
            style={{ top: `${laserTopPercent}%` }}
            className={`absolute left-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full transition-colors duration-300 ${intentTheme.hudDotClass}`}
          />
        </div>

        {/* Sector Coordinate Nodes */}
        <ol className="flex flex-col gap-3.5 py-0.5">
          {sectors.map((sector, idx) => {
            const isActive = idx === activeIndex;
            return (
              <li
                key={sector.code}
                className="flex items-center gap-2 font-mono text-[9.5px] leading-none tracking-[0.14em]"
              >
                <span
                  className={`h-[1.5px] transition-all duration-300 ${
                    isActive
                      ? `w-3.5 ${intentTheme.hudDotClass}`
                      : 'w-1.5 bg-slate-500/55 dark:bg-slate-400/45'
                  }`}
                />
                <span
                  className={`hidden whitespace-nowrap transition-colors duration-300 2xl:inline ${
                    isActive
                      ? intentTheme.hudTextActiveClass
                      : 'font-medium text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {`${sector.code} // ${sector.label}`}
                </span>
                <span
                  className={`whitespace-nowrap transition-colors duration-300 2xl:hidden ${
                    isActive
                      ? intentTheme.hudTextActiveClass
                      : 'font-medium text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {sector.code}
                </span>
              </li>
            );
          })}
        </ol>
      </div>

      {/* Bottom Precision Calibration Footer */}
      <div className="font-mono text-[8.5px] font-medium tracking-[0.16em] text-slate-500 dark:text-slate-400">
        {String(Math.round(scrollProgress * 100)).padStart(3, '0')}%
      </div>
    </aside>
  );
}
