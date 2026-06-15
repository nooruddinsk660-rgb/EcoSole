import { useState } from 'react';
import { motion } from 'framer-motion';
import Logo from './Logo';
import { prefersReducedMotion } from '../utils/motionPrefs';
import './Onboarding.css';

// Reuses the same anatomical sole silhouette and leaf-vein system as
// FootprintMap, rendered large on a dark hero panel for the onboarding
// screen — recognizable foot shape, glowing veins, soft sprout accents.
const SOLE_PATH =
  'M 40.00 24.00 C 34.33 24.67, 28.33 25.33, 24.00 28.00 C 19.67 30.67, 16.00 35.33, 14.00 40.00 ' +
  'C 12.00 44.67, 12.17 51.00, 12.00 56.00 C 11.83 61.00, 11.67 65.00, 13.00 70.00 ' +
  'C 14.33 75.00, 19.17 80.33, 20.00 86.00 C 20.83 91.67, 18.00 97.67, 18.00 104.00 ' +
  'C 18.00 110.33, 17.67 117.67, 20.00 124.00 C 22.33 130.33, 27.00 138.00, 32.00 142.00 ' +
  'C 37.00 146.00, 44.00 148.33, 50.00 148.00 C 56.00 147.67, 63.67 144.33, 68.00 140.00 ' +
  'C 72.33 135.67, 75.00 128.33, 76.00 122.00 C 77.00 115.67, 73.33 108.33, 74.00 102.00 ' +
  'C 74.67 95.67, 78.00 90.33, 80.00 84.00 C 82.00 77.67, 85.33 70.33, 86.00 64.00 ' +
  'C 86.67 57.67, 86.00 51.33, 84.00 46.00 C 82.00 40.67, 78.33 35.67, 74.00 32.00 ' +
  'C 69.67 28.33, 63.67 25.33, 58.00 24.00 C 52.33 22.67, 45.67 23.33, 40.00 24.00 Z';

const TOES = [
  { cx: 24, cy: 22, rx: 7, ry: 9 },
  { cx: 38, cy: 14, rx: 6.5, ry: 9 },
  { cx: 52, cy: 10, rx: 6.5, ry: 9.5 },
  { cx: 66, cy: 12, rx: 6, ry: 8.5 },
  { cx: 78, cy: 18, rx: 5.5, ry: 8 },
];

const VEINS = [
  { d: 'M50 25 C 48 50, 46 100, 50 144', width: 2 },
  { d: 'M50 40 C 38 46, 28 54, 22 64', width: 1.4 },
  { d: 'M50 40 C 62 46, 74 54, 80 64', width: 1.4 },
  { d: 'M48 80 C 36 88, 26 98, 24 112', width: 1.4 },
  { d: 'M50 80 C 62 88, 70 98, 70 112', width: 1.4 },
];

const SPROUTS = [
  { x: 46, y: 36, rot: -25 },
  { x: 30, y: 60, rot: 30 },
  { x: 62, y: 92, rot: -15 },
  { x: 40, y: 120, rot: 18 },
  { x: 70, y: 56, rot: -35 },
];

export default function Onboarding({ onComplete }) {
  const [name, setName] = useState('');
  const [goal, setGoal] = useState(5.0);

  const handleSubmit = (e) => {
    e.preventDefault();
    onComplete({ name: name.trim() || 'there', goalDaily: goal, onboarded: true });
  };

  return (
    <div className="onboarding">
      <div className="onboarding__panel">
        <Logo size={48} />
        <h1 className="onboarding__headline">
          Every step leaves <span>a trace</span>.
        </h1>
        <p className="onboarding__sub">
          EcoSole turns your daily transport, energy, food, and waste choices into a
          clear footprint — and a guide named Sole helps you shrink it, one habit at a
          time.
        </p>

        <form className="onboarding__form" onSubmit={handleSubmit}>
          <label>
            <span>Your name</span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Noor"
              autoFocus
            />
          </label>

          <label>
            <span>Daily CO₂e goal (kg)</span>
            <input
              type="number"
              min="1"
              step="0.5"
              value={goal}
              onChange={(e) => setGoal(parseFloat(e.target.value) || 0)}
            />
            <small>India's per-person average is about 5.2 kg/day. Start near there and lower it over time.</small>
          </label>

          <button type="submit" className="btn btn--primary onboarding__submit">
            Start tracking
          </button>
        </form>
      </div>

      <div className="onboarding__visual" aria-hidden="true">
        <FootprintGraphic />
      </div>
    </div>
  );
}

function FootprintGraphic() {
  const reducedMotion = prefersReducedMotion();

  return (
    <svg viewBox="0 0 100 165" className="onboarding__svg">
      {/* Toes */}
      <g aria-hidden="true">
        {TOES.map((t, i) => (
          <ellipse key={i} cx={t.cx} cy={t.cy} rx={t.rx} ry={t.ry} fill="#3F6B52" />
        ))}
      </g>

      {/* Sole body */}
      <motion.path
        d={SOLE_PATH}
        fill="#4F7C61"
        opacity="0.95"
        animate={reducedMotion ? {} : { scale: [1, 1.012, 1] }}
        transition={reducedMotion ? { duration: 0 } : { duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        style={{ transformOrigin: '50px 85px' }}
      />

      {/* Glowing leaf veins */}
      <g>
        {VEINS.map((v, i) => (
          <motion.path
            key={i}
            d={v.d}
            fill="none"
            stroke="var(--leaf-yellow)"
            strokeLinecap="round"
            strokeWidth={v.width}
            animate={reducedMotion ? { opacity: 0.7 } : { opacity: [0.45, 0.85, 0.45] }}
            transition={
              reducedMotion
                ? { duration: 0 }
                : { duration: 4 + i * 0.4, repeat: Infinity, ease: 'easeInOut', delay: i * 0.3 }
            }
          />
        ))}
      </g>

      {/* Sprouts */}
      <g>
        {SPROUTS.map((s, i) => (
          <motion.path
            key={i}
            d={`M${s.x} ${s.y} q ${s.rot > 0 ? 6 : -6} -6 ${s.rot > 0 ? 10 : -10} 0 q -2 6 -10 0 Z`}
            fill="var(--sage-light)"
            opacity="0.85"
            animate={reducedMotion ? {} : { rotate: [0, s.rot > 0 ? 6 : -6, 0] }}
            transition={reducedMotion ? { duration: 0 } : { duration: 3, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: `${s.x}px ${s.y}px` }}
          />
        ))}
      </g>
    </svg>
  );
}