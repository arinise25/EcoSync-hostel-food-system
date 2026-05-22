import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Sparkles, TrendingUp, TrendingDown, Minus, Download, ArrowRightCircle } from 'lucide-react';
import Spinner from '../components/Spinner';
import StatCard from '../components/StatCard';
import SustainabilityRing from '../components/SustainabilityRing';
import ErrorBanner from '../components/ErrorBanner';
import { getAnalyticsSummary, getAnalyticsTrends, getAIInsights } from '../api/client';

export default function Dashboard() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [summary, setSummary] = useState(null);
  const [trends, setTrends] = useState(null);
  const [insights, setInsights] = useState(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [s, t, i] = await Promise.all([
        getAnalyticsSummary(),
        getAnalyticsTrends(),
        getAIInsights(),
      ]);
      setSummary(s);
      setTrends(t);
      setInsights(i);
    } catch (err) {
      setError(err.message || 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  if (loading) return <Spinner text="Initializing EcoSync..." />;
  if (error) return <ErrorBanner message={error} onRetry={fetchData} />;

  const recs = insights?.recommendations?.slice(0, 3) || [];

  return (
    <div className="section-gap">
      {/* Header */}
      <div className="page-header anim-1">
        <h1 className="page-title">Operations Overview</h1>
        <p className="page-subtitle">
          Advanced analytics and sustainability monitoring dashboard
        </p>
      </div>

      {/* Stat cards */}
      <div className="grid-3 anim-2 reveal">
        <StatCard
          title="Waste Percentage"
          value={summary?.waste_percentage?.toFixed(1)}
          unit="%"
          color={summary?.waste_percentage > 20 ? 'var(--error)' : 'var(--warning)'}
          delay={1}
        />
        <StatCard
          title="Efficiency Score"
          value={summary?.efficiency_score?.toFixed(1)}
          unit="%"
          color="var(--accent)"
          delay={2}
        />
        <StatCard
          title="Carbon Footprint"
          value={summary?.carbon_footprint_kg?.toFixed(0)}
          unit="kg CO₂e"
          color="var(--warning)"
          delay={3}
        />
        <StatCard
          title="Cost Wasted"
          value={summary?.cost_wasted?.toFixed(0)}
          unit="₹"
          color="var(--error)"
          delay={4}
        />
        <StatCard
          title="Projected Savings"
          value={summary?.projected_savings?.toFixed(0)}
          unit="₹"
          color="var(--success)"
          delay={5}
        />
        <StatCard
          title="Total Records"
          value={summary?.total_records}
          delay={6}
        />
      </div>

      {/* Ring + AI Assessment */}
      <div className="grid-2 anim-3 reveal" style={{ marginBottom: 'var(--sp-6)' }}>
        <div className="card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 220 }}>
          <SustainabilityRing score={summary?.sustainability_score || 0} />
        </div>

        <div className="card">
          <h2 className="card-title">
            <Sparkles size={18} color="var(--accent)" />
            Strategic Intelligence
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-3)' }}>
            <p style={{ fontSize: '1rem', fontWeight: 500, color: 'var(--text-primary)', lineHeight: 1.6 }}>
              {insights?.strategic_overview || 'Analyzing operations...'}
            </p>
            <div style={{ padding: 'var(--sp-3)', background: 'var(--bg-elevated)', borderRadius: 'var(--r-md)', borderLeft: '4px solid var(--accent)' }}>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontStyle: 'italic' }}>
                Verdict: {insights?.overall_assessment || 'No assessment available'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Waste Trend Chart */}
      <div className="card anim-4 reveal">
        <h2 className="card-title">Waste Trend (Last 15 Days)</h2>
        <div className="chart-container" style={{ contain: 'layout paint' }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={trends || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis
                dataKey="date" stroke="var(--text-muted)" fontSize={11}
                tickFormatter={(v) => { const d = new Date(v); return `${d.getMonth()+1}/${d.getDate()}`; }}
              />
              <YAxis stroke="var(--text-muted)" fontSize={11} />
              <Tooltip
                contentStyle={{
                  background: 'var(--bg-surface)', border: '1px solid var(--border)',
                  borderRadius: 'var(--r-lg)', fontSize: '0.8rem', color: 'var(--text-primary)',
                }}
                labelFormatter={(v) => new Date(v).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
              />
              <Line
                type="monotone" dataKey="waste_pct"
                stroke="var(--accent)" strokeWidth={2.5}
                dot={{ fill: 'var(--accent)', strokeWidth: 0, r: 3 }}
                activeDot={{ r: 6, fill: 'var(--accent)', stroke: 'var(--bg-surface)', strokeWidth: 2 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Insights & Recommendations Grid */}
      <div className="grid-2 anim-5 reveal">
        {/* Most Wasted Dishes */}
        {summary?.most_wasted_dishes && summary.most_wasted_dishes.length > 0 && (
          <div className="card">
            <h2 className="card-title">Worst Performing Dishes</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-3)' }}>
              {summary.most_wasted_dishes.map((dish, i) => (
                <div key={i} style={{
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 'var(--sp-3) var(--sp-4)',
                  background: 'var(--bg-elevated)', borderRadius: 'var(--r-lg)', border: '1px solid var(--border-light)'
                }}>
                  <div>
                    <p style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>{dish.name}</p>
                    <span className="badge badge-info" style={{ marginTop: '4px' }}>{dish.meal_type}</span>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <p className="mono" style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--error)', margin: 0 }}>
                      {dish.waste_pct}% Waste
                    </p>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', margin: 0 }}>
                      ₹{dish.cost_wasted} lost
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Strategic Recommendations */}
        {recs.length > 0 && (
          <div className="card">
            <h2 className="card-title">Strategic Recommendations</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-3)' }}>
              {recs.map((rec, i) => (
                <div key={i} style={{
                  display: 'flex', gap: 'var(--sp-4)', padding: 'var(--sp-4)',
                  background: 'var(--bg-elevated)', borderRadius: 'var(--r-lg)',
                  border: '1px solid var(--border-light)', flexWrap: 'wrap'
                }}>
                  <div style={{ flexShrink: 0, marginTop: 2 }}>
                    {rec.priority === 'HIGH' ? <TrendingUp size={18} color="var(--error)" /> :
                     rec.priority === 'MEDIUM' ? <Minus size={18} color="var(--warning)" /> :
                     <TrendingDown size={18} color="var(--success)" />}
                  </div>
                  <div style={{ flex: 1, minWidth: '200px' }}>
                    <span className={`badge badge-${rec.priority?.toLowerCase() || 'low'}`} style={{ marginBottom: 4, display: 'inline-block' }}>
                      {rec.priority}
                    </span>
                    <p style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)', margin: '0 0 2px' }}>
                      {rec.action}
                    </p>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', margin: 0 }}>
                      {rec.impact}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}