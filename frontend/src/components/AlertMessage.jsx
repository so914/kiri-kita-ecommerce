function AlertMessage({ type = 'info', title, message }) {
  const styles = {
    success: 'border-ink text-ink',
    error: 'border-accent text-accent',
    info: 'border-line text-ink',
  };

  return (
    <div className={`border bg-white px-4 py-3 text-sm ${styles[type] || styles.info}`}>
      {title ? <p className="font-semibold">{title}</p> : null}
      {message ? <p className="mt-1">{message}</p> : null}
    </div>
  );
}

export default AlertMessage;
