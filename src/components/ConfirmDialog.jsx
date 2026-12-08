// The "Are you sure?" popup. Shown by ConfirmProvider (the fade-in is a CSS animation).
export default function ConfirmDialog({ message, detail, onConfirm, onCancel }) {
  const closeOnBackdrop = (event) => {
    if (event.target === event.currentTarget) onCancel();
  };

  return (
    <div className="confirm-overlay" onClick={closeOnBackdrop}>
      <div
        className="confirm-card"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        aria-describedby="confirm-detail"
      >
        <div className="confirm-icon" aria-hidden="true">🗑</div>
        <h4 className="confirm-title" id="confirm-title">{message}</h4>
        <p className="confirm-detail" id="confirm-detail">{detail || 'This action cannot be undone.'}</p>
        <div className="confirm-actions">
          <button type="button" className="button button-secondary button-small" onClick={onCancel} autoFocus>
            Cancel
          </button>
          <button type="button" className="button button-danger button-small" onClick={onConfirm}>
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}
