import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, ShoppingBag } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useI18n } from '../../context/I18nContext';
import { useCart } from '../../context/CartContext';
import AnimatedSectionHeading from './AnimatedSectionHeading';
import CurvedGallery from './CurvedGallery';
import ProductPrice from '../ProductPrice';

function PromotionSection({ products, onShop }) {
  const [selectedProductId, setSelectedProductId] = useState(null);
  const [activeCategory, setActiveCategory] = useState('');
  const closeTimer = useRef(null);
  const { t, tCategory } = useI18n();
  const { addItem } = useCart();

  const promotions = useMemo(
    () => products.filter((product) => {
      const discountPercent = product.promotion?.discountPercent;
      return product.stock > 0
        && Number.isSafeInteger(product.price)
        && Number.isSafeInteger(product.promotionalPrice)
        && product.promotionalPrice < product.price
        && Number.isInteger(discountPercent)
        && discountPercent >= 1
        && discountPercent <= 99
        && product.images?.[0];
    }),
    [products],
  );
  const categories = useMemo(
    () => [...new Set(promotions.map((product) => product.category).filter(Boolean))],
    [promotions],
  );
  const visiblePromotions = useMemo(
    () => (activeCategory
      ? promotions.filter((product) => product.category === activeCategory)
      : promotions),
    [activeCategory, promotions],
  );
  const selectedPromotion = visiblePromotions.find((product) => product._id === selectedProductId);
  const galleryItems = useMemo(
    () => visiblePromotions.map((product) => ({
      id: product._id,
      image: product.images[0],
      label: `${product.name}, -${product.promotion?.discountPercent}%`,
      badge: `-${product.promotion?.discountPercent}%`,
    })),
    [visiblePromotions],
  );

  const keepOpen = useCallback(() => {
    window.clearTimeout(closeTimer.current);
  }, []);
  const openPromotion = useCallback((item) => {
    window.clearTimeout(closeTimer.current);
    setSelectedProductId(item.id);
  }, []);
  const scheduleClose = useCallback(() => {
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setSelectedProductId(null), 250);
  }, []);

  useEffect(() => {
    setSelectedProductId(null);
  }, [activeCategory]);

  useEffect(() => () => window.clearTimeout(closeTimer.current), []);

  if (!promotions.length) return null;

  return (
    <section id="promotions" className="promotion-section scroll-mt-28 overflow-x-clip py-12 text-ink sm:py-16">
      <div className="text-left">
        <p className="mb-3 text-[10px] font-medium uppercase tracking-[0.22em] text-brand">
          {t('home.promotionKicker')}
        </p>
        <AnimatedSectionHeading className="font-display text-4xl font-medium leading-[1.02] tracking-[-0.05em] sm:text-5xl lg:text-6xl">
          {t('home.promotionTitle')}
        </AnimatedSectionHeading>
        <p className="mt-5 max-w-2xl text-sm leading-6 text-muted sm:text-base sm:leading-7">
          {t('home.promotionIntro')}
        </p>

        {categories.length ? (
          <div className="mt-6">
            <p className="mb-3 text-[10px] font-medium uppercase tracking-[0.18em] text-muted">
              {t('home.promotionCategories')}
            </p>
            <div className="flex flex-wrap justify-start gap-2">
              {categories.map((category) => (
                <button
                  type="button"
                  key={category}
                  className={`promo-chip ${activeCategory === category ? 'active' : ''}`}
                  onClick={() => setActiveCategory(activeCategory === category ? '' : category)}
                  aria-pressed={activeCategory === category}
                >
                  {tCategory(category)}
                </button>
              ))}
            </div>
          </div>
        ) : null}

        {onShop ? (
          <button type="button" className="promo-cta mt-7" onClick={onShop}>
            <span>{t('home.promotionCta')}</span>
            <span className="promo-cta-ic"><ArrowRight size={14} /></span>
          </button>
        ) : null}
        <p className="mt-3 text-xs tracking-wide text-muted">{t('home.promotionHint')}</p>
      </div>

      {visiblePromotions.length ? (
        <>
          <div className="relative left-1/2 mt-8 w-screen -translate-x-1/2">
            <CurvedGallery
              items={galleryItems}
              selectedId={selectedProductId}
              onHover={openPromotion}
              onSelect={openPromotion}
              onLeave={scheduleClose}
              ariaLabel={t('home.promotionTitle')}
            />
          </div>
          <div
            className="pt-8"
            onPointerEnter={keepOpen}
            onPointerLeave={(event) => {
              if (event.pointerType === 'mouse') scheduleClose();
            }}
          >
            {selectedPromotion ? (
              <article key={selectedPromotion._id} className="grid gap-5 border-y border-line px-4 py-6 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:px-6">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.16em] text-muted">
                    {tCategory(selectedPromotion.category)}
                  </p>
                  <h3 className="mt-2 font-display text-xl font-medium leading-tight sm:text-2xl">
                    <Link to={`/article/${selectedPromotion._id}`} className="hover:underline hover:underline-offset-4">
                      {selectedPromotion.name}
                    </Link>
                  </h3>
                  <ProductPrice
                    price={selectedPromotion.price}
                    promotionalPrice={selectedPromotion.promotionalPrice}
                    discountPercent={selectedPromotion.promotion.discountPercent}
                    className="mt-3 text-base font-semibold"
                    currentClassName="text-brand-strong"
                    originalClassName="text-muted"
                    discountClassName="text-accent"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                  <Link
                    to={`/article/${selectedPromotion._id}`}
                    className="text-sm font-medium underline underline-offset-4"
                  >
                    {t('home.productDetails')}
                  </Link>
                  <button
                    type="button"
                    disabled={selectedPromotion.stock < 1}
                    onClick={() => addItem(selectedPromotion, 1)}
                    className="inline-flex items-center gap-2 bg-brand-strong px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-[#236457] disabled:cursor-not-allowed disabled:opacity-50"
                    aria-label={`${t('card.add')}: ${selectedPromotion.name}`}
                  >
                    {t('card.add')}
                    <ShoppingBag size={16} strokeWidth={1.5} />
                  </button>
                </div>
              </article>
            ) : null}
          </div>
        </>
      ) : (
        <div className="mx-auto mt-8 flex h-72 w-full items-center justify-center border-y border-line px-8 text-center font-display text-xl">
          {t('home.promotionEmpty')}
        </div>
      )}
    </section>
  );
}

export default PromotionSection;