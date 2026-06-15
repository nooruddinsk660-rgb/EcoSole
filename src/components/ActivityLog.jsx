import { Trash2 } from 'lucide-react';
import { CATEGORIES } from '../data/emissionFactors';
import { calcEmission } from '../utils/carbon';
import './ActivityLog.css';

export default function ActivityLog({ activities, onRemove }) {
  const recent = activities.slice(0, 12);

  if (recent.length === 0) {
    return (
      <div className="activity-log activity-log--empty">
        <p>No activities logged yet. Select a footprint section above and add your first entry.</p>
      </div>
    );
  }

  return (
    <div className="activity-log">
      <h3 className="card__title">Recent activity</h3>
      <ul className="activity-log__list">
        {recent.map((a) => {
          const cat = CATEGORIES[a.category];
          const option = cat?.options.find((o) => o.id === a.optionId);
          const emission = calcEmission(a);
          const time = new Date(a.createdAt).toLocaleString('en-US', {
            month: 'short',
            day: 'numeric',
            hour: 'numeric',
            minute: '2-digit',
          });

          return (
            <li key={a.id} className="activity-log__item">
              <span
                className="activity-log__swatch"
                style={{ background: cat?.color }}
                aria-hidden="true"
              />
              <div className="activity-log__info">
                <span className="activity-log__name">
                  {option?.label} · {a.amount} {cat?.unit}
                </span>
                <span className="activity-log__time">{time}</span>
              </div>
              <span className="activity-log__value">{emission.toFixed(2)} kg</span>
              <button
                className="activity-log__remove"
                onClick={() => onRemove(a.id)}
                aria-label={`Remove ${option?.label} entry`}
              >
                <Trash2 size={15} />
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
