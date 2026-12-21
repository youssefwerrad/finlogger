export default function ToastNotification({ show, message, onClose }) {
  if (!show) return null;

  return (
    <div className="toast-notification" role="status" aria-live="polite">
      <p>{message}</p>
      <button
        className="toast-close"
        type="button"
        aria-label="Dismiss notification"
        onClick={onClose}
      >
        ×
      </button>
    </div>
  );
}
