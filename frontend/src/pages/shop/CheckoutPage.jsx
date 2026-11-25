import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { inputClass } from '../../components/AuthCard';
import ProductPrice from '../../components/ProductPrice';
import ShopNotice from '../../components/ShopNotice';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useI18n } from '../../context/I18nContext';
import { placeOrder } from '../../services/shopService';

const paymentMethods = ['COD', 'Konbini', 'BankTransfer', 'StripeTest', 'MTNMoMo'];

function Field({ id, label, className = '', ...props }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">{label}</label>
      <input id={id} name={id} className={inputClass} {...props} />
    </div>
  );
}

function CheckoutPage() {
  const { user, token, logout } = useAuth();
  const { items, total, clear } = useCart();
  const { t, tError, formatPrice } = useI18n();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    recipient: user?.name || '',
    phone: user?.phone || '',
    pincode: '',
    state: '',
    city: '',
    address: '',
    paymentMethod: 'COD',
    paymentPhone: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (items.length === 0) {
    return <Navigate to="/panier" replace />;
  }

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    const missing = ['recipient', 'phone', 'pincode', 'state', 'city', 'address'].some((name) => !form[name].trim());
    if (missing) {
      setError(t('checkout.required'));
      return;
    }
    if (form.paymentMethod === 'MTNMoMo' && !form.paymentPhone.trim()) {
      setError(t('checkout.paymentPhoneRequired'));
      return;
    }
    try {
      setSubmitting(true);
      const response = await placeOrder(token, {
        items: items.map((item) => ({ product: item._id, quantity: item.quantity })),
        shippingAddress: {
          recipient: form.recipient,
          phone: form.phone,
          pincode: form.pincode,
          state: form.state,
          city: form.city,
          address: form.address,
        },
        paymentMethod: form.paymentMethod,
        ...(form.paymentMethod === 'MTNMoMo' ? { paymentPhone: form.paymentPhone } : {}),
      });
      if (form.paymentMethod === 'StripeTest') {
        const checkoutUrl = response?.data?.checkoutUrl;
        if (!checkoutUrl) throw new Error(t('error.generic'));
        window.location.assign(checkoutUrl);
        return;
      }
      if (form.paymentMethod === 'MTNMoMo') {
        const orderId = response?.data?.orderId;
        if (!orderId) throw new Error(t('error.generic'));
        navigate(`/paiement/retour?orderId=${encodeURIComponent(orderId)}&provider=momo`);
        return;
      }
      clear();
      navigate('/commandes', { state: { justOrdered: true } });
    } catch (err) {
      if (err.status === 401) logout();
      setError(tError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      <h1 className="heading text-3xl sm:text-4xl">{t('checkout.title')}</h1>
      <div className="grid gap-10 lg:grid-cols-[2fr_1fr]">
        <form onSubmit={handleSubmit} className="space-y-8">
          {error ? <ShopNotice type="error" message={error} /> : null}

          <div className="grid gap-4 md:grid-cols-2">
            <Field id="recipient" label={t('checkout.recipient')} value={form.recipient} onChange={handleChange} />
            <Field id="phone" label={t('checkout.phone')} value={form.phone} onChange={handleChange} />
            <Field id="pincode" label={t('checkout.postal')} value={form.pincode} onChange={handleChange} placeholder="150-0002" />
            <Field id="state" label={t('checkout.state')} value={form.state} onChange={handleChange} />
            <Field id="city" label={t('checkout.city')} value={form.city} onChange={handleChange} className="md:col-span-2" />
            <Field id="address" label={t('checkout.address')} value={form.address} onChange={handleChange} className="md:col-span-2" />
          </div>

          <div>
            <p className="mb-3 font-semibold">{t('checkout.payment')}</p>
            <div className="space-y-2">
              {paymentMethods.map((method) => (
                <label
                  key={method}
                  className={`flex cursor-pointer items-center gap-3 border px-4 py-3 text-sm font-medium transition ${
                    form.paymentMethod === method ? 'border-ink bg-mist' : 'border-line hover:border-ink'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value={method}
                    checked={form.paymentMethod === method}
                    onChange={handleChange}
                    className="accent-brand-strong"
                  />
                  {t(`payment.${method}`)}
                </label>
              ))}
            </div>
            {form.paymentMethod === 'StripeTest' ? (
              <p className="mt-3 text-sm text-muted">{t('checkout.stripeNote')}</p>
            ) : form.paymentMethod === 'MTNMoMo' ? (
              <div className="mt-3 space-y-3">
                <Field
                  id="paymentPhone"
                  type="tel"
                  autoComplete="tel"
                  label={t('checkout.momoPhone')}
                  placeholder="+242 06 000 0000"
                  value={form.paymentPhone}
                  onChange={handleChange}
                />
                <p className="text-sm text-muted">{t('checkout.momoNote')}</p>
              </div>
            ) : form.paymentMethod !== 'COD' ? (
              <p className="mt-3 text-sm text-muted">{t('checkout.paymentNote')}</p>
            ) : null}
          </div>

          <button type="submit" disabled={submitting} className="btn w-full">
            {submitting ? t('checkout.submitting') : t('checkout.submit')}
          </button>
        </form>

        <div className="h-fit space-y-4 bg-mist p-8">
          <h2 className="heading text-xl">{t('checkout.yourOrder')}</h2>
          <div className="space-y-2 text-sm">
            {items.map((item) => (
              <div key={item._id} className="flex justify-between gap-3">
                <span className="text-muted">{item.name} x {item.quantity}</span>
                <ProductPrice
                  price={(item.basePrice ?? item.price) * item.quantity}
                  promotionalPrice={item.promotionalPrice !== null && item.promotionalPrice !== undefined
                    ? item.promotionalPrice * item.quantity
                    : null}
                  discountPercent={item.discountPercent}
                  className="font-medium"
                />
              </div>
            ))}
          </div>
          <div className="flex items-center justify-between border-t border-line pt-4">
            <span className="text-sm text-muted">{t('cart.total')}</span>
            <span className="text-2xl font-bold">{formatPrice(total)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CheckoutPage;
