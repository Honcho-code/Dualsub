'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Menu, X, LogOut } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const router   = useRouter();
  const [open, setOpen] = useState(false);

  const active = (p) => pathname === p;

  const handleLogout = () => {
    logout();
    router.push('/');
    setOpen(false);
  };

  // Hide main navbar inside dashboard (it has its own sidebar)
  if (pathname.startsWith('/dashboard')) return null;

  return (
    <header className="fixed top-0 left-0 right-0 z-50 border-b border-white/5"
      style={{ background: 'rgba(10,10,10,0.92)', backdropFilter: 'blur(16px)' }}>
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">

        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 no-underline">
          <div className="w-8 h-8 bg-yellow rounded-lg flex items-center justify-center font-black text-white text-base">
            D
          </div>
          <span className="font-black text-lg tracking-wide text-white">UAL SUB</span>
        </Link>

        {/* Desktop nav center */}
        <nav className="hidden md:flex items-center gap-1">
          {[['/', 'Home'], ['/browse', 'Browse']].map(([href, label]) => (
            <Link key={href} href={href}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${active(href) ? 'text-white bg-white/8' : 'text-white/60 hover:text-white'}`}>
              {label}
            </Link>
          ))}
        </nav>

        {/* Desktop right */}
        <div className="hidden md:flex items-center gap-3">
          {user ? (
            <>
              <span className="text-sm text-white/50 font-medium">{user.name.split(' ')[0]}</span>
              {user.role === 'admin' && (
                <Link href="/admin" className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${active('/admin') ? 'text-yellow' : 'text-white/60 hover:text-white'}`}>
                  Admin
                </Link>
              )}
              <button onClick={handleLogout}
                className="flex items-center gap-1.5 text-sm text-white/40 hover:text-red-400 transition-colors">
                <LogOut size={14} /> Sign out
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="text-sm font-medium text-white/70 hover:text-white transition-colors px-3 py-2">
                Login
              </Link>
              <Link href="/register" className="btn-primary !py-2 !px-5 !text-sm">
                Get Started
              </Link>
            </>
          )}
        </div>

        {/* Mobile toggle */}
        <button onClick={() => setOpen(!open)} className="md:hidden text-white/60 hover:text-white p-1">
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="md:hidden border-t border-white/5 bg-dark-100 px-6 py-4 flex flex-col gap-1">
          {[['/', 'Home'], ['/browse', 'Browse']].map(([href, label]) => (
            <Link key={href} href={href} onClick={() => setOpen(false)}
              className={`px-3 py-3 rounded-lg text-sm font-medium ${active(href) ? 'text-yellow bg-yellow/5' : 'text-white/60 hover:text-white'}`}>
              {label}
            </Link>
          ))}
          <div className="border-t border-white/5 mt-2 pt-3 flex flex-col gap-2">
            {user ? (
              <button onClick={handleLogout}
                className="flex items-center gap-2 px-3 py-3 text-sm text-red-400">
                <LogOut size={14} /> Sign out
              </button>
            ) : (
              <>
                <Link href="/login" onClick={() => setOpen(false)} className="px-3 py-3 text-sm text-white/60 text-center border border-white/10 rounded-xl">Login</Link>
                <Link href="/register" onClick={() => setOpen(false)} className="btn-primary text-center">Get Started</Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
