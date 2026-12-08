import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ConfirmContext } from './ConfirmContext.js';
import ConfirmDialog from '../components/ConfirmDialog.jsx';

export default function ConfirmProvider({ children }) {
  const [dialog, setDialog] = useState(null); // { message, detail } while the dialog is on screen
  const pending = useRef(null); // { resolve, reject } of the Promise the caller is waiting on

  const confirm = useCallback(
    (message, detail) =>
      new Promise((resolve, reject) => {
        pending.current?.reject(new Error('cancelled')); // a new dialog replaces an unanswered one
        pending.current = { resolve, reject };
        setDialog({ message, detail });
      }),
    [],
  );

  const close = useCallback((confirmed) => {
    const waiting = pending.current;
    pending.current = null;
    setDialog(null);
    if (confirmed) waiting?.resolve();
    else waiting?.reject(new Error('cancelled'));
  }, []);

  // The Escape key cancels.
  useEffect(() => {
    if (!dialog) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') close(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [dialog, close]);

  const value = useMemo(() => ({ confirm }), [confirm]);

  return (
    <ConfirmContext.Provider value={value}>
      {children}
      {/* Conditional rendering: the dialog only exists while a question is waiting for an answer. */}
      {dialog && (
        <ConfirmDialog
          message={dialog.message}
          detail={dialog.detail}
          onConfirm={() => close(true)}
          onCancel={() => close(false)}
        />
      )}
    </ConfirmContext.Provider>
  );
}
