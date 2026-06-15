import { useState } from 'react';
import { motion } from 'framer-motion';
import Logo from './components/Logo';
import Onboarding from './components/Onboarding';
import FootprintMap from './components/FootprintMap';
import ActivityLogger from './components/ActivityLogger';
import ActivityLog from './components/ActivityLog';
import Dashboard from './components/Dashboard';
import SoleAssistant from './components/SoleAssistant';
import InsightBanner from './components/InsightBanner';
import { useActivities, useProfile } from './utils/storage';
import { categoryBreakdown, todayTotal, footprintHealth } from './utils/carbon';
import './App.css';

function App() {
  const [profile, setProfile] = useProfile();
  const { activities, addActivity, removeActivity } = useActivities();
  const [activeSection, setActiveSection] = useState('transport');

  if (!profile.onboarded) {
    return <Onboarding onComplete={setProfile} />;
  }

  const today = todayTotal(activities);
  const health = footprintHealth(today, profile.goalDaily);
  const todaysBreakdown = categoryBreakdown(activities, (a) => {
    const d = new Date(a.createdAt);
    const now = new Date();
    return (
      d.getFullYear() === now.getFullYear() &&
      d.getMonth() === now.getMonth() &&
      d.getDate() === now.getDate()
    );
  });
  const breakdownPct = {};
  Object.entries(todaysBreakdown).forEach(([k, v]) => {
    breakdownPct[k] = today > 0 ? v / today : 0;
  });

  return (
    <div className="app">
      <header className="app__header">
        <Logo size={36} />
        <div className="app__header-right">
          <span className="app__greeting">
            Hi {profile.name} — today's total{' '}
            <strong>{today.toFixed(1)} kg CO₂e</strong>
          </span>
        </div>
      </header>

      <main className="app__main">
        <section className="app__map-col">
          <motion.div
            className="card app__map-card"
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
          >
            <h2 className="app__map-title">Your footprint</h2>
            <p className="app__map-sub">
              Tap a section to log an activity. The footprint reflects your day —
              it thrives when you're under your goal, and shows strain when you're over.
            </p>
            <FootprintMap
              activeSection={activeSection}
              onSelect={setActiveSection}
              breakdownPct={breakdownPct}
              health={health}
              logCount={activities.length}
            />
          </motion.div>
        </section>

        <section className="app__content-col">
          <InsightBanner activeSection={activeSection} />
          <ActivityLogger key={activeSection} category={activeSection} onAdd={addActivity} />
          <Dashboard activities={activities} goal={profile.goalDaily} />
          <ActivityLog activities={activities} onRemove={removeActivity} />
        </section>

        <section className="app__assistant-col">
          <motion.div
            style={{ width: '100%' }}
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, ease: 'easeOut', delay: 0.1 }}
          >
            <SoleAssistant activities={activities} goal={profile.goalDaily} health={health} />
          </motion.div>
        </section>
      </main>

      <footer className="app__footer">
        <span>EcoSole — Carbon Footprint Awareness Platform</span>
      </footer>
    </div>
  );
}

export default App;
