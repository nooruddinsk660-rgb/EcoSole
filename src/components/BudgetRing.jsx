import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import './BudgetRing.css';

// A radial "carbon budget" ring that fills as the day's emissions
// accumulate, color-shifting through the same palette as the living
// footprint (emerald -> amber -> coral) as the budget is consumed.
export default function BudgetRing({ today, goal }) {
  const ratio = goal > 0 ? today / goal : 0;
  const pct = Math.min(ratio, 1.25);
  const [displayed, setDisplayed] = useState(0);

  useEffect(() => {
    const start = displayed;
    const end = today;
    const duration = 700;
    const startTime = performance.now();
    let raf;
    const step = (now) => {
      const t = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplayed(start + (end - start) * eased);
      if (t < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [today]);

  const radius = 70;
  const circumference = 2 * Math.PI * radius;
  const dash = circumference * Math.min(pct, 1);

  const color = ratio < 0.6 ? '#5B8C6E' : ratio < 1 ? '#E8D34A' : '#E0654A';
  const overflowDash = ratio > 1 ? circumference * (Math.min(ratio, 1.25) - 1) : 0;

  return (
    <div className="budget-ring">
      <svg viewBox="0 0 180 180" className="budget-ring__svg">
        <circle cx="90" cy="90" r={radius} className="budget-ring__track" />
        <motion.circle
          cx="90"
          cy="90"
          r={radius}
          stroke={color}
          strokeWidth="12"
          strokeLinecap="round"
          fill="none"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: circumference - dash }}
          transition={{ duration: 0.9, ease: 'easeOut' }}
          transform="rotate(-90 90 90)"
        />
        {overflowDash > 0 && (
          <motion.circle
            cx="90"
            cy="90"
            r={radius - 16}
            stroke="#E0654A"
            strokeWidth="6"
            strokeLinecap="round"
            fill="none"
            strokeDasharray={2 * Math.PI * (radius - 16)}
            initial={{ strokeDashoffset: 2 * Math.PI * (radius - 16) }}
            animate={{
              strokeDashoffset:
                2 * Math.PI * (radius - 16) -
                2 * Math.PI * (radius - 16) * (overflowDash / circumference),
            }}
            transition={{ duration: 0.9, ease: 'easeOut', delay: 0.2 }}
            transform="rotate(-90 90 90)"
            opacity="0.6"
          />
        )}
      </svg>
      <div className="budget-ring__center">
        <span className="budget-ring__value">{displayed.toFixed(1)}</span>
        <span className="budget-ring__unit">kg CO₂e today</span>
        <span className="budget-ring__goal">of {goal} kg goal</span>
      </div>
    </div>
  );
}
