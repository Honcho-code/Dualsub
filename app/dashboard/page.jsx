'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowRight, X, CheckCircle } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

function fmt(n) { return `₦${Number(n).toLocaleString()}`; }
function fmtDate(s) {
  return new Date(s).toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric' });
}

function daysUntil(dateStr) {
  const diff = new Date(dateStr) - new Date();
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
}

export default function DashboardPage() {
  const { user, authFetch } = useAuth();
  const searchParams = useSearchParams();
  const [orders, setOrders]         = useState([]);
  const [loading, setLoading]       = useState(true);
  const [cancelId, setCancelId]     = useState(null);
  const [cancelling, setCancelling] = useState(false);
  const [toast, setToast]           = useState('');

  const paymentSuccess = searchParams.get('payment') === 'success';

  useEffect(() => {
    if (!user) return;
    authFetch('/api/orders')
      .then(r => r.json())
      .then(data => { setOrders(Array.isArray(data) ? data : []); setLoading(false); });
  }, [user]);

  useEffect(() => {
    if (paymentSuccess) {
      setToast('Subscription activated successfully!');
      setTimeout(() => setToast(''), 5000);
    }
  }, [paymentSuccess]);

  const cancel = async (id) => {
    setCancelling(true);
    const res = await authFetch(`/api/orders/${id}`, { method: 'PATCH' });
    if (res.ok) {
      const updated = await res.json();
      setOrders(prev => prev.map(o => o._id === id ? updated : o));
      setCancelId(null);
      setToast('Subscription cancelled.');
      setTimeout(() => setToast(''), 4000);
    }
    setCancelling(false);
  };

  const active   = orders.filter(o => o.status === 'active');
  const inactive = orders.filter(o => o.status !== 'active');
  const monthlySpend = active.reduce((s, o) => s + o.pricePerMonth, 0);

  return (
    <div>
      {/* ── Top banner (yellow) matching design ── */}
      <div className="relative overflow-hidden px-8 py-8" style={{ background: '#C9A227' }}>
        <h1 className="text-2xl font-black text-white mb-4">
          Welcome back {user?.name?.split(' ')[0]}
        </h1>
        {/* Search-style prompt bar */}
        <Link href="/browse"
          className="flex items-center gap-3 bg-white/20 hover:bg-white/25 transition-colors rounded-full px-5 py-3.5 max-w-md no-underline">
          <span className="text-white/80 text-sm font-medium">What streaming platform are you buying today?</span>
          <ArrowRight size={16} className="text-white/60 ml-auto flex-shrink-0" />
        </Link>
        {/* Decorative circle */}
        <div className="absolute -bottom-12 -right-12 w-40 h-40 rounded-full bg-white/5" />
        <div className="absolute -bottom-6 -right-6 w-24 h-24 rounded-full bg-white/8" />
      </div>

      {/* ── Main content ── */}
      <div className="px-8 py-8">

        {/* Toast */}
        {toast && (
          <div className="flex items-center gap-3 mb-6 px-4 py-3 rounded-xl bg-green-500/10 border border-green-500/20">
            <CheckCircle size={16} className="text-green-400 flex-shrink-0" />
            <p className="text-sm text-green-400 font-medium">{toast}</p>
            <button onClick={() => setToast('')} className="ml-auto text-green-400/50 hover:text-green-400">
              <X size={14} />
            </button>
          </div>
        )}

        {/* Stats row */}
        {!loading && (
          <div className="grid grid-cols-3 gap-4 mb-8">
            {[
              { label: 'Active plans',   value: active.length },
              { label: 'Monthly spend',  value: fmt(monthlySpend) },
              { label: 'Total orders',   value: orders.length },
            ].map(({ label, value }) => (
              <div key={label} className="ds-card p-4 rounded-2xl">
                <p className="text-xs text-white/40 font-semibold uppercase tracking-wider mb-2">{label}</p>
                <p className="text-2xl font-black text-white">{value}</p>
              </div>
            ))}
          </div>
        )}

        {/* Active subscriptions */}
        <div className="ds-card rounded-2xl overflow-hidden">
          <div className="px-6 py-5 border-b border-white/5 flex items-center justify-between">
            <h2 className="text-base font-bold text-white">Active subscriptions</h2>
            <Link href="/browse" className="text-xs text-yellow hover:text-yellow-400 font-semibold transition-colors no-underline flex items-center gap-1">
              Add new <ArrowRight size={12} />
            </Link>
          </div>

          {loading ? (
            <div className="p-8 flex items-center justify-center">
              <div className="w-6 h-6 rounded-full border-2 border-dark-500 border-t-yellow animate-spin" />
            </div>
          ) : active.length === 0 ? (
            <div className="p-12 text-center">
              <p className="text-white/30 text-sm mb-4">No active subscriptions yet.</p>
              <Link href="/browse" className="btn-primary !py-2.5 !px-5 !text-sm">
                Browse platforms
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-white/5">
              {active.map(order => {
                const days = daysUntil(order.expiresAt);
                const expiringSoon = days <= 5;
                return (
                  <div key={order._id} className="px-6 py-4 flex items-center justify-between gap-4 flex-wrap">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                        style={{ background: `${order.platform?.color || '#C9A227'}18` }}>
                        <span className="font-black text-sm" style={{ color: order.platform?.color || '#C9A227' }}>
                          {order.platform?.name?.[0] || '?'}
                        </span>
                      </div>
                      <div>
                        <p className="text-sm font-bold text-white">{order.platform?.name}</p>
                        <p className="text-xs text-white/40">
                          {fmt(order.pricePerMonth)}/mo · expires {fmtDate(order.expiresAt)}
                        </p>
                        {expiringSoon && (
                          <p className="text-xs text-yellow font-semibold mt-0.5">
                            Expires in {days} day{days !== 1 ? 's' : ''}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="px-3 py-1 rounded-full text-xs font-bold bg-green-500/10 text-green-400">
                        Active
                      </span>
                      {cancelId === order._id ? (
                        <div className="flex gap-2">
                          <button onClick={() => cancel(order._id)} disabled={cancelling}
                            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-red-500 text-white hover:bg-red-600 transition-colors disabled:opacity-50">
                            {cancelling ? '…' : 'Confirm'}
                          </button>
                          <button onClick={() => setCancelId(null)}
                            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-dark-500 text-white/60 hover:text-white transition-colors">
                            No
                          </button>
                        </div>
                      ) : (
                        <button onClick={() => setCancelId(order._id)}
                          className="px-3 py-1.5 rounded-lg text-xs font-medium border border-white/10 text-white/40 hover:text-white/70 hover:border-white/20 transition-all flex items-center gap-1">
                          <X size={11} /> Cancel
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Past subscriptions */}
        {!loading && inactive.length > 0 && (
          <div className="ds-card rounded-2xl overflow-hidden mt-6">
            <div className="px-6 py-5 border-b border-white/5">
              <h2 className="text-base font-bold text-white">Past subscriptions</h2>
            </div>
            <div className="divide-y divide-white/5">
              {inactive.map(order => (
                <div key={order._id} className="px-6 py-4 flex items-center justify-between gap-4 flex-wrap opacity-60">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 bg-dark-400">
                      <span className="font-black text-sm text-white/40">{order.platform?.name?.[0] || '?'}</span>
                    </div>
                    <div>
                      <p className="text-sm font-bold text-white">{order.platform?.name}</p>
                      <p className="text-xs text-white/40">{fmt(order.totalAmount)} total · {fmtDate(order.cancelledAt || order.expiresAt)}</p>
                    </div>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                    order.status === 'cancelled' ? 'bg-red-500/10 text-red-400' : 'bg-dark-400 text-white/40'
                  }`}>
                    {order.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
