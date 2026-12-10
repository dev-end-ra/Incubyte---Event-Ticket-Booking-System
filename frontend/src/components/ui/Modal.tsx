import { useEffect, type ReactNode } from 'react';
import { X } from 'lucide-react';

interface ModalProps {
  title: string;
  subtitle?: string;
  eyebrow?: string;
  maxWidthClass?: string;
  onClose: () => void;
  children: ReactNode;
}

export function Modal({
  title,
  subtitle,
  eyebrow,
  maxWidthClass = 'max-w-md',
  onClose,
  children,
}: ModalProps) {
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        onClose();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/35 backdrop-blur-sm p-4 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-heading"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`w-full ${maxWidthClass} rounded-2xl bg-white/92 backdrop-blur-xl border border-white/90 p-6 shadow-2xl animate-modal-in`}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            {eyebrow && (
              <span className="block text-xs font-mono text-stone-500 mb-0.5">
                {eyebrow}
              </span>
            )}
            <h2 id="modal-heading" className="text-lg font-semibold text-stone-900">
              {title}
            </h2>
            {subtitle && (
              <p className="text-xs text-stone-500 mt-1">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="p-1.5 rounded-lg text-stone-400 hover:text-stone-800 hover:bg-stone-100/80 active:scale-95 transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-5">{children}</div>
      </div>
    </div>
  );
}
