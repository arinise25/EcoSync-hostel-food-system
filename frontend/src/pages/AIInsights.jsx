import React, { useState, useEffect } from 'react';
import { Sparkles, Zap, Leaf, AlertTriangle } from 'lucide-react';
import Spinner from '../components/Spinner';
import ErrorBanner from '../components/ErrorBanner';
import { getAIInsights } from '../api/client';

export default function AIInsights() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [insights, setInsights] = useState(null);

  const fetchInsights = async () => {
    try {
      setLoading(true); setError(null);
      const data = await getAIInsights();
      setInsights(data);
    } catch (err) {
      setError(err.message || 'Failed to load AI insights');
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchInsights(); }, []);

  if (loading) return <Spinner text="Syncing with EcoSync AI..." />;
  if (error) return <ErrorBanner message={error} onRetry={fetchInsights} />;

  const recs = insights?.recommendations || [];

  return (
    <div className="section-gap">
      <div className="page-header anim-1">
        <h1 className="page-title">Strategic Insights</h1>
        <p className="page-subtitle">AI-powered operational analysis and strategic recommendations</p>
      </div>

      {/* Overall Assessment */}
      <div className="card anim-2" style={{ borderColor: 'var(--border-accent)' }}>
        <h2 className="card-title"><Sparkles size={18} /> Strategic Overview</h2>
        <p style={{ fontSize: '1rem', color: 'var(--text-primary)', lineHeight: 1.7, fontWeight: 500 }}>
          {insights?.overall_assessment || 'No assessment available.'}
        </p>
      </div>

      {/* Key Insights */}
      {insights?.key_insights?.length > 0 && (
        <div className="card anim-3">
          <h2 className="card-title"><Zap size={18} /> Critical Findings</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-3)' }}>
            {insights.key_insights.map((item, i) => (
              <div key={i} style={{
                display: 'flex', gap: 'var(--sp-3)', padding: 'var(--sp-4)',
                background: 'var(--bg-elevated)', borderRadius: 'var(--r-lg)',
                border: '1px solid var(--border-light)',
              }}>
                <span style={{ color: 'var(--accent)', fontWeight: 800, flexShrink: 0, fontSize: '0.9rem' }}>
                  {i + 1}.
                </span>
                <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                  {item}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recommendations */}
      {recs.length > 0 && (
        <div className="card anim-4">
          <h2 className="card-title">Actionable Recommendations</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-3)' }}>
            {recs.map((rec, i) => (
              <div key={i} style={{
                padding: 'var(--sp-5)', background: 'var(--bg-elevated)',
                borderRadius: 'var(--r-lg)', border: '1px solid var(--border-light)',
              }}>
                <span className={`badge badge-${rec.priority?.toLowerCase() || 'low'}`} style={{ marginBottom: 8, display: 'inline-block' }}>
                  {rec.priority} PRIORITY
                </span>
                <p style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-primary)', margin: '0 0 4px' }}>
                  {rec.action}
                </p>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>{rec.impact}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Diagnosis + Sustainability Tip */}
      <div className="grid-2 anim-5">
        <div className="card">
          <h2 className="card-title"><AlertTriangle size={18} /> Waste Diagnosis</h2>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
            {insights?.waste_diagnosis || 'No diagnosis available.'}
          </p>
        </div>
        <div className="card">
          <h2 className="card-title"><Leaf size={18} /> Sustainability Strategy</h2>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
            {insights?.sustainability_tip || 'No strategy available.'}
          </p>
        </div>
      </div>
    </div>
  );
}
