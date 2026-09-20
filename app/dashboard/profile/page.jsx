'use client';
import { useAuth } from '@/context/AuthContext';

export default function ProfilePage() {
  const { user } = useAuth();
  return (
    <div className="px-8 py-8">
      <h1 className="text-xl font-black text-white mb-6">Profile</h1>
      <div className="ds-card p-6 rounded-2xl max-w-md">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-14 h-14 rounded-2xl bg-yellow/20 flex items-center justify-center">
            <span className="text-yellow font-black text-xl">{user?.name?.[0]?.toUpperCase()}</span>
          </div>
          <div>
            <p className="text-base font-bold text-white">{user?.name}</p>
            <p className="text-sm text-white/40">{user?.email}</p>
          </div>
        </div>
        <div className="space-y-3">
          {[['Full name', user?.name], ['Email', user?.email], ['Account type', user?.role]].map(([label, val]) => (
            <div key={label} className="flex justify-between items-center py-3 border-b border-white/5 last:border-0">
              <span className="text-sm text-white/40">{label}</span>
              <span className="text-sm font-semibold text-white capitalize">{val}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
