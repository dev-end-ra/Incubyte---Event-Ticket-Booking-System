import { AlertCircle, CheckCircle2 } from 'lucide-react';

interface ToastProps {
  type: 'success' | 'error';
  message: string;
}

export function Toast({ type, message }: ToastProps) {
  return (
    <div className="fixed bottom-5 right-5 z-50 animate-fade-up">
      <div
        role="status"
        className={`flex items-center gap-2.5 px-4 py-3 rounded-xl border shadow-lg text-sm font-medium bg-white/85 backdrop-blur-xl ${
          type === 'success'
            ? 'border-emerald-200 text-emerald-800'
            : 'border-red-200 text-red-700'
        }`}
      >
        {type === 'success' ? (
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
        ) : (
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
        )}
        <span>{message}</span>
      </div>
    </div>
  );
}
