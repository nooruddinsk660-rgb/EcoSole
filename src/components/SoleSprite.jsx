import { motion } from 'framer-motion';
import { prefersReducedMotion } from '../utils/motionPrefs';

// Sole's body — a small leaf creature with simple expressive eyes.
// Mood ranges continuously with `health` (0 = wilting, 1 = thriving).
export default function SoleSprite({ health = 0.7, size = 64, talking = false }) {
  const droop = (1 - health) * 14; // how much the leaf "wilts" downward
  const tint = health > 0.6 ? '#A8D5A2' : health > 0.35 ? '#E8D34A' : '#C98A6E';
  const eyeShape = health > 0.45 ? 'open' : 'tired';
  const reducedMotion = prefersReducedMotion();

  const baseD = `M50 90 C 20 90, 8 ${64 + droop}, 14 ${40 + droop * 0.6} C 20 18, 40 8, 50 8 C 60 8, 80 18, 86 ${40 + droop * 0.6} C 92 ${64 + droop}, 80 90, 50 90 Z`;
  const breatheD = `M50 92 C 20 92, 8 ${66 + droop}, 14 ${42 + droop * 0.6} C 20 19, 40 9, 50 9 C 60 9, 80 19, 86 ${42 + droop * 0.6} C 92 ${66 + droop}, 80 92, 50 92 Z`;

  return (
    <motion.svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      aria-hidden="true"
      animate={reducedMotion ? {} : { rotate: [0, health > 0.4 ? 3 : -2, 0] }}
      transition={reducedMotion ? { duration: 0 } : { duration: 4, repeat: Infinity, ease: 'easeInOut' }}
      style={{ transformOrigin: '50px 90px' }}
    >
      {/* Leaf body */}
      <motion.path
        d={baseD}
        fill={tint}
        animate={reducedMotion ? {} : { d: [baseD, breatheD, baseD] }}
        transition={reducedMotion ? { duration: 0 } : { duration: 3, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* Center vein */}
      <path
        d={`M50 88 C 48 70, 48 40, 50 12`}
        stroke="#0F3D2E"
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
        opacity="0.35"
      />

      {/* Eyes */}
      {eyeShape === 'open' ? (
        <>
          <motion.circle
            cx="40"
            cy="42"
            r="4"
            fill="#0F3D2E"
            animate={{ scaleY: [1, 0.1, 1] }}
            transition={{ duration: 4, repeat: Infinity, repeatDelay: 2.5, ease: 'easeInOut' }}
            style={{ transformOrigin: '40px 42px' }}
          />
          <motion.circle
            cx="60"
            cy="42"
            r="4"
            fill="#0F3D2E"
            animate={{ scaleY: [1, 0.1, 1] }}
            transition={{ duration: 4, repeat: Infinity, repeatDelay: 2.5, ease: 'easeInOut' }}
            style={{ transformOrigin: '60px 42px' }}
          />
        </>
      ) : (
        <>
          <path d="M35 44 Q 40 40, 45 44" stroke="#0F3D2E" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          <path d="M55 44 Q 60 40, 65 44" stroke="#0F3D2E" strokeWidth="2.5" strokeLinecap="round" fill="none" />
        </>
      )}

      {/* Mouth */}
      {talking ? (
        <motion.ellipse
          cx="50"
          cy="56"
          rx="6"
          ry="3"
          fill="#0F3D2E"
          opacity="0.5"
          animate={{ ry: [2, 4, 2] }}
          transition={{ duration: 0.4, repeat: Infinity, ease: 'easeInOut' }}
        />
      ) : health > 0.45 ? (
        <path d="M42 56 Q 50 62, 58 56" stroke="#0F3D2E" strokeWidth="2.5" strokeLinecap="round" fill="none" opacity="0.5" />
      ) : (
        <path d="M42 60 Q 50 55, 58 60" stroke="#0F3D2E" strokeWidth="2.5" strokeLinecap="round" fill="none" opacity="0.5" />
      )}
    </motion.svg>
  );
}
