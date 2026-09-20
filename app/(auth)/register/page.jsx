'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { User, Mail, Lock, Eye, EyeOff, Check } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

const BENEFITS = ['Instant activation', '60% cheaper', 'Only platform email', 'Cancel anytime'];

export default function RegisterPage() {
  const { login } = useAuth();
  const router    = useRouter();
  const [form, setForm]     = useState({ name: '', email: '', password: '' });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError]   = useState('');

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const strength = form.password.length === 0 ? 0
    : form.password.length < 6  ? 1
    : form.password.length < 10 ? 2 : 3;

  const strengthColors = ['', '#EF4444', '#F59E0B', '#22C55E'];
  const strengthLabels = ['', 'Weak', 'Good', 'Strong'];

  const submit = async () => {
    if (!form.name || !form.email || !form.password) { setError('All fields are required.'); return; }
    if (form.password.length < 6) { setError('Password must be at least 6 characters.'); return; }
    setLoading(true); setError('');
    try {
      const res  = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'register', ...form }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error); setLoading(false); return; }
      login(data.token, data.user);
      // After signup → browse with new user banner
      router.push('/browse?new=true');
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
        <h1 className="text-2xl font-black text-white mb-1">Create Account</h1>
        <p className="text-sm text-white/50 mb-6">Start saving on streaming subscriptions today</p>

        {/* Benefit chips */}
        <div className="grid grid-cols-2 gap-2 mb-6">
          {BENEFITS.map(b => (
            <div key={b} className="flex items-center gap-2 bg-dark-400 rounded-xl px-3 py-2.5 border border-white/5">
              <Check size={12} className="text-yellow flex-shrink-0" />
              <span className="text-xs text-white/70 font-medium">{b}</span>
            </div>
          ))}
        </div>

        {error && (
          <div className="mb-5 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-sm text-red-400">
            {error}
          </div>
        )}

        {/* Full name */}
        <div className="mb-4">
          <label className="block text-sm font-semibold text-white mb-2">Full name</label>
          <div className="relative">
            <User size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" />
            <input type="text" placeholder="Your name"
              value={form.name} onChange={e => set('name', e.target.value)}
              className="ds-input pl-11" />
          </div>
        </div>

        {/* Email */}
        <div className="mb-4">
          <label className="block text-sm font-semibold text-white mb-2">Email Address</label>
          <div className="relative">
            <Mail size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" />
            <input type="email" placeholder="you@example.com"
              value={form.email} onChange={e => set('email', e.target.value)}
              className="ds-input pl-11" />
          </div>
        </div>

        {/* Password */}
        <div className="mb-2">
          <label className="block text-sm font-semibold text-white mb-2">Password</label>
          <div className="relative">
            <Lock size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" />
            <input type={showPw ? 'text' : 'password'} placeholder="min. 6 characters"
              value={form.password} onChange={e => set('password', e.target.value)}
              onKeyDown={e => e.key === 'Enter' && submit()}
              className="ds-input pl-11 pr-11" />
            <button onClick={() => setShowPw(!showPw)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-white/30 hover:text-white transition-colors">
              {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          </div>
        </div>

        {/* Strength bar */}
        {form.password.length > 0 && (
          <div className="mb-6">
            <div className="flex gap-1.5 mb-1">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-1 flex-1 rounded-full transition-all duration-300"
                  style={{ background: i <= strength ? strengthColors[strength] : '#2E2E2E' }} />
              ))}
            </div>
            <p className="text-xs" style={{ color: strengthColors[strength] || '#636363' }}>
              {strengthLabels[strength]}
            </p>
          </div>
        )}

        <div className={form.password.length > 0 ? '' : 'mt-6'}>
          <button
            onClick={submit} disabled={loading}
            className="btn-primary w-full justify-center py-4 text-base font-bold disabled:opacity-60"
          >
            {loading ? 'Creating account…' : 'Create account'}
          </button>
        </div>
      </div>

      <p className="text-center mt-6 text-sm text-white/50">
        Already have an account?{' '}
        <Link href="/login" className="text-yellow hover:text-yellow-400 font-semibold no-underline transition-colors">
          Sign in
        </Link>
      </p>
    </div>
  );
}
