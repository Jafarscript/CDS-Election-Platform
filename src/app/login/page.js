'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const [stateCode, setStateCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  async function handleSubmit(e) {
    e.preventDefault();
    if (!stateCode.trim()) return;

    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stateCode: stateCode.trim() }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Verification failed');
        return;
      }

      // Store token and voter info
      sessionStorage.setItem('voter_token', data.token);
      sessionStorage.setItem('voter_name', data.voter.fullName);
      sessionStorage.setItem('voter_batch', data.voter.batch);

      router.push('/vote');
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col" style={{ background: 'var(--navy-deep)' }}>
      {/* Top decorative bar */}
      <div className="h-1 w-full" style={{ background: 'var(--gold)' }} />

      {/* Header */}
      <header className="text-center pt-12 pb-8 px-4">
        <div className="flex justify-center mb-4">
          <div
            className="w-20 h-20 rounded-full flex items-center justify-center border-2"
            style={{ borderColor: 'var(--gold)', background: 'rgba(201,162,39,0.1)' }}
          >
            <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
              <path d="M20 4L4 14v12l16 10 16-10V14L20 4z" stroke="#c9a227" strokeWidth="2" fill="none" />
              <path d="M20 8l12 8v10l-12 8-12-8V16L20 8z" fill="rgba(201,162,39,0.15)" stroke="#c9a227" strokeWidth="1" />
              <circle cx="20" cy="20" r="4" fill="#c9a227" />
            </svg>
          </div>
        </div>
        <p className="text-xs tracking-[0.3em] uppercase mb-2" style={{ color: 'var(--gold)' }}>
          Federal Republic of Nigeria
        </p>
        <h1 className="font-display text-3xl md:text-4xl font-bold text-white leading-tight">
          CDS Election System
        </h1>
        <p className="mt-2 text-sm" style={{ color: 'rgba(255,255,255,0.5)' }}>
          Community Development Service · Executive Elections
        </p>
      </header>

      {/* Main card */}
      <main className="flex-1 flex items-start justify-center px-4 pb-12">
        <div className="w-full max-w-md">
          <div
            className="rounded-2xl p-8 shadow-2xl"
            style={{ background: 'var(--cream)', border: '1px solid rgba(201,162,39,0.3)' }}
          >
            <div className="mb-6">
              <h2 className="font-display text-2xl font-bold" style={{ color: 'var(--navy-deep)' }}>
                Voter Identification
              </h2>
              <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
                Enter your NYSC State Code to access the ballot
              </p>
            </div>

            {/* Notice */}
            <div
              className="rounded-lg p-3 mb-6 flex gap-3"
              style={{ background: 'rgba(201,162,39,0.08)', border: '1px solid rgba(201,162,39,0.2)' }}
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="mt-0.5 shrink-0">
                <circle cx="8" cy="8" r="7" stroke="#c9a227" strokeWidth="1.5" />
                <path d="M8 5v4M8 11v.5" stroke="#c9a227" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
              <p className="text-xs leading-relaxed" style={{ color: '#7a6020' }}>
                Each voter may cast their ballot exactly once. Ensure you are ready before proceeding.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label
                  htmlFor="stateCode"
                  className="block text-xs font-semibold tracking-widest uppercase mb-2"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  State Code
                </label>
                <input
                  id="stateCode"
                  type="text"
                  value={stateCode}
                  onChange={e => setStateCode(e.target.value.toUpperCase())}
                  placeholder="e.g. LA/23A/1234"
                  maxLength={20}
                  className="font-code w-full px-4 py-3 rounded-lg text-lg tracking-wider outline-none transition-all"
                  style={{
                    background: 'white',
                    border: `2px solid ${error ? '#ef4444' : 'rgba(10,15,46,0.15)'}`,
                    color: 'var(--navy-deep)',
                  }}
                  onFocus={e => {
                    e.target.style.borderColor = 'var(--gold)';
                    e.target.style.boxShadow = '0 0 0 3px rgba(201,162,39,0.15)';
                  }}
                  onBlur={e => {
                    e.target.style.borderColor = error ? '#ef4444' : 'rgba(10,15,46,0.15)';
                    e.target.style.boxShadow = 'none';
                  }}
                  required
                />

                {error && (
                  <div className="mt-3 p-3 rounded-lg flex gap-2" style={{ background: '#fef2f2', border: '1px solid #fca5a5' }}>
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="shrink-0 mt-0.5">
                      <circle cx="8" cy="8" r="7" fill="#ef4444" />
                      <path d="M8 4.5v4M8 10.5v.5" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
                    </svg>
                    <p className="text-sm text-red-700">{error}</p>
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={loading || !stateCode.trim()}
                className="w-full py-3.5 rounded-lg font-semibold text-sm tracking-wider uppercase transition-all relative overflow-hidden"
                style={{
                  background: loading || !stateCode.trim() ? '#9ca3af' : 'var(--navy-deep)',
                  color: 'white',
                  cursor: loading || !stateCode.trim() ? 'not-allowed' : 'pointer',
                }}
                onMouseEnter={e => {
                  if (!loading && stateCode.trim()) {
                    e.target.style.background = 'var(--gold)';
                    e.target.style.color = 'var(--navy-deep)';
                  }
                }}
                onMouseLeave={e => {
                  if (!loading && stateCode.trim()) {
                    e.target.style.background = 'var(--navy-deep)';
                    e.target.style.color = 'white';
                  }
                }}
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" strokeDasharray="31.4" strokeDashoffset="10" />
                    </svg>
                    Verifying...
                  </span>
                ) : (
                  'Verify & Proceed to Ballot'
                )}
              </button>
            </form>

            <div className="mt-6 pt-6" style={{ borderTop: '1px solid rgba(10,15,46,0.08)' }}>
              <p className="text-xs text-center" style={{ color: 'var(--text-secondary)' }}>
                Having trouble? Contact your election officer for assistance.
              </p>
            </div>
          </div>

          {/* Admin link */}
          <div className="mt-4 text-center">
            <a href="/admin" className="text-xs transition-colors" style={{ color: 'rgba(255,255,255,0.3)' }}
              onMouseEnter={e => e.target.style.color = 'var(--gold)'}
              onMouseLeave={e => e.target.style.color = 'rgba(255,255,255,0.3)'}
            >
              Admin Access →
            </a>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="text-center py-4 px-4">
        <p className="text-xs" style={{ color: 'rgba(255,255,255,0.2)' }}>
          © {new Date().getFullYear()} CDS Election System · All votes are encrypted and secure
        </p>
      </footer>
    </div>
  );
}