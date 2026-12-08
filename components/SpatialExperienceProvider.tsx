'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import {
  playGlassyClick,
  playPortalSweep as synthesizePortalSweep,
  playRankUpChord,
  unlockSpatialAudio,
} from '@/lib/spatial-audio';
import type { NeuralIntentId } from '@/lib/neural-intent-data';

export type Quality3DMode = 'ultra' | 'lite';

interface SpatialExperienceContextValue {
  audioEnabled: boolean;
  toggleAudio: () => void;
  setAudioEnabled: (enabled: boolean) => void;
  playClick: () => void;
  playRankUp: () => void;
  playPortalSweep: (direction?: 'immersion' | 'community') => void;
  quality3D: Quality3DMode;
  isAutoLite: boolean;
  setQuality3D: (mode: Quality3DMode) => void;
  toggleQuality3D: () => void;
  neuralIntent: NeuralIntentId;
  setNeuralIntent: (intent: NeuralIntentId) => void;
  warpPulseId: number;
  triggerWarpPulse: () => void;
  xrayMode: boolean;
  setXrayMode: (enabled: boolean) => void;
  toggleXrayMode: () => void;
}

const NOOP = () => {};

const DEFAULT_CONTEXT: SpatialExperienceContextValue = {
  audioEnabled: false,
  toggleAudio: NOOP,
  setAudioEnabled: NOOP,
  playClick: NOOP,
  playRankUp: NOOP,
  playPortalSweep: NOOP,
  quality3D: 'ultra',
  isAutoLite: false,
  setQuality3D: NOOP,
  toggleQuality3D: NOOP,
  neuralIntent: 'builder',
  setNeuralIntent: NOOP,
  warpPulseId: 0,
  triggerWarpPulse: NOOP,
  xrayMode: false,
  setXrayMode: NOOP,
  toggleXrayMode: NOOP,
};

const SpatialExperienceContext =
  createContext<SpatialExperienceContextValue>(DEFAULT_CONTEXT);

function detectAutoQuality3D(): Quality3DMode {
  if (typeof window === 'undefined') return 'ultra';
  const isCompactScreen = window.innerWidth < 768;
  const cores =
    typeof navigator !== 'undefined' &&
    typeof navigator.hardwareConcurrency === 'number'
      ? navigator.hardwareConcurrency
      : 8;
  const isLowCoreDevice = cores > 0 && cores <= 4;
  const prefersReduced =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  return isCompactScreen || isLowCoreDevice || prefersReduced ? 'lite' : 'ultra';
}

function subscribeAutoQualityEnv(onStoreChange: () => void): () => void {
  if (typeof window === 'undefined') return NOOP;
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  window.addEventListener('resize', onStoreChange, { passive: true });
  mq.addEventListener('change', onStoreChange);
  return () => {
    window.removeEventListener('resize', onStoreChange);
    mq.removeEventListener('change', onStoreChange);
  };
}

const QUALITY_STORAGE_KEY = 'interactup-quality-3d';
const QUALITY_CHANGE_EVENT = 'interactup-quality-change';

function readStoredQuality3D(): Quality3DMode | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(QUALITY_STORAGE_KEY);
    if (raw === 'ultra' || raw === 'lite') return raw;
  } catch {
    // Ignore storage access errors (private mode / iframe sandbox)
  }
  return null;
}

function writeStoredQuality3D(mode: Quality3DMode) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(QUALITY_STORAGE_KEY, mode);
  } catch {
    // Ignore storage access errors
  }
  window.dispatchEvent(new Event(QUALITY_CHANGE_EVENT));
}

function subscribeStoredQuality3D(onStoreChange: () => void): () => void {
  if (typeof window === 'undefined') return NOOP;
  const onStorage = (e: StorageEvent) => {
    if (e.key === QUALITY_STORAGE_KEY) onStoreChange();
  };
  window.addEventListener(QUALITY_CHANGE_EVENT, onStoreChange);
  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener(QUALITY_CHANGE_EVENT, onStoreChange);
    window.removeEventListener('storage', onStorage);
  };
}

function getServerStoredQuality(): Quality3DMode | null {
  return null;
}

function getServerAutoQuality(): Quality3DMode {
  return 'ultra';
}

export function SpatialExperienceProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  // Strictly opt-in: default OFF; AudioContext is never created until user explicitly enables it
  const [audioEnabled, setAudioEnabledState] = useState(false);
  const audioEnabledRef = useRef(false);

  // Neural Intent OS persona state (default 'builder' preserves signature violet/indigo baseline)
  const [neuralIntent, setNeuralIntentState] =
    useState<NeuralIntentId>('builder');
  const [warpPulseId, setWarpPulseId] = useState(0);

  // Holographic Blueprint / X-Ray Vision engineering mode (default OFF)
  const [xrayMode, setXrayModeState] = useState(false);

  // Automatic FPS guardrail: defaults to 'lite' on mobile (<768px) or low-core (<=4 cores) devices
  const autoQuality = useSyncExternalStore(
    subscribeAutoQualityEnv,
    detectAutoQuality3D,
    getServerAutoQuality
  );
  const manualQualityOverride = useSyncExternalStore(
    subscribeStoredQuality3D,
    readStoredQuality3D,
    getServerStoredQuality
  );

  const quality3D: Quality3DMode = manualQualityOverride ?? autoQuality;
  const isAutoLite = manualQualityOverride === null && autoQuality === 'lite';

  const setAudioEnabled = useCallback((next: boolean) => {
    if (next) {
      const unlocked = unlockSpatialAudio();
      audioEnabledRef.current = unlocked;
      setAudioEnabledState(unlocked);
      if (unlocked) {
        playGlassyClick();
      }
    } else {
      audioEnabledRef.current = false;
      setAudioEnabledState(false);
    }
  }, []);

  const toggleAudio = useCallback(() => {
    setAudioEnabled(!audioEnabledRef.current);
  }, [setAudioEnabled]);

  const playClick = useCallback(() => {
    if (!audioEnabledRef.current) return;
    playGlassyClick();
  }, []);

  const playRankUp = useCallback(() => {
    if (!audioEnabledRef.current) return;
    playRankUpChord();
  }, []);

  const playPortalSweep = useCallback(
    (direction: 'immersion' | 'community' = 'immersion') => {
      if (!audioEnabledRef.current) return;
      synthesizePortalSweep(direction);
    },
    []
  );

  const setQuality3D = useCallback((mode: Quality3DMode) => {
    writeStoredQuality3D(mode);
    if (audioEnabledRef.current) {
      playGlassyClick();
    }
  }, []);

  const toggleQuality3D = useCallback(() => {
    const current = readStoredQuality3D() ?? detectAutoQuality3D();
    writeStoredQuality3D(current === 'ultra' ? 'lite' : 'ultra');
    if (audioEnabledRef.current) {
      playGlassyClick();
    }
  }, []);

  const setNeuralIntent = useCallback((intent: NeuralIntentId) => {
    setNeuralIntentState(intent);
  }, []);

  const triggerWarpPulse = useCallback(() => {
    setWarpPulseId((prev) => prev + 1);
  }, []);

  const setXrayMode = useCallback((enabled: boolean) => {
    setXrayModeState(enabled);
    if (audioEnabledRef.current) {
      playGlassyClick();
    }
  }, []);

  const toggleXrayMode = useCallback(() => {
    setXrayModeState((prev) => !prev);
    if (audioEnabledRef.current) {
      playGlassyClick();
    }
  }, []);

  // Sync root blueprint CSS hook cleanly
  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.documentElement.classList.toggle('xray-blueprint', xrayMode);
    return () => {
      document.documentElement.classList.remove('xray-blueprint');
    };
  }, [xrayMode]);

  // Global Shift + X keyboard shortcut (ignored inside text inputs/contentEditable)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        !e.shiftKey ||
        e.metaKey ||
        e.ctrlKey ||
        e.altKey ||
        e.key.toLowerCase() !== 'x'
      ) {
        return;
      }
      const target = e.target as HTMLElement | null;
      if (target) {
        const tag = target.tagName;
        if (
          tag === 'INPUT' ||
          tag === 'TEXTAREA' ||
          tag === 'SELECT' ||
          target.isContentEditable
        ) {
          return;
        }
      }
      e.preventDefault();
      setXrayModeState((prev) => !prev);
      if (audioEnabledRef.current) {
        playGlassyClick();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const value = useMemo<SpatialExperienceContextValue>(
    () => ({
      audioEnabled,
      toggleAudio,
      setAudioEnabled,
      playClick,
      playRankUp,
      playPortalSweep,
      quality3D,
      isAutoLite,
      setQuality3D,
      toggleQuality3D,
      neuralIntent,
      setNeuralIntent,
      warpPulseId,
      triggerWarpPulse,
      xrayMode,
      setXrayMode,
      toggleXrayMode,
    }),
    [
      audioEnabled,
      toggleAudio,
      setAudioEnabled,
      playClick,
      playRankUp,
      playPortalSweep,
      quality3D,
      isAutoLite,
      setQuality3D,
      toggleQuality3D,
      neuralIntent,
      setNeuralIntent,
      warpPulseId,
      triggerWarpPulse,
      xrayMode,
      setXrayMode,
      toggleXrayMode,
    ]
  );

  return (
    <SpatialExperienceContext.Provider value={value}>
      {children}
    </SpatialExperienceContext.Provider>
  );
}

export function useSpatialExperience(): SpatialExperienceContextValue {
  return useContext(SpatialExperienceContext);
}
