function ShopSpinner({ label }) {
  return (
    <div className="flex items-center justify-center gap-3 py-16 text-sm text-muted">
      <span
        className="h-5 w-5 animate-spin border-2 border-line border-t-ink"
        style={{ borderRadius: '50%' }}
      />
      {label}
    </div>
  );
}

export default ShopSpinner;
