import React, { useState, useEffect } from 'react';

function useCountUp(endValue, duration = 1500) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    let startTimestamp = null;
    const step = (timestamp) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      // easeOutExpo
      const easeProgress = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      setValue(endValue * easeProgress);
      if (progress < 1) {
        window.requestAnimationFrame(step);
      } else {
        setValue(endValue);
      }
    };
    window.requestAnimationFrame(step);
  }, [endValue, duration]);

  return value;
}

export default function StatCard({ title, value, unit, color, delay }) {
  const numValue = parseFloat(value);
  const isNumber = !isNaN(numValue) && value !== undefined && value !== null;
  const animatedValue = useCountUp(isNumber ? numValue : 0);
  
  // Format based on original value decimals
  const displayValue = isNumber 
    ? (value.toString().includes('.') ? animatedValue.toFixed(1) : Math.floor(animatedValue))
    : '—';

  return (
    <div
      className={`stat-card anim-${delay || 1}`}
      style={{ '--stat-accent': color || 'var(--accent)' }}
    >
      <p className="stat-label">{title}</p>
      <div style={{ display: 'flex', alignItems: 'baseline' }}>
        <span className="stat-value" style={{ color: color || 'var(--text-primary)' }}>
          {displayValue}
        </span>
        {unit && <span className="stat-unit">{unit}</span>}
      </div>
    </div>
  );
}