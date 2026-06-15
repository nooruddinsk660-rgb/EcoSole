import { useState } from 'react';
import { CATEGORIES } from '../data/emissionFactors';
import './ActivityLogger.css';

export default function ActivityLogger({ category, onAdd }) {
  const cat = CATEGORIES[category];
  const [optionId, setOptionId] = useState(cat?.options[0]?.id);
  const [amount, setAmount] = useState('');

  if (!cat) return null;

  const selectedOption = cat.options.find((o) => o.id === optionId);
  const numericAmount = parseFloat(amount) || 0;
  const preview = selectedOption ? selectedOption.factor * numericAmount : 0;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (numericAmount <= 0) return;
    onAdd({
      category: cat.id,
      optionId,
      amount: numericAmount,
    });
    setAmount('');
  };

  return (
    <form className="activity-logger" onSubmit={handleSubmit}>
      <h3 className="activity-logger__title">Log {cat.label.toLowerCase()} activity</h3>

      <div className="activity-logger__row">
        <label className="activity-logger__field">
          <span>Activity type</span>
          <select value={optionId} onChange={(e) => setOptionId(e.target.value)}>
            {cat.options.map((o) => (
              <option key={o.id} value={o.id}>
                {o.label}
              </option>
            ))}
          </select>
        </label>

        <label className="activity-logger__field activity-logger__field--amount">
          <span>Amount ({cat.unit})</span>
          <input
            type="number"
            min="0"
            step="0.1"
            inputMode="decimal"
            placeholder="0"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
        </label>
      </div>

      <div className="activity-logger__footer">
        <div className="activity-logger__preview">
          <span className="activity-logger__preview-value">
            {preview > 0 ? `${preview.toFixed(2)} kg` : '—'}
          </span>
          <span className="activity-logger__preview-label">CO₂e estimated</span>
        </div>
        <button type="submit" className="btn btn--primary" disabled={numericAmount <= 0}>
          Add to log
        </button>
      </div>
    </form>
  );
}
