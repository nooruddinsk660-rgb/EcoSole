const GEMINI_ENDPOINT =
  'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent';

/**
 * Builds a compact context string describing the user's recent activity
 * so Sole can give grounded, specific advice rather than generic tips.
 */
export function buildContext({ todayKg, weekKg, breakdown, goal, recentActivities }) {
  const breakdownStr = Object.entries(breakdown)
    .map(([k, v]) => `${k}: ${v.toFixed(2)} kg`)
    .join(', ');

  const recentStr = recentActivities
    .slice(0, 8)
    .map((a) => `${a.category}/${a.optionId} x${a.amount}`)
    .join('; ');

  return `User's carbon footprint data:
- Today's total: ${todayKg.toFixed(2)} kg CO2e
- This week's total: ${weekKg.toFixed(2)} kg CO2e
- Daily goal: ${goal} kg CO2e
- Category breakdown today: ${breakdownStr}
- Recent logged activities: ${recentStr || 'none yet'}`;
}

const SYSTEM_PROMPT = `You are Sole, a friendly and knowledgeable carbon footprint advisor inside the EcoSole app.
You give short, specific, encouraging, and practical advice based on the user's actual logged data.
Rules:
- Keep responses under 80 words unless asked for detail.
- Be concrete: reference the specific category or activity driving their footprint when relevant.
- Never be preachy or guilt-inducing. Be warm and motivating.
- If the user's footprint is low or improving, acknowledge it genuinely.
- Suggest one practical, achievable action at a time, tailored to what they've logged.
- If asked something unrelated to carbon footprints, gently redirect to sustainability topics.`;

export async function askSole({ apiKey, message, context, history = [] }) {
  if (!apiKey) {
    throw new Error('NO_API_KEY');
  }

  const contents = [
    {
      role: 'user',
      parts: [{ text: `${SYSTEM_PROMPT}\n\n${context}\n\nUser question: ${message}` }],
    },
  ];

  // Include limited prior turns for continuity
  if (history.length > 0) {
    const historyParts = history
      .slice(-6)
      .map((h) => `${h.role === 'user' ? 'User' : 'Sole'}: ${h.text}`)
      .join('\n');
    contents[0].parts[0].text += `\n\nConversation so far:\n${historyParts}`;
  }

  const response = await fetch(`${GEMINI_ENDPOINT}?key=${apiKey}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents,
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 256,
      },
    }),
  });

  if (!response.ok) {
    const errBody = await response.json().catch(() => ({}));
    const msg = errBody?.error?.message || `Request failed (${response.status})`;
    throw new Error(msg);
  }

  const data = await response.json();
  const text = data?.candidates?.[0]?.content?.parts?.map((p) => p.text).join('') || '';
  if (!text) throw new Error('Empty response from Sole.');
  return text.trim();
}

/**
 * Fallback rule-based insight generator, used when no API key is set
 * or when the API call fails. Ensures the assistant is always useful.
 */
export function ruleBasedInsight({ todayKg, goal, breakdown }) {
  const entries = Object.entries(breakdown).filter(([, v]) => v > 0);
  if (entries.length === 0) {
    return "You haven't logged anything yet today. Log a trip, meal, or energy use to get a personalized tip from Sole.";
  }
  entries.sort((a, b) => b[1] - a[1]);
  const [topCategory, topValue] = entries[0];
  const ratio = goal > 0 ? todayKg / goal : 0;

  const categoryNames = {
    transport: 'transport',
    energy: 'home energy',
    food: 'food choices',
    waste: 'waste',
  };

  if (ratio <= 1) {
    return `Nice work — you're at ${todayKg.toFixed(1)} kg today, within your ${goal} kg goal. Your biggest contributor is ${categoryNames[topCategory]} (${topValue.toFixed(1)} kg). Keep an eye on it tomorrow to stay on track.`;
  }
  return `You're at ${todayKg.toFixed(1)} kg today, above your ${goal} kg goal. ${categoryNames[topCategory]} is your largest source (${topValue.toFixed(1)} kg) — small changes there will have the biggest impact.`;
}
