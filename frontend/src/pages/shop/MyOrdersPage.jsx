import { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import ShopEmpty from '../../components/ShopEmpty';
import ShopNotice from '../../components/ShopNotice';
import ShopSpinner from '../../components/ShopSpinner';
import { useAuth } from '../../context/AuthContext';
import { useI18n } from '../../context/I18nContext';
import { imageUrl } from '../../services/api';
import { getMyOrders } from '../../services/shopService';
import { statusStyles } from '../../utils/format';

function MyOrdersPage() {
  const { token, logout } = useAuth();
  const { t, tError, formatPrice, formatDate } = useI18n();
  const location = useLocation();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      const response = await getMyOrders(token);
      setOrders(response.data || []);
    } catch (err) {
      if (err.status === 401) logout();
      setError(tError(err));
    } finally {
      setLoading(false);
    }
  }, [logout, tError, token]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="space-y-6">
      <h1 className="heading text-3xl sm:text-4xl">{t('orders.title')}</h1>

      {location.state?.justOrdered ? (
        <ShopNotice type="success" title={t('orders.successTitle')} message={t('orders.successMessage')} />
      ) : null}
      {error ? <ShopNotice type="error" message={error} /> : null}

      {loading ? (
        <ShopSpinner label={t('orders.loading')} />
      ) : orders.length === 0 ? (
        <ShopEmpty
          title={t('orders.emptyTitle')}
          message={t('orders.emptyMessage')}
          actionLabel={t('orders.emptyAction')}
          onAction={() => navigate('/')}
        />
      ) : (
        <div className="divide-y divide-line border-y border-line">
          {orders.map((order) => {
            const currency = order.currency || 'JPY';
            return (
            <div key={order._id} className="py-8">
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <div>
                  <p className="font-semibold">{t('orders.number', { id: order._id.slice(-6).toUpperCase() })}</p>
                  <p className="text-sm text-muted">{formatDate(order.createdAt)}</p>
                </div>
                <p className={`text-sm font-semibold uppercase tracking-wider ${statusStyles[order.status] || ''}`}>
                  {t(`status.${order.status}`)}
                </p>
              </div>
              <div className="mt-5 space-y-3">
                {order.products.map((item, index) => (
                  <div key={index} className="flex items-center gap-4">
                    <div className="h-16 w-12 shrink-0 bg-mist">
                      {item.product?.images?.[0] ? (
                        <img src={imageUrl(item.product.images[0])} alt="" className="h-full w-full object-cover" />
                      ) : null}
                    </div>
                    <p className="flex-1 text-sm">
                      {item.product?.name || t('orders.deletedItem')} <span className="text-muted">x {item.quantity}</span>
                    </p>
                    <p className="text-sm font-medium">{formatPrice(item.price * item.quantity, currency)}</p>
                  </div>
                ))}
              </div>
              <div className="mt-5 flex flex-wrap items-center justify-between gap-2 text-sm text-muted">
                <span>
                  {t(`payment.${order.paymentMethod}`)}
                  {order.paymentStatus === 'paid' ? t('orders.paid') : ''}
                </span>
                <span className="text-xl font-bold text-ink">{formatPrice(order.totalAmount, currency)}</span>
              </div>
            </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default MyOrdersPage;
