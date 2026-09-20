'use client';
import { useState } from 'react';
import { X, ArrowRight, Info } from 'lucide-react';

export default function PlatformDetailsModal({ platform, durationMonths, totalAmount, onSubmit, onClose }) {
  const [fields, setFields] = useState({});
  const [error, setError]   = useState('');
  const [loading, setLoading] = useState(false);

  const set = (k, v) => setFields(f => ({ ...f, [k]: v }));

  const handleSubmit = async () => {
    // Validate all required fields
    for (const field of platform.requiredFields) {
      if (!fields[field.key]?.trim()) {
        setError(`${field.label} is required.`);
        return;
      }
    }
    setError('');
    setLoading(true);
    await onSubmit(fields);
    setLoading(false);
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-box">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                style={{ background: `${platform.color}20`, border: `1px solid ${platform.color}40` }}>
                <img src={platform.logo} alt={platform.name}
                  className="w-6 h-6 object-contain"
                  onError={e => { e.target.style.display = 'none'; }} />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">{platform.name}</p>
                <p className="text-xs text-white/40">{durationMonths} month{durationMonths > 1 ? 's' : ''} · ₦{totalAmount.toLocaleString()}</p>
              </div>
            </div>
            <button onClick={onClose} className="text-white/40 hover:text-white transition-colors p-1">
              <X size={18} />
            </button>
          </div>

          <h3 className="text-lg font-bold text-white mb-1">Your {platform.name} details</h3>
          <p className="text-sm text-white/50 mb-6">
            We need this to add you to the family plan. Make sure it matches your {platform.name} account exactly.
          </p>

          {/* Dynamic fields */}
          <div className="flex flex-col gap-4 mb-6">
            {platform.requiredFields.map(field => (
              <div key={field.key}>
                <label className="block text-sm font-semibold text-white mb-2">{field.label}</label>
                <input
                  type={field.type || 'text'}
                  placeholder={field.placeholder}
                  value={fields[field.key] || ''}
                  onChange={e => set(field.key, e.target.value)}
                  className="ds-input"
                />
                {field.hint && (
                  <div className="flex items-start gap-2 mt-2">
                    <Info size={12} className="text-yellow mt-0.5 flex-shrink-0" />
                    <p className="text-xs text-white/40">{field.hint}</p>
                  </div>
                )}
              </div>
            ))}
          </div>

          {error && (
            <div className="mb-4 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-sm text-red-400">
              {error}
            </div>
          )}

          <button
            onClick={handleSubmit}
            disabled={loading}
            className="btn-primary w-full justify-center py-3.5"
          >
            {loading ? 'Processing…' : <>Continue to payment <ArrowRight size={16} /></>}
          </button>
        </div>
      </div>
    </div>
  );
}
