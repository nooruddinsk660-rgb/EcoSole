import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
} from 'recharts';
import { motion } from 'framer-motion';
import { CATEGORIES, NATIONAL_AVG_DAILY, GLOBAL_AVG_DAILY } from '../data/emissionFactors';
import { last7DaysSeries, categoryBreakdown, todayTotal, weekTotal } from '../utils/carbon';
import BudgetRing from './BudgetRing';
import './Dashboard.css';

const cardMotion = {
  initial: { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.45, ease: 'easeOut' },
};

export default function Dashboard({ activities, goal }) {
  const today = todayTotal(activities);
  const week = weekTotal(activities);
  const series = last7DaysSeries(activities);
  const breakdown = categoryBreakdown(activities, (a) => {
    const d = new Date(a.createdAt);
    const now = new Date();
    return (
      d.getFullYear() === now.getFullYear() &&
      d.getMonth() === now.getMonth() &&
      d.getDate() === now.getDate()
    );
  });

  const breakdownData = Object.entries(breakdown)
    .filter(([, v]) => v > 0)
    .map(([key, value]) => ({
      name: CATEGORIES[key].label,
      value: Math.round(value * 100) / 100,
      fill: CATEGORIES[key].color,
    }));

  return (
    <div className="dashboard">
      <div className="dashboard__top">
        <motion.div className="card dashboard__ring-card" {...cardMotion}>
          <h3 className="card__title">Today's carbon budget</h3>
          <BudgetRing today={today} goal={goal} />
          <p className="dashboard__ring-note">
            {today <= goal
              ? `${(goal - today).toFixed(1)} kg of headroom left today.`
              : `${(today - goal).toFixed(1)} kg over today's goal.`}
          </p>
        </motion.div>

        <motion.div className="dashboard__compare-stack" {...cardMotion} transition={{ ...cardMotion.transition, delay: 0.05 }}>
          <CompareCard
            label="This week"
            value={week}
            unit="kg CO₂e"
            note="Total across all categories"
          />
          <CompareCard
            label="vs. national avg"
            value={today}
            compareValue={NATIONAL_AVG_DAILY}
            note="India per-capita daily average"
          />
          <CompareCard
            label="vs. global avg"
            value={today}
            compareValue={GLOBAL_AVG_DAILY}
            note="Worldwide per-capita daily average"
          />
        </motion.div>
      </div>

      <div className="dashboard__charts">
        <motion.div className="card" {...cardMotion} transition={{ ...cardMotion.transition, delay: 0.1 }}>
          <h3 className="card__title">Last 7 days</h3>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={series} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="areaFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#5B8C6E" stopOpacity={0.45} />
                  <stop offset="100%" stopColor="#5B8C6E" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="#EFEADC" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fontFamily: 'Inter', fontSize: 12, fill: '#5B8C6E' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontFamily: 'JetBrains Mono', fontSize: 11, fill: '#5B8C6E' }}
                axisLine={false}
                tickLine={false}
                width={40}
              />
              <Tooltip
                formatter={(value) => [`${value} kg CO₂e`, 'Total']}
                contentStyle={{
                  borderRadius: 10,
                  border: '1px solid #EFEADC',
                  fontFamily: 'Inter',
                  fontSize: 13,
                }}
              />
              <Area
                type="monotone"
                dataKey="total"
                stroke="#0F3D2E"
                strokeWidth={2.5}
                fill="url(#areaFill)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        <motion.div className="card" {...cardMotion} transition={{ ...cardMotion.transition, delay: 0.15 }}>
          <h3 className="card__title">Today's breakdown</h3>
          {breakdownData.length === 0 ? (
            <p className="dashboard__empty">
              Nothing logged yet today. Tap a section of the footprint to add an activity.
            </p>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart
                data={breakdownData}
                layout="vertical"
                margin={{ top: 5, right: 20, left: 10, bottom: 5 }}
              >
                <CartesianGrid stroke="#EFEADC" horizontal={false} />
                <XAxis
                  type="number"
                  tick={{ fontFamily: 'JetBrains Mono', fontSize: 11, fill: '#5B8C6E' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  tick={{ fontFamily: 'Inter', fontSize: 13, fill: '#1A2520', fontWeight: 600 }}
                  axisLine={false}
                  tickLine={false}
                  width={80}
                />
                <Tooltip
                  formatter={(value) => [`${value} kg CO₂e`, 'Emissions']}
                  contentStyle={{
                    borderRadius: 10,
                    border: '1px solid #EFEADC',
                    fontFamily: 'Inter',
                    fontSize: 13,
                  }}
                />
                <Bar dataKey="value" radius={[0, 8, 8, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </motion.div>
      </div>
    </div>
  );
}

function CompareCard({ label, value, compareValue, unit, note }) {
  const hasComparison = compareValue !== undefined;
  const diff = hasComparison ? ((value - compareValue) / compareValue) * 100 : 0;
  const isLower = diff < 0;

  return (
    <div className="stat-card stat-card--row">
      <div className="stat-card__row-main">
        <span className="stat-card__label">{label}</span>
        <span className="stat-card__value stat-card__value--sm">
          {(hasComparison ? compareValue : value).toFixed(1)} <small>{unit || 'kg'}</small>
        </span>
      </div>
      {hasComparison ? (
        <span className={`stat-card__diff ${isLower ? 'is-good' : 'is-bad'}`}>
          You're {Math.abs(diff).toFixed(0)}% {isLower ? 'below' : 'above'} this
        </span>
      ) : (
        <span className="stat-card__sub">{note}</span>
      )}
    </div>
  );
}
