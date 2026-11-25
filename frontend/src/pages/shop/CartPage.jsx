import { useEffect, useState } from 'react';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import ShopEmpty from '../../components/ShopEmpty';
import ShopNotice from '../../components/ShopNotice';
import ProductPrice from '../../components/ProductPrice';
import { useCart } from '../../context/CartContext';
import { useI18n } from '../../context/I18nContext';
import { imageUrl } from '../../services/api';
import { getShopProducts } from '../../services/shopService';

function CartPage() {
  const { items, total, setQuantity, removeItem, clear, syncProducts } = useCart();
  const { t, tError, formatPrice } = useI18n();
  const navigate = useNavigate();
  const [priceSyncError, setPriceSyncError] = useState('');
  const itemCount = items.length;

  useEffect(() => {
    let active = true;
    if (itemCount) {
      getShopProducts()
        .then((response) => {
          if (active) {
            syncProducts(Array.isArray(response?.data) ? response.data : []);
            setPriceSyncError('');
          }
        })
        .catch((error) => {
          if (active) setPriceSyncError(tError(error));
        });
    }
    return () => { active = false; };
  }, [itemCount, syncProducts, tError]);

  if (items.length === 0) {
    return (
      <ShopEmpty
        title={t('cart.emptyTitle')}
        message={t('cart.emptyMessage')}
        actionLabel={t('cart.emptyAction')}
        onAction={() => navigate('/')}
      />
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-end justify-between gap-3">
        <h1 className="heading text-3xl sm:text-4xl">{t('cart.title')}</h1>
        <button type="button" onClick={clear} className="text-sm font-medium text-muted underline hover:text-ink">
          {t('cart.clear')}
        </button>
      </div>

      {priceSyncError ? <ShopNotice type="error" message={priceSyncError} /> : null}
      <div className="grid gap-10 lg:grid-cols-[2fr_1fr]">
        <div className="divide-y divide-line border-y border-line">
          {items.map((item) => (
            <div key={item._id} className="flex gap-5 py-6">
              <div className="h-32 w-24 shrink-0 bg-mist">
                {item.image ? (
                  <img src={imageUrl(item.image)} alt={item.name} className="h-full w-full object-cover" />
                ) : null}
              </div>
              <div className="flex flex-1 flex-col justify-between gap-3">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <Link to={`/article/${item._id}`} className="font-semibold hover:underline">
                      {item.name}
                    </Link>
                    <p className="mt-1 text-sm text-muted">{t('cart.unit', { price: formatPrice(item.price) })}</p>
                    {item.promotionalPrice !== null && item.promotionalPrice !== undefined ? (
                      <p className="text-xs text-muted">
                        <del>{formatPrice(item.basePrice)}</del>
                        <span className="ml-2 font-semibold text-accent">-{item.discountPercent}%</span>
                      </p>
                    ) : null}
                  </div>
                  <button type="button" onClick={() => removeItem(item._id)} aria-label={t('cart.remove')} title={t('cart.remove')} className="text-muted hover:text-accent">
                    <Trash2 size={18} />
                  </button>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center bg-mist">
                    <button type="button" onClick={() => setQuantity(item._id, item.quantity - 1)} className="flex h-9 w-9 items-center justify-center hover:bg-line" aria-label="-">
                      <Minus size={14} />
                    </button>
                    <span className="w-8 text-center text-sm font-semibold">{item.quantity}</span>
                    <button type="button" onClick={() => setQuantity(item._id, item.quantity + 1)} className="flex h-9 w-9 items-center justify-center hover:bg-line" aria-label="+">
                      <Plus size={14} />
                    </button>
                  </div>
                  <ProductPrice
                    price={(item.basePrice ?? item.price) * item.quantity}
                    promotionalPrice={item.promotionalPrice !== null && item.promotionalPrice !== undefined
                      ? item.promotionalPrice * item.quantity
                      : null}
                    discountPercent={item.discountPercent}
                    className="text-lg font-bold"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="h-fit space-y-6 bg-mist p-8">
          <h2 className="heading text-xl">{t('cart.summary')}</h2>
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted">{t('cart.total')}</span>
            <span className="text-2xl font-bold">{formatPrice(total)}</span>
          </div>
          <button type="button" onClick={() => navigate('/commande')} className="btn w-full">
            {t('cart.checkout')}
          </button>
        </div>
      </div>
    </div>
  );
}

export default CartPage;
