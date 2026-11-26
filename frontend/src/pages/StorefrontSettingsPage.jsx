import { useEffect, useState } from 'react';
import AdminTranslate from '../components/AdminTranslate';
import AlertMessage from '../components/AlertMessage';
import LoadingSpinner from '../components/LoadingSpinner';
import { getProducts } from '../services/productService';
import { imageUrl } from '../services/api';
import { useI18n } from '../context/I18nContext';
import {
  getAdminHomepageSettings,
  saveHomepageSettings,
} from '../services/storefrontService';

const emptyFeaturedProducts = ['', '', '', ''];

function StorefrontSettingsPage() {
  const { ta } = useI18n();
  const [products, setProducts] = useState([]);
  const [heroProductId, setHeroProductId] = useState('');
  const [featuredProductIds, setFeaturedProductIds] = useState(emptyFeaturedProducts);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    async function loadSettings() {
      try {
        const [productsResponse, settingsResponse] = await Promise.all([
          getProducts(),
          getAdminHomepageSettings(),
        ]);
        const allProducts = Array.isArray(productsResponse?.data) ? productsResponse.data : [];
        const settings = settingsResponse?.data || {};

        setProducts(allProducts);
        setHeroProductId(settings.heroProductId || '');
        setFeaturedProductIds(Array.from(
          { length: 4 },
          (_, index) => settings.featuredProductIds?.[index] || '',
        ));
      } catch (loadError) {
        setError(loadError.message || 'Unable to load storefront settings');
      } finally {
        setLoading(false);
      }
    }

    loadSettings();
  }, []);

  const selectableProducts = products.filter((product) => product.isavail && product.images?.[0]);
  const featuredSelectionIsValid = featuredProductIds.length === 4
    && featuredProductIds.every((id) => selectableProducts.some((product) => product._id === id))
    && new Set(featuredProductIds).size === 4;
  const heroSelectionIsValid = selectableProducts.some((product) => product._id === heroProductId);
  const canSave = heroSelectionIsValid && featuredSelectionIsValid && !saving;

  const updateFeaturedProduct = (index, productId) => {
    setFeaturedProductIds((current) => current.map((id, itemIndex) => (
      itemIndex === index ? productId : id
    )));
    setSuccess('');
  };

  const saveSettings = async (event) => {
    event.preventDefault();
    if (!canSave) return;

    try {
      setSaving(true);
      setError('');
      setSuccess('');
      await saveHomepageSettings({ heroProductId, featuredProductIds });
      setSuccess('Storefront settings saved successfully.');
    } catch (saveError) {
      setError(saveError.message || 'Unable to save storefront settings');
    } finally {
      setSaving(false);
    }
  };

  const productById = (id) => products.find((product) => product._id === id);
  const heroProduct = productById(heroProductId);

  const heroOptions = products.filter((product) => (
    (product.isavail && product.images?.[0]) || product._id === heroProductId
  ));

  return (
    <AdminTranslate>
      <div className="mt-8 space-y-7">
        <div className="flex flex-wrap items-end justify-between gap-4 bg-gradient-to-r from-[#edf7f1] via-white to-white px-6 py-8">
          <div>
            <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-brand-strong">Kiri Kita</p>
            <h2 className="heading text-3xl">{ta('Homepage visuals')}</h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
              Choose the homepage hero and featured products. Manage promotion discounts and dates from each product’s settings.
            </p>
          </div>
        </div>

        {error ? <AlertMessage type="error" title="Error" message={error} /> : null}
        {success ? <AlertMessage type="success" title="Success" message={success} /> : null}

        {loading ? (
          <LoadingSpinner label="Loading storefront settings..." />
        ) : (
          <form onSubmit={saveSettings} className="space-y-6">
            {selectableProducts.length < 4 ? (
              <AlertMessage
                type="info"
                title="More product images needed"
                message="Make at least four products available and give each one a cover image before configuring the featured section."
              />
            ) : null}

            <section className="border border-[#e5eee9] bg-white p-6 shadow-[0_8px_24px_rgba(36,103,83,0.05)] sm:p-8">
              <h3 className="text-lg font-semibold text-ink">Homepage hero</h3>
              <p className="mt-1 text-sm text-muted">This product’s cover image appears in the main banner.</p>
              <div className="mt-5 grid gap-5 sm:grid-cols-[minmax(0,1fr)_12rem] sm:items-start">
                <label className="block text-sm font-medium text-ink" htmlFor="hero-product">
                  Hero product
                  <select
                    id="hero-product"
                    value={heroProductId}
                    onChange={(event) => {
                      setHeroProductId(event.target.value);
                      setSuccess('');
                    }}
                    className="mt-2 w-full border border-line bg-white px-4 py-3 text-sm text-ink outline-none focus:border-ink"
                  >
                    <option value="">Select a product</option>
                    {heroOptions.map((product) => (
                      <option key={product._id} value={product._id} disabled={!product.isavail || !product.images?.[0]}>
                        {product.name}
                      </option>
                    ))}
                  </select>
                </label>
                {heroProduct?.images?.[0] ? (
                  <img
                    src={imageUrl(heroProduct.images[0])}
                    alt={heroProduct.name}
                    className="aspect-[4/5] w-full border border-[#e5eee9] bg-white object-cover"
                  />
                ) : (
                  <div className="flex aspect-[4/5] items-center justify-center border border-dashed border-[#b8d8c8] bg-[#f6fbf8] px-4 text-center text-sm text-muted">
                    Select a product to preview its cover image.
                  </div>
                )}
              </div>
            </section>

            <section className="border border-[#e5eee9] bg-white p-6 shadow-[0_8px_24px_rgba(36,103,83,0.05)] sm:p-8">
              <h3 className="text-lg font-semibold text-ink">Featured selection</h3>
              <p className="mt-1 text-sm text-muted">Choose four different products. Their cover images appear in the staggered layout.</p>
              <div className="mt-5 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                {featuredProductIds.map((productId, index) => {
                  const selectedProduct = productById(productId);
                  const otherSelectedIds = featuredProductIds.filter((_, itemIndex) => itemIndex !== index);
                  const options = products.filter((product) => (
                    ((product.isavail && product.images?.[0]) || product._id === productId)
                    && (product._id === productId || !otherSelectedIds.includes(product._id))
                  ));

                  return (
                    <div key={`featured-product-${index}`} className="space-y-3">
                      <label className="block text-sm font-medium text-ink" htmlFor={`featured-product-${index}`}>
                        Featured product {index + 1}
                        <select
                          id={`featured-product-${index}`}
                          value={productId}
                          onChange={(event) => updateFeaturedProduct(index, event.target.value)}
                          className="mt-2 w-full border border-line bg-white px-4 py-3 text-sm text-ink outline-none focus:border-ink"
                        >
                          <option value="">Select a product</option>
                          {options.map((product) => (
                            <option key={product._id} value={product._id} disabled={!product.isavail || !product.images?.[0]}>
                              {product.name}
                            </option>
                          ))}
                        </select>
                      </label>
                      {selectedProduct?.images?.[0] ? (
                        <img
                          src={imageUrl(selectedProduct.images[0])}
                          alt={selectedProduct.name}
                          className="aspect-[4/5] w-full border border-[#e5eee9] bg-white object-cover"
                        />
                      ) : (
                        <div className="flex aspect-[4/5] items-center justify-center border border-dashed border-[#b8d8c8] bg-[#f6fbf8] px-4 text-center text-sm text-muted">
                          Select a product to preview its cover image.
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={!canSave}
                className="bg-ink px-5 py-3 text-sm font-semibold text-white transition hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving ? 'Saving...' : 'Save homepage visuals'}
              </button>
            </div>
          </form>
        )}
      </div>
    </AdminTranslate>
  );
}

export default StorefrontSettingsPage;
