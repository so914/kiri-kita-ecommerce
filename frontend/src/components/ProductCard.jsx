import { ShoppingBag } from 'lucide-react';
import { Link } from 'react-router-dom';
import Stars from './Stars';
import { useCart } from '../context/CartContext';
import { useI18n } from '../context/I18nContext';
import { imageUrl } from '../services/api';

function ProductCard({ product }) {
  const { addItem } = useCart();
  const { t, tCategory, formatPrice } = useI18n();
  const outOfStock = product.stock < 1;
  const lowStock = !outOfStock && product.stock <= 5;

  return (
    <div className="group flex flex-col">
      <Link to={`/article/${product._id}`} className="relative block aspect-[4/5] overflow-hidden bg-mist">
        {product.images?.[0] ? (
          <img
            src={imageUrl(product.images[0])}
            alt={product.name}
            className={`h-full w-full object-cover transition duration-500 group-hover:scale-105 ${outOfStock ? 'opacity-50' : ''}`}
          />
        ) : (
          <div className="heading flex h-full w-full items-center justify-center text-7xl text-line">
            {product.name.charAt(0).toUpperCase()}
          </div>
        )}
        {outOfStock ? (
          <span className="absolute left-0 top-4 bg-ink px-3 py-1 text-xs font-semibold tracking-wide text-white">{t('card.out')}</span>
        ) : null}
        {lowStock ? (
          <span className="absolute left-0 top-4 bg-white px-3 py-1 text-xs font-semibold tracking-wide text-accent">{t('card.low')}</span>
        ) : null}
      </Link>
      <div className="mt-4 flex flex-1 flex-col gap-1.5">
        <p className="text-xs uppercase tracking-wider text-muted">{tCategory(product.category)}</p>
        <Link to={`/article/${product._id}`} className="line-clamp-2 font-semibold leading-snug hover:underline">
          {product.name}
        </Link>
        <Stars value={product.rating?.average} count={product.rating?.count} />
        <div className="mt-auto flex items-center justify-between pt-2">
          <p className="text-lg font-bold">{formatPrice(product.price)}</p>
          <button
            type="button"
            disabled={outOfStock}
            onClick={() => addItem(product, 1)}
            aria-label={t('card.add')}
            title={t('card.add')}
            className="btn h-10 w-10 !p-0"
          >
            <ShoppingBag size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}

export default ProductCard;
