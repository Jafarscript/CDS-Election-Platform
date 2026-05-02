'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';

export default function SuccessPage() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    // Clear any remaining session data
    sessionStorage.clear();
  }, []);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4"
      style={{ background: 'var(--navy-deep)' }}>
      <div className="h-1 w-full fixed top-0" style={{ background: 'var(--gold)' }} />

      <div
        className="w-full max-w-md rounded-2xl p-8 text-center shadow-2xl"
        style={{
          background: 'var(--cream)',
          border: '1px solid rgba(201,162,39,0.3)',
          opacity: mounted ? 1 : 0,
          transform: mounted ? 'translateY(0)' : 'translateY(20px)',
          transition: 'all 0.5s ease',
        }}
      >
        {/* Success icon */}
        <div
          className="w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6"
          style={{ background: 'rgba(34,197,94,0.12)', border: '3px solid #22c55e' }}
        >
          <svg width="44" height="44" viewBox="0 0 44 44" fill="none">
            <path
              d="M10 22l9 9 15-16"
              stroke="#22c55e"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="50"
              strokeDashoffset={mounted ? '0' : '50'}
              style={{ transition: 'stroke-dashoffset 0.8s ease 0.3s' }}
            />
          </svg>
        </div>

        <h1 className="font-display text-3xl font-bold mb-3" style={{ color: 'var(--navy-deep)' }}>
          Vote Cast Successfully
        </h1>
        <p className="text-sm leading-relaxed mb-6" style={{ color: 'var(--text-secondary)' }}>
          Your ballot has been recorded and sealed. Thank you for participating in the CDS Executive Elections.
          Your vote matters.
        </p>

        {/* Reference info */}
        <div
          className="rounded-xl p-4 mb-6"
          style={{ background: 'rgba(10,15,46,0.04)', border: '1px solid rgba(10,15,46,0.08)' }}
        >
          <p className="text-xs tracking-widest uppercase mb-1" style={{ color: 'var(--text-secondary)' }}>
            Vote Reference
          </p>
          <p className="font-code font-bold text-lg" style={{ color: 'var(--navy-deep)' }}>
            {new Date().toISOString().split('T')[0].replace(/-/g, '')}
            {'-'}
            {Math.random().toString(36).substring(2, 8).toUpperCase()}
          </p>
          <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
            {new Date().toLocaleString('en-NG', {
              dateStyle: 'full',
              timeStyle: 'short',
            })}
          </p>
        </div>

        <div
          className="rounded-xl p-4 mb-6 flex gap-3"
          style={{ background: 'rgba(201,162,39,0.08)', border: '1px solid rgba(201,162,39,0.2)' }}
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="shrink-0 mt-0.5">
            <circle cx="8" cy="8" r="7" stroke="#c9a227" strokeWidth="1.5" />
            <path d="M8 5v4M8 11v.5" stroke="#c9a227" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          <p className="text-xs text-left leading-relaxed" style={{ color: '#7a6020' }}>
            Results will be announced by the election committee upon closing of the ballot. Thank you for your civic participation.
          </p>
        </div>

        <Link
          href="/login"
          className="block w-full py-3 rounded-xl font-semibold text-sm tracking-wider uppercase transition-all"
          style={{ background: 'var(--navy-deep)', color: 'white', textDecoration: 'none' }}
        >
          Return to Home
        </Link>
      </div>

      <p className="mt-6 text-xs" style={{ color: 'rgba(255,255,255,0.3)' }}>
        © {new Date().getFullYear()} CDS Election System
      </p>
    </div>
  );
}