'use client';
import { useState, useEffect } from 'react';

export default function PositionsPage() {
  const [positions, setPositions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ title: '', minPercentage: 50, order: 0 });
  const [message, setMessage] = useState({ type: '', text: '' });

  const token = typeof window !== 'undefined' ? localStorage.getItem('admin_token') : '';
  const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };

  async function fetchPositions() {
    try {
      const res = await fetch('/api/admin/position', { headers });
      const data = await res.json();
      setPositions(data.positions || []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { fetchPositions(); }, []);

  function flash(type, text) {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: '', text: '' }), 3000);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/admin/position', { method: 'POST', headers, body: JSON.stringify(form) });
      const data = await res.json();
      if (!res.ok) { flash('error', data.error); return; }
      flash('success', 'Position created');
      setForm({ title: '', minPercentage: 50, order: 0 });
      fetchPositions();
    } finally {
      setSaving(false);
    }
  }

  async function deletePosition(id, title) {
    if (!confirm(`Delete "${title}"? Candidates assigned to this position will be affected.`)) return;
    await fetch(`/api/admin/position?id=${id}`, { method: 'DELETE', headers });
    flash('success', 'Position deleted');
    fetchPositions();
  }

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold" style={{ color: 'var(--navy-deep)' }}>
        Manage Positions
      </h1>

      {/* Form */}
      <div className="rounded-xl p-5 shadow-sm" style={{ background: 'white', border: '1px solid rgba(10,15,46,0.08)' }}>
        <h2 className="font-semibold mb-4" style={{ color: 'var(--navy-deep)' }}>+ Create New Position</h2>

        {message.text && (
          <div className="mb-3 p-3 rounded-lg text-sm"
            style={{ background: message.type === 'success' ? '#f0fdf4' : '#fef2f2',
                     color: message.type === 'success' ? '#15803d' : '#dc2626' }}>
            {message.text}
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid md:grid-cols-3 gap-4">
          <div className="md:col-span-1">
            <label className="block text-xs font-semibold tracking-widest uppercase mb-1" style={{ color: 'var(--text-secondary)' }}>
              Position Title *
            </label>
            <input
              type="text"
              value={form.title}
              onChange={e => setForm(p => ({ ...p, title: e.target.value }))}
              placeholder="e.g. President"
              className="w-full px-3 py-2 rounded-lg outline-none text-sm"
              style={{ border: '2px solid rgba(10,15,46,0.12)', color: 'var(--navy-deep)' }}
              required
            />
          </div>
          <div>
            <label className="block text-xs font-semibold tracking-widest uppercase mb-1" style={{ color: 'var(--text-secondary)' }}>
              Min. % to Win (single candidate)
            </label>
            <input
              type="number"
              min="1" max="100"
              value={form.minPercentage}
              onChange={e => setForm(p => ({ ...p, minPercentage: parseInt(e.target.value) }))}
              className="w-full px-3 py-2 rounded-lg outline-none text-sm"
              style={{ border: '2px solid rgba(10,15,46,0.12)', color: 'var(--navy-deep)' }}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold tracking-widest uppercase mb-1" style={{ color: 'var(--text-secondary)' }}>
              Display Order
            </label>
            <input
              type="number"
              min="0"
              value={form.order}
              onChange={e => setForm(p => ({ ...p, order: parseInt(e.target.value) }))}
              className="w-full px-3 py-2 rounded-lg outline-none text-sm"
              style={{ border: '2px solid rgba(10,15,46,0.12)', color: 'var(--navy-deep)' }}
            />
          </div>
          <div className="md:col-span-3">
            <button type="submit" disabled={saving}
              className="px-6 py-2 rounded-lg text-sm font-semibold"
              style={{ background: 'var(--navy-deep)', color: 'white' }}>
              {saving ? 'Creating...' : 'Create Position'}
            </button>
          </div>
        </form>
      </div>

      {/* Positions list */}
      <div className="rounded-xl overflow-hidden shadow-sm" style={{ background: 'white', border: '1px solid rgba(10,15,46,0.08)' }}>
        <div className="px-5 py-3" style={{ background: 'var(--navy-deep)' }}>
          <h2 className="font-display font-bold text-white">All Positions ({positions.length})</h2>
        </div>

        {loading ? (
          <div className="text-center py-10 text-gray-400">Loading...</div>
        ) : positions.length === 0 ? (
          <div className="text-center py-10 text-gray-400">No positions yet. Create your first position above.</div>
        ) : (
          <div className="divide-y">
            {positions.map((pos, idx) => (
              <div key={pos._id} className="flex items-center justify-between px-5 py-4">
                <div className="flex items-center gap-4">
                  <span className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold"
                    style={{ background: 'rgba(201,162,39,0.15)', color: 'var(--gold)' }}>
                    {idx + 1}
                  </span>
                  <div>
                    <p className="font-semibold" style={{ color: 'var(--navy-deep)' }}>{pos.title}</p>
                    <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                      Min. threshold: <strong>{pos.minPercentage}%</strong> · Order: {pos.order}
                    </p>
                  </div>
                </div>
                <button onClick={() => deletePosition(pos._id, pos.title)}
                  className="text-xs px-3 py-1.5 rounded-lg font-semibold"
                  style={{ background: '#fef2f2', color: '#dc2626' }}>
                  Delete
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}