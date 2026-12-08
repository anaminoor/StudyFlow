import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ToastContext } from './ToastContext.js';

const SHOW_MS = 3500; // how long a toast stays
const FADE_MS = 300; // fade-out time

const LEAVING_STYLE = {
  opacity: 0,
  transform: 'translateY(10px)',
  transition: `opacity ${FADE_MS}ms ease, transform ${FADE_MS}ms ease`,
};

function Toast({ id, message, leaving, dismiss }) {
  // Hide automatically after a few seconds. The timer is cancelled if the toast is removed first.
  useEffect(() => {
    const timer = setTimeout(() => dismiss(id), SHOW_MS);
    return () => clearTimeout(timer);
  }, [id, dismiss]);

  return (
    <div className="toast-pill" style={leaving ? LEAVING_STYLE : undefined}>
      <span aria-hidden="true">✦</span>
      <span className="toast-msg">{message}</span>
      <button type="button" className="toast-close" aria-label="Dismiss" onClick={() => dismiss(id)}>
        ✕
      </button>
    </div>
  );
}

export default function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]); // [{ id, message, leaving }]
  const nextId = useRef(0);

  const showToast = useCallback((message) => {
    nextId.current += 1;
    const id = nextId.current;
    setToasts((prev) => [...prev, { id, message, leaving: false }]);
  }, []);

  // Fade the toast out, then remove it.
  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.map((toast) => (toast.id === id ? { ...toast, leaving: true } : toast)));
    setTimeout(() => setToasts((prev) => prev.filter((toast) => toast.id !== id)), FADE_MS);
  }, []);

  const value = useMemo(() => ({ showToast }), [showToast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="toast-container" aria-live="polite">
        {toasts.map((toast) => (
          <Toast key={toast.id} {...toast} dismiss={dismiss} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}
