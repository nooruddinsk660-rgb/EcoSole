import { Lightbulb } from 'lucide-react';
import { SECTION_TIPS, CATEGORIES } from '../data/emissionFactors';
import './InsightBanner.css';

export default function InsightBanner({ activeSection }) {
  const tips = SECTION_TIPS[activeSection] || [];
  const hash = activeSection
    ? activeSection.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0)
    : 0;
  const tip = tips.length > 0 ? tips[hash % tips.length] : null;
  const cat = CATEGORIES[activeSection];

  if (!tip) return null;

  return (
    <div className="insight-banner">
      <Lightbulb size={18} />
      <p>
        <strong>{cat?.label} tip:</strong> {tip}
      </p>
    </div>
  );
}
