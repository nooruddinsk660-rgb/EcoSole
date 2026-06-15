import { CATEGORIES } from '../data/emissionFactors';
import { isToday, isThisWeek, dayKey } from './storage';

export function calcEmission(activity) {
  const cat = CATEGORIES[activity.category];
  if (!cat) return 0;
  const option = cat.options.find((o) => o.id === activity.optionId);
  if (!option) return 0;
  return option.factor * activity.amount;
}

export function totalFor(activities, filterFn) {
  return activities
    .filter(filterFn)
    .reduce((sum, a) => sum + calcEmission(a), 0);
}

export function todayTotal(activities) {
  return totalFor(activities, (a) => isToday(a.createdAt));
}

export function weekTotal(activities) {
  return totalFor(activities, (a) => isThisWeek(a.createdAt));
}

export function categoryBreakdown(activities, filterFn = () => true) {
  const breakdown = {};
  Object.keys(CATEGORIES).forEach((key) => {
    breakdown[key] = 0;
  });
  activities.filter(filterFn).forEach((a) => {
    breakdown[a.category] = (breakdown[a.category] || 0) + calcEmission(a);
  });
  return breakdown;
}

export function last7DaysSeries(activities) {
  const days = [];
  const now = new Date();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    const key = dayKey(d.toISOString());
    const total = totalFor(activities, (a) => dayKey(a.createdAt) === key);
    days.push({
      date: key,
      label: d.toLocaleDateString('en-US', { weekday: 'short' }),
      total: Math.round(total * 100) / 100,
    });
  }
  return days;
}

export function findHotspot(breakdown) {
  let maxKey = null;
  let maxVal = -1;
  Object.entries(breakdown).forEach(([key, val]) => {
    if (val > maxVal) {
      maxVal = val;
      maxKey = key;
    }
  });
  return maxVal > 0 ? maxKey : null;
}

// Returns a 0-1 "health" score for the living footprint visual.
// 1 = pristine/lush (well under goal), 0 = heavily strained (well over goal).
export function footprintHealth(today, goal) {
  if (goal <= 0) return 0.5;
  const ratio = today / goal;
  // ratio 0 -> health 1, ratio 1 -> health 0.5, ratio 2+ -> health 0
  const health = 1 - Math.min(ratio, 2) / 2;
  return Math.max(0, Math.min(1, health));
}
