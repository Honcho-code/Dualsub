'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import Navbar from '@/components/layout/Navbar';

function fmt(n) { return `₦${Number(n).toLocaleString()}`; }

export default function AdminPage() {
  const { user, loading: authLoading, authFetch } = useAuth();
  const router = useRouter();
  const [stats, setStats]     = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab]         = useState('overview');

  useEffect(() => {
    if (!authLoading && !user)                  { router.push('/login'); return; }
    if (!authLoading && user?.role !== 'admin') { router.push('/'); return; }
  }, [user, authLoading]);

  useEffect(() => {
    if (!user || user.role !== 'admin') return;
    authFetch('/api/admin').then(r => r.json()).then(data => { setStats(data); setLoading(false); });
  }, [user]);

  if (authLoading || loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-8 h-8 rounded-full border-2 border-dark-500 border-t-yellow animate-spin" />
    </div>
  );

  return (
    <>
      <Navbar />
      <div className="pt-16 max-w-6xl mx-auto px-6 py-10">
        <div className="flex items-center gap-4 mb-8">
          <Link href="/" className="text-white/40 hover:text-white transition-colors">
            <ArrowLeft size={18} />
          </Link>
          <h1 className="text-2xl font-black text-white">Admin Dashboard</h1>
        </div>

        {/* Overview stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total users',    value: stats?.totalUsers },
            { label: 'Active subs',    value: stats?.activeOrders },
            { label: 'Total orders',   value: stats?.totalOrders },
            { label: 'Revenue (active)', value: fmt(stats?.totalRevenue || 0) },
          ].map(({ label, value }) => (
            <div key={label} className="ds-card p-5 rounded-2xl">
              <p className="text-xs text-white/40 font-semibold uppercase tracking-wider mb-2">{label}</p>
              <p className="text-2xl font-black text-white">{value}</p>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          {[['overview', 'Platforms'], ['users', 'Users'], ['orders', 'Orders']].map(([key, label]) => (
            <button key={key} onClick={() => setTab(key)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all border ${
                tab === key ? 'bg-yellow text-white border-yellow' : 'bg-transparent text-white/50 border-white/10 hover:text-white'
              }`}>
              {label}
            </button>
          ))}
        </div>

        {/* Platform utilization */}
        {tab === 'overview' && (
          <div className="ds-card rounded-2xl overflow-hidden">
            <div className="px-6 py-5 border-b border-white/5">
              <h2 className="text-base font-bold text-white">Platform Utilization</h2>
            </div>
            <div className="p-6 flex flex-col gap-5">
              {stats?.platformStats?.map(p => (
                <div key={p._id}>
                  <div className="flex justify-between items-center mb-2">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: p.color }} />
                      <span className="text-sm font-semibold text-white">{p.name}</span>
                    </div>
                    <div className="flex items-center gap-4 text-sm">
                      <span className="text-white/40">{p.occupiedSlots}/{p.totalSlots} slots</span>
                      <span className="text-yellow font-semibold">{fmt(p.revenue)}</span>
                      <span className="text-white/30 w-8 text-right">{p.utilization}%</span>
                    </div>
                  </div>
                  <div className="h-2 bg-dark-400 rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all duration-700"
                      style={{ width: `${p.utilization}%`, background: p.color }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Users table */}
        {tab === 'users' && (
          <div className="ds-card rounded-2xl overflow-hidden">
            <div className="px-6 py-5 border-b border-white/5">
              <h2 className="text-base font-bold text-white">All Users ({stats?.users?.length})</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/5">
                    {['Name', 'Email', 'Role', 'Active subs', 'Joined'].map((h, i) => (
                      <th key={h} className={`px-5 py-3.5 text-xs font-semibold text-white/30 uppercase tracking-wider ${i === 0 ? 'text-left' : 'text-left'}`}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {stats?.users?.map(u => (
                    <tr key={u._id}>
                      <td className="px-5 py-4 text-sm font-semibold text-white">{u.name}</td>
                      <td className="px-5 py-4 text-sm text-white/50">{u.email}</td>
                      <td className="px-5 py-4">
                        <span className={`px-2.5 py-1 rounded-md text-xs font-bold ${u.role === 'admin' ? 'bg-yellow/15 text-yellow' : 'bg-dark-400 text-white/40'}`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-sm font-bold" style={{ color: u.activeSubscriptions > 0 ? '#22C55E' : 'rgba(255,255,255,0.3)' }}>
                        {u.activeSubscriptions}
                      </td>
                      <td className="px-5 py-4 text-sm text-white/30">
                        {new Date(u.createdAt).toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Recent orders */}
        {tab === 'orders' && (
          <div className="ds-card rounded-2xl overflow-hidden">
            <div className="px-6 py-5 border-b border-white/5">
              <h2 className="text-base font-bold text-white">Recent Orders</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/5">
                    {['User', 'Platform', 'Duration', 'Amount', 'Status', 'Date'].map(h => (
                      <th key={h} className="px-5 py-3.5 text-xs font-semibold text-white/30 uppercase tracking-wider text-left">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {stats?.recentOrders?.map(o => (
                    <tr key={o._id}>
                      <td className="px-5 py-4 text-sm text-white">{o.user?.name}</td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full" style={{ background: o.platform?.color }} />
                          <span className="text-sm text-white">{o.platform?.name}</span>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-sm text-white/50">{o.durationMonths}mo</td>
                      <td className="px-5 py-4 text-sm font-bold text-yellow">{fmt(o.totalAmount)}</td>
                      <td className="px-5 py-4">
                        <span className={`px-2.5 py-1 rounded-md text-xs font-bold ${
                          o.status === 'active'    ? 'bg-green-500/10 text-green-400' :
                          o.status === 'cancelled' ? 'bg-red-500/10 text-red-400' :
                          'bg-dark-400 text-white/40'}`}>
                          {o.status}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-sm text-white/30">
                        {new Date(o.createdAt).toLocaleDateString('en-NG', { day: 'numeric', month: 'short' })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
