'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function AdminLoginPage() {
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem('admin_token');
    if (token) router.push('/admin/dashboard');
  }, []);

  async function handleLogin(e) {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Login failed');
        return;
      }

      localStorage.setItem('admin_token', data.token);
      router.push('/admin/dashboard');
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4"
      style={{ background: 'linear-gradient(135deg, var(--navy-deep) 0%, #1a1040 100%)' }}>
      <div className="h-1 w-full fixed top-0" style={{ background: 'var(--gold)' }} />

      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-xl flex items-center justify-center mx-auto mb-4"
            style={{ background: 'rgba(201,162,39,0.15)', border: '1px solid rgba(201,162,39,0.3)' }}>
            <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
              <rect x="6" y="12" width="16" height="12" rx="2" stroke="#c9a227" strokeWidth="1.5" />
              <path d="M9 12V9a5 5 0 0110 0v3" stroke="#c9a227" strokeWidth="1.5" strokeLinecap="round" />
              <circle cx="14" cy="18" r="2" fill="#c9a227" />
            </svg>
          </div>
          <h1 className="font-display text-2xl font-bold text-white">Admin Panel</h1>
          <p className="text-sm mt-1" style={{ color: 'rgba(255,255,255,0.4)' }}>CDS Election System</p>
        </div>

        <div className="rounded-2xl p-6 shadow-2xl" style={{ background: 'var(--cream)' }}>
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold tracking-widest uppercase mb-2"
                style={{ color: 'var(--text-secondary)' }}>
                Admin Password
              </label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Enter admin password"
                className="w-full px-4 py-3 rounded-lg outline-none"
                style={{
                  background: 'white',
                  border: '2px solid rgba(10,15,46,0.12)',
                  color: 'var(--navy-deep)',
                }}
                required
              />
              {error && (
                <p className="text-sm text-red-600 mt-2">{error}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-lg font-bold text-sm tracking-wider uppercase transition-all"
              style={{ background: 'var(--navy-deep)', color: 'white' }}
            >
              {loading ? 'Authenticating...' : 'Access Admin Panel'}
            </button>
          </form>
        </div>

        <div className="mt-4 text-center">
          <a href="/login" className="text-xs transition-colors" style={{ color: 'rgba(255,255,255,0.3)' }}>
            ← Back to Voter Login
          </a>
        </div>
      </div>
    </div>
  );
}