'use client';

import type React from 'react';
import { useCallback, useEffect, useRef } from 'react';

export interface SpecularGlassHandlers<T extends HTMLElement = HTMLDivElement> {
  onPointerMove: (event: React.PointerEvent<T>) => void;
  onPointerEnter: (event: React.PointerEvent<T>) => void;
  onPointerLeave: (event: React.PointerEvent<T>) => void;
}

/**
 * Zero-re-render pointer coordinate tracker for Glassmorphism 2.0 dynamic specular refraction.
 * Writes --mouse-x, --mouse-y, and --glass-active directly onto the target element via rAF.
 */
export function useSpecularGlass<
  T extends HTMLElement = HTMLDivElement
>(): SpecularGlassHandlers<T> {
  const rafRef = useRef<number | null>(null);
  const pendingRef = useRef<{ el: T; x: number; y: number } | null>(null);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const scheduleUpdate = useCallback((el: T, clientX: number, clientY: number) => {
    const rect = el.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    pendingRef.current = { el, x, y };

    if (rafRef.current === null) {
      rafRef.current = window.requestAnimationFrame(() => {
        rafRef.current = null;
        const next = pendingRef.current;
        if (!next) return;
        next.el.style.setProperty('--mouse-x', `${next.x.toFixed(1)}px`);
        next.el.style.setProperty('--mouse-y', `${next.y.toFixed(1)}px`);
        next.el.style.setProperty('--glass-active', '1');
      });
    }
  }, []);

  const onPointerMove = useCallback(
    (event: React.PointerEvent<T>) => {
      if (event.pointerType === 'touch') return;
      scheduleUpdate(event.currentTarget, event.clientX, event.clientY);
    },
    [scheduleUpdate]
  );

  const onPointerEnter = useCallback(
    (event: React.PointerEvent<T>) => {
      if (event.pointerType === 'touch') return;
      scheduleUpdate(event.currentTarget, event.clientX, event.clientY);
    },
    [scheduleUpdate]
  );

  const onPointerLeave = useCallback((event: React.PointerEvent<T>) => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    pendingRef.current = null;
    event.currentTarget.style.setProperty('--glass-active', '0');
  }, []);

  return { onPointerMove, onPointerEnter, onPointerLeave };
}
