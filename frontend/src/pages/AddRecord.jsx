import React, { useState } from 'react';
import { PlusCircle, Eye } from 'lucide-react';
import { useToast } from '../components/Toast';
import { postRecord, getMenuCost, getTodayScheduledItem } from '../api/client';

const today = () => new Date().toISOString().split('T')[0];

export default function AddRecord() {
  const addToast = useToast();
  const [form, setForm] = useState({
    date: today(),
    meal_type: '',
    students_present: '',
    food_cooked_kg: '',
    food_consumed_kg: '',
    cost_per_kg: '50',
    menu_item_id: null,
    scheduled_item_name: ''
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const set = (key, val) => {
    setForm(prev => ({ ...prev, [key]: val }));
    setErrors(prev => ({ ...prev, [key]: null }));
    
    if (key === 'meal_type' && val) {
      // 1. Try to fetch today's specific scheduled item
      getTodayScheduledItem(val).then(res => {
        if (res && res.id) {
          setForm(prev => ({ 
            ...prev, 
            cost_per_kg: res.cost_per_kg.toString(),
            menu_item_id: res.id,
            scheduled_item_name: res.name
          }));
          addToast(`Detected Scheduled Dish: ${res.name}`, 'info');
        }
      }).catch(err => {
        // 2. Fallback to generic average cost
        setForm(prev => ({ ...prev, menu_item_id: null, scheduled_item_name: '' }));
        getMenuCost(val).then(res => {
          if (res && res.avg_cost_per_kg) {
            setForm(prev => ({ ...prev, cost_per_kg: res.avg_cost_per_kg.toString() }));
          }
        }).catch(() => console.log("No specific cost found"));
      });
    }
  };

  const validate = () => {
    const e = {};
    if (!form.date) e.date = 'Date is required';
    if (!form.meal_type) e.meal_type = 'Select a meal type';
    if (!form.students_present || +form.students_present <= 0) e.students_present = 'Must be greater than 0';
    if (!form.food_cooked_kg || +form.food_cooked_kg <= 0) e.food_cooked_kg = 'Must be greater than 0';
    if (!form.food_consumed_kg || +form.food_consumed_kg <= 0) e.food_consumed_kg = 'Must be greater than 0';
    if (+form.food_consumed_kg > +form.food_cooked_kg) e.food_consumed_kg = 'Cannot exceed food cooked';
    if (form.cost_per_kg && +form.cost_per_kg <= 0) e.cost_per_kg = 'Must be greater than 0';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      await postRecord({
        date: form.date,
        meal_type: form.meal_type,
        students_present: parseInt(form.students_present),
        food_cooked_kg: parseFloat(form.food_cooked_kg),
        food_consumed_kg: parseFloat(form.food_consumed_kg),
        cost_per_kg: parseFloat(form.cost_per_kg) || 50,
        menu_item_id: form.menu_item_id
      });
      addToast('Record synchronized successfully!', 'success');
      setForm({ date: today(), meal_type: '', students_present: '', food_cooked_kg: '', food_consumed_kg: '', cost_per_kg: '50', menu_item_id: null, scheduled_item_name: '' });
    } catch (err) {
      addToast(err?.response?.data?.detail || 'Synchronization failed', 'error');
    } finally { setSubmitting(false); }
  };

  const wasteKg = Math.max(0, (+form.food_cooked_kg || 0) - (+form.food_consumed_kg || 0));
  const wastePct = +form.food_cooked_kg > 0 ? ((wasteKg / +form.food_cooked_kg) * 100).toFixed(1) : 0;

  return (
    <div className="section-gap">
      <div className="page-header anim-1">
        <h1 className="page-title">Synchronize Record</h1>
        <p className="page-subtitle">Input operational data for EcoSync processing</p>
      </div>

      <div className="grid-2">
        {/* Form */}
        <div className="card anim-2">
          <h2 className="card-title"><PlusCircle size={18} /> New Entry</h2>
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-5)' }}>
            {/* Date */}
            <div className="input-group">
              <label className="input-label">Operating Date</label>
              <input type="date" className={`input-field ${errors.date ? 'input-error' : ''}`}
                value={form.date} onChange={(e) => set('date', e.target.value)} />
              {errors.date && <span className="input-hint">{errors.date}</span>}
            </div>

            {/* Meal Type */}
            <div className="input-group">
              <label className="input-label">Meal Category</label>
              <div className="meal-selector">
                {['breakfast', 'lunch', 'dinner'].map((m) => (
                  <button type="button" key={m}
                    className={`meal-option ${form.meal_type === m ? 'selected' : ''}`}
                    onClick={() => set('meal_type', m)}>
                    {m.charAt(0).toUpperCase() + m.slice(1)}
                  </button>
                ))}
              </div>
              {form.scheduled_item_name && (
                <div style={{ marginTop: 'var(--sp-2)', padding: 'var(--sp-2) var(--sp-3)', background: 'var(--accent-subtle)', borderRadius: 'var(--r-md)', border: '1px solid var(--border-accent)', display: 'flex', alignItems: 'center', gap: 'var(--sp-2)' }}>
                  <span className="badge badge-info">Linked Dish</span>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-primary)', fontWeight: 500 }}>{form.scheduled_item_name}</span>
                </div>
              )}
              {errors.meal_type && <span className="input-hint">{errors.meal_type}</span>}
            </div>

            <div className="grid-2" style={{ gap: 'var(--sp-4)' }}>
              <div className="input-group">
                <label className="input-label">Student Count</label>
                <input type="number" className={`input-field ${errors.students_present ? 'input-error' : ''}`}
                  placeholder="200" value={form.students_present}
                  onChange={(e) => set('students_present', e.target.value)} />
              </div>
              <div className="input-group">
                <label className="input-label">Cost/kg (₹)</label>
                <input type="number" className={`input-field ${errors.cost_per_kg ? 'input-error' : ''}`}
                  value={form.cost_per_kg} onChange={(e) => set('cost_per_kg', e.target.value)} />
              </div>
            </div>

            <div className="grid-2" style={{ gap: 'var(--sp-4)' }}>
              <div className="input-group">
                <label className="input-label">Cooked (kg)</label>
                <input type="number" step="0.1" className={`input-field ${errors.food_cooked_kg ? 'input-error' : ''}`}
                  value={form.food_cooked_kg} onChange={(e) => set('food_cooked_kg', e.target.value)} />
              </div>
              <div className="input-group">
                <label className="input-label">Consumed (kg)</label>
                <input type="number" step="0.1" className={`input-field ${errors.food_consumed_kg ? 'input-error' : ''}`}
                  value={form.food_consumed_kg} onChange={(e) => set('food_consumed_kg', e.target.value)} />
              </div>
            </div>

            <button type="submit" className="btn btn-primary" disabled={submitting}
              style={{ width: '100%', padding: 'var(--sp-4)', fontSize: '0.9rem', marginTop: 'var(--sp-2)' }}>
              {submitting ? 'Synchronizing...' : 'Submit to EcoSync'}
            </button>
          </form>
        </div>

        {/* Preview */}
        <div className="card anim-3" style={{ alignSelf: 'start' }}>
          <h2 className="card-title"><Eye size={18} /> Intelligent Preview</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-4)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
              <span style={{ color: 'var(--text-muted)' }}>Date</span>
              <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-primary)' }}>{form.date || '—'}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
              <span style={{ color: 'var(--text-muted)' }}>Category</span>
              <span style={{ color: 'var(--accent)', fontWeight: 600, textTransform: 'capitalize' }}>{form.meal_type || '—'}</span>
            </div>

            <div style={{ borderTop: '1px solid var(--border)', paddingTop: 'var(--sp-4)', marginTop: 'var(--sp-2)' }}>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 'var(--sp-3)' }}>
                Operational Efficiency
              </p>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: 'var(--sp-2)' }}>
                <span style={{ color: 'var(--text-muted)' }}>Waste Volume</span>
                <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 600, color: wasteKg > 0 ? 'var(--error)' : 'var(--success)' }}>
                  {wasteKg.toFixed(1)} kg
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: 'var(--sp-3)' }}>
                <span style={{ color: 'var(--text-muted)' }}>Waste Index</span>
                <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 600, color: wastePct > 20 ? 'var(--error)' : wastePct > 10 ? 'var(--warning)' : 'var(--success)' }}>
                  {wastePct}%
                </span>
              </div>
              {/* Waste bar */}
              <div style={{ height: 6, background: 'var(--border)', borderRadius: 'var(--r-full)', overflow: 'hidden' }}>
                <div style={{
                  height: '100%', width: `${Math.min(wastePct, 100)}%`,
                  background: wastePct > 20 ? 'var(--error)' : wastePct > 10 ? 'var(--warning)' : 'var(--success)',
                  borderRadius: 'var(--r-full)', transition: 'all 0.6s cubic-bezier(0.34, 1.56, 0.64, 1)',
                }} />
              </div>
            </div>

            {+form.food_cooked_kg > 0 && (
              <div style={{ borderTop: '1px solid var(--border)', paddingTop: 'var(--sp-4)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Economic Leakage</span>
                  <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--error)' }}>
                    ₹{(wasteKg * (+form.cost_per_kg || 50)).toFixed(0)}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}