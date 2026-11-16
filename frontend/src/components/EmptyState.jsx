function EmptyState({ title, message, actionLabel, onAction }) {
  return (
    <div className="border border-dashed border-line bg-white p-8 text-center text-muted">
      <h3 className="text-lg font-semibold text-ink">{title}</h3>
      <p className="mt-2 text-sm">{message}</p>
      {actionLabel && onAction ? (
        <button
          type="button"
          onClick={onAction}
          className="mt-4 bg-ink px-4 py-2 text-sm font-semibold text-white transition hover:opacity-85"
        >
          {actionLabel}
        </button>
      ) : null}
    </div>
  );
}

export default EmptyState;
