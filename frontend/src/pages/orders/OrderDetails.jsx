import { useEffect, useState } from 'react';
import AlertMessage from '../../components/AlertMessage';
import LoadingSpinner from '../../components/LoadingSpinner';
import { getOrderById } from '../../services/orderService';
import AdminTranslate from '../../components/AdminTranslate';
import { useI18n } from '../../context/I18nContext';

function OrderDetails({ orderId, onBack }) {
  const { formatPrice } = useI18n();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const currency = order?.currency || 'JPY';

  useEffect(() => {
    async function loadOrder() {
      try {
        setLoading(true);
        const response = await getOrderById(orderId);
        setOrder(response?.data || null);
      } catch (err) {
        setError(err.message || 'Unable to load order');
      } finally {
        setLoading(false);
      }
    }

    if (orderId) loadOrder();
  }, [orderId]);

  return (
    <AdminTranslate>
    <div className="bg-mist p-6 sm:p-8">
      <div className="mb-8 flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.35em] text-muted">Orders</p>
          <h2 className="mt-2 text-2xl font-semibold text-ink">Order details</h2>
        </div>
        <button type="button" onClick={onBack} className="border border-line px-4 py-2 text-sm font-semibold text-muted transition hover:bg-mist">Back</button>
      </div>

      {error ? <AlertMessage type="error" title="Error" message={error} /> : null}

      {loading ? (
        <LoadingSpinner label="Loading order details..." />
      ) : order ? (
        <div className="space-y-6">
          <div className="border border-line bg-mist p-6 text-sm text-muted">
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <p className="text-muted">Order ID</p>
                <p className="mt-1 font-semibold text-ink">{order._id}</p>
              </div>
              <div>
                <p className="text-muted">Customer</p>
                <p className="mt-1 font-semibold text-ink">{order.user?.name || order.user || '—'}</p>
              </div>
              <div>
                <p className="text-muted">Customer email</p>
                <p className="mt-1 font-semibold text-ink">{order.user?.email || '—'}</p>
              </div>
              <div>
                <p className="text-muted">Order status</p>
                <p className="mt-1 font-semibold text-ink">{order.status}</p>
              </div>
              <div>
                <p className="text-muted">Payment status</p>
                <p className="mt-1 font-semibold text-ink">{order.paymentStatus}</p>
              </div>
              <div>
                <p className="text-muted">Payment method</p>
                <p className="mt-1 font-semibold text-ink">{order.paymentMethod}</p>
              </div>
              <div>
                <p className="text-muted">Total amount</p>
                <p className="mt-1 font-semibold text-ink">{formatPrice(order.totalAmount, currency)}</p>
              </div>
            </div>
          </div>

          <div className="border border-line bg-mist p-6 text-sm text-muted">
            <h3 className="text-lg font-semibold text-ink">Items</h3>
            <div className="mt-4 space-y-3">
              {(order.products || []).map((item, index) => {
                const product = item.product || {};
                const subtotal = Number(item.quantity || 0) * Number(item.price || 0);
                return (
                  <div key={`${product._id || index}`} className="flex flex-col gap-2 bg-mist p-4 md:flex-row md:items-center md:justify-between">
                    <div>
                      <p className="font-semibold text-ink">{product.name || 'Product'}</p>
                      <p className="text-xs text-muted">Qty: {item.quantity}</p>
                    </div>
                    <div className="text-right">
                      <p>Price: {formatPrice(item.price, currency)}</p>
                      <p className="font-semibold text-ink">Subtotal: {formatPrice(subtotal, currency)}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="border border-line bg-mist p-6 text-sm text-muted">
            <h3 className="text-lg font-semibold text-ink">Shipping</h3>
            <div className="mt-4 space-y-1">
              <p>{order.shippingAddress?.address}</p>
              <p>{order.shippingAddress?.city}, {order.shippingAddress?.state}</p>
              <p>{order.shippingAddress?.pincode}</p>
              {order.shippingAddress?.recipient ? <p>Recipient: {order.shippingAddress.recipient}</p> : null}
              {order.shippingAddress?.phone ? <p>Phone: {order.shippingAddress.phone}</p> : null}
            </div>
          </div>
        </div>
      ) : null}
    </div>
    </AdminTranslate>
  );
}

export default OrderDetails;
