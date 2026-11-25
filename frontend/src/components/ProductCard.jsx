import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, ShoppingBag, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Stars from './Stars';
import ProductPrice from './ProductPrice';
import { useCart } from '../context/CartContext';
import { useI18n } from '../context/I18nContext';
import { imageUrl } from '../services/api';

function ProductCard({ product }) {
  const { addItem } = useCart();
  const { t, tCategory } = useI18n();
  const [previewOpen, setPreviewOpen] = useState(false);
  const previewButtonRef = useRef(null);
  const closeButtonRef = useRef(null);
  const outOfStock = product.stock < 1;
  const lowStock = !outOfStock && product.stock <= 5;
  const image = product.images?.[0];
  const secondImage = product.images?.[1];

  useEffect(() => {
    if (!previewOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setPreviewOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [previewOpen]);

  const closePreview = () => {
    setPreviewOpen(false);
    requestAnimationFrame(() => previewButtonRef.current?.focus());
  };

  return (
    <div className="group flex flex-col">
      <div className="relative block aspect-[4/5] overflow-hidden bg-[#f3f1ee]">
        <Link to={`/article/${product._id}`} aria-label={product.name} className="absolute inset-0">
          {image ? (
            <>
              <img
                src={imageUrl(image)}
                alt={product.name}
                className={`h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03] ${secondImage ? 'group-hover:opacity-0' : ''} ${outOfStock ? 'opacity-50' : ''}`}
              />
              {secondImage ? (
                <img
                  src={imageUrl(secondImage)}
                  alt=""
                  className={`absolute inset-0 h-full w-full object-cover opacity-0 transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03] group-hover:opacity-100 ${outOfStock ? 'opacity-50' : ''}`}
                />
              ) : null}
            </>
          ) : (
            <div className="heading flex h-full w-full items-center justify-center text-7xl text-[#d3cec7]">
              {product.name.charAt(0).toUpperCase()}
            </div>
          )}
        </Link>
        {outOfStock ? (
          <span className="pointer-events-none absolute left-0 top-4 bg-white/95 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.14em] text-ink">{t('card.out')}</span>
        ) : null}
        {lowStock ? (
          <span className="pointer-events-none absolute left-0 top-4 bg-white/95 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.14em] text-brand">{t('card.low')}</span>
        ) : null}
        <button
          ref={previewButtonRef}
          type="button"
          onClick={() => setPreviewOpen(true)}
          aria-label={`${t('home.quickView')}: ${product.name}`}
          className="absolute bottom-3 left-3 right-3 translate-y-1 bg-white/95 px-3 py-3 text-xs font-medium text-ink opacity-100 transition-[opacity,transform] duration-300 hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100 sm:group-focus-within:translate-y-0 sm:group-focus-within:opacity-100"
        >
          {t('home.quickView')}
        </button>
      </div>
      <div className="mt-4 flex flex-1 flex-col gap-1.5">
        <p className="text-[10px] uppercase tracking-[0.16em] text-muted">{tCategory(product.category)}</p>
        <Link to={`/article/${product._id}`} className="line-clamp-2 text-sm font-medium leading-snug hover:underline hover:underline-offset-4">
          {product.name}
        </Link>
        <Stars value={product.rating?.average} count={product.rating?.count} />
        <div className="mt-auto flex items-center justify-between pt-2">
          <ProductPrice
            price={product.price}
            promotionalPrice={product.promotionalPrice}
            discountPercent={product.promotion?.discountPercent}
            className="text-base font-semibold text-brand-strong"
          />
          <button
            type="button"
            disabled={outOfStock}
            onClick={() => addItem(product, 1)}
            aria-label={t('card.add')}
            title={t('card.add')}
            className="inline-flex h-10 w-10 items-center justify-center text-ink transition-colors hover:text-brand focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink disabled:cursor-not-allowed disabled:opacity-35"
          >
            <ShoppingBag size={18} strokeWidth={1.5} />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {previewOpen ? (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#111111]/45 p-4 sm:p-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) closePreview();
            }}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby={`quick-view-title-${product._id}`}
              className="relative grid max-h-[90vh] w-full max-w-3xl overflow-auto bg-white sm:grid-cols-2"
              initial={{ opacity: 0, y: 18, scale: 0.99 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.99 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            >
              <button
                ref={closeButtonRef}
                type="button"
                onClick={closePreview}
                aria-label={t('home.quickClose')}
                className="absolute right-3 top-3 z-10 inline-flex h-10 w-10 items-center justify-center bg-white text-ink"
              >
                <X size={19} strokeWidth={1.5} />
              </button>
              <div className="min-h-64 bg-[#f3f1ee] sm:min-h-96">
                {image ? <img src={imageUrl(image)} alt={product.name} className="h-full w-full object-cover" /> : null}
              </div>
              <div className="flex flex-col justify-center p-6 sm:p-9">
                <p className="text-[10px] uppercase tracking-[0.16em] text-brand">{tCategory(product.category)}</p>
                <h2 id={`quick-view-title-${product._id}`} className="mt-3 font-display text-2xl font-medium leading-tight tracking-[-0.03em]">
                  {product.name}
                </h2>
                <p className="mt-4 line-clamp-5 text-sm leading-6 text-muted">{product.description}</p>
                <ProductPrice
                  price={product.price}
                  promotionalPrice={product.promotionalPrice}
                  discountPercent={product.promotion?.discountPercent}
                  className="mt-6 text-lg font-semibold text-brand-strong"
                />
                <div className="mt-7 flex flex-wrap items-center gap-5">
                  <button
                    type="button"
                    disabled={outOfStock}
                    onClick={() => {
                      addItem(product, 1);
                      closePreview();
                    }}
                    className="inline-flex items-center gap-2 border-b border-ink pb-2 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {t('card.add')}
                    <ShoppingBag size={16} strokeWidth={1.5} />
                  </button>
                  <Link to={`/article/${product._id}`} onClick={closePreview} className="inline-flex items-center gap-1 text-sm text-muted hover:text-ink">
                    {t('home.productDetails')}
                    <ArrowUpRight size={15} />
                  </Link>
                </div>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

export default ProductCard;
