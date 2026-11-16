const styles = {
  error: 'border-accent text-accent',
  success: 'border-ink text-ink',
  info: 'border-line text-ink',
};

function ShopNotice({ type = 'info', title, message }) {
  return (
    <div role={type === 'error' ? 'alert' : 'status'} className={`border bg-white px-4 py-3 text-sm ${styles[type]}`}>
      {title ? <p className="font-semibold">{title}</p> : null}
      <p>{message}</p>
    </div>
  );
}

export default ShopNotice;
