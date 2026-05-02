'use client';
import { useState, useEffect } from 'react';

function PercentBar({ pct, color }) {
  return (
    <div className="w-full rounded-full overflow-hidden h-2" style={{ background: 'rgba(10,15,46,0.08)' }}>
      <div className="h-full rounded-full transition-all duration-700"
        style={{ width: `${pct}%`, background: color }} />
    </div>
  );
}

export default function ResultsPage() {
  const [results, setResults] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [lastRefresh, setLastRefresh] = useState(null);

  const token = typeof window !== 'undefined' ? localStorage.getItem('admin_token') : '';

  async function fetchResults() {
    try {
      const res = await fetch('/api/admin/results', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok) {
        setResults(data.results || []);
        setSummary(data.summary);
        setLastRefresh(new Date());
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchResults();
    const interval = setInterval(fetchResults, 30000); // auto-refresh every 30s
    return () => clearInterval(interval);
  }, []);

  function exportCSV() {
    const rows = [['Position', 'Candidate', 'Votes', 'Percentage', 'Status']];
    results.forEach(r => {
      r.candidates.forEach(c => {
        rows.push([r.position, c.name, c.voteCount, `${c.percentage}%`,
          c.isElected ? 'ELECTED' : c.isTied ? 'TIED' : r.positionVacant && r.hasNoneOption ? 'NOT ELECTED (Below threshold)' : 'Not elected']);
      });
      if (r.hasNoneOption) rows.push([r.position, 'None of the Above', r.noneCount, `${r.nonePercentage}%`, '—']);
    });
    const csv = rows.map(r => r.join(',')).join('\n');
    const link = document.createElement('a');
    link.href = 'data:text/csv,' + encodeURIComponent(csv);
    link.download = `election-results-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  }

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-2 border-transparent rounded-full animate-spin"
        style={{ borderTopColor: 'var(--gold)' }} />
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold" style={{ color: 'var(--navy-deep)' }}>Election Results</h1>
          {lastRefresh && (
            <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
              Last updated: {lastRefresh.toLocaleTimeString()} · Auto-refreshes every 30s
            </p>
          )}
        </div>
        <div className="flex gap-2">
          <button onClick={fetchResults}
            className="px-4 py-2 rounded-lg text-sm font-semibold"
            style={{ background: 'rgba(10,15,46,0.08)', color: 'var(--navy-deep)' }}>
            ↻ Refresh
          </button>
          <button onClick={exportCSV}
            className="px-4 py-2 rounded-lg text-sm font-semibold"
            style={{ background: 'var(--navy-deep)', color: 'white' }}>
            ⬇ Export CSV
          </button>
        </div>
      </div>

      {/* Summary */}
      {summary && (
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: 'Total Voters', val: summary.totalVoters },
            { label: 'Votes Cast', val: summary.totalVotesCast, color: 'var(--gold)' },
            { label: 'Turnout', val: `${summary.turnoutPercentage}%`, color: summary.turnoutPercentage >= 50 ? '#22c55e' : 'var(--navy-deep)' },
          ].map(({ label, val, color }) => (
            <div key={label} className="rounded-xl p-4 text-center shadow-sm"
              style={{ background: 'white', border: '1px solid rgba(10,15,46,0.08)' }}>
              <p className="text-2xl font-bold font-display" style={{ color: color || 'var(--navy-deep)' }}>{val}</p>
              <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>{label}</p>
            </div>
          ))}
        </div>
      )}

      {/* Results by position */}
      {results.length === 0 ? (
        <div className="text-center py-16 rounded-xl" style={{ background: 'white' }}>
          <p className="text-gray-400">No votes have been cast yet.</p>
        </div>
      ) : (
        results.map(posResult => {
          const winner = posResult.candidates.find(c => c.isElected);
          const hasTie = posResult.candidates.some(c => c.isTied);

          return (
            <div key={posResult.position} className="rounded-xl overflow-hidden shadow-sm"
              style={{ background: 'white', border: `2px solid ${winner ? 'rgba(34,197,94,0.3)' : posResult.positionVacant ? 'rgba(239,68,68,0.3)' : 'rgba(10,15,46,0.08)'}` }}>

              {/* Position header */}
              <div className="px-5 py-3 flex items-center justify-between"
                style={{ background: winner ? 'rgba(34,197,94,0.08)' : posResult.positionVacant ? 'rgba(239,68,68,0.06)' : 'var(--navy-deep)' }}>
                <div>
                  <h3 className="font-display font-bold" style={{ color: winner || posResult.positionVacant ? 'var(--navy-deep)' : 'white' }}>
                    {posResult.position}
                  </h3>
                  <p className="text-xs mt-0.5" style={{ color: winner || posResult.positionVacant ? 'var(--text-secondary)' : 'rgba(255,255,255,0.6)' }}>
                    {posResult.totalVotes} votes cast
                    {posResult.hasNoneOption && ` · Min. threshold: ${posResult.minPercentage}%`}
                  </p>
                </div>
                <div>
                  {winner && (
                    <span className="px-3 py-1 rounded-full text-xs font-bold"
                      style={{ background: '#22c55e', color: 'white' }}>✓ ELECTED</span>
                  )}
                  {hasTie && !winner && (
                    <span className="px-3 py-1 rounded-full text-xs font-bold"
                      style={{ background: '#f59e0b', color: 'white' }}>⚖ TIE</span>
                  )}
                  {posResult.positionVacant && (
                    <span className="px-3 py-1 rounded-full text-xs font-bold"
                      style={{ background: '#ef4444', color: 'white' }}>✗ VACANT</span>
                  )}
                  {!winner && !hasTie && !posResult.positionVacant && posResult.totalVotes === 0 && (
                    <span className="px-3 py-1 rounded-full text-xs font-semibold"
                      style={{ background: 'rgba(255,255,255,0.15)', color: 'rgba(255,255,255,0.7)' }}>No votes</span>
                  )}
                </div>
              </div>

              {/* Candidates */}
              <div className="p-4 space-y-3">
                {posResult.candidates.map(c => (
                  <div key={c.id} className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full overflow-hidden shrink-0 flex items-center justify-center"
                      style={{ background: 'rgba(10,15,46,0.06)' }}>
                      {c.pictureUrl ? (
                        <img src={c.pictureUrl} alt={c.name} className="w-full h-full object-cover" />
                      ) : (
                        <span className="font-bold text-sm" style={{ color: 'var(--navy-deep)' }}>{c.name.charAt(0)}</span>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="font-semibold text-sm" style={{ color: 'var(--navy-deep)' }}>{c.name}</p>
                        {c.isElected && <span className="text-xs font-bold text-green-600">★ WINNER</span>}
                        {c.isTied && <span className="text-xs font-semibold text-amber-600">TIE</span>}
                      </div>
                      <PercentBar pct={c.percentage} color={c.isElected ? '#22c55e' : c.isTied ? '#f59e0b' : 'rgba(10,15,46,0.2)'} />
                    </div>
                    <div className="text-right shrink-0 w-20">
                      <p className="font-bold text-sm" style={{ color: 'var(--navy-deep)' }}>{c.percentage}%</p>
                      <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>{c.voteCount} votes</p>
                    </div>
                  </div>
                ))}

                {/* None of the above */}
                {posResult.hasNoneOption && (
                  <div className="flex items-center gap-3 pt-2" style={{ borderTop: '1px dashed rgba(10,15,46,0.1)' }}>
                    <div className="w-10 h-10 rounded-full shrink-0 flex items-center justify-center"
                      style={{ background: '#f3f4f6', border: '2px dashed #d1d5db' }}>
                      <span className="text-gray-400 text-sm">∅</span>
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-sm text-gray-500 mb-1">None of the Above</p>
                      <PercentBar pct={posResult.nonePercentage} color="#9ca3af" />
                    </div>
                    <div className="text-right shrink-0 w-20">
                      <p className="font-bold text-sm text-gray-500">{posResult.nonePercentage}%</p>
                      <p className="text-xs text-gray-400">{posResult.noneCount} votes</p>
                    </div>
                  </div>
                )}

                {posResult.positionVacant && (
                  <div className="mt-2 p-3 rounded-lg text-sm text-red-700"
                    style={{ background: '#fef2f2', border: '1px solid #fca5a5' }}>
                    ⚠ Candidate did not meet the minimum {posResult.minPercentage}% threshold. Position remains vacant.
                  </div>
                )}
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}