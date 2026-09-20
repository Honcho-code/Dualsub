'use client';
import { useEffect } from 'react';
import { CheckCircle, XCircle, X } from 'lucide-react';

export default function Toast({ message, type = 'success', onClose }) {
  useEffect(() => {
    const t = setTimeout(onClose, 4000);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="fixed bottom-6 right-6 z-[9999] animate-fade-up">
      <div className={`flex items-center gap-3 px-4 py-3 rounded-xl border shadow-2xl max-w-sm
        ${type === 'success' ? 'bg-dark-200 border-green-500/20' : 'bg-dark-200 border-red-500/20'}`}>
        {type === 'success'
          ? <CheckCircle size={18} className="text-green-400 flex-shrink-0" />
          : <XCircle size={18} className="text-red-400 flex-shrink-0" />}
        <p className="text-sm text-white font-medium">{message}</p>
        <button onClick={onClose} className="text-white/30 hover:text-white ml-2 flex-shrink-0">
          <X size={14} />
        </button>
      </div>
    </div>
  );
}
