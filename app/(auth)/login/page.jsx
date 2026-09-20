'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Mail, Lock, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const router    = useRouter();
  const [form, setForm]     = useState({ email: '', password: '' });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError]   = useState('');

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const submit = async () => {
    if (!form.email || !form.password) { setError('Both fields are required.'); return; }
    setLoading(true); setError('');
    try {
      const res  = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'login', ...form }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error); setLoading(false); return; }
      login(data.token, data.user);
      router.push(data.user.role === 'admin' ? '/admin' : '/dashboard');
    } catch { setError('Network error. Try again.'); }
    setLoading(false);
  };

  return (
    <div className="w-full max-w-md relative z-10">
      {/* Logo */}
      <div className="flex items-center justify-center gap-2 mb-8">
        <div className="w-10 h-10 bg-yellow rounded-xl flex items-center justify-center font-black text-white text-lg">D</div>
        <span className="font-black text-xl tracking-wide text-white">UAL SUB</span>
      </div>

      <div className="ds-card p-8 rounded-3xl">
        <h1 className="text-2xl font-black text-white mb-1">Welcome back!</h1>
        <p className="text-sm text-white/50 mb-7">Sign in to manage your subscriptions</p>

        {error && (
          <div className="mb-5 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-sm text-red-400">
            {error}
          </div>
        )}

        {/* Email */}
        <div className="mb-4">
          <label className="block text-sm font-semibold text-white mb-2">Email Address</label>
          <div className="relative">
            <Mail size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" />
            <input
              type="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={e => set('email', e.target.value)}
              onKeyDown={e => e.key === 'Enter' && submit()}
              className="ds-input pl-11"
            />
          </div>
        </div>

        {/* Password */}
        <div className="mb-7">
          <label className="block text-sm font-semibold text-white mb-2">Password</label>
          <div className="relative">
            <Lock size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" />
            <input
              type={showPw ? 'text' : 'password'}
              placeholder="min. 6 characters"
              value={form.password}
              onChange={e => set('password', e.target.value)}
              onKeyDown={e => e.key === 'Enter' && submit()}
              className="ds-input pl-11 pr-11"
            />
            <button onClick={() => setShowPw(!showPw)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-white/30 hover:text-white transition-colors">
              {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          </div>
        </div>

        <button
          onClick={submit}
          disabled={loading}
          className="btn-primary w-full justify-center py-4 text-base font-bold disabled:opacity-60"
        >
          {loading ? 'Signing in…' : 'Sign in'}
        </button>
      </div>

      <p className="text-center mt-6 text-sm text-white/50">
        Don't have an account?{' '}
        <Link href="/register" className="text-yellow hover:text-yellow-400 font-semibold no-underline transition-colors">
          Create one
        </Link>
      </p>
    </div>
  );
}
