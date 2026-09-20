'use client';
import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { Home, Search, CreditCard, User, LogOut } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

const NAV = [
  { href: '/dashboard',              icon: Home,       label: 'Home' },
  { href: '/browse',                 icon: Search,     label: 'Browse' },
  { href: '/dashboard/subscription', icon: CreditCard, label: 'My subscription' },
  { href: '/dashboard/profile',      icon: User,       label: 'Profile' },
];

export default function DashboardLayout({ children }) {
  const { user, loading, logout } = useAuth();
  const router   = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && !user) router.push('/login');
  }, [user, loading]);

  if (loading || !user) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-8 h-8 rounded-full border-2 border-dark-500 border-t-yellow animate-spin" />
    </div>
  );

  const handleLogout = () => { logout(); router.push('/'); };

  return (
    <div className="flex min-h-screen">
      {/* ── Sidebar ── */}
      <aside className="w-[260px] flex-shrink-0 border-r border-white/5 flex flex-col"
        style={{ background: '#0D0D0D', position: 'sticky', top: 0, height: '100vh' }}>
        {/* Logo */}
        <div className="px-5 py-6 border-b border-white/5">
          <Link href="/" className="flex items-center gap-2 no-underline">
            <div className="w-8 h-8 bg-yellow rounded-lg flex items-center justify-center font-black text-white text-sm">D</div>
            <span className="font-black text-base tracking-wide text-white">UAL SUB</span>
          </Link>
        </div>

        {/* Nav links */}
        <nav className="flex-1 px-3 py-4 flex flex-col gap-1">
          {NAV.map(({ href, icon: Icon, label }) => (
            <Link key={href} href={href}
              className={`sidebar-link ${pathname === href ? 'active' : ''}`}>
              <Icon size={18} />
              {label}
            </Link>
          ))}
        </nav>

        {/* User + logout at bottom */}
        <div className="px-3 py-4 border-t border-white/5">
          <div className="flex items-center gap-3 px-3 py-3 rounded-xl bg-dark-200 mb-2">
            <div className="w-8 h-8 rounded-lg bg-yellow/20 flex items-center justify-center flex-shrink-0">
              <span className="text-yellow font-bold text-sm">{user.name[0].toUpperCase()}</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-white truncate">{user.name}</p>
              <p className="text-xs text-white/40 truncate">{user.email}</p>
            </div>
          </div>
          <button onClick={handleLogout}
            className="sidebar-link w-full text-red-400/70 hover:text-red-400 hover:bg-red-500/5">
            <LogOut size={16} /> Sign out
          </button>
        </div>
      </aside>

      {/* ── Main content ── */}
      <main className="flex-1 min-w-0 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
