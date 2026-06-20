const ConfirmDialog = ({ isOpen, title, message, onConfirm, onCancel, confirmLabel = "Delete" }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink-950/50 backdrop-blur-sm px-4">
      <div className="w-full max-w-sm rounded-2xl bg-white p-6 dark:bg-ink-900">
        <h3 className="font-display text-base font-semibold text-ink-900 dark:text-ink-50">
          {title}
        </h3>
        <p className="mt-2 text-sm text-ink-500 dark:text-ink-400">{message}</p>
        <div className="mt-5 flex gap-3">
          <button onClick={onCancel} className="btn-secondary flex-1">
            Cancel
          </button>
          <button onClick={onConfirm} className="btn-danger flex-1">
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmDialog;
