import { useEffect } from 'react';

export function Toast({ toast, onClose }) {
  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(onClose, 3500);
    return () => window.clearTimeout(timer);
  }, [toast, onClose]);
  if (!toast) return null;
  return <div className={`toast ${toast.type}`} role="status" aria-live="polite"><span>{toast.type === 'error' ? '!' : '✓'}</span>{toast.message}<button onClick={onClose} aria-label="Dismiss notification">×</button></div>;
}