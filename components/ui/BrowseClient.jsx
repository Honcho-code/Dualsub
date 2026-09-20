'use client';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { Search, X } from 'lucide-react';

function fmt(n) { return `₦${Number(n).toLocaleString()}`; }

function PlatformCard({ p }) {
  const pct = Math.round((p.availableSlots / p.totalSlots) * 100);
  return (
    <Link href={`/platform/${p.slug}`} className="no-underline block">
      <div className="ds-card p-5 cursor-pointer transition-all duration-200 hover:-translate-y-1 hover:border-white/10"
        style={{ borderTop: `2px solid ${p.color}` }}>
        {/* Header row */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
              style={{ background: `${p.color}15` }}>
              <img src={p.logo} alt={p.name}
                className="w-8 h-8 object-contain"
                onError={e => { e.target.style.display = 'none'; }} />
            </div>
            <div>
              <p className="font-bold text-white text-base leading-tight">{p.name}</p>
              <p className="text-xs text-white/40 capitalize font-medium">{p.category}</p>
            </div>
          </div>
          {p.popular && (
            <span className="popular-badge text-xs shrink-0">Popular</span>
          )}
        </div>

        {/* Description */}
        <p className="text-xs text-white/50 leading-relaxed mb-4">{p.description}</p>

        {/* Feature tags */}
        <div className="flex flex-wrap gap-1.5 mb-4">
          {p.features.slice(0, 3).map(f => (
            <span key={f} className="feature-tag">{f}</span>
          ))}
        </div>

        {/* Slot bar */}
        <div className="mb-4">
          <div className="flex justify-between items-center mb-1.5">
            <span className="text-xs text-white/30">
              {p.soldOut ? 'All slots filled' : `${p.availableSlots} of ${p.totalSlots} slots available`}
            </span>
          </div>
          <div className="slot-bar-bg">
            <div className="slot-bar-fill"
              style={{
                width: `${pct}%`,
                background: p.soldOut ? '#EF4444' : p.color,
              }} />
          </div>
        </div>

        {/* Price + CTA */}
        <div className="flex items-center justify-between">
          <div>
            <span className="text-2xl font-black text-white">{fmt(p.pricePerUser)}</span>
            <span className="text-xs text-white/40 ml-1">/month</span>
          </div>
          <span className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${
            p.soldOut
              ? 'bg-dark-500 text-white/40 cursor-not-allowed'
              : 'bg-yellow text-white hover:bg-yellow-600'
          }`}>
            {p.soldOut ? 'Sold out' : 'View plan'}
          </span>
        </div>
      </div>
    </Link>
  );
}

export default function BrowseClient({ platforms, isNewUser }) {
  const [search, setSearch]   = useState('');
  const [cat, setCat]         = useState('All');
  const [showBanner, setShowBanner] = useState(isNewUser);

  const cats = ['All', 'Music', 'Video'];

  const filtered = platforms.filter(p => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase());
    const matchCat    = cat === 'All' || p.category === cat.toLowerCase();
    return matchSearch && matchCat;
  });

  return (
    <div className="pt-16 min-h-screen">
      {/* New user banner */}
      {showBanner && (
        <div className="border-b border-yellow/20 bg-yellow/5 px-6 py-3">
          <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
            <p className="text-sm text-yellow font-medium">
              👋 Welcome! Pick a platform to get started with your first subscription.
            </p>
            <button onClick={() => setShowBanner(false)} className="text-yellow/60 hover:text-yellow flex-shrink-0">
              <X size={16} />
            </button>
          </div>
        </div>
      )}

      <div className="max-w-6xl mx-auto px-6 py-12">
        {/* Page header */}
        <div className="text-center mb-10">
          <h1 className="text-3xl md:text-4xl font-black text-white mb-3">Browse Plans</h1>
          <p className="text-white/50 text-base">Find your perfect streaming subscription at the best price.</p>
        </div>

        {/* Search */}
        <div className="max-w-lg mx-auto mb-6">
          <div className="flex items-center gap-3 bg-dark-300 border border-white/8 rounded-full px-5 py-3.5">
            <Search size={16} className="text-white/30 flex-shrink-0" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search Platforms.."
              className="bg-transparent border-none outline-none text-sm text-white placeholder-white/30 w-full"
            />
            {search && (
              <button onClick={() => setSearch('')} className="text-white/30 hover:text-white">
                <X size={14} />
              </button>
            )}
          </div>
        </div>

        {/* Category filter */}
        <div className="flex items-center gap-2 mb-10 justify-center">
          {cats.map(c => (
            <button key={c} onClick={() => setCat(c)} className={`px-5 py-2 rounded-xl text-sm font-semibold transition-all duration-200 border ${
              cat === c
                ? 'bg-yellow text-white border-yellow'
                : 'bg-transparent text-white/50 border-white/10 hover:text-white hover:border-white/20'
            }`}>
              {c}
            </button>
          ))}
        </div>

        {/* Grid */}
        {filtered.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-white/30 text-lg font-medium">No platforms match your search.</p>
            <button onClick={() => { setSearch(''); setCat('All'); }}
              className="mt-4 text-yellow text-sm hover:text-yellow-400 transition-colors">
              Clear filters
            </button>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map(p => <PlatformCard key={p._id} p={p} />)}
          </div>
        )}
      </div>
    </div>
  );
}
