import { ArrowUpRight } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import ProductCard from '../../components/ProductCard';
import ShopEmpty from '../../components/ShopEmpty';
import ShopNotice from '../../components/ShopNotice';
import ShopSpinner from '../../components/ShopSpinner';
import { useI18n } from '../../context/I18nContext';
import { imageUrl } from '../../services/api';
import { getShopProducts } from '../../services/shopService';
import { categories } from '../../utils/categories';

function scrollToCatalog() {
  document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
}

function ShopHome() {
  const { t, tError, tCategory } = useI18n();
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const category = searchParams.get('cat') || 'all';
  const sort = searchParams.get('sort') || 'new';
  const query = (searchParams.get('q') || '').toLowerCase();

  useEffect(() => {
    async function load() {
      try {
        const response = await getShopProducts();
        setProducts(response.data || []);
      } catch (err) {
        setError(tError(err));
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  useEffect(() => {
    if (searchParams.get('cat') || searchParams.get('q')) {
      scrollToCatalog();
    }
  }, [searchParams]);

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

  return (
    <div className="space-y-20">
      <section className="grid items-center gap-10 bg-mist lg:grid-cols-2">
        <div className="space-y-6 px-6 py-12 sm:px-12 lg:py-20">
          <h1 className="heading text-4xl sm:text-5xl xl:text-6xl">{t('hero.title')}</h1>
          <p className="max-w-md text-base text-muted">{t('hero.subtitle')}</p>
          <button type="button" onClick={scrollToCatalog} className="btn">
            {t('hero.cta')}
          </button>
        </div>
        <div className="grid grid-cols-2 gap-4 p-6 sm:p-12 lg:pl-0" style={{ alignItems: 'flex-start' }}>
  <div className="aspect-[4/5] overflow-hidden ">
    <img src="/pull.png" alt="Shoto MHA" className="h-full w-full object-cover" />
  </div>
  <div className="aspect-[4/5] overflow-hidden " style={{ marginTop: '5rem' }}>
    <img src="/gojo.png" alt="Gojo JJK" className="h-full w-full object-cover" />
  </div>
</div>
      </section>

      <section className="space-y-8">
        <h2 className="heading text-3xl sm:text-4xl">{t('home.categories')}</h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {categories
            .filter((key) => key !== 'other')
            .map((key) => {
              const sample = products.find((product) => product.category === key && product.images?.[0]);
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => updateParam('cat', key, 'all')}
                  className="group text-left"
                >
                  <div className="aspect-[4/5] overflow-hidden bg-mist">
                    {sample ? (
                      <img
                        src={imageUrl(sample.images[0])}
                        alt=""
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                    ) : null}
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-2">
                    <span className="font-semibold">{tCategory(key)}</span>
                    <ArrowUpRight size={18} className="text-muted transition group-hover:text-ink" />
                  </div>
                </button>
              );
            })}
        </div>
      </section>

      <section id="catalog" className="scroll-mt-28 space-y-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="heading text-3xl sm:text-4xl">{t('home.catalog')}</h2>
            {!loading ? <p className="mt-2 text-sm text-muted">{t('home.results', { count: filtered.length })}</p> : null}
          </div>
          <select
            value={sort}
            onChange={(event) => updateParam('sort', event.target.value, 'new')}
            aria-label={t('home.sort')}
            className="bg-mist px-4 py-3 text-sm font-medium outline-none sm:w-52"
          >
            <option value="new">{t('sort.new')}</option>
            <option value="priceAsc">{t('sort.priceAsc')}</option>
            <option value="priceDesc">{t('sort.priceDesc')}</option>
          </select>
        </div>

        <div className="flex flex-wrap gap-2">
          {['all', ...presentCategories].map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => updateParam('cat', key, 'all')}
              className={`px-4 py-2 text-sm font-medium transition ${
                category === key ? 'bg-ink text-white' : 'bg-mist text-muted hover:text-ink'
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
          <div className="grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-3 xl:grid-cols-4">
            {filtered.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default ShopHome;
