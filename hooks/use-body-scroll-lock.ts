'use client';

import { useEffect } from 'react';

let activeLockCount = 0;
let savedOverflow: string | null = null;

/**
 * Reference-counted body scroll lock for modals and drawers.
 * Safely handles rapid transitions between overlays without leaving
 * document.body.style.overflow stuck on 'hidden'.
 */
export function useBodyScrollLock(locked = true) {
  useEffect(() => {
    if (!locked || typeof document === 'undefined') return;

    if (activeLockCount === 0) {
      savedOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
    }
    activeLockCount += 1;

    return () => {
      activeLockCount = Math.max(0, activeLockCount - 1);
      if (activeLockCount === 0) {
        document.body.style.overflow = savedOverflow ?? '';
        savedOverflow = null;
      }
    };
  }, [locked]);
}
