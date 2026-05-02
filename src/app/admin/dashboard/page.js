'use client';
import { useState, useEffect } from 'react';

function StatCard({ label, value, sub, color }) {
  return (
    <div className="rounded-xl p-5 shadow-sm" style={{ background: 'white', border: '1px solid rgba(10,15,46,0.08)' }}>
      <p className="text-xs font-semibold tracking-widest uppercase mb-2" style={{ color: 'var(--text-secondary)' }}>
        {label}
      </p>
      <p className="font-display text-3xl font-bold" style={{ color: color || 'var(--navy-deep)' }}>{value}</p>
      {sub && <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>{sub}</p>}
    </div>
  );
}

export default function AdminDashboard() {
  const [settings, setSettings] = useState(null);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [electionForm, setElectionForm] = useState({
    electionTitle: '',
    electionYear: '',
    allowedBatches: '',
  });

  const token = typeof window !== 'undefined' ? localStorage.getItem('admin_token') : '';

  async function fetchData() {
    try {
      const [settingsRes, resultsRes] = await Promise.all([
        fetch('/api/admin/toggle-election', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/admin/results', { headers: { Authorization: `Bearer ${token}` } }),
      ]);
      const settingsData = await settingsRes.json();
      const resultsData = await resultsRes.json();

      if (settingsData.settings) {
        setSettings(settingsData.settings);
        setElectionForm({
          electionTitle: settingsData.settings.electionTitle || '',
          electionYear: settingsData.settings.electionYear || '',
          allowedBatches: (settingsData.settings.allowedBatches || []).join(', '),
        });
      }
      if (resultsData.summary) setSummary(resultsData.summary);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { fetchData(); }, []);

  async function toggleElection(action) {
    setSaving(true);
    try {
      const res = await fetch('/api/admin/toggle-election', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ action }),
      });
      const data = await res.json();
      if (data.settings) setSettings(data.settings);
    } finally {
      setSaving(false);
    }
  }

  async function saveSettings(e) {
    e.preventDefault();
    setSaving(true);
    try {
      await fetch('/api/admin/toggle-election', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(electionForm),
      });
      await fetchData();
    } finally {
      setSaving(false);
    }
  }

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-2 border-transparent rounded-full animate-spin"
        style={{ borderTopColor: 'var(--gold)' }} />
    </div>
  );

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="font-display text-2xl font-bold" style={{ color: 'var(--navy-deep)' }}>Dashboard</h1>
        <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>Election control center</p>
      </div>

      {/* Election status banner */}
      <div className="rounded-xl p-5 flex items-center justify-between shadow-sm"
        style={{
          background: settings?.isOpen ? 'rgba(34,197,94,0.08)' : 'rgba(10,15,46,0.04)',
          border: `2px solid ${settings?.isOpen ? '#22c55e' : 'rgba(10,15,46,0.12)'}`,
        }}>
        <div className="flex items-center gap-3">
          <div className="w-3 h-3 rounded-full" style={{ background: settings?.isOpen ? '#22c55e' : '#9ca3af' }}
            {...(settings?.isOpen ? { className: 'w-3 h-3 rounded-full animate-pulse' } : {})} />
          <div>
            <p className="font-semibold" style={{ color: 'var(--navy-deep)' }}>
              Election is currently <strong>{settings?.isOpen ? 'OPEN' : 'CLOSED'}</strong>
            </p>
            <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
              {settings?.isOpen
                ? `Started: ${settings.startedAt ? new Date(settings.startedAt).toLocaleString() : 'Unknown'}`
                : settings?.endedAt
                ? `Ended: ${new Date(settings.endedAt).toLocaleString()}`
                : 'Not started yet'}
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          {!settings?.isOpen ? (
            <button
              onClick={() => toggleElection('open')}
              disabled={saving}
              className="px-4 py-2 rounded-lg text-sm font-semibold transition-all"
              style={{ background: '#22c55e', color: 'white' }}
            >
              Open Election
            </button>
          ) : (
            <button
              onClick={() => toggleElection('close')}
              disabled={saving}
              className="px-4 py-2 rounded-lg text-sm font-semibold transition-all"
              style={{ background: '#ef4444', color: 'white' }}
            >
              Close Election
            </button>
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="Total Voters" value={summary?.totalVoters || 0} />
        <StatCard label="Votes Cast" value={summary?.totalVotesCast || 0} color="var(--gold)" />
        <StatCard label="Turnout" value={`${summary?.turnoutPercentage || 0}%`}
          color={summary?.turnoutPercentage >= 50 ? '#22c55e' : 'var(--navy-deep)'} />
        <StatCard label="Status"
          value={settings?.isOpen ? 'Live' : 'Closed'}
          color={settings?.isOpen ? '#22c55e' : '#9ca3af'} />
      </div>

      {/* Settings form */}
      <div className="rounded-xl p-5 shadow-sm" style={{ background: 'white', border: '1px solid rgba(10,15,46,0.08)' }}>
        <h2 className="font-display font-bold mb-4" style={{ color: 'var(--navy-deep)' }}>Election Settings</h2>
        <form onSubmit={saveSettings} className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold tracking-widest uppercase mb-1"
                style={{ color: 'var(--text-secondary)' }}>Election Title</label>
              <input
                type="text"
                value={electionForm.electionTitle}
                onChange={e => setElectionForm(p => ({ ...p, electionTitle: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg outline-none text-sm"
                style={{ border: '2px solid rgba(10,15,46,0.12)', color: 'var(--navy-deep)' }}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold tracking-widest uppercase mb-1"
                style={{ color: 'var(--text-secondary)' }}>Election Year</label>
              <input
                type="text"
                value={electionForm.electionYear}
                onChange={e => setElectionForm(p => ({ ...p, electionYear: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg outline-none text-sm"
                style={{ border: '2px solid rgba(10,15,46,0.12)', color: 'var(--navy-deep)' }}
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold tracking-widest uppercase mb-1"
              style={{ color: 'var(--text-secondary)' }}>
              Allowed Batches <span className="normal-case font-normal">(comma-separated, e.g. 2023A, 2023B)</span>
            </label>
            <input
              type="text"
              value={electionForm.allowedBatches}
              onChange={e => setElectionForm(p => ({ ...p, allowedBatches: e.target.value }))}
              placeholder="Leave empty to allow all batches"
              className="w-full px-3 py-2 rounded-lg outline-none text-sm font-code"
              style={{ border: '2px solid rgba(10,15,46,0.12)', color: 'var(--navy-deep)' }}
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2 rounded-lg text-sm font-semibold transition-all"
            style={{ background: 'var(--navy-deep)', color: 'white' }}
          >
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </form>
      </div>
    </div>
  );
}