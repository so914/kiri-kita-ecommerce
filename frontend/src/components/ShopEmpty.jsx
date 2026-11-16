function ShopEmpty({ title, message, actionLabel, onAction }) {
  return (
    <div className="mx-auto max-w-md bg-mist px-8 py-14 text-center">
      <h2 className="heading text-2xl">{title}</h2>
      <p className="mt-3 text-sm text-muted">{message}</p>
      {actionLabel ? (
        <button type="button" onClick={onAction} className="btn mt-6">
          {actionLabel}
        </button>
      ) : null}
    </div>
  );
}

export default ShopEmpty;
