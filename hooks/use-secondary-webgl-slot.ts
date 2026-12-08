'use client';

import { useEffect, useState, type RefObject } from 'react';

/**
 * Coordinates all secondary (non-background) WebGL canvases across the app so
 * that at most ONE secondary WebGL context is mounted at any moment. Combined
 * with the single persistent background stage, the application strictly stays
 * at or below 2 concurrent WebGL contexts.
 */
interface SlotRecord {
  visibleAt: number;
  visible: boolean;
  ratio: number;
}

const slotRecords = new Map<string, SlotRecord>();
const subscribers = new Set<() => void>();
let currentActiveSlotId: string | null = null;

function recomputeActiveSlot() {
  let winner: string | null = null;
  let bestScore = -1;

  for (const [id, rec] of slotRecords.entries()) {
    if (!rec.visible) continue;
    // Prefer the most recently entered visible slot, breaking ties by ratio.
    const score = rec.visibleAt + rec.ratio * 10;
    if (score > bestScore) {
      bestScore = score;
      winner = id;
    }
  }

  if (winner !== currentActiveSlotId) {
    currentActiveSlotId = winner;
    for (const notify of subscribers) {
      notify();
    }
  }
}

export function useSecondaryWebGLSlot(
  slotId: string,
  containerRef: RefObject<HTMLElement | null>,
  enabled = true
): boolean {
  const [isActive, setIsActive] = useState(false);

  useEffect(() => {
    const sync = () => {
      setIsActive(enabled && currentActiveSlotId === slotId);
    };

    subscribers.add(sync);

    if (!enabled) {
      slotRecords.delete(slotId);
      recomputeActiveSlot();
      sync();
      return () => {
        subscribers.delete(sync);
      };
    }

    const node = containerRef.current;
    if (!node) {
      return () => {
        subscribers.delete(sync);
        slotRecords.delete(slotId);
        recomputeActiveSlot();
      };
    }

    // Fallback when IntersectionObserver is unavailable
    if (typeof IntersectionObserver === 'undefined') {
      slotRecords.set(slotId, {
        visible: true,
        visibleAt: performance.now(),
        ratio: 1,
      });
      recomputeActiveSlot();
      sync();
      return () => {
        subscribers.delete(sync);
        slotRecords.delete(slotId);
        recomputeActiveSlot();
      };
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1];
        if (!entry) return;
        const isIntersecting = entry.isIntersecting && entry.intersectionRatio > 0;
        const prev = slotRecords.get(slotId);

        if (isIntersecting) {
          slotRecords.set(slotId, {
            visible: true,
            visibleAt: prev?.visible ? prev.visibleAt : performance.now(),
            ratio: entry.intersectionRatio,
          });
        } else {
          slotRecords.set(slotId, {
            visible: false,
            visibleAt: 0,
            ratio: 0,
          });
        }
        recomputeActiveSlot();
      },
      {
        rootMargin: '120px 0px',
        threshold: [0, 0.01, 0.15],
      }
    );

    observer.observe(node);
    sync();

    return () => {
      observer.disconnect();
      subscribers.delete(sync);
      slotRecords.delete(slotId);
      recomputeActiveSlot();
    };
  }, [slotId, containerRef, enabled]);

  return enabled && isActive;
}
