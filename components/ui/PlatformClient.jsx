'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Check, CheckCircle } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import PlatformDetailsModal from '@/components/ui/PlatformDetailsModal';
import PaystackModal from '@/components/ui/PaystackModal';

const DURATIONS = [
  { months: 1,  label: '1 month',   discount: 0 },
  { months: 3,  label: '3 month',   discount: 5 },
  { months: 6,  label: '6 month',   discount: 10 },
  { months: 12, label: '12 month',  discount: 15 },
];

function fmt(n) { return `₦${Number(n).toLocaleString()}`; }

export default function PlatformClient({ platform }) {
  const { user, authFetch } = useAuth();
  const router = useRouter();

  const [selectedMonths, setSelectedMonths] = useState(1);
  const [step, setStep] = useState('plan'); // 'plan' | 'details' | 'paying' | 'success'
  const [payData, setPayData]   = useState(null);
  const [error, setError]       = useState('');
  const [loading, setLoading]   = useState(false);

  const dur         = DURATIONS.find(d => d.months === selectedMonths);
  const base        = platform.pricePerUser * selectedMonths;
  const total       = Math.round(base * (1 - dur.discount / 100));
  const discount    = base - total;
  const slotPct     = Math.round((platform.availableSlots / platform.totalSlots) * 100);

  // Step 1: user clicks "Proceed to payment" → open platform details modal
  const handleProceed = () => {
    if (!user) { router.push('/login'); return; }
    setError('');
    setStep('details');
  };

  // Step 2: platform details submitted → call Paystack initialize
  const handleDetailsSubmit = async (platformDetails) => {
    setLoading(true);
    setError('');
    try {
      const res  = await authFetch('/api/payment/initialize', {
        method: 'POST',
        body: JSON.stringify({
          platformId:      platform._id,
          durationMonths:  selectedMonths,
          platformDetails,
          userEmail:       user.email,
        }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || 'Payment initialization failed.'); setStep('plan'); setLoading(false); return; }
      setPayData({ ...data, platformDetails });
      setStep('paying');
    } catch {
      setError('Network error. Please try again.');
      setStep('plan');
    }
    setLoading(false);
  };

  // Step 3: Paystack success → create order
  const handlePaystackSuccess = async (reference) => {
    setStep('plan');
    setLoading(true);
    try {
      const res = await authFetch('/api/orders', {
        method: 'POST',
        body: JSON.stringify({
          platformId:      platform._id,
          durationMonths:  selectedMonths,
          platformDetails: payData?.platformDetails || {},
          paymentRef:      reference,
        }),
      });
      if (res.ok) {
        setStep('success');
      } else {
        const d = await res.json();
        setError(d.error || 'Could not activate subscription.');
      }
    } catch {
      setError('Network error activating subscription.');
    }
    setLoading(false);
  };

  if (step === 'success') return (
    <div className="pt-16 min-h-screen flex items-center justify-center px-6">
      <div className="text-center max-w-sm">
        <div className="w-20 h-20 rounded-full bg-green-500/10 flex items-center justify-center mx-auto mb-6">
          <CheckCircle size={40} className="text-green-400" />
        </div>
        <h2 className="text-2xl font-black text-white mb-3">You're all set!</h2>
        <p className="text-white/50 text-sm leading-relaxed mb-8">
          Your {platform.name} subscription is now active for {selectedMonths} month{selectedMonths > 1 ? 's' : ''}. Check your dashboard to manage it.
        </p>
        <div className="flex gap-3 justify-center">
          <Link href="/dashboard" className="btn-primary">Go to Dashboard</Link>
          <Link href="/browse" className="btn-outline">Browse more</Link>
        </div>
      </div>
    </div>
  );

  return (
    <div className="pt-16 min-h-screen">
      <div className="max-w-5xl mx-auto px-6 py-12">
        {/* Back link */}
        <Link href="/browse" className="inline-flex items-center gap-2 text-sm text-white/40 hover:text-white transition-colors mb-8 no-underline">
          <ArrowLeft size={14} /> Back to browse
        </Link>

        <div className="grid lg:grid-cols-2 gap-8 items-start">

          {/* ── LEFT: Platform info ── */}
          <div>
            {/* Platform header card */}
            <div className="ds-card p-6 mb-5">
              <div className="flex items-start gap-4 mb-5">
                <div className="w-14 h-14 rounded-2xl flex items-center justify-center flex-shrink-0"
                  style={{ background: `${platform.color}15`, border: `1px solid ${platform.color}30` }}>
                  <img src={platform.logo} alt={platform.name}
                    className="w-9 h-9 object-contain"
                    onError={e => { e.target.style.display = 'none'; }} />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h1 className="text-xl font-black text-white">{platform.name}</h1>
                    {platform.popular && <span className="popular-badge">Popular</span>}
                  </div>
                  <p className="text-xs font-semibold capitalize" style={{ color: platform.color }}>{platform.category}</p>
                  <p className="text-sm text-white/50 leading-relaxed mt-2">{platform.description}</p>
                </div>
              </div>

              {/* Slot availability */}
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-xs text-white/40">Slot availability</span>
                  <span className={`text-xs font-bold ${platform.soldOut ? 'text-red-400' : 'text-green-400'}`}>
                    {platform.soldOut ? 'Sold out' : `${platform.availableSlots} of ${platform.totalSlots} available`}
                  </span>
                </div>
                <div className="slot-bar-bg h-2">
                  <div className="slot-bar-fill h-full"
                    style={{ width: `${slotPct}%`, background: platform.soldOut ? '#EF4444' : '#22C55E' }} />
                </div>
              </div>
            </div>

            {/* What's included */}
            <div className="ds-card p-6">
              <h3 className="text-base font-bold text-white mb-4">What's included</h3>
              <div className="flex flex-col gap-2">
                {platform.features.map(f => (
                  <div key={f} className="flex items-center gap-3 bg-dark-400 rounded-xl px-4 py-3">
                    <Check size={14} className="text-yellow flex-shrink-0" />
                    <span className="text-sm text-white/80 font-medium">{f}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* ── RIGHT: Plan picker ── */}
          <div className="ds-card p-6">
            <h3 className="text-base font-bold text-white mb-5">Choose your plan</h3>

            <p className="text-xs font-semibold text-white/30 uppercase tracking-widest mb-3">Duration</p>

            <div className="flex flex-col gap-2.5 mb-6">
              {DURATIONS.map(d => {
                const price = Math.round(platform.pricePerUser * d.months * (1 - d.discount / 100));
                const selected = selectedMonths === d.months;
                return (
                  <button key={d.months} onClick={() => setSelectedMonths(d.months)}
                    className={`w-full flex items-center justify-between px-4 py-4 rounded-2xl border transition-all duration-200 text-left ${
                      selected
                        ? 'border-yellow bg-yellow/8'
                        : 'border-white/8 bg-dark-400 hover:border-white/15'
                    }`}>
                    <div className="flex items-center gap-3">
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                        selected ? 'border-yellow bg-yellow' : 'border-white/30'
                      }`}>
                        {selected && <div className="w-2 h-2 rounded-full bg-white" />}
                      </div>
                      <span className={`text-sm font-semibold ${selected ? 'text-white' : 'text-white/70'}`}>
                        {d.label}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      {d.discount > 0 && (
                        <span className="text-xs font-bold text-green-400">{d.discount}% off</span>
                      )}
                      <span className={`text-sm font-bold ${selected ? 'text-yellow' : 'text-white/60'}`}>
                        {fmt(price)}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Price breakdown */}
            <div className="bg-dark-400 rounded-2xl p-4 mb-6">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm text-white/50">Base price</span>
                <span className="text-sm text-white/70">{fmt(platform.pricePerUser)} × {selectedMonths}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm text-white/50">Discount</span>
                  <span className="text-sm text-green-400 font-semibold">−{fmt(discount)}</span>
                </div>
              )}
              <div className="border-t border-white/8 pt-3 mt-1 flex justify-between items-center">
                <span className="text-sm font-bold text-white">Total</span>
                <span className="text-xl font-black text-white">{fmt(total)}</span>
              </div>
            </div>

            {error && (
              <div className="mb-4 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-sm text-red-400">
                {error}
              </div>
            )}

            <button
              onClick={handleProceed}
              disabled={platform.soldOut || loading}
              className="btn-primary w-full justify-center py-4 text-base font-bold disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {loading ? 'Processing…' : platform.soldOut ? 'No slots available' : 'Proceed to payment'}
            </button>

            {!user && (
              <p className="text-center text-xs text-white/30 mt-3">
                You'll be asked to{' '}
                <Link href="/login" className="text-yellow hover:text-yellow-400">sign in</Link>
                {' '}before paying
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Platform details modal */}
      {step === 'details' && (
        <PlatformDetailsModal
          platform={platform}
          durationMonths={selectedMonths}
          totalAmount={total}
          onSubmit={handleDetailsSubmit}
          onClose={() => setStep('plan')}
        />
      )}

      {/* Paystack modal */}
      {step === 'paying' && payData && (
        <PaystackModal
          authorizationUrl={payData.authorizationUrl}
          accessCode={payData.accessCode}
          reference={payData.reference}
          email={user?.email}
          amount={total}
          onSuccess={handlePaystackSuccess}
          onClose={() => setStep('plan')}
        />
      )}
    </div>
  );
}
