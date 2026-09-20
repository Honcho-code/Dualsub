'use client';
import { useEffect, useRef } from 'react';
import { X, Loader2 } from 'lucide-react';

/**
 * Loads the Paystack inline script and opens the payment popup.
 * Falls back to redirect (authorization_url) if inline fails.
 */
export default function PaystackModal({ authorizationUrl, accessCode, reference, email, amount, onSuccess, onClose }) {
  const attempted = useRef(false);

  useEffect(() => {
    if (attempted.current) return;
    attempted.current = true;

    const openInline = () => {
      if (typeof window.PaystackPop === 'undefined') {
        // Fallback: redirect to Paystack hosted page
        window.location.href = authorizationUrl;
        return;
      }
      const handler = window.PaystackPop.setup({
        key:       process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY,
        email,
        amount:    amount * 100,
        ref:       reference,
        onClose:   () => onClose(),
        callback:  (response) => onSuccess(response.reference),
      });
      handler.openIframe();
    };

    if (typeof window.PaystackPop !== 'undefined') {
      openInline();
    } else {
      const script = document.createElement('script');
      script.src = 'https://js.paystack.co/v1/inline.js';
      script.async = true;
      script.onload = openInline;
      script.onerror = () => { window.location.href = authorizationUrl; };
      document.head.appendChild(script);
    }
  }, []);

  return (
    <div className="modal-overlay">
      <div className="flex flex-col items-center gap-4 text-center">
        <div className="w-16 h-16 rounded-full bg-yellow/10 flex items-center justify-center">
          <Loader2 size={28} className="text-yellow animate-spin" />
        </div>
        <div>
          <p className="text-white font-semibold text-lg mb-1">Opening payment…</p>
          <p className="text-white/50 text-sm">Paystack is loading. Please wait.</p>
        </div>
        <button onClick={onClose} className="text-white/30 hover:text-white/60 text-sm flex items-center gap-1 mt-2">
          <X size={14} /> Cancel
        </button>
      </div>
    </div>
  );
}
