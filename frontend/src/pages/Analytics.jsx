import React, { useState, useEffect } from 'react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Coffee, UtensilsCrossed, Moon } from 'lucide-react';
import Spinner from '../components/Spinner';
import StatCard from '../components/StatCard';
import ErrorBanner from '../components/ErrorBanner';
import { getAnalyticsTrends, getAnalyticsMeals } from '../api/client';

const mealMeta = {
  breakfast: { icon: Coffee, color: '#f59e0b' },
  lunch: { icon: UtensilsCrossed, color: '#14b8a6' },
  dinner: { icon: Moon, color: '#818cf8' },
};

export default function Analytics() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [trends, setTrends] = useState(null);
  const [meals, setMeals] = useState(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [t, m] = await Promise.all([getAnalyticsTrends(), getAnalyticsMeals()]);
      setTrends(t);
      setMeals(m);
    } catch (err) {
      setError(err.message || 'Failed to load analytics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  if (loading) return <Spinner text="Loading EcoSync Analytics..." />;
  if (error) return <ErrorBanner message={error} onRetry={fetchData} />;

  return (
    <div className="section-gap">
      <div className="page-header anim-1">
        <h1 className="page-title">Performance Analytics</h1>
        <p className="page-subtitle">Deep dive into operational efficiency and waste patterns</p>
      </div>

      {/* Meal waste cards */}
      <div className="grid-3 anim-2">
        {['breakfast', 'lunch', 'dinner'].map((m, i) => (
          <StatCard
            key={m}
            title={`${m.charAt(0).toUpperCase() + m.slice(1)} Waste`}
            value={meals?.[m]?.avg_wasted_kg?.toFixed(1)}
            unit="kg"
            color={meals?.[m]?.waste_pct > 20 ? 'var(--error)' : mealMeta[m].color}
            delay={i + 1}
          />
        ))}
      </div>

      {/* Waste % line chart */}
      <div className="card anim-3">
        <h2 className="card-title">Waste Percentage Trend</h2>
        <div className="chart-container">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={trends || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="date" stroke="var(--text-muted)" fontSize={11}
                tickFormatter={(v) => { const d = new Date(v); return `${d.getMonth()+1}/${d.getDate()}`; }} />
              <YAxis stroke="var(--text-muted)" fontSize={11} domain={[0, 30]} />
              <Tooltip
                contentStyle={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 'var(--r-lg)', fontSize: '0.8rem', color: 'var(--text-primary)' }}
                labelFormatter={(v) => new Date(v).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                formatter={(v) => [`${v.toFixed(1)}%`, 'Waste %']}
              />
              <Line type="monotone" dataKey="waste_pct" stroke="var(--accent)" strokeWidth={2.5}
                dot={{ fill: 'var(--accent)', strokeWidth: 0, r: 3 }}
                activeDot={{ r: 6, fill: 'var(--accent)', stroke: 'var(--bg-surface)', strokeWidth: 2 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Waste kg bar chart */}
      <div className="card anim-4">
        <h2 className="card-title">Volumetric Waste Analysis (kg)</h2>
        <div className="chart-container">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={trends || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="date" stroke="var(--text-muted)" fontSize={11}
                tickFormatter={(v) => { const d = new Date(v); return `${d.getMonth()+1}/${d.getDate()}`; }} />
              <YAxis stroke="var(--text-muted)" fontSize={11} />
              <Tooltip
                contentStyle={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 'var(--r-lg)', fontSize: '0.8rem', color: 'var(--text-primary)' }}
                labelFormatter={(v) => new Date(v).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                formatter={(v) => [`${v.toFixed(1)} kg`, 'Waste']}
              />
              <Bar dataKey="waste_kg" fill="var(--secondary)" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Meal performance */}
      <div className="card anim-5">
        <h2 className="card-title">Meal Segment Performance</h2>
        <div className="grid-3">
          {['breakfast', 'lunch', 'dinner'].map((m) => {
            const data = meals?.[m];
            const meta = mealMeta[m];
            const Icon = meta.icon;
            return (
              <div key={m} style={{
                padding: 'var(--sp-5)', background: 'var(--bg-elevated)',
                borderRadius: 'var(--r-lg)', border: '1px solid var(--border-light)',
                transition: 'all 0.3s ease',
              }} className="hover-lift">
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--sp-2)', marginBottom: 'var(--sp-3)' }}>
                  <Icon size={16} color={meta.color} />
                  <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>
                    {m.charAt(0).toUpperCase() + m.slice(1)}
                  </span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-2)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Avg. Waste</span>
                    <span className="mono" style={{ color: data?.waste_pct > 20 ? 'var(--error)' : meta.color, fontFamily: 'var(--font-mono)', fontWeight: 500 }}>
                      {data?.avg_wasted_kg?.toFixed(1) || '—'} kg
                    </span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Waste %</span>
                    <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 500, color: data?.waste_pct > 20 ? 'var(--error)' : meta.color }}>
                      {data?.waste_pct?.toFixed(1) || '—'}%
                    </span>
                  </div>
                  {/* Progress bar */}
                  <div style={{ marginTop: 'var(--sp-1)', height: 4, background: 'var(--border)', borderRadius: 'var(--r-full)', overflow: 'hidden' }}>
                    <div style={{
                      height: '100%', width: `${Math.min(data?.waste_pct || 0, 100)}%`,
                      background: data?.waste_pct > 20 ? 'var(--error)' : meta.color,
                      borderRadius: 'var(--r-full)',
                      transition: 'width 1s cubic-bezier(0.34, 1.56, 0.64, 1)',
                    }} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}