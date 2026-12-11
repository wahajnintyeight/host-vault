import React, { useEffect, useState } from 'react';
import { X, CheckCircle2, AlertCircle, Info, AlertTriangle } from 'lucide-react';
import { cn } from '../../lib/utils';
import type { ToastNotification } from '../../store/appStore';

export interface ToastProps {
  toast: ToastNotification;
  onClose: () => void;
}

const meta = {
  success: { Icon: CheckCircle2, tone: 'var(--color-success)' },
  error: { Icon: AlertCircle, tone: 'var(--color-danger)' },
  warning: { Icon: AlertTriangle, tone: 'var(--color-warning)' },
  info: { Icon: Info, tone: 'var(--color-primary)' },
};

export const Toast: React.FC<ToastProps> = ({ toast, onClose }) => {
  const { Icon, tone } = meta[toast.type];
  const duration = toast.duration ?? 5000;
  const [paused, setPaused] = useState(false);

  // The timer bar is purely visual; store handles removal
  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className={cn(
        'animate-toast relative flex min-w-[300px] max-w-[420px] items-start gap-3 overflow-hidden',
        'rounded-[var(--r-lg)] border border-[var(--hair-strong)] bg-[var(--panel)] p-3.5 shadow-e3'
      )}
      role="status"
    >
      <span
        className="mt-0.5 flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-md"
        style={{ background: `color-mix(in srgb, ${tone} 16%, transparent)`, color: tone }}
      >
        <Icon size={15} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-text-primary">{toast.title}</p>
        {toast.message && <p className="mt-0.5 text-[13px] leading-snug text-text-secondary">{toast.message}</p>}
      </div>
      <button onClick={onClose} aria-label="Dismiss" className="rounded p-1 text-text-muted transition-colors hover:text-text-primary">
        <X size={14} />
      </button>
      {duration > 0 && (
        <span
          className="absolute bottom-0 left-0 h-[2px] origin-left"
          style={{
            background: tone,
            width: '100%',
            animation: `toast-timer ${duration}ms linear forwards`,
            animationPlayState: paused ? 'paused' : 'running',
          }}
        />
      )}
    </div>
  );
};

export const ToastContainer: React.FC<{ toasts: ToastNotification[]; onRemove: (id: string) => void }> = ({ toasts, onRemove }) => {
  useEffect(() => undefined, []);
  if (toasts.length === 0) return null;
  return (
    <div className="fixed bottom-4 right-4 z-[60] flex flex-col gap-2">
      {toasts.map((t) => (
        <Toast key={t.id} toast={t} onClose={() => onRemove(t.id)} />
      ))}
    </div>
  );
};
