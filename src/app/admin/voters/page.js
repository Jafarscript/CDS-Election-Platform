'use client';
import { useState, useEffect, useRef } from 'react';

const CSV_TEMPLATE = `stateCode,fullName,batch\nLA/23A/0001,John Doe,2023A\nLA/23A/0002,Jane Smith,2023B`;

function ResetVotePanel({ token }) {
  const [searchCode, setSearchCode] = useState('');
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null); // { type: 'success'|'error', message, voter? }
  const [confirming, setConfirming] = useState(false);
  const [foundVoter, setFoundVoter] = useState(null);

  const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };

  async function lookupVoter() {
    if (!searchCode.trim()) return;
    setLoading(true);
    setResult(null);
    setFoundVoter(null);
    setConfirming(false);

    try {
      const params = new URLSearchParams({ search: searchCode.trim(), limit: 1 });
      const res = await fetch(`/api/admin/voters?${params}`, { headers });
      const data = await res.json();

      const voter = data.voters?.[0];
      if (!voter || voter.stateCode !== searchCode.trim().toUpperCase()) {
        setResult({ type: 'error', message: `No voter found with state code: ${searchCode.trim().toUpperCase()}` });
        return;
      }

      if (!voter.hasVoted) {
        setResult({ type: 'info', message: `${voter.fullName} has not voted yet — no reset needed.` });
        return;
      }

      setFoundVoter(voter);
      setConfirming(true);
    } catch {
      setResult({ type: 'error', message: 'Network error. Please try again.' });
    } finally {
      setLoading(false);
    }
  }

  async function confirmReset() {
    if (!foundVoter) return;
    setLoading(true);

    try {
      const res = await fetch('/api/admin/reset-vote', {
        method: 'POST',
        headers,
        body: JSON.stringify({ stateCode: foundVoter.stateCode, reason }),
      });
      const data = await res.json();

      if (!res.ok) {
        setResult({ type: 'error', message: data.error });
      } else {
        setResult({ type: 'success', message: data.message, voter: data.voter });
        setSearchCode('');
        setReason('');
        setFoundVoter(null);
        setConfirming(false);
      }
    } catch {
      setResult({ type: 'error', message: 'Network error. Please try again.' });
    } finally {
      setLoading(false);
    }
  }

  function cancel() {
    setConfirming(false);
    setFoundVoter(null);
    setResult(null);
  }

  return (
    <div className="rounded-xl overflow-hidden shadow-sm"
      style={{ background: 'white', border: '2px solid rgba(239,68,68,0.25)' }}>

      {/* Header */}
      <div className="px-5 py-4 flex items-center gap-3"
        style={{ background: 'rgba(239,68,68,0.06)', borderBottom: '1px solid rgba(239,68,68,0.15)' }}>
        <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
          style={{ background: 'rgba(239,68,68,0.12)' }}>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M8 1L1 14h14L8 1z" stroke="#dc2626" strokeWidth="1.5" strokeLinejoin="round" fill="none"/>
            <path d="M8 6v3M8 11v.5" stroke="#dc2626" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
        </div>
        <div>
          <h2 className="font-semibold text-sm" style={{ color: '#991b1b' }}>Reset Compromised Vote</h2>
          <p className="text-xs mt-0.5" style={{ color: '#b91c1c' }}>
            Use this when a voter's state code was used without their knowledge
          </p>
        </div>
      </div>

      <div className="p-5 space-y-4">

        {/* Result messages */}
        {result && (
          <div className="p-3 rounded-lg text-sm flex items-start gap-2"
            style={{
              background: result.type === 'success' ? '#f0fdf4' : result.type === 'info' ? '#eff6ff' : '#fef2f2',
              border: `1px solid ${result.type === 'success' ? '#bbf7d0' : result.type === 'info' ? '#bfdbfe' : '#fca5a5'}`,
              color: result.type === 'success' ? '#15803d' : result.type === 'info' ? '#1d4ed8' : '#dc2626',
            }}>
            <span className="shrink-0 mt-0.5">
              {result.type === 'success' ? '✓' : result.type === 'info' ? 'ℹ' : '✗'}
            </span>
            <div>
              <p>{result.message}</p>
              {result.voter && (
                <p className="text-xs mt-1 font-mono opacity-80">
                  {result.voter.stateCode} · {result.voter.fullName} · Batch {result.voter.batch}
                </p>
              )}
            </div>
          </div>
        )}

        {/* Confirmation dialog */}
        {confirming && foundVoter && (
          <div className="rounded-xl p-4 space-y-4"
            style={{ background: '#fff7f7', border: '2px solid rgba(239,68,68,0.3)' }}>
            <div>
              <p className="font-semibold text-sm mb-3" style={{ color: '#991b1b' }}>
                ⚠ Confirm vote reset for:
              </p>
              <div className="rounded-lg p-3 space-y-1" style={{ background: 'white', border: '1px solid rgba(239,68,68,0.2)' }}>
                <div className="flex justify-between text-sm">
                  <span style={{ color: 'var(--text-secondary)' }}>Name</span>
                  <span className="font-semibold" style={{ color: 'var(--navy-deep)' }}>{foundVoter.fullName}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span style={{ color: 'var(--text-secondary)' }}>State Code</span>
                  <span className="font-semibold font-mono" style={{ color: 'var(--navy-deep)' }}>{foundVoter.stateCode}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span style={{ color: 'var(--text-secondary)' }}>Batch</span>
                  <span className="font-semibold" style={{ color: 'var(--navy-deep)' }}>{foundVoter.batch}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span style={{ color: 'var(--text-secondary)' }}>Voted At</span>
                  <span className="font-semibold" style={{ color: 'var(--navy-deep)' }}>
                    {foundVoter.votedAt ? new Date(foundVoter.votedAt).toLocaleString() : 'Unknown'}
                  </span>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold tracking-widest uppercase mb-1.5"
                style={{ color: '#991b1b' }}>
                Reason for reset <span className="font-normal normal-case">(optional but recommended)</span>
              </label>
              <input
                type="text"
                value={reason}
                onChange={e => setReason(e.target.value)}
                placeholder="e.g. Voter reported state code was used without their consent"
                className="w-full px-3 py-2 rounded-lg outline-none text-sm"
                style={{ border: '1px solid rgba(239,68,68,0.3)', color: 'var(--navy-deep)', background: 'white' }}
              />
            </div>

            <p className="text-xs" style={{ color: '#b91c1c' }}>
              This will permanently delete their current vote and allow them to vote again.
            </p>

            <div className="flex gap-2">
              <button
                onClick={confirmReset}
                disabled={loading}
                className="flex-1 py-2.5 rounded-lg text-sm font-bold transition-all"
                style={{ background: '#dc2626', color: 'white' }}>
                {loading ? 'Resetting...' : '✓ Yes, Reset This Vote'}
              </button>
              <button
                onClick={cancel}
                disabled={loading}
                className="flex-1 py-2.5 rounded-lg text-sm font-semibold"
                style={{ background: 'rgba(10,15,46,0.08)', color: 'var(--navy-deep)' }}>
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Search form — hide when confirming */}
        {!confirming && (
          <div className="flex gap-2">
            <input
              type="text"
              value={searchCode}
              onChange={e => setSearchCode(e.target.value.toUpperCase())}
              onKeyDown={e => e.key === 'Enter' && lookupVoter()}
              placeholder="Enter voter's state code e.g. LA/23A/1234"
              className="flex-1 px-3 py-2.5 rounded-lg outline-none text-sm font-mono"
              style={{ border: '1px solid rgba(239,68,68,0.3)', color: 'var(--navy-deep)' }}
            />
            <button
              onClick={lookupVoter}
              disabled={loading || !searchCode.trim()}
              className="px-4 py-2.5 rounded-lg text-sm font-semibold transition-all shrink-0"
              style={{
                background: loading || !searchCode.trim() ? '#e5e7eb' : '#dc2626',
                color: loading || !searchCode.trim() ? '#9ca3af' : 'white',
              }}>
              {loading ? 'Looking up...' : 'Look Up'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function VotersPage() {
  const [voters, setVoters] = useState([]);
  const [stats, setStats] = useState({ total: 0, voted: 0 });
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [search, setSearch] = useState('');
  const [csvData, setCsvData] = useState('');
  const [replaceAll, setReplaceAll] = useState(false);
  const [uploadResult, setUploadResult] = useState(null);
  const [uploadError, setUploadError] = useState('');
  const fileRef = useRef();

  const token = typeof window !== 'undefined' ? localStorage.getItem('admin_token') : '';
  const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };

  async function fetchVoters(page = 1) {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 50, ...(search && { search }) });
      const res = await fetch(`/api/admin/voters?${params}`, { headers });
      const data = await res.json();
      setVoters(data.voters || []);
      setStats(data.stats || { total: 0, voted: 0 });
      setPagination(data.pagination || { page: 1, pages: 1, total: 0 });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { fetchVoters(); }, []);

  function handleFileLoad(e) {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => setCsvData(ev.target.result);
    reader.readAsText(file);
  }

  async function handleUpload(e) {
    e.preventDefault();
    if (!csvData.trim()) { setUploadError('Please provide CSV data'); return; }
    setUploading(true);
    setUploadResult(null);
    setUploadError('');
    try {
      const res = await fetch('/api/admin/upload-voters', {
        method: 'POST', headers,
        body: JSON.stringify({ csvData, replaceAll }),
      });
      const data = await res.json();
      if (!res.ok) { setUploadError(data.error); return; }
      setUploadResult(data);
      setCsvData('');
      fetchVoters();
    } finally {
      setUploading(false);
    }
  }

  async function deleteVoter(id) {
    if (!confirm('Remove this voter?')) return;
    await fetch(`/api/admin/voters?id=${id}`, { method: 'DELETE', headers });
    fetchVoters(pagination.page);
  }

  // Reset vote inline from the table
  async function quickResetVote(stateCode, fullName) {
    if (!confirm(`Reset vote for ${fullName} (${stateCode})?\n\nThis will delete their vote and allow them to vote again.`)) return;
    try {
      const res = await fetch('/api/admin/reset-vote', {
        method: 'POST',
        headers,
        body: JSON.stringify({ stateCode, reason: 'Reset by admin from voter list' }),
      });
      const data = await res.json();
      if (res.ok) {
        fetchVoters(pagination.page);
      } else {
        alert(data.error);
      }
    } catch {
      alert('Network error. Please try again.');
    }
  }

  const notVoted = stats.total - stats.voted;

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold" style={{ color: 'var(--navy-deep)' }}>
        Manage Voters
      </h1>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Total Registered', val: stats.total, color: 'var(--navy-deep)' },
          { label: 'Voted', val: stats.voted, color: '#22c55e' },
          { label: 'Not Yet Voted', val: notVoted, color: 'var(--gold)' },
        ].map(({ label, val, color }) => (
          <div key={label} className="rounded-xl p-4 text-center shadow-sm"
            style={{ background: 'white', border: '1px solid rgba(10,15,46,0.08)' }}>
            <p className="text-2xl font-bold font-display" style={{ color }}>{val}</p>
            <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>{label}</p>
          </div>
        ))}
      </div>

      {/* Reset compromised vote panel */}
      <ResetVotePanel token={token} />

      {/* Upload CSV */}
      <div className="rounded-xl p-5 shadow-sm" style={{ background: 'white', border: '1px solid rgba(10,15,46,0.08)' }}>
        <h2 className="font-semibold mb-3" style={{ color: 'var(--navy-deep)' }}>Upload Voter List (CSV)</h2>

        <div className="mb-3 p-3 rounded-lg text-xs font-code"
          style={{ background: 'rgba(10,15,46,0.04)', border: '1px dashed rgba(10,15,46,0.15)' }}>
          <p className="font-semibold mb-1 text-gray-500">Expected CSV format:</p>
          <pre className="whitespace-pre-wrap" style={{ color: 'var(--navy-deep)' }}>{CSV_TEMPLATE}</pre>
        </div>

        {uploadError && (
          <div className="mb-3 p-3 rounded-lg text-sm text-red-700" style={{ background: '#fef2f2' }}>{uploadError}</div>
        )}
        {uploadResult && (
          <div className="mb-3 p-3 rounded-lg text-sm text-green-700" style={{ background: '#f0fdf4' }}>
            ✓ {uploadResult.message} — {uploadResult.inserted} inserted, {uploadResult.skipped} skipped
            {uploadResult.errors?.length > 0 && (
              <div className="mt-1 text-xs text-red-600">Errors: {uploadResult.errors.join('; ')}</div>
            )}
          </div>
        )}

        <form onSubmit={handleUpload} className="space-y-3">
          <div className="flex gap-3">
            <button type="button" onClick={() => fileRef.current.click()}
              className="px-4 py-2 rounded-lg text-sm font-semibold"
              style={{ background: 'rgba(10,15,46,0.08)', color: 'var(--navy-deep)' }}>
              📁 Upload CSV File
            </button>
            <input ref={fileRef} type="file" accept=".csv,.txt" onChange={handleFileLoad} className="hidden" />
            <button type="button"
              onClick={() => { const link = document.createElement('a'); link.href = 'data:text/csv,' + encodeURIComponent(CSV_TEMPLATE); link.download = 'voters-template.csv'; link.click(); }}
              className="px-4 py-2 rounded-lg text-sm font-semibold"
              style={{ background: 'rgba(201,162,39,0.1)', color: '#7a6020' }}>
              ⬇ Download Template
            </button>
          </div>

          <textarea
            value={csvData}
            onChange={e => setCsvData(e.target.value)}
            placeholder="Or paste CSV data here..."
            rows={5}
            className="w-full px-3 py-2 rounded-lg outline-none text-sm font-code"
            style={{ border: '2px solid rgba(10,15,46,0.12)', color: 'var(--navy-deep)', resize: 'vertical' }}
          />

          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={replaceAll} onChange={e => setReplaceAll(e.target.checked)} className="w-4 h-4 rounded" />
              <span className="text-sm text-red-600 font-semibold">Replace all existing voters (⚠ destructive)</span>
            </label>
          </div>

          <button type="submit" disabled={uploading || !csvData.trim()}
            className="px-6 py-2 rounded-lg text-sm font-semibold"
            style={{ background: 'var(--navy-deep)', color: 'white' }}>
            {uploading ? 'Uploading...' : 'Upload Voters'}
          </button>
        </form>
      </div>

      {/* Voters table */}
      <div className="rounded-xl overflow-hidden shadow-sm" style={{ background: 'white', border: '1px solid rgba(10,15,46,0.08)' }}>
        <div className="px-5 py-3 flex items-center gap-3" style={{ background: 'var(--navy-deep)' }}>
          <h2 className="font-display font-bold text-white flex-1">
            Voter Registry ({pagination.total})
          </h2>
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && fetchVoters(1)}
            placeholder="Search..."
            className="px-3 py-1.5 rounded-lg text-sm outline-none"
            style={{ background: 'rgba(255,255,255,0.1)', color: 'white', border: '1px solid rgba(255,255,255,0.2)' }}
          />
          <button onClick={() => fetchVoters(1)}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold"
            style={{ background: 'rgba(201,162,39,0.2)', color: 'var(--gold)' }}>
            Search
          </button>
        </div>

        {loading ? (
          <div className="text-center py-10 text-gray-400">Loading...</div>
        ) : voters.length === 0 ? (
          <div className="text-center py-10 text-gray-400">No voters found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr style={{ background: 'rgba(10,15,46,0.04)', borderBottom: '1px solid rgba(10,15,46,0.08)' }}>
                  {['State Code', 'Full Name', 'Batch', 'Status', 'Actions'].map(h => (
                    <th key={h} className="px-4 py-2 text-left text-xs font-semibold tracking-widest uppercase"
                      style={{ color: 'var(--text-secondary)' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {voters.map(v => (
                  <tr key={v._id} style={{ borderBottom: '1px solid rgba(10,15,46,0.05)' }}>
                    <td className="px-4 py-3 font-code font-bold text-xs" style={{ color: 'var(--navy-deep)' }}>{v.stateCode}</td>
                    <td className="px-4 py-3" style={{ color: 'var(--navy-deep)' }}>{v.fullName}</td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 rounded text-xs font-semibold font-code"
                        style={{ background: 'rgba(10,15,46,0.06)', color: 'var(--navy-deep)' }}>
                        {v.batch}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded text-xs font-semibold`}
                        style={{
                          background: v.hasVoted ? '#dcfce7' : '#f3f4f6',
                          color: v.hasVoted ? '#15803d' : '#6b7280',
                        }}>
                        {v.hasVoted ? '✓ Voted' : 'Pending'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        {v.hasVoted && (
                          <button
                            onClick={() => quickResetVote(v.stateCode, v.fullName)}
                            className="text-xs px-2.5 py-1 rounded-lg font-semibold transition-all"
                            style={{ background: '#fef2f2', color: '#dc2626' }}
                            title="Reset this voter's vote">
                            Reset Vote
                          </button>
                        )}
                        {!v.hasVoted && (
                          <button onClick={() => deleteVoter(v._id)}
                            className="text-xs text-red-400 hover:text-red-600 transition-colors">
                            Remove
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {pagination.pages > 1 && (
          <div className="px-5 py-3 flex items-center justify-between" style={{ borderTop: '1px solid rgba(10,15,46,0.08)' }}>
            <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
              Page {pagination.page} of {pagination.pages}
            </p>
            <div className="flex gap-2">
              <button disabled={pagination.page <= 1} onClick={() => fetchVoters(pagination.page - 1)}
                className="px-3 py-1 rounded text-xs font-semibold disabled:opacity-40"
                style={{ background: 'rgba(10,15,46,0.08)', color: 'var(--navy-deep)' }}>
                ← Prev
              </button>
              <button disabled={pagination.page >= pagination.pages} onClick={() => fetchVoters(pagination.page + 1)}
                className="px-3 py-1 rounded text-xs font-semibold disabled:opacity-40"
                style={{ background: 'rgba(10,15,46,0.08)', color: 'var(--navy-deep)' }}>
                Next →
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
