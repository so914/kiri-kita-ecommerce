function LoadingSpinner({ label = 'Loading...' }) {
  return (
    <div className="flex items-center gap-3 border border-line bg-white px-4 py-3 text-sm text-muted">
      <div className="h-4 w-4 animate-spin border-2 border-line border-t-ink" />
      <span>{label}</span>
    </div>
  );
}

export default LoadingSpinner;
