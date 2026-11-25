function Stars({ value = 0, count }) {
  const rounded = Math.round(value);

  return (
    <span className="inline-flex items-center gap-2 text-sm">
      <span className="tracking-wider text-brand-strong">
        {'★'.repeat(rounded)}
        <span className="text-line">{'★'.repeat(5 - rounded)}</span>
      </span>
      {count !== undefined ? <span className="text-muted">{value ? `${Number(value).toFixed(1)}/5` : ''} ({count})</span> : null}
    </span>
  );
}

export function StarInput({ value, onChange }) {
  return (
    <div className="flex gap-1 text-3xl">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          onClick={() => onChange(star)}
          className={`transition ${star <= value ? 'text-brand-strong' : 'text-line hover:text-brand'}`}
        >
          ★
        </button>
      ))}
    </div>
  );
}

export default Stars;
