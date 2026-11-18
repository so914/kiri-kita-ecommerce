import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import ShopNotice from '../../components/ShopNotice';
import ShopSpinner from '../../components/ShopSpinner';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useI18n } from '../../context/I18nContext';
import { getOrderPaymentStatus } from '../../services/shopService';

function PaymentResultPage() {
  const { token, logout } = useAuth();
  const { clear } = useCart();
  const { t, tError } = useI18n();
  const [searchParams] = useSearchParams();
  const orderId = searchParams.get('orderId');
  const cancelled = searchParams.get('cancelled') === '1';
  const provider = searchParams.get('provider');
  const [status, setStatus] = useState(cancelled ? 'cancelled' : 'pending');
  const [checking, setChecking] = useState(!cancelled);
  const [error, setError] = useState('');
  const actions = useRef({ clear, logout, t, tError });
  actions.current = { clear, logout, t, tError };

  const checkStatus = useCallback(async () => {
    const helpers = actions.current;
    if (!orderId) {
      setError(helpers.t('paymentResult.noOrder'));
      setChecking(false);
      return;
    }
    setChecking(true);
    setError('');
    try {
      const response = await getOrderPaymentStatus(token, orderId);
      const nextStatus = response?.data?.paymentStatus;
      if (!['pending', 'paid', 'failed'].includes(nextStatus)) {
        throw new Error(helpers.t('error.generic'));
      }
      setStatus(nextStatus);
      if (nextStatus === 'paid') helpers.clear();
    } catch (requestError) {
      if (requestError.status === 401) helpers.logout();
      setError(helpers.tError(requestError));
    } finally {
      setChecking(false);
    }
  }, [orderId, token]);

  useEffect(() => {
    if (cancelled) {
      setChecking(false);
      return;
    }
    checkStatus();
  }, [cancelled, checkStatus]);

  const statusText = {
    pending: t('paymentResult.pending'),
    paid: t('paymentResult.paid'),
    failed: t('paymentResult.failed'),
    cancelled: t('paymentResult.cancelled'),
  }[status];

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="heading text-3xl sm:text-4xl">{t('paymentResult.title')}</h1>
      {checking ? <ShopSpinner label={t('paymentResult.checking')} /> : null}
      {error ? <ShopNotice type="error" message={error} /> : null}
      {!checking && !error ? (
        <ShopNotice
          type={status === 'paid' ? 'success' : status === 'failed' ? 'error' : 'info'}
          message={statusText}
        />
      ) : null}
      {!checking && status === 'pending' ? (
        <p className="text-sm text-muted">
          {provider === 'momo' ? t('paymentResult.momoPending') : t('paymentResult.stripePending')}
        </p>
      ) : null}
      {!checking && status === 'pending' ? (
        <button type="button" className="btn" onClick={checkStatus} disabled={checking}>
          {t('paymentResult.verify')}
        </button>
      ) : null}
      {!checking ? (
        <div className="flex flex-wrap gap-3">
          {status === 'paid' ? (
            <Link to="/commandes" className="btn">{t('paymentResult.orders')}</Link>
          ) : status === 'failed' || status === 'cancelled' ? (
            <Link to="/commande" className="btn">{t('paymentResult.retry')}</Link>
          ) : (
            <Link to="/" className="btn">{t('paymentResult.shop')}</Link>
          )}
        </div>
      ) : null}
    </div>
  );
}

export default PaymentResultPage;
