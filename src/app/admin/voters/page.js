'use client';
import { useState, useEffect, useRef } from 'react';

const CSV_TEMPLATE = `stateCode,fullName,batch\nLA/23A/0001,John Doe,2023A\nLA/23A/0002,Jane Smith,2023B`;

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

  const notVoted = stats.total - stats.voted;
  const turnout = stats.total > 0 ? Math.round((stats.voted / stats.total) * 100) : 0;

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
              <div className="mt-1 text-xs text-red-600">
                Errors: {uploadResult.errors.join('; ')}
              </div>
            )}
          </div>
        )}

        <form onSubmit={handleUpload} className="space-y-3">
          <div className="flex gap-3">
            <button type="button"
              onClick={() => fileRef.current.click()}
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
              <input type="checkbox" checked={replaceAll} onChange={e => setReplaceAll(e.target.checked)}
                className="w-4 h-4 rounded" />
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
                  {['State Code', 'Full Name', 'Batch', 'Status', ''].map(h => (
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
                      <span className={`px-2 py-0.5 rounded text-xs font-semibold ${v.hasVoted ? 'text-green-700' : 'text-gray-500'}`}
                        style={{ background: v.hasVoted ? '#dcfce7' : '#f3f4f6' }}>
                        {v.hasVoted ? '✓ Voted' : 'Pending'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {!v.hasVoted && (
                        <button onClick={() => deleteVoter(v._id)}
                          className="text-xs text-red-500 hover:text-red-700 transition-colors">
                          Remove
                        </button>
                      )}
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
              <button disabled={pagination.page <= 1}
                onClick={() => fetchVoters(pagination.page - 1)}
                className="px-3 py-1 rounded text-xs font-semibold disabled:opacity-40"
                style={{ background: 'rgba(10,15,46,0.08)', color: 'var(--navy-deep)' }}>
                ← Prev
              </button>
              <button disabled={pagination.page >= pagination.pages}
                onClick={() => fetchVoters(pagination.page + 1)}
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