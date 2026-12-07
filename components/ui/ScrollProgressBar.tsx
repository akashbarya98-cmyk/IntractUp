'use client';

import React from 'react';
import { motion, useScroll, useSpring } from 'motion/react';
import { useSafeReducedMotion } from '@/hooks/use-safe-reduced-motion';
import { useSpatialExperience } from '@/components/SpatialExperienceProvider';
import { NEURAL_INTENTS } from '@/lib/neural-intent-data';

interface ScrollProgressBarProps {
  variant?: 'community' | 'immersion';
}

export function ScrollProgressBar({
  variant = 'community',
}: ScrollProgressBarProps) {
  const { scrollYProgress } = useScroll();
  const prefersReducedMotion = useSafeReducedMotion();
  const { neuralIntent } = useSpatialExperience();

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 260,
    damping: 32,
    restDelta: 0.001,
  });

  const scaleX = prefersReducedMotion ? scrollYProgress : smoothProgress;
  const effectiveIntent = variant === 'immersion' ? 'dean' : neuralIntent;
  const barClass = NEURAL_INTENTS[effectiveIntent].progressBarClass;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-[95] h-[2px] bg-transparent"
    >
      <motion.div
        style={{ scaleX, transformOrigin: '0% 50%' }}
        className={`h-full w-full transition-colors duration-300 ${barClass}`}
      />
    </div>
  );
}
