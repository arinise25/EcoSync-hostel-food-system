import React, { useEffect, useState } from 'react';

export default function SustainabilityRing({ score }) {
  const target = score !== undefined && score !== null ? score : 0;
  const [current, setCurrent] = useState(0);
  const radius = 64;
  const stroke = 10;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - current / 100);

  useEffect(() => {
    let frame;
    const start = performance.now();
    const dur = 1200;
    const animate = (now) => {
      const t = Math.min((now - start) / dur, 1);
      const ease = 1 - Math.pow(1 - t, 3);
      setCurrent(Math.round(ease * target));
      if (t < 1) frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [target]);

  const getColor = (s) => {
    if (s < 40) return '#ef4444';
    if (s < 70) return '#f59e0b';
    return '#10b981';
  };
  const color = getColor(current);

  const svgSize = (radius + stroke) * 2;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 'var(--sp-3)' }}>
      <div style={{ position: 'relative', width: svgSize, height: svgSize }}>
        <svg width={svgSize} height={svgSize} viewBox={`0 0 ${svgSize} ${svgSize}`}
          style={{ transform: 'rotate(-90deg)' }}>
          <circle
            cx={radius + stroke} cy={radius + stroke} r={radius}
            fill="none" stroke="var(--border)" strokeWidth={stroke}
          />
          <circle
            cx={radius + stroke} cy={radius + stroke} r={radius}
            fill="none" stroke={color} strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            style={{
              transition: 'stroke 0.3s ease',
              filter: `drop-shadow(0 0 6px ${color}40)`,
            }}
          />
        </svg>
        <div style={{
          position: 'absolute', top: '50%', left: '50%',
          transform: 'translate(-50%, -50%)', textAlign: 'center',
        }}>
          <span style={{
            fontFamily: 'var(--font-mono)', fontSize: '2.25rem',
            fontWeight: 800, color, display: 'block', lineHeight: 1,
          }}>
            {current}
          </span>
          <span style={{
            fontSize: '0.65rem', color: 'var(--text-muted)',
            fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em',
          }}>
            Score
          </span>
        </div>
      </div>
      <p style={{ fontSize: '0.8rem', fontWeight: 500, color: 'var(--text-secondary)' }}>
        Sustainability Score
      </p>
    </div>
  );
}