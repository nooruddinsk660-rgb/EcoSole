import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { prefersReducedMotion } from '../utils/motionPrefs';
import './FootprintMap.css';

// Anatomical sole outline, traced as landmark points around a real
// footprint silhouette (toes at top, heel at bottom). viewBox 0 0 100 165.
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

// Toe positions: big toe (medial/left) plus four smaller toes
const TOES = [
  { cx: 24, cy: 22, rx: 7, ry: 9 },
  { cx: 38, cy: 14, rx: 6.5, ry: 9 },
  { cx: 52, cy: 10, rx: 6.5, ry: 9.5 },
  { cx: 66, cy: 12, rx: 6, ry: 8.5 },
  { cx: 78, cy: 18, rx: 5.5, ry: 8 },
];

// Each zone is a full-bleed rect, clipped to SOLE_PATH so the four
// regions tile the silhouette with no gaps — matching the "What Your
// Carbon Footprint Is Made Up Of" reference layout (ball split into
// energy/transport, arch = food, heel = waste).
const ZONES = [
  {
    id: 'energy',
    label: 'Energy',
    description: 'Electricity, gas & home power',
    rect: 'M0 0 H49 V69 H0 Z',
  },
  {
    id: 'transport',
    label: 'Transport',
    description: 'Car, bus, train & flight emissions',
    rect: 'M49 0 H100 V69 H49 Z',
  },
  {
    id: 'food',
    label: 'Food',
    description: 'Meals & diet choices',
    rect: 'M0 69 H100 V108 H0 Z',
  },
  {
    id: 'waste',
    label: 'Waste',
    description: 'Landfill, recycling & compost',
    rect: 'M0 108 H100 V165 H0 Z',
  },
];

// Vein lines follow the foot's natural anatomy: a central spine from
// toes to heel, plus branches into the ball and arch.
const VEINS = [
  { d: 'M50 24 C 48 40, 46 100, 50 144', width: 2 },
  { d: 'M50 40 C 38 46, 28 54, 22 64', width: 1.4 },
  { d: 'M50 40 C 62 46, 74 54, 80 64', width: 1.4 },
  { d: 'M48 80 C 36 88, 26 98, 24 112', width: 1.4 },
  { d: 'M50 80 C 62 88, 70 98, 70 112', width: 1.4 },
];

// Sprouts grow from vein points when the footprint is healthy
const SPROUT_POINTS = [
  { x: 46, y: 36, rot: -25 },
  { x: 30, y: 60, rot: 30 },
  { x: 62, y: 92, rot: -15 },
  { x: 40, y: 120, rot: 18 },
  { x: 70, y: 56, rot: -35 },
];

// Hairline cracks spread across the surface when strained
const CRACK_PATHS = [
  'M44 30 L 40 46 L 48 58',
  'M64 50 L 56 64 L 62 78',
  'M28 88 L 38 100 L 32 116',
  'M58 126 L 50 136 L 60 146',
];

export default function FootprintMap({ activeSection, onSelect, breakdownPct = {}, health = 0.7, logCount = 0 }) {
  const [hovered, setHovered] = useState(null);
  const [ripples, setRipples] = useState([]);
  const prevLogCount = useRef(logCount);

  useEffect(() => {
    if (logCount > prevLogCount.current) {
      const id = Date.now();
      setRipples((r) => [...r, { id }]);
      const timer = setTimeout(() => {
        setRipples((r) => r.filter((rp) => rp.id !== id));
      }, 1400);
      prevLogCount.current = logCount;
      return () => clearTimeout(timer);
    }
    prevLogCount.current = logCount;
  }, [logCount]);

  const palette = healthToPalette(health);
  const veinColor = health > 0.4 ? 'rgba(232, 211, 74, 0.55)' : 'rgba(247, 245, 238, 0.3)';
  const showSprouts = health > 0.6;
  const showCracks = health < 0.35;
  const showSmog = health < 0.25;
  const reducedMotion = prefersReducedMotion();

  const breatheAnim = reducedMotion ? {} : { scale: [1, 1.012, 1] };
  const breatheTransition = reducedMotion
    ? { duration: 0 }
    : { duration: 6, repeat: Infinity, ease: 'easeInOut' };

  return (
    <div className="footmap">
      <div className="footmap__stage">
        <svg
          viewBox="0 0 100 165"
          className="footmap__svg"
          role="group"
          aria-label="Carbon footprint sections — select a section to log activity"
        >
          <defs>
            <radialGradient id="footFill" cx="42%" cy="22%" r="85%">
              <stop offset="0%" stopColor={palette.highlight} />
              <stop offset="55%" stopColor={palette.mid} />
              <stop offset="100%" stopColor={palette.shadow} />
            </radialGradient>
            <clipPath id="soleClip">
              {SOLE_PATH && <path d={SOLE_PATH} />}
            </clipPath>
            <filter id="smogBlur" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="3" />
            </filter>
          </defs>

          {/* Toes */}
          <g className="footmap__toes" aria-hidden="true">
            {TOES.map((t, i) => (
              <ellipse key={i} cx={t.cx} cy={t.cy} rx={t.rx} ry={t.ry} fill={palette.toe} />
            ))}
          </g>

          {/* Organism body */}
          {SOLE_PATH && (
            <motion.path
              className="footmap__organism"
              d={SOLE_PATH}
              fill="url(#footFill)"
              animate={breatheAnim}
              transition={breatheTransition}
              style={{ transformOrigin: '50px 85px' }}
            />
          )}

          {/* Breathing veins along foot anatomy */}
          <g className="footmap__veins" stroke={veinColor} fill="none" strokeLinecap="round">
            {VEINS.filter((v) => v && v.d).map((v, i) => (
              <motion.path
                key={i}
                d={v.d}
                strokeWidth={v.width}
                animate={
                  reducedMotion
                    ? { opacity: 0.55 }
                    : { opacity: [0.3, 0.7, 0.3] }
                }
                transition={
                  reducedMotion
                    ? { duration: 0 }
                    : { duration: 4 + i * 0.4, repeat: Infinity, ease: 'easeInOut', delay: i * 0.3 }
                }
              />
            ))}
          </g>

          {/* Sprouts — healthy/low footprint */}
          <AnimatePresence>
            {showSprouts &&
              SPROUT_POINTS.map((s, i) => (
                <motion.g
                  key={`${s.x}-${s.y}`}
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0 }}
                  transition={{ duration: 0.6, delay: i * 0.08 }}
                  style={{ transformOrigin: `${s.x}px ${s.y}px` }}
                >
                  <motion.path
                    d={`M${s.x} ${s.y} q ${s.rot > 0 ? 6 : -6} -6 ${s.rot > 0 ? 10 : -10} 0 q -2 6 -10 0 Z`}
                    fill="#C8EAC2"
                    animate={reducedMotion ? {} : { rotate: [0, s.rot > 0 ? 6 : -6, 0] }}
                    transition={reducedMotion ? { duration: 0 } : { duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                    style={{ transformOrigin: `${s.x}px ${s.y}px` }}
                  />
                </motion.g>
              ))}
          </AnimatePresence>

          {/* Cracks — strained/high footprint */}
          <AnimatePresence>
            {showCracks &&
              CRACK_PATHS.filter(Boolean).map((d, i) => (
                <motion.path
                  key={d}
                  d={d}
                  stroke="#2A1D18"
                  strokeWidth="1"
                  fill="none"
                  strokeLinecap="round"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 0.5 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.8, delay: i * 0.12 }}
                />
              ))}
          </AnimatePresence>

          {/* Smog — heavily strained */}
          {showSmog && (
            <g clipPath="url(#soleClip)">
              <motion.ellipse
                cx="50"
                cy="60"
                rx="42"
                ry="34"
                fill="rgba(160,160,160,0.22)"
                filter="url(#smogBlur)"
                animate={reducedMotion ? { opacity: 0.25 } : { cx: [44, 56, 44], opacity: [0.15, 0.32, 0.15] }}
                transition={reducedMotion ? { duration: 0 } : { duration: 8, repeat: Infinity, ease: 'easeInOut' }}
              />
            </g>
          )}

          {/* Zone overlays — clickable, tinted by today's contribution */}
          <g clipPath="url(#soleClip)">
            {ZONES.map((zone) => {
              const isActive = activeSection === zone.id;
              const isHovered = hovered === zone.id;
              const intensity = breakdownPct[zone.id] || 0;

              return (
                <path
                  key={zone.id}
                  d={zone.rect}
                  className={`footmap__zone ${isActive ? 'is-active' : ''} ${
                    isHovered ? 'is-hovered' : ''
                  }`}
                  style={{ '--intensity': intensity }}
                  tabIndex={0}
                  role="button"
                  aria-label={`${zone.label}: ${zone.description}. ${Math.round(
                    intensity * 100
                  )}% of today's footprint.`}
                  aria-pressed={isActive}
                  onClick={() => onSelect(zone.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelect(zone.id);
                    }
                  }}
                  onMouseEnter={() => setHovered(zone.id)}
                  onMouseLeave={() => setHovered(null)}
                  onFocus={() => setHovered(zone.id)}
                  onBlur={() => setHovered(null)}
                />
              );
            })}
          </g>

          {/* Zone dividers */}
          <g clipPath="url(#soleClip)" stroke="rgba(247,245,238,0.4)" strokeWidth="0.8" fill="none">
            <path d="M49 22 L 49 70" />
            <path d="M11 69 L 88 69" />
            <path d="M16 108 L 84 108" />
          </g>

          {/* Outline */}
          {SOLE_PATH && (
            <path d={SOLE_PATH} fill="none" stroke="#0A2B20" strokeWidth="0.7" opacity="0.35" />
          )}

          {/* Ripple on log */}
          <AnimatePresence>
            {ripples.map((r) => (
              <motion.circle
                key={r.id}
                cx="50"
                cy="85"
                r="4"
                fill="none"
                stroke={palette.highlight}
                strokeWidth="2"
                initial={{ r: 4, opacity: 0.9 }}
                animate={{ r: 80, opacity: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1.3, ease: 'easeOut' }}
              />
            ))}
          </AnimatePresence>
        </svg>

        {/* Floating confirmation when an activity is logged */}
        <AnimatePresence>
          {ripples.map((r) => (
            <motion.div
              key={r.id}
              className="footmap__delta"
              initial={{ opacity: 0, y: 0, scale: 0.8 }}
              animate={{ opacity: [0, 1, 0], y: -36, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.3, ease: 'easeOut' }}
            >
              logged
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <div className="footmap__health-label">
        <span className="footmap__health-dot" style={{ background: palette.highlight }} />
        {healthLabel(health)}
      </div>

      <div className="footmap__legend">
        {ZONES.map((zone) => (
          <button
            key={zone.id}
            className={`footmap__legend-item ${
              activeSection === zone.id ? 'is-active' : ''
            }`}
            onClick={() => onSelect(zone.id)}
            onMouseEnter={() => setHovered(zone.id)}
            onMouseLeave={() => setHovered(null)}
          >
            <span
              className="footmap__legend-dot"
              style={{ opacity: 0.35 + (breakdownPct[zone.id] || 0) * 0.65 }}
            />
            <span className="footmap__legend-label">{zone.label}</span>
            <span className="footmap__legend-pct">
              {Math.round((breakdownPct[zone.id] || 0) * 100)}%
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

function healthToPalette(health) {
  // health 1 -> lush emerald, 0.5 -> sage/amber, 0 -> ash/coral
  if (health > 0.6) {
    return { highlight: '#C8EAC2', mid: '#5B8C6E', shadow: '#0F3D2E', toe: '#6FAE7A' };
  }
  if (health > 0.35) {
    return { highlight: '#EDE19E', mid: '#A8924A', shadow: '#5B5230', toe: '#C9B65E' };
  }
  return { highlight: '#E8A38E', mid: '#A8584A', shadow: '#3A2A24', toe: '#B97160' };
}

function healthLabel(health) {
  if (health > 0.7) return 'Thriving — well under your goal';
  if (health > 0.45) return 'Balanced — near your goal';
  if (health > 0.25) return 'Strained — over your goal';
  return 'Heavily strained — well over your goal';
}