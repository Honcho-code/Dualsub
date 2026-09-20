'use client';
import Link from 'next/link';
import { useState } from 'react';
import { ArrowRight, ChevronDown, ChevronUp, Shield, Zap, Users, RefreshCw } from 'lucide-react';

const FAQS = [
  { q: 'What is Dual Sub?', a: 'Dual Sub lets you access premium streaming platforms at a fraction of the cost. We purchase family plans and split the slots — you get the full premium experience at a much lower price.' },
  { q: 'Can Dual Sub be used in all locations?', a: 'Yes. Our service works across Nigeria and most African countries. As long as the streaming platform is available in your region, your shared slot will work perfectly.' },
  { q: 'Do I get notified before my subscription expires?', a: 'Absolutely. We notify you 3 days before your subscription expires so you can renew without any interruption to your service.' },
  { q: 'Can I cancel anytime?', a: 'Yes. You can cancel from your dashboard at any time. Your access continues until the end of your paid period — no partial refunds.' },
  { q: 'Do I have to link my credit card?', a: 'No. We support bank transfers, debit cards, and mobile money via Paystack. No recurring charges — you control when to renew.' },
];

const WHY = [
  { icon: Shield,    title: 'Secure & verified',  desc: 'Every slot is from a legitimate family plan. Your account credentials stay private.' },
  { icon: Zap,       title: 'Instant activation', desc: 'Your subscription is active within minutes of payment. No waiting, no hassle.' },
  { icon: Users,     title: 'Shared savings',      desc: 'We buy family plans and split the cost. You get the full experience for a fraction of the price.' },
  { icon: RefreshCw, title: 'Always available',    desc: 'We monitor slots and replace expired plans automatically. Continuous access guaranteed.' },
];

function fmt(n) { return `₦${Number(n).toLocaleString()}`; }

function FaqItem({ q, a }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-white/8 py-5">
      <button onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between text-left gap-4 bg-transparent border-none cursor-pointer">
        <span className="text-sm font-medium text-white/90">{q}</span>
        {open ? <ChevronUp size={16} className="text-white/40 flex-shrink-0" />
               : <ChevronDown size={16} className="text-white/40 flex-shrink-0" />}
      </button>
      <div className={`faq-body ${open ? 'open' : ''}`}>
        <p className="text-sm text-white/50 leading-relaxed mt-3">{a}</p>
      </div>
    </div>
  );
}

export default function HomeClient({ platforms }) {
  const doubled = [...platforms, ...platforms];

  const savingsRows = platforms.slice(0, 7).map(p => ({
    name: p.name,
    retail: p.retailPrice,
    ours:   p.pricePerUser,
    save:   p.savingsPercent,
  }));

  return (
    <div className="pt-16">

      {/* ── HERO ─────────────────────────────── */}
      <section className="relative overflow-hidden flex flex-col items-center justify-center text-center px-6 py-24 min-h-[80vh]">
        {/* Decorative blobs */}
        <div className="hero-sq w-14 h-14 top-20 left-[8%] opacity-60" />
        <div className="hero-sq w-10 h-10 top-32 right-[12%] opacity-50" />
        <div className="hero-sq w-8 h-8 top-16 right-[28%] opacity-40" />
        <div className="hero-sq w-12 h-12 bottom-24 left-[22%] opacity-50" />
        <div className="hero-sq w-9 h-9 bottom-32 right-[18%] opacity-45" />
        <div className="hero-sq w-16 h-16 top-[40%] left-[3%] opacity-30" />
        <div className="hero-sq w-7 h-7 top-[55%] right-[5%] opacity-35" />

        <div className="max-w-3xl mx-auto relative z-10">
          <h1 className="anim d1 text-4xl md:text-6xl font-black leading-[1.1] text-white mb-6 uppercase">
            ALL YOUR{' '}
            <span className="text-yellow">STREAMING</span>
            {' '}PLATFORM<br />
            SOLD HERE AT A{' '}
            <span className="text-yellow underline decoration-yellow/30">DISCOUNTED</span>
            {' '}PRICE.
          </h1>
          <p className="anim d2 text-base text-white/60 max-w-xl mx-auto mb-10 leading-relaxed">
            Get Netflix, Spotify, YouTube Premium, and more — shared family plans split across members so you pay less for the full experience.
          </p>
          <div className="anim d3 flex items-center justify-center gap-3 flex-wrap">
            <Link href="/browse" className="btn-primary px-8 py-3.5 text-base">
              Explore <ArrowRight size={16} />
            </Link>
            <Link href="/register" className="btn-outline px-8 py-3.5 text-base">
              Get Started
            </Link>
          </div>
        </div>
      </section>

      {/* ── STATS ──────────────────────────────── */}
      <section className="px-6 pb-16">
        <div className="max-w-3xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6">
          {[
            { val: '2,400+', label: 'Active wait list' },
            { val: '10+',    label: 'Platforms available' },
            { val: '60%',    label: 'Avg. savings' },
            { val: '99.9%',  label: 'Uptime' },
          ].map(({ val, label }) => (
            <div key={label} className="text-center">
              <p className="text-3xl font-black text-white mb-1">{val}</p>
              <p className="text-xs text-white/40 font-medium">{label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── PLATFORMS CAROUSEL ─────────────────── */}
      <section className="pb-20">
        <div className="max-w-6xl mx-auto px-6 mb-8 flex items-center justify-between">
          <h2 className="text-xl font-bold text-white">Major Platforms</h2>
          <Link href="/browse" className="text-sm text-yellow hover:text-yellow-400 font-medium transition-colors">
            See all →
          </Link>
        </div>
        <div className="carousel-wrapper">
          <div className="carousel-track py-3">
            {doubled.map((p, i) => (
              <Link key={`${p._id}-${i}`} href={`/platform/${p.slug}`} className="no-underline">
                <div className="logo-card" style={{ borderTop: `2px solid ${p.color}40` }}>
                  <img src={p.logo} alt={p.name}
                    className="w-20 h-8 object-contain"
                    onError={e => { e.target.style.display = 'none'; }} />
                  <span className="text-xs font-semibold text-white/60">{p.name}</span>
                  <span className={`text-xs font-bold ${p.soldOut ? 'text-red-400' : 'text-green-400'}`}>
                    {p.soldOut ? 'Sold out' : `${p.availableSlots} slots left`}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ────────────────────────── */}
      <section className="px-6 pb-20">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-xl font-bold text-white mb-2">How Dual Sub works</h2>
          <p className="text-sm text-white/50 mb-10">We buy premium family plans and split the cost across subscribers — everyone wins.</p>
          <div className="grid md:grid-cols-3 gap-4">
            {[
              { n: '01', title: 'Choose a platform', desc: 'Browse Netflix, Spotify, YouTube Premium, and more. See real-time slot availability.' },
              { n: '02', title: 'Pick your duration', desc: 'Subscribe for 1–12 months. Longer plans get better value.' },
              { n: '03', title: 'Get instant access', desc: 'After payment, your slot is activated and you get access immediately.' },
            ].map(({ n, title, desc }) => (
              <div key={n} className="ds-card p-6 relative overflow-hidden">
                <span className="absolute top-4 right-5 text-7xl font-black text-white/[0.04] leading-none select-none">
                  {n}
                </span>
                <div className="w-8 h-0.5 bg-yellow mb-4 rounded-full" />
                <h3 className="text-base font-bold text-white mb-2">{title}</h3>
                <p className="text-sm text-white/50 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── SAVINGS TABLE ────────────────────────── */}
      <section className="px-6 pb-20">
        <div className="max-w-6xl mx-auto">
          <div className="ds-card overflow-hidden">
            <div className="px-6 py-6 text-center border-b border-white/5">
              <h2 className="text-xl font-bold text-white">How you save with Dual Sub</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/5">
                    {['Platform', 'Retail price', 'Our price', 'You save'].map((h, i) => (
                      <th key={h} className={`px-6 py-4 text-xs font-semibold text-white/30 uppercase tracking-wider ${i === 0 ? 'text-left' : 'text-right'}`}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {savingsRows.map((row, i) => (
                    <tr key={row.name} className={i < savingsRows.length - 1 ? 'border-b border-white/5' : ''}>
                      <td className="px-6 py-4 text-sm font-medium text-white">{row.name}</td>
                      <td className="px-6 py-4 text-sm text-white/40 text-right line-through">{fmt(row.retail)}</td>
                      <td className="px-6 py-4 text-sm font-bold text-yellow text-right">{fmt(row.ours)}</td>
                      <td className="px-6 py-4 text-sm font-bold text-green-400 text-right">{row.save}% off</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* ── WHY CHOOSE US ────────────────────────── */}
      <section className="px-6 pb-20">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-xl font-bold text-white mb-10">Why choose us</h2>
          <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-4">
            {WHY.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="ds-card p-6">
                <div className="w-11 h-11 rounded-2xl bg-dark-400 flex items-center justify-center mb-4">
                  <Icon size={20} className="text-yellow" />
                </div>
                <h3 className="text-sm font-bold text-white mb-2">{title}</h3>
                <p className="text-xs text-white/50 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FAQ ──────────────────────────────────── */}
      <section className="px-6 pb-20">
        <div className="max-w-2xl mx-auto">
          <h2 className="text-xl font-bold text-white mb-8">Frequently Asked Questions</h2>
          <div className="ds-card px-6">
            {FAQS.map(faq => <FaqItem key={faq.q} {...faq} />)}
          </div>
        </div>
      </section>

      {/* ── CTA ──────────────────────────────────── */}
      <section className="px-6 pb-24">
        <div className="max-w-6xl mx-auto">
          <div className="ds-card p-16 text-center" style={{ background: '#111111' }}>
            <h2 className="text-2xl md:text-3xl font-black text-white mb-3">Ready to start streaming?</h2>
            <p className="text-sm text-white/50 mb-8 max-w-sm mx-auto leading-relaxed">
              Join thousands of subscribers saving big on their favourite streaming services.
            </p>
            <div className="flex gap-3 justify-center flex-wrap">
              <Link href="/browse" className="btn-primary px-8 py-3.5">Explore</Link>
              <Link href="/register" className="btn-outline px-8 py-3.5">Get Started</Link>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}
