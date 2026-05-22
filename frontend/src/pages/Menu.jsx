import React, { useState, useEffect, useRef } from 'react';
import { BookOpen, Plus, Trash2, Coffee, UtensilsCrossed, Moon, Calendar, Upload, ChevronLeft, ChevronRight } from 'lucide-react';
import { useToast } from '../components/Toast';
import { getMenuItems, postMenuItem, deleteMenuItem, getSchedule, postSchedule, uploadScheduleCSV } from '../api/client';
import Spinner from '../components/Spinner';
import ErrorBanner from '../components/ErrorBanner';

const mealMeta = {
  breakfast: { icon: Coffee, color: '#f59e0b' },
  lunch: { icon: UtensilsCrossed, color: '#14b8a6' },
  dinner: { icon: Moon, color: '#818cf8' },
  any: { icon: BookOpen, color: '#a78bfa' }
};

const MEALS = ['breakfast', 'lunch', 'dinner'];

export default function Menu() {
  const addToast = useToast();
  const [activeTab, setActiveTab] = useState('routine');
  
  const [items, setItems] = useState([]);
  const [schedule, setSchedule] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const [form, setForm] = useState({ name: '', meal_type: 'any', cost_per_kg: '' });
  const [submitting, setSubmitting] = useState(false);
  const fileInputRef = useRef(null);

  // Calendar State
  const [startDate, setStartDate] = useState(() => new Date().toISOString().split('T')[0]);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [itemsData, scheduleData] = await Promise.all([
        getMenuItems(),
        getSchedule()
      ]);
      setItems(itemsData);
      setSchedule(scheduleData);
    } catch (err) {
      setError(err.message || 'Failed to load menu data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleAddDish = async (e) => {
    e.preventDefault();
    if (!form.name || !form.cost_per_kg) return;
    setSubmitting(true);
    try {
      const newItem = await postMenuItem({
        name: form.name,
        meal_type: form.meal_type,
        cost_per_kg: parseFloat(form.cost_per_kg),
      });
      setItems(prev => [...prev, newItem].sort((a,b) => a.meal_type.localeCompare(b.meal_type) || a.name.localeCompare(b.name)));
      addToast('Dish synchronized with EcoSync library', 'success');
      setForm({ name: '', meal_type: 'any', cost_per_kg: '' });
    } catch (err) {
      addToast(err?.response?.data?.detail || 'Failed to add dish', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteDish = async (id) => {
    if (!window.confirm('Delete this dish? It will be removed from the schedule as well.')) return;
    try {
      await deleteMenuItem(id);
      setItems(prev => prev.filter(i => i.id !== id));
      setSchedule(prev => prev.filter(s => s.menu_item_id !== id));
      addToast('Dish removed from ecosystem', 'success');
    } catch (err) {
      addToast('Failed to delete dish', 'error');
    }
  };

  const handleScheduleChange = async (dateStr, meal, itemId) => {
    if (!itemId) return;
    try {
      await postSchedule({
        date: dateStr,
        meal_type: meal,
        menu_item_id: parseInt(itemId)
      });
      addToast('Operational schedule updated', 'success');
      // Optimistic update
      setSchedule(prev => {
        const filtered = prev.filter(s => !(s.date === dateStr && s.meal_type === meal));
        return [...filtered, { date: dateStr, meal_type: meal, menu_item_id: parseInt(itemId) }];
      });
    } catch (err) {
      addToast('Failed to update schedule', 'error');
      fetchData(); // Revert
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      setLoading(true);
      const res = await uploadScheduleCSV(file);
      addToast(res.detail || 'Monthly Cycle Processed Successfully', 'success');
      await fetchData();
    } catch (err) {
      addToast(err?.response?.data?.detail || 'Cycle processing failed', 'error');
    } finally {
      setLoading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  // Generate 7 days to show in the view starting from startDate
  const displayDates = [];
  const start = new Date(startDate);
  for (let i = 0; i < 7; i++) {
    const d = new Date(start);
    d.setDate(d.getDate() + i);
    displayDates.push(d.toISOString().split('T')[0]);
  }

  const shiftDates = (days) => {
    const d = new Date(startDate);
    d.setDate(d.getDate() + days);
    setStartDate(d.toISOString().split('T')[0]);
  };

  if (loading && items.length === 0) return <Spinner text="Loading EcoSync Menu System..." />;

  const getScheduledItemId = (dateStr, meal) => {
    const s = schedule.find(x => x.date === dateStr && x.meal_type === meal);
    return s ? s.menu_item_id : '';
  };

  return (
    <div className="section-gap">
      <div className="page-header anim-1" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1 className="page-title">Resource Planning</h1>
          <p className="page-subtitle">Manage operational cycles and resource library</p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <input 
            type="file" 
            accept=".csv" 
            ref={fileInputRef} 
            style={{ display: 'none' }} 
            onChange={handleFileUpload} 
          />
          <button className="btn btn-secondary" onClick={() => fileInputRef.current?.click()}>
            <Upload size={16} /> Batch Upload Cycles
          </button>
        </div>
      </div>

      {error && <ErrorBanner message={error} onRetry={fetchData} />}

      {/* Tabs */}
      <div className="anim-2" style={{ display: 'flex', gap: 'var(--sp-2)', borderBottom: '1px solid var(--border)', paddingBottom: 'var(--sp-2)' }}>
        <button 
          className={`btn ${activeTab === 'routine' ? 'btn-primary' : 'btn-ghost'}`} 
          onClick={() => setActiveTab('routine')}
        >
          <Calendar size={16} /> Operational Cycle
        </button>
        <button 
          className={`btn ${activeTab === 'library' ? 'btn-primary' : 'btn-ghost'}`} 
          onClick={() => setActiveTab('library')}
        >
          <UtensilsCrossed size={16} /> Resource Library
        </button>
      </div>

      {activeTab === 'routine' && (
        <div className="card anim-3">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--sp-4)' }}>
            <h2 className="card-title" style={{ margin: 0 }}>Active Operational Cycle</h2>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--sp-2)' }}>
              <button className="btn-ghost" onClick={() => shiftDates(-7)} style={{ padding: '6px' }}><ChevronLeft size={20} /></button>
              <input 
                type="date" 
                className="input-field" 
                value={startDate} 
                onChange={(e) => setStartDate(e.target.value)}
                style={{ padding: '6px 12px', width: 'auto', background: 'var(--bg-elevated)', border: '1px solid var(--border)' }}
              />
              <button className="btn-ghost" onClick={() => shiftDates(7)} style={{ padding: '6px' }}><ChevronRight size={20} /></button>
            </div>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table className="data-table" style={{ minWidth: '800px' }}>
              <thead>
                <tr>
                  <th>Cycle Date</th>
                  <th>Breakfast</th>
                  <th>Lunch</th>
                  <th>Dinner</th>
                </tr>
              </thead>
              <tbody>
                {displayDates.map((dateStr, i) => {
                  const dateObj = new Date(dateStr);
                  const isToday = dateStr === new Date().toISOString().split('T')[0];
                  
                  return (
                    <tr key={dateStr} style={{ background: isToday ? 'var(--accent-subtle)' : 'transparent' }}>
                      <td style={{ fontWeight: 600 }}>
                        {dateObj.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                        {isToday && <span className="badge badge-info" style={{ marginLeft: 8 }}>Today</span>}
                      </td>
                      {MEALS.map(meal => (
                        <td key={meal}>
                          <select 
                            className="input-field" 
                            style={{ padding: '8px', fontSize: '0.85rem', background: 'var(--bg-surface)', border: '1px solid var(--border)' }}
                            value={getScheduledItemId(dateStr, meal)}
                            onChange={(e) => handleScheduleChange(dateStr, meal, e.target.value)}
                          >
                            <option value="">-- Unassigned --</option>
                            {items.filter(item => item.meal_type === meal || item.meal_type === 'any').map(item => (
                              <option key={item.id} value={item.id}>{item.name}</option>
                            ))}
                          </select>
                        </td>
                      ))}
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'library' && (
        <div className="grid-2 anim-3" style={{ gridTemplateColumns: '1fr 2fr' }}>
          <div className="card" style={{ alignSelf: 'start' }}>
            <h2 className="card-title"><Plus size={18} /> New Resource</h2>
            <form onSubmit={handleAddDish} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-4)' }}>
              <div className="input-group">
                <label className="input-label">Resource Name</label>
                <input type="text" className="input-field" placeholder="e.g. Masala Dosa" 
                  value={form.name} onChange={(e) => setForm(prev => ({...prev, name: e.target.value}))} required />
              </div>
              <div className="input-group">
                <label className="input-label">Operating Category</label>
                <select className="input-field" value={form.meal_type} 
                  onChange={(e) => setForm(prev => ({...prev, meal_type: e.target.value}))}>
                  <option value="any">General</option>
                  <option value="breakfast">Breakfast</option>
                  <option value="lunch">Lunch</option>
                  <option value="dinner">Dinner</option>
                </select>
              </div>
              <div className="input-group">
                <label className="input-label">Economic Unit Cost (₹/kg)</label>
                <input type="number" step="0.5" className="input-field" 
                  value={form.cost_per_kg} onChange={(e) => setForm(prev => ({...prev, cost_per_kg: e.target.value}))} required min="0.5" />
              </div>
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? 'Processing...' : 'Register Resource'}
              </button>
            </form>
          </div>

          <div className="card">
            <h2 className="card-title"><BookOpen size={18} /> Resource Ecosystem</h2>
            {items.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', textAlign: 'center', padding: 'var(--sp-6)' }}>
                No resources registered in the ecosystem.
              </p>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Resource</th>
                      <th>Category</th>
                      <th style={{ textAlign: 'right' }}>Unit Cost</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((item, i) => {
                      const meta = mealMeta[item.meal_type] || mealMeta.any;
                      const Icon = meta.icon;
                      return (
                        <tr key={item.id} className="hover-lift">
                          <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{item.name}</td>
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--sp-2)', fontSize: '0.85rem', color: meta.color }}>
                              <Icon size={14} />
                              <span style={{ textTransform: 'capitalize' }}>{item.meal_type}</span>
                            </div>
                          </td>
                          <td style={{ textAlign: 'right', fontFamily: 'var(--font-mono)', fontWeight: 600 }}>₹{item.cost_per_kg.toFixed(2)}</td>
                          <td style={{ textAlign: 'right' }}>
                            <button onClick={() => handleDeleteDish(item.id)} className="btn-ghost" aria-label="Delete" style={{ padding: '4px', color: 'var(--error)', opacity: 0.6 }}>
                              <Trash2 size={16} />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
