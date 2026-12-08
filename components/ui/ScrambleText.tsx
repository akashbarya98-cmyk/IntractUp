'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useSafeReducedMotion } from '@/hooks/use-safe-reduced-motion';

const GLYPH_POOL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/:-+#';

export interface ScrambleTextProps {
  text: string;
  /**
   * 'inView': decodes once when revealed in the viewport (ideal for section eyebrows)
   * 'hover': decodes on pointer hover (ideal for primary CTA labels)
   * 'change': decodes on reveal and whenever `text` updates (ideal for live status pills)
   */
  trigger?: 'inView' | 'hover' | 'change';
  /** Optional external hover boolean when the parent button owns hover state */
  hovered?: boolean;
  /** Duration of the kinetic cyber-decode sweep in ms (default ~250ms) */
  duration?: number;
  /** Keep inline width locked during scramble to prevent horizontal button jitter */
  lockWidth?: boolean;
  className?: string;
}

interface ScrambleFrame {
  source: string;
  value: string;
}

export function ScrambleText({
  text,
  trigger = 'inView',
  hovered,
  duration = 250,
  lockWidth = false,
  className = '',
}: ScrambleTextProps) {
  const prefersReducedMotion = useSafeReducedMotion();
  const spanRef = useRef<HTMLSpanElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const hasPlayedInViewRef = useRef(false);
  const prevTextRef = useRef(text);
  const prevHoveredRef = useRef(false);

  // Null means render exact static `text` — zero SSR/hydration mismatch and zero sync setState on prop updates
  const [activeFrame, setActiveFrame] = useState<ScrambleFrame | null>(null);

  const stopAnimation = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const startDecode = useCallback(
    (targetText: string) => {
      stopAnimation();

      if (prefersReducedMotion || !targetText) {
        return;
      }

      const startTime = performance.now();
      const length = targetText.length;

      const step = (now: number) => {
        const elapsed = Math.max(0, now - startTime);
        const progress = Math.min(1, elapsed / duration);
        // Smooth ease-out so the final characters snap briskly into place
        const eased = 1 - Math.pow(1 - progress, 2);
        const lockedCount = Math.floor(eased * length);

        if (progress >= 1) {
          setActiveFrame(null);
          rafRef.current = null;
          return;
        }

        const poolLen = GLYPH_POOL.length;
        let next = '';
        for (let i = 0; i < length; i++) {
          const ch = targetText[i];
          if (
            i < lockedCount ||
            ch === ' ' ||
            ch === '·' ||
            ch === '—' ||
            ch === '&'
          ) {
            next += ch;
          } else {
            const rawIdx = Math.floor(
              elapsed * 0.08 + i * 7.3 + Math.random() * 5
            );
            const idx = ((rawIdx % poolLen) + poolLen) % poolLen;
            const glyph = GLYPH_POOL[idx] ?? 'X';
            next +=
              ch === ch.toLowerCase() && ch !== ch.toUpperCase()
                ? glyph.toLowerCase()
                : glyph;
          }
        }

        setActiveFrame({ source: targetText, value: next });
        rafRef.current = window.requestAnimationFrame(step);
      };

      rafRef.current = window.requestAnimationFrame(step);
    },
    [duration, prefersReducedMotion, stopAnimation]
  );

  // Cleanup active rAF on unmount
  useEffect(() => {
    return () => stopAnimation();
  }, [stopAnimation]);

  // Decode when `text` updates in 'change' mode
  useEffect(() => {
    if (prevTextRef.current !== text) {
      prevTextRef.current = text;
      if (trigger === 'change' && !prefersReducedMotion) {
        startDecode(text);
      } else {
        stopAnimation();
      }
    }
  }, [text, trigger, prefersReducedMotion, startDecode, stopAnimation]);

  // IntersectionObserver reveal for 'inView' and initial 'change'
  useEffect(() => {
    if (trigger !== 'inView' && trigger !== 'change') return;
    if (prefersReducedMotion || hasPlayedInViewRef.current) return;
    const node = spanRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && !hasPlayedInViewRef.current) {
            hasPlayedInViewRef.current = true;
            startDecode(text);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.25 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [trigger, text, prefersReducedMotion, startDecode]);

  // External hover delegation (for wrapping buttons)
  useEffect(() => {
    if (trigger !== 'hover' || hovered === undefined) return;
    if (hovered && !prevHoveredRef.current) {
      startDecode(text);
    }
    prevHoveredRef.current = hovered;
  }, [hovered, trigger, text, startDecode]);

  const handleMouseEnter = () => {
    if (trigger === 'hover' && hovered === undefined) {
      startDecode(text);
    }
  };

  const isScrambling =
    !prefersReducedMotion &&
    activeFrame !== null &&
    activeFrame.source === text;
  const displayText = isScrambling ? activeFrame.value : text;

  if (lockWidth) {
    return (
      <span
        ref={spanRef}
        onMouseEnter={handleMouseEnter}
        className={`relative inline-grid align-baseline ${className}`}
      >
        {/* Invisible static copy locks exact horizontal width to prevent button jitter */}
        <span className="col-start-1 row-start-1 invisible select-none">
          {text}
        </span>
        <span
          aria-hidden={isScrambling ? 'true' : undefined}
          className={`col-start-1 row-start-1 ${
            isScrambling ? 'font-mono tracking-tight' : ''
          }`}
        >
          {displayText}
        </span>
        {isScrambling && <span className="sr-only">{text}</span>}
      </span>
    );
  }

  return (
    <span
      ref={spanRef}
      onMouseEnter={handleMouseEnter}
      className={`${className} ${isScrambling ? 'font-mono tracking-tight' : ''}`}
      aria-label={isScrambling ? text : undefined}
    >
      {displayText}
    </span>
  );
}
