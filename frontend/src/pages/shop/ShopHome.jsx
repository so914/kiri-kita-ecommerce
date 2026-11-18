import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import FeaturedProducts from '../../components/storefront/FeaturedProducts';
import InspirationGallery from '../../components/storefront/InspirationGallery';
import NewsletterSignup from '../../components/storefront/NewsletterSignup';
import Reveal from '../../components/storefront/Reveal';
import ShopNotes from '../../components/storefront/ShopNotes';
import StorefrontHero from '../../components/storefront/StorefrontHero';
import ProductCard from '../../components/ProductCard';
import ShopEmpty from '../../components/ShopEmpty';
import ShopNotice from '../../components/ShopNotice';
import ShopSpinner from '../../components/ShopSpinner';
import AnimatedSectionHeading from '../../components/storefront/AnimatedSectionHeading';
import { useI18n } from '../../context/I18nContext';
import { getPublicHomepageSettings, getShopProducts } from '../../services/shopService';
import { categories } from '../../utils/categories';

function scrollToSection(sectionId) {
  document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
}

function ShopHome() {
  const { t, tError, tCategory } = useI18n();
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [homepageSettings, setHomepageSettings] = useState({ heroProduct: null, featuredProducts: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [settingsError, setSettingsError] = useState('');
  const [visibleCount, setVisibleCount] = useState(8);
  const pendingScrollTarget = useRef('');
  const loadingRef = useRef(loading);
  loadingRef.current = loading;

  const category = searchParams.get('cat') || 'all';
  const sort = searchParams.get('sort') || 'new';
  const query = (searchParams.get('q') || '').toLowerCase();

  const requestScroll = useCallback((sectionId) => {
    if (loadingRef.current) {
      pendingScrollTarget.current = sectionId;
      return;
    }
    scrollToSection(sectionId);
  }, []);

  useEffect(() => {
    if (loading || !pendingScrollTarget.current) return;
    const sectionId = pendingScrollTarget.current;
    pendingScrollTarget.current = '';
    requestAnimationFrame(() => scrollToSection(sectionId));
  }, [loading]);

  useEffect(() => {
    setVisibleCount(8);
  }, [category, query, sort]);

  useEffect(() => {
    async function load() {
      try {
        const response = await getShopProducts();
        setProducts(response.data || []);
        try {
          const settingsResponse = await getPublicHomepageSettings();
          setHomepageSettings(settingsResponse.data || { heroProduct: null, featuredProducts: [] });
          setSettingsError('');
        } catch (settingsLoadError) {
          setSettingsError(tError(settingsLoadError));
        }
      } catch (err) {
        setError(tError(err));
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [tError]);

  useEffect(() => {
    if (searchParams.get('cat') || searchParams.get('q')) {
      requestScroll('catalog');
    }
  }, [searchParams, requestScroll]);

  const updateParam = (name, value, defaultValue) => {
    const next = new URLSearchParams(searchParams);
    if (value === defaultValue) {
      next.delete(name);
    } else {
      next.set(name, value);
    }
    setSearchParams(next, { replace: true });
  };

  const presentCategories = useMemo(() => {
    const present = new Set(products.map((product) => product.category));
    const known = categories.filter((key) => present.has(key));
    const legacy = Array.from(present).filter((key) => !categories.includes(key));
    return [...known, ...legacy];
  }, [products]);

  const filtered = useMemo(() => {
    const list = products.filter((product) => {
      const matchesQuery = `${product.name} ${product.description}`.toLowerCase().includes(query);
      const matchesCategory = category === 'all' || product.category === category;
      return matchesQuery && matchesCategory;
    });
    if (sort === 'priceAsc') return [...list].sort((a, b) => a.price - b.price);
    if (sort === 'priceDesc') return [...list].sort((a, b) => b.price - a.price);
    return list;
  }, [products, query, category, sort]);

  const defaultFeaturedProducts = products
    .filter((product) => product.stock > 0 && product.images?.[0])
    .slice(0, 4);
  const featuredProducts = homepageSettings.featuredProducts.length === 4
    ? homepageSettings.featuredProducts
    : defaultFeaturedProducts;
  const inspirationMedia = homepageSettings.inspirationMedia?.length
    ? homepageSettings.inspirationMedia
    : products
      .filter((product) => product.images?.[0])
      .slice(0, 4)
      .map((product) => ({
        _id: `product-${product._id}`,
        type: 'image',
        path: product.images[0],
      }));
  const visibleProducts = filtered.slice(0, visibleCount);

  return (
    <div className="space-y-20 sm:space-y-24">
      <StorefrontHero
        product={loading ? null : homepageSettings.heroProduct || products.find((product) => product.images?.[0])}
        onShop={() => requestScroll('catalog')}
        onAbout={() => requestScroll('home-notes')}
      />

      {settingsError ? <ShopNotice type="error" message={settingsError} /> : null}

      <FeaturedProducts products={featuredProducts} />

      <section id="catalog" className="scroll-mt-28 space-y-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-2 text-[10px] font-medium uppercase tracking-[0.2em] text-[#795a49]">{t('home.catalogLabel')}</p>
            <AnimatedSectionHeading className="font-display text-3xl font-medium tracking-[-0.04em] sm:text-4xl">
              {t('home.catalog')}
            </AnimatedSectionHeading>
            {!loading ? <p className="mt-2 text-sm text-muted">{t('home.results', { count: filtered.length })}</p> : null}
          </div>
          <select
            value={sort}
            onChange={(event) => updateParam('sort', event.target.value, 'new')}
            aria-label={t('home.sort')}
            className="border-b border-[#eaeaea] bg-transparent py-3 text-sm font-medium outline-none focus:border-ink sm:w-52"
          >
            <option value="new">{t('sort.new')}</option>
            <option value="priceAsc">{t('sort.priceAsc')}</option>
            <option value="priceDesc">{t('sort.priceDesc')}</option>
          </select>
        </div>

        <div className="flex flex-wrap gap-x-5 gap-y-3 border-b border-[#eaeaea] pb-4">
          {['all', ...presentCategories].map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => updateParam('cat', key, 'all')}
              className={`border-b pb-2 text-sm transition ${
                category === key ? 'border-ink font-medium text-ink' : 'border-transparent text-muted hover:text-ink'
              }`}
            >
              {key === 'all' ? t('home.all') : tCategory(key)}
            </button>
          ))}
          {query ? (
            <button type="button" onClick={() => updateParam('q', '', '')} className="px-4 py-2 text-sm font-medium underline">
              “{query}” ×
            </button>
          ) : null}
        </div>

        {error ? <ShopNotice type="error" message={error} /> : null}

        {loading ? (
          <ShopSpinner label={t('home.loading')} />
        ) : filtered.length === 0 ? (
          <ShopEmpty title={t('home.noneTitle')} message={t('home.noneMessage')} />
        ) : (
          <>
            <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-3 xl:grid-cols-4">
            {visibleProducts.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
            </div>
            {visibleCount < filtered.length ? (
              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={() => setVisibleCount((count) => Math.min(count + 8, filtered.length))}
                  className="border-b border-ink pb-2 text-sm font-medium transition-colors hover:text-[#795a49]"
                >
                  {t('home.loadMore')}
                </button>
              </div>
            ) : null}
          </>
        )}
      </section>

      <InspirationGallery media={inspirationMedia} />

      <ShopNotes />

      <Reveal>
        <NewsletterSignup />
      </Reveal>
    </div>
  );
}

export default ShopHome;
