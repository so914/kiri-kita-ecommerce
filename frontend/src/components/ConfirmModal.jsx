import { useI18n } from '../context/I18nContext';

function ConfirmModal({ isOpen, title, message, confirmText, cancelText, onConfirm, onCancel, loading = false }) {
  const { ta } = useI18n();
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
      <div className="w-full max-w-md border border-line bg-white p-6">
        <h3 className="text-xl font-semibold text-ink">{title}</h3>
        <p className="mt-3 text-sm text-muted">{message}</p>
        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="border border-line px-4 py-2 text-sm font-medium text-muted transition hover:bg-mist"
          >
            {cancelText || ta('Cancel')}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className="bg-accent px-4 py-2 text-sm font-semibold text-ink transition hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {loading ? ta('Deleting...') : confirmText || ta('Confirm')}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ConfirmModal;
