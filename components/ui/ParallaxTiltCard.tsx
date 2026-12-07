'use client';

import React, { useState } from 'react';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
  useTransform,
} from 'motion/react';
import { useSafeReducedMotion } from '@/hooks/use-safe-reduced-motion';

interface ParallaxTiltCardProps {
  children: React.ReactNode;
  className?: string;
  spotlightColor?: string;
  borderColor?: string;
  glareVariant?: 'violet' | 'cyan' | 'indigo' | 'amber';
  maxTilt?: number;
}

const GLARE_ACCENTS = {
  violet: {
    primary: 'rgba(167, 139, 250, 0.22)',
    secondary: 'rgba(6, 182, 212, 0.14)',
  },
  cyan: {
    primary: 'rgba(34, 211, 238, 0.22)',
    secondary: 'rgba(124, 58, 237, 0.14)',
  },
  indigo: {
    primary: 'rgba(129, 140, 248, 0.22)',
    secondary: 'rgba(34, 211, 238, 0.14)',
  },
  amber: {
    primary: 'rgba(251, 191, 36, 0.22)',
    secondary: 'rgba(129, 140, 248, 0.14)',
  },
};

function canHoverFinePointer(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(hover: hover) and (pointer: fine)').matches
  );
}

/**
 * True 3D Parallax Depth Card (perspective 1000px + transform-style: preserve-3d).
 * Tilts smoothly toward the cursor on desktop fine-pointer devices while projecting
 * child layers with .depth-z-20 / .depth-z-28 / .depth-z-36 / .depth-z-44 into 3D depth.
 */
export function ParallaxTiltCard({
  children,
  className = '',
  spotlightColor = 'rgba(124, 58, 237, 0.14)',
  borderColor = 'rgba(124, 58, 237, 0.78)',
  glareVariant = 'violet',
  maxTilt = 7.5,
}: ParallaxTiltCardProps) {
  const prefersReducedMotion = useSafeReducedMotion();
  const [hovered, setHovered] = useState(false);

  const normX = useMotionValue(0);
  const normY = useMotionValue(0);
  const pxX = useMotionValue(-999);
  const pxY = useMotionValue(-999);

  const smoothNormX = useSpring(normX, { stiffness: 240, damping: 24, mass: 0.5 });
  const smoothNormY = useSpring(normY, { stiffness: 240, damping: 24, mass: 0.5 });
  const smoothPxX = useSpring(pxX, { stiffness: 300, damping: 28, mass: 0.4 });
  const smoothPxY = useSpring(pxY, { stiffness: 300, damping: 28, mass: 0.4 });

  const rotateX = useTransform(smoothNormY, [-0.5, 0.5], [maxTilt, -maxTilt]);
  const rotateY = useTransform(smoothNormX, [-0.5, 0.5], [-maxTilt, maxTilt]);
  const glareX = useTransform(smoothNormX, [-0.5, 0.5], [12, 88]);
  const glareY = useTransform(smoothNormY, [-0.5, 0.5], [12, 88]);
  const glareAngle = useTransform(smoothNormX, [-0.5, 0.5], [108, 142]);
  const glareStop = useTransform(smoothNormX, [-0.5, 0.5], [18, 76]);

  const accent = GLARE_ACCENTS[glareVariant];

  const borderGlow = useMotionTemplate`radial-gradient(280px circle at ${smoothPxX}px ${smoothPxY}px, ${borderColor}, transparent 72%)`;
  const surfaceSpotlight = useMotionTemplate`radial-gradient(420px circle at ${smoothPxX}px ${smoothPxY}px, ${spotlightColor}, transparent 76%)`;
  const metallicGlare = useMotionTemplate`radial-gradient(320px circle at ${glareX}% ${glareY}%, rgba(255,255,255,0.22), ${accent.primary} 34%, ${accent.secondary} 62%, transparent 80%)`;
  const holoBand = useMotionTemplate`linear-gradient(${glareAngle}deg, transparent ${glareStop}%, rgba(255,255,255,0.12) calc(${glareStop}% + 9%), ${accent.primary} calc(${glareStop}% + 15%), transparent calc(${glareStop}% + 28%))`;

  const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || !canHoverFinePointer()) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const localX = event.clientX - rect.left;
    const localY = event.clientY - rect.top;
    pxX.set(localX);
    pxY.set(localY);
    normX.set(localX / Math.max(rect.width, 1) - 0.5);
    normY.set(localY / Math.max(rect.height, 1) - 0.5);
  };

  const handleMouseEnter = () => {
    if (prefersReducedMotion || !canHoverFinePointer()) return;
    setHovered(true);
  };

  const handleReset = () => {
    setHovered(false);
    normX.set(0);
    normY.set(0);
  };

  return (
    <div className="h-full [perspective:1000px]">
      <motion.div
        onMouseMove={handleMouseMove}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleReset}
        onTouchStart={handleReset}
        style={
          prefersReducedMotion
            ? undefined
            : {
                rotateX,
                rotateY,
                transformStyle: 'preserve-3d',
              }
        }
        className={`surface-glass-bevel preserve-3d group relative h-full will-change-transform ${className}`}
      >
        {/* Clipped visual surface layer for border glow, spotlight & metallic holographic glare */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]"
        >
          {/* Magnetic 1px cursor-tracking border spotlight */}
          <motion.div
            style={{
              background: borderGlow,
              padding: '1px',
              WebkitMask:
                'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
              WebkitMaskComposite: 'xor',
              maskComposite: 'exclude',
            }}
            animate={{ opacity: hovered ? 1 : 0 }}
            transition={{ duration: 0.25 }}
            className="absolute inset-0 z-30 rounded-[inherit]"
          />

          {/* Interior ambient cursor spotlight */}
          <motion.div
            style={{ background: surfaceSpotlight }}
            animate={{ opacity: hovered ? 1 : 0 }}
            transition={{ duration: 0.25 }}
            className="absolute inset-0 z-10 rounded-[inherit]"
          />

          {/* Dynamic cursor-tracking metallic/holographic light-glare */}
          <motion.div
            style={{ background: metallicGlare }}
            animate={{ opacity: hovered ? 0.95 : 0 }}
            transition={{ duration: 0.25 }}
            className="absolute inset-0 z-20 rounded-[inherit] mix-blend-soft-light dark:mix-blend-screen"
          />

          <motion.div
            style={{ background: holoBand }}
            animate={{ opacity: hovered ? 0.8 : 0 }}
            transition={{ duration: 0.28 }}
            className="absolute inset-0 z-20 rounded-[inherit]"
          />
        </div>

        {children}
      </motion.div>
    </div>
  );
}
