import React, { useState, useEffect } from 'react';
import { Calendar, Users, UtensilsCrossed, ChefHat, Lightbulb } from 'lucide-react';
import Spinner from '../components/Spinner';
import ErrorBanner from '../components/ErrorBanner';
import { getPredictionsTomorrow } from '../api/client';

export default function Predictions() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [predictions, setPredictions] = useState(null);

  const fetch = async () => {
    try {
      setLoading(true); setError(null);
      const data = await getPredictionsTomorrow();
      setPredictions(data);
    } catch (err) {
      setError(err.message || 'Failed to load predictions');
    } finally { setLoading(false); }
  };

  useEffect(() => { fetch(); }, []);

  if (loading) return <Spinner text="Generating predictions..." />;
  if (error) return <ErrorBanner message={error} onRetry={fetch} />;

  const formatDate = (s) => {
    const d = new Date(s);
    return d.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  };

  const meals = predictions?.meals || {};
  const mealTypes = ['breakfast', 'lunch', 'dinner'];
  const mealIcons = { breakfast: UtensilsCrossed, lunch: Users, dinner: ChefHat };

  return (
    <div className="section-gap">
      <div className="page-header">
        <h1 className="page-title">Predictions</h1>
        <p className="page-subtitle">AI-powered food quantity predictions for tomorrow</p>
      </div>

      {/* Date card */}
      <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 'var(--sp-4)' }}>
        <div style={{
          width: 44, height: 44, borderRadius: 'var(--r-lg)',
          background: 'var(--accent-subtle)', display: 'flex',
          alignItems: 'center', justifyContent: 'center', flexShrink: 0,
        }}>
          <Calendar size={20} color="var(--accent)" />
        </div>
        <div>
          <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 2 }}>
            Prediction Date
          </p>
          <p style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-primary)' }}>
            {formatDate(predictions?.prediction_date)}
          </p>
        </div>
      </div>

      {/* Hero: total recommended */}
      <div className="hero-banner">
        <p style={{ fontSize: '0.9rem', fontWeight: 500, opacity: 0.85, marginBottom: 'var(--sp-2)' }}>
          Total Recommended Cooking Quantity
        </p>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 'var(--sp-2)' }}>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '2.75rem', fontWeight: 800, lineHeight: 1 }}>
            {predictions?.total_recommended_kg?.toFixed(1) || '—'}
          </span>
          <span style={{ fontSize: '1.25rem', fontWeight: 500, opacity: 0.85 }}>kg</span>
        </div>
        <p style={{ fontSize: '0.8rem', marginTop: 'var(--sp-2)', opacity: 0.7 }}>
          Based on predicted student attendance and consumption patterns
        </p>
      </div>

      {/* Meal table */}
      <div className="card">
        <h2 className="card-title">Meal-by-Meal Breakdown</h2>
        <div style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Meal</th>
                <th style={{ textAlign: 'right' }}>Predicted Students</th>
                <th style={{ textAlign: 'right' }}>Consumption (kg)</th>
                <th style={{ textAlign: 'right' }}>Recommended (kg)</th>
              </tr>
            </thead>
            <tbody>
              {mealTypes.map((mt) => {
                const m = meals[mt] || {};
                const Icon = mealIcons[mt];
                return (
                  <tr key={mt}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--sp-2)' }}>
                        <Icon size={15} color="var(--accent)" />
                        <span style={{ fontWeight: 500 }}>{mt.charAt(0).toUpperCase() + mt.slice(1)}</span>
                      </div>
                    </td>
                    <td style={{ textAlign: 'right', fontFamily: 'var(--font-mono)' }}>{m.predicted_students || '—'}</td>
                    <td style={{ textAlign: 'right', fontFamily: 'var(--font-mono)' }}>{m.predicted_consumption_kg?.toFixed(1) || '—'}</td>
                    <td style={{ textAlign: 'right', fontFamily: 'var(--font-mono)', fontWeight: 600, color: 'var(--accent)' }}>
                      {m.recommended_cooking_kg?.toFixed(1) || '—'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Tips */}
      <div className="card">
        <h2 className="card-title">
          <Lightbulb size={18} />
          Usage Tips
        </h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-3)' }}>
          {[
            'Use these predictions as guidelines. Actual consumption may vary based on student preferences and special events.',
            'Recommended quantities include a 10% buffer to ensure sufficient food while minimizing waste.',
            'Track actual consumption daily to improve prediction accuracy over time.',
          ].map((tip, i) => (
            <div key={i} style={{ display: 'flex', gap: 'var(--sp-3)', fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
              <span style={{ color: 'var(--accent)', fontWeight: 700, flexShrink: 0 }}>•</span>
              {tip}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}