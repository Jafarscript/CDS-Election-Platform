'use client';
import { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';

const navItems = [
  { href: '/admin/dashboard', label: 'Dashboard', icon: '◉' },
  { href: '/admin/candidates', label: 'Candidates', icon: '◎' },
  { href: '/admin/positions', label: 'Positions', icon: '◈' },
  { href: '/admin/voters', label: 'Voters', icon: '◍' },
  { href: '/admin/results', label: 'Results', icon: '◆' },
];

export default function AdminLayout({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (pathname === '/admin') return;
    const token = localStorage.getItem('admin_token');
    if (!token) router.push('/admin');
  }, [pathname]);

  function logout() {
    localStorage.removeItem('admin_token');
    router.push('/admin');
  }

  if (pathname === '/admin') return children;

  return (
    <div className="min-h-screen flex" style={{ background: '#f0ede8' }}>
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-30 w-60 flex flex-col transition-transform duration-300 md:relative md:translate-x-0 ${menuOpen ? 'translate-x-0' : '-translate-x-full'}`}
        style={{ background: 'var(--navy-deep)', borderRight: '1px solid rgba(201,162,39,0.2)' }}
      >
        {/* Logo */}
        <div className="px-5 py-6" style={{ borderBottom: '1px solid rgba(201,162,39,0.2)' }}>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{ background: 'rgba(201,162,39,0.15)', border: '1px solid rgba(201,162,39,0.3)' }}>
              <span style={{ color: 'var(--gold)', fontSize: '14px' }}>⚑</span>
            </div>
            <div>
              <p className="font-display font-bold text-sm text-white leading-tight">CDS Election</p>
              <p className="text-xs" style={{ color: 'rgba(255,255,255,0.4)' }}>Admin Panel</p>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-1">
          {navItems.map(item => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMenuOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all ${
                pathname === item.href ? 'admin-nav-item active' : ''
              }`}
              style={{
                color: pathname === item.href ? 'var(--gold)' : 'rgba(255,255,255,0.6)',
                background: pathname === item.href ? 'rgba(201,162,39,0.1)' : 'transparent',
                borderLeft: pathname === item.href ? '3px solid var(--gold)' : '3px solid transparent',
              }}
            >
              <span>{item.icon}</span>
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Logout */}
        <div className="px-3 pb-4">
          <button
            onClick={logout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all"
            style={{ color: 'rgba(255,255,255,0.4)' }}
            onMouseEnter={e => e.currentTarget.style.color = '#ef4444'}
            onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.4)'}
          >
            <span>⊗</span> Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile overlay */}
      {menuOpen && (
        <div className="fixed inset-0 z-20 bg-black/50 md:hidden" onClick={() => setMenuOpen(false)} />
      )}

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile topbar */}
        <header className="md:hidden flex items-center justify-between px-4 py-3 shadow-sm"
          style={{ background: 'var(--navy-deep)', borderBottom: '1px solid rgba(201,162,39,0.2)' }}>
          <button onClick={() => setMenuOpen(!menuOpen)} className="text-white p-1">
            <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
              <path d="M3 6h16M3 11h16M3 16h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>
          <p className="font-display font-bold text-white text-sm">Admin Panel</p>
          <div className="w-8" />
        </header>

        <main className="flex-1 overflow-auto p-4 md:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}