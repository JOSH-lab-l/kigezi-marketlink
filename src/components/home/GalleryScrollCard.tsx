'use client';

import { useRef } from 'react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';

interface GalleryScrollCardProps {
  children: React.ReactNode;
  index: number;
  className?: string;
}

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

// Distinct organic tilt/drift profiles per column so the 3-card row feels alive as you scroll
const COLUMN_PROFILES = [
  {
    rotateRange: [-3.2, 0, 1.8] as [number, number, number],
    yRange: [28, 0, -14] as [number, number, number],
    hoverRotate: -1.4,
  },
  {
    rotateRange: [2.0, 0, -1.6] as [number, number, number],
    yRange: [12, 0, -24] as [number, number, number],
    hoverRotate: 1.1,
  },
  {
    rotateRange: [3.4, 0, -2.2] as [number, number, number],
    yRange: [36, 0, -10] as [number, number, number],
    hoverRotate: 1.6,
  },
];

export function GalleryScrollCard({
  children,
  index,
  className = '',
}: GalleryScrollCardProps) {
  const slotRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const profile = COLUMN_PROFILES[index % COLUMN_PROFILES.length];

  const { scrollYProgress } = useScroll({
    target: slotRef,
    offset: ['start end', 'end start'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 115,
    damping: 26,
    mass: 0.45,
  });

  const rotate = useTransform(smoothProgress, [0, 0.48, 1], profile.rotateRange);
  const y = useTransform(smoothProgress, [0, 0.48, 1], profile.yRange);

  if (prefersReduced) {
    return <div className={`h-full ${className}`}>{children}</div>;
  }

  return (
    <div ref={slotRef} className={`relative h-full will-change-transform ${className}`}>
      <motion.div
        style={{ rotate, y, transformOrigin: '50% 55%' }}
        className="h-full"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 18 }}
          whileInView={{ opacity: 1, scale: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{
            duration: 0.62,
            delay: (index % 3) * 0.09,
            ease: EASE_OUT_EXPO,
          }}
          whileHover={{
            y: -10,
            scale: 1.022,
            rotate: profile.hoverRotate,
            transition: { type: 'spring', stiffness: 320, damping: 22, mass: 0.6 },
          }}
          whileTap={{
            scale: 0.99,
            transition: { type: 'spring', stiffness: 450, damping: 30 },
          }}
          className="relative h-full transition-shadow duration-300 ease-out hover:z-20 hover:shadow-[0_24px_48px_-12px_rgba(23,23,23,0.18)]"
        >
          {children}
        </motion.div>
      </motion.div>
    </div>
  );
}
