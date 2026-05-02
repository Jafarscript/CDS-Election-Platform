'use client';
import { useState, useEffect } from 'react';

export default function CandidatesPage() {
  const [candidates, setCandidates] = useState([]);
  const [positions, setPositions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [form, setForm] = useState({ name: '', position: '', pictureUrl: '', bio: '' });
  const [editingId, setEditingId] = useState(null);

  const token = typeof window !== 'undefined' ? localStorage.getItem('admin_token') : '';
  const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };

  async function fetchData() {
    try {
      const [candRes, posRes] = await Promise.all([
        fetch('/api/admin/candidate', { headers }),
        fetch('/api/admin/position', { headers }),
      ]);
      const candData = await candRes.json();
      const posData = await posRes.json();
      setCandidates(candData.candidates || []);
      setPositions(posData.positions || []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { fetchData(); }, []);

  function flash(type, msg) {
    if (type === 'success') { setSuccess(msg); setTimeout(() => setSuccess(''), 3000); }
    else { setError(msg); setTimeout(() => setError(''), 4000); }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const url = editingId ? `/api/admin/candidate/${editingId}` : '/api/admin/candidate';
      const method = editingId ? 'PATCH' : 'POST';
      const res = await fetch(url, { method, headers, body: JSON.stringify(form) });
      const data = await res.json();
      if (!res.ok) { flash('error', data.error); return; }
      flash('success', editingId ? 'Candidate updated' : 'Candidate added');
      setForm({ name: '', position: '', pictureUrl: '', bio: '' });
      setEditingId(null);
      fetchData();
    } finally {
      setSaving(false);
    }
  }

  async function deleteCandidate(id, name) {
    if (!confirm(`Delete "${name}"? This cannot be undone.`)) return;
    await fetch(`/api/admin/candidate/${id}`, { method: 'DELETE', headers });
    flash('success', 'Candidate deleted');
    fetchData();
  }

  function startEdit(c) {
    setEditingId(c._id);
    setForm({ name: c.name, position: c.position, pictureUrl: c.pictureUrl || '', bio: c.bio || '' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  const grouped = candidates.reduce((acc, c) => {
    if (!acc[c.position]) acc[c.position] = [];
    acc[c.position].push(c);
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold" style={{ color: 'var(--navy-deep)' }}>
        Manage Candidates
      </h1>

      {/* Form */}
      <div className="rounded-xl p-5 shadow-sm" style={{ background: 'white', border: '1px solid rgba(10,15,46,0.08)' }}>
        <h2 className="font-semibold mb-4" style={{ color: 'var(--navy-deep)' }}>
          {editingId ? '✏️ Edit Candidate' : '+ Add New Candidate'}
        </h2>

        {error && <div className="mb-3 p-3 rounded-lg text-sm text-red-700" style={{ background: '#fef2f2' }}>{error}</div>}
        {success && <div className="mb-3 p-3 rounded-lg text-sm text-green-700" style={{ background: '#f0fdf4' }}>{success}</div>}

        <form onSubmit={handleSubmit} className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold tracking-widest uppercase mb-1" style={{ color: 'var(--text-secondary)' }}>
              Full Name *
            </label>
            <input
              type="text"
              value={form.name}
              onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
              className="w-full px-3 py-2 rounded-lg outline-none text-sm"
              style={{ border: '2px solid rgba(10,15,46,0.12)', color: 'var(--navy-deep)' }}
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold tracking-widest uppercase mb-1" style={{ color: 'var(--text-secondary)' }}>
              Position *
            </label>
            <select
              value={form.position}
              onChange={e => setForm(p => ({ ...p, position: e.target.value }))}
              className="w-full px-3 py-2 rounded-lg outline-none text-sm"
              style={{ border: '2px solid rgba(10,15,46,0.12)', color: 'var(--navy-deep)' }}
              required
            >
              <option value="">-- Select Position --</option>
              {positions.map(pos => (
                <option key={pos._id} value={pos.title}>{pos.title}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold tracking-widest uppercase mb-1" style={{ color: 'var(--text-secondary)' }}>
              Photo URL
            </label>
            <input
              type="url"
              value={form.pictureUrl}
              onChange={e => setForm(p => ({ ...p, pictureUrl: e.target.value }))}
              placeholder="https://..."
              className="w-full px-3 py-2 rounded-lg outline-none text-sm"
              style={{ border: '2px solid rgba(10,15,46,0.12)', color: 'var(--navy-deep)' }}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold tracking-widest uppercase mb-1" style={{ color: 'var(--text-secondary)' }}>
              Bio / Tagline
            </label>
            <input
              type="text"
              value={form.bio}
              onChange={e => setForm(p => ({ ...p, bio: e.target.value }))}
              placeholder="Short description"
              className="w-full px-3 py-2 rounded-lg outline-none text-sm"
              style={{ border: '2px solid rgba(10,15,46,0.12)', color: 'var(--navy-deep)' }}
            />
          </div>

          <div className="md:col-span-2 flex gap-2">
            <button type="submit" disabled={saving}
              className="px-5 py-2 rounded-lg text-sm font-semibold transition-all"
              style={{ background: 'var(--navy-deep)', color: 'white' }}>
              {saving ? 'Saving...' : editingId ? 'Update' : 'Add Candidate'}
            </button>
            {editingId && (
              <button type="button" onClick={() => { setEditingId(null); setForm({ name: '', position: '', pictureUrl: '', bio: '' }); }}
                className="px-5 py-2 rounded-lg text-sm font-semibold"
                style={{ background: 'rgba(10,15,46,0.08)', color: 'var(--navy-deep)' }}>
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Candidates list grouped by position */}
      {loading ? (
        <div className="text-center py-10 text-gray-400">Loading...</div>
      ) : Object.keys(grouped).length === 0 ? (
        <div className="text-center py-10 text-gray-400 rounded-xl" style={{ background: 'white' }}>
          No candidates yet. Add your first candidate above.
        </div>
      ) : (
        Object.entries(grouped).map(([position, cands]) => (
          <div key={position} className="rounded-xl overflow-hidden shadow-sm"
            style={{ background: 'white', border: '1px solid rgba(10,15,46,0.08)' }}>
            <div className="px-5 py-3 flex items-center justify-between"
              style={{ background: 'var(--navy-deep)', borderBottom: '1px solid rgba(201,162,39,0.2)' }}>
              <h3 className="font-display font-bold text-white">{position}</h3>
              <span className="text-xs px-2 py-0.5 rounded-full font-code"
                style={{ background: 'rgba(201,162,39,0.2)', color: 'var(--gold)' }}>
                {cands.length} candidate{cands.length !== 1 ? 's' : ''}
              </span>
            </div>
            <div className="divide-y" style={{ divideColor: 'rgba(10,15,46,0.06)' }}>
              {cands.map(c => (
                <div key={c._id} className="flex items-center gap-4 px-5 py-3">
                  <div className="w-10 h-10 rounded-full overflow-hidden shrink-0 flex items-center justify-center"
                    style={{ background: 'rgba(10,15,46,0.06)' }}>
                    {c.pictureUrl ? (
                      <img src={c.pictureUrl} alt={c.name} className="w-full h-full object-cover" />
                    ) : (
                      <span className="font-bold text-sm" style={{ color: 'var(--navy-deep)' }}>{c.name.charAt(0)}</span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm truncate" style={{ color: 'var(--navy-deep)' }}>{c.name}</p>
                    {c.bio && <p className="text-xs text-gray-400 truncate">{c.bio}</p>}
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <button onClick={() => startEdit(c)}
                      className="text-xs px-3 py-1.5 rounded-lg font-semibold transition-all"
                      style={{ background: 'rgba(201,162,39,0.1)', color: '#7a6020' }}>
                      Edit
                    </button>
                    <button onClick={() => deleteCandidate(c._id, c.name)}
                      className="text-xs px-3 py-1.5 rounded-lg font-semibold transition-all"
                      style={{ background: '#fef2f2', color: '#dc2626' }}>
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))
      )}
    </div>
  );
}