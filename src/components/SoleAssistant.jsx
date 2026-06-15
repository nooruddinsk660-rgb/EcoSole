import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Settings, X, ChevronDown } from 'lucide-react';
import { askSole, buildContext, ruleBasedInsight } from '../utils/gemini';
import { todayTotal, weekTotal, categoryBreakdown } from '../utils/carbon';
import { loadApiKey, saveApiKey } from '../utils/storage';
import SoleSprite from './SoleSprite';
import './SoleAssistant.css';

export default function SoleAssistant({ activities, goal, health }) {
  const [open, setOpen] = useState(true);
  const [messages, setMessages] = useState([
    {
      role: 'sole',
      text: "Hi, I'm Sole — your footprint's voice. Ask me anything, or I'll watch your habits and nudge you when it helps.",
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [apiKey, setApiKey] = useState(() => loadApiKey());
  const [keyInput, setKeyInput] = useState(() => loadApiKey());
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const today = todayTotal(activities);
  const week = weekTotal(activities);
  const breakdown = categoryBreakdown(activities, (a) => {
    const d = new Date(a.createdAt);
    const now = new Date();
    return (
      d.getFullYear() === now.getFullYear() &&
      d.getMonth() === now.getMonth() &&
      d.getDate() === now.getDate()
    );
  });

  const handleSend = async (e) => {
    e.preventDefault();
    const text = input.trim();
    if (!text || loading) return;

    const userMsg = { role: 'user', text };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    const context = buildContext({
      todayKg: today,
      weekKg: week,
      breakdown,
      goal,
      recentActivities: activities,
    });

    try {
      const reply = await askSole({
        apiKey,
        message: text,
        context,
        history: messages,
      });
      setMessages((prev) => [...prev, { role: 'sole', text: reply }]);
    } catch (err) {
      const fallback = ruleBasedInsight({ todayKg: today, goal, breakdown });
      const note =
        err.message === 'NO_API_KEY'
          ? `${fallback}\n\n(Add a Gemini API key in settings for personalized AI responses.)`
          : `${fallback}\n\n(Sole's AI connection had an issue, so here's a quick insight from your data instead.)`;
      setMessages((prev) => [...prev, { role: 'sole', text: note }]);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveKey = () => {
    saveApiKey(keyInput.trim());
    setApiKey(keyInput.trim());
    setShowSettings(false);
  };

  return (
    <div className="sole">
      <button className="sole__dock" onClick={() => setOpen((o) => !o)}>
        <SoleSprite health={health} size={44} talking={loading} />
        <div className="sole__dock-text">
          <span className="sole__dock-name">Sole</span>
          <span className="sole__dock-status">{statusLine(health)}</span>
        </div>
        <motion.span
          className="sole__dock-chevron"
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: 0.25 }}
        >
          <ChevronDown size={16} />
        </motion.span>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            className="sole__panel"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
          >
            <div className="sole__panel-inner">
              <div className="sole__header">
                <span className="sole__header-label">Chat with Sole</span>
                <button
                  className="sole__settings-btn"
                  onClick={() => setShowSettings((s) => !s)}
                  aria-label="Sole settings"
                >
                  {showSettings ? <X size={15} /> : <Settings size={15} />}
                </button>
              </div>

              {showSettings && (
                <div className="sole__settings">
                  <label>
                    <span>Gemini API key</span>
                    <input
                      type="password"
                      value={keyInput}
                      onChange={(e) => setKeyInput(e.target.value)}
                      placeholder="Paste your Gemini API key"
                    />
                  </label>
                  <p className="sole__settings-note">
                    Stored only in your browser. Without a key, Sole gives rule-based
                    insights from your logged data.
                  </p>
                  <button className="btn btn--primary" onClick={handleSaveKey}>
                    Save
                  </button>
                </div>
              )}

              <div className="sole__messages" ref={scrollRef}>
                {messages.map((m, i) => (
                  <div key={i} className={`sole__message sole__message--${m.role}`}>
                    {m.text}
                  </div>
                ))}
                {loading && (
                  <div className="sole__message sole__message--sole sole__message--loading">
                    <span className="sole__dot" />
                    <span className="sole__dot" />
                    <span className="sole__dot" />
                  </div>
                )}
              </div>

              <form className="sole__input" onSubmit={handleSend}>
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask Sole for a tip..."
                  aria-label="Message Sole"
                />
                <button type="submit" aria-label="Send message" disabled={!input.trim() || loading}>
                  <Send size={16} />
                </button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function statusLine(health) {
  if (health > 0.7) return "Thriving today — nice work";
  if (health > 0.45) return 'Holding steady';
  if (health > 0.25) return 'Could use a hand';
  return 'Feeling the strain';
}
