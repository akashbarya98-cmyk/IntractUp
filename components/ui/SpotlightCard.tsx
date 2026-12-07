'use client';

import React from 'react';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
} from 'motion/react';
import { useSafeReducedMotion } from '@/hooks/use-safe-reduced-motion';

interface SpotlightCardProps {
  children: React.ReactNode;
  className?: string;
  spotlightColor?: string;
  borderColor?: string;
  radius?: number;
  borderRadius?: number;
}

export function SpotlightCard({
  children,
  className = '',
  spotlightColor = 'rgba(124, 58, 237, 0.14)',
  borderColor = 'rgba(124, 58, 237, 0.75)',
  radius = 400,
  borderRadius = 260,
}: SpotlightCardProps) {
  const prefersReducedMotion = useSafeReducedMotion();
  const rawX = useMotionValue(-999);
  const rawY = useMotionValue(-999);

  // Subtle magnetic inertia as the spotlight tracks the cursor
  const springX = useSpring(rawX, { stiffness: 320, damping: 30, mass: 0.4 });
  const springY = useSpring(rawY, { stiffness: 320, damping: 30, mass: 0.4 });

  const x = prefersReducedMotion ? rawX : springX;
  const y = prefersReducedMotion ? rawY : springY;

  const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    rawX.set(event.clientX - rect.left);
    rawY.set(event.clientY - rect.top);
  };

  const spotlightBackground = useMotionTemplate`radial-gradient(${radius}px circle at ${x}px ${y}px, ${spotlightColor}, transparent 75%)`;
  const borderBackground = useMotionTemplate`radial-gradient(${borderRadius}px circle at ${x}px ${y}px, ${borderColor}, transparent 72%)`;

  return (
    <div
      onMouseMove={handleMouseMove}
      className={`surface-elevated group relative overflow-hidden ${className}`}
    >
      {/* Magnetic cursor-tracking radial spotlight border glow (1px masked outer ring) */}
      <motion.div
        aria-hidden="true"
        style={{
          background: borderBackground,
          padding: '1px',
          WebkitMask:
            'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
          WebkitMaskComposite: 'xor',
          maskComposite: 'exclude',
        }}
        className="pointer-events-none absolute inset-0 z-30 rounded-[inherit] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
      />

      {/* Soft interior radial surface sheen */}
      <motion.div
        aria-hidden="true"
        style={{ background: spotlightBackground }}
        className="pointer-events-none absolute inset-0 z-10 rounded-[inherit] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
      />

      {children}
    </div>
  );
}
