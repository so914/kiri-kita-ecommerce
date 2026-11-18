import { useEffect, useRef, useState } from 'react';
import AdminTranslate from '../components/AdminTranslate';
import AlertMessage from '../components/AlertMessage';
import ConfirmModal from '../components/ConfirmModal';
import LoadingSpinner from '../components/LoadingSpinner';
import { getProducts } from '../services/productService';
import { imageUrl } from '../services/api';
import {
  getAdminHomepageSettings,
  deleteInspirationMedia,
  saveHomepageSettings,
  uploadInspirationMedia,
} from '../services/storefrontService';

const emptyFeaturedProducts = ['', '', '', ''];

function StorefrontSettingsPage() {
  const [products, setProducts] = useState([]);
  const [heroProductId, setHeroProductId] = useState('');
  const [featuredProductIds, setFeaturedProductIds] = useState(emptyFeaturedProducts);
  const [inspirationMedia, setInspirationMedia] = useState([]);
  const [mediaFiles, setMediaFiles] = useState([]);
  const [mediaToDelete, setMediaToDelete] = useState(null);
  const [uploadingMedia, setUploadingMedia] = useState(false);
  const [deletingMedia, setDeletingMedia] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const mediaInputRef = useRef(null);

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
        setInspirationMedia(Array.isArray(settings.inspirationMedia) ? settings.inspirationMedia : []);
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

  const uploadMediaFiles = async () => {
    if (!mediaFiles.length) {
      setError('Choose at least one photo or video');
      return;
    }
    if (inspirationMedia.length + mediaFiles.length > 12) {
      setError('The inspiration gallery can contain 12 media files at most');
      return;
    }
    if (mediaFiles.some((file) => file.size > 50 * 1024 * 1024)) {
      setError('Each media file must be 50 MB or smaller');
      return;
    }
    const allowedTypes = new Set(['image/jpeg', 'image/png', 'image/webp', 'video/mp4', 'video/webm']);
    if (mediaFiles.some((file) => !allowedTypes.has(file.type))) {
      setError('Only JPG, PNG, WebP, MP4 or WebM files are allowed');
      return;
    }

    try {
      setUploadingMedia(true);
      setError('');
      setSuccess('');
      const response = await uploadInspirationMedia(mediaFiles);
      setInspirationMedia(Array.isArray(response?.data) ? response.data : []);
      setMediaFiles([]);
      if (mediaInputRef.current) mediaInputRef.current.value = '';
      setSuccess('Media uploaded successfully.');
    } catch (uploadError) {
      setError(uploadError.message || 'Unable to save inspiration media');
    } finally {
      setUploadingMedia(false);
    }
  };

  const confirmDeleteMedia = async () => {
    if (!mediaToDelete) return;
    try {
      setDeletingMedia(true);
      setError('');
      setSuccess('');
      const response = await deleteInspirationMedia(mediaToDelete._id);
      setInspirationMedia(Array.isArray(response?.data) ? response.data : []);
      setMediaToDelete(null);
      setSuccess('Media deleted successfully.');
    } catch (deleteError) {
      setError(deleteError.message || 'Unable to delete inspiration media');
    } finally {
      setDeletingMedia(false);
    }
  };

  const productById = (id) => products.find((product) => product._id === id);
  const heroProduct = productById(heroProductId);

  const heroOptions = products.filter((product) => (
    (product.isavail && product.images?.[0]) || product._id === heroProductId
  ));

  return (
    <AdminTranslate>
      <div className="space-y-6">
        <div className="bg-mist p-6 sm:p-8">
          <p className="text-sm font-semibold uppercase tracking-[0.35em] text-muted">Storefront</p>
          <h2 className="mt-2 text-2xl font-semibold text-ink">Homepage visuals</h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
            Choose the products whose cover images appear in the homepage hero and featured section.
          </p>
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

            <section className="bg-mist p-6 sm:p-8">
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
                    className="aspect-[4/5] w-full bg-white object-cover"
                  />
                ) : (
                  <div className="flex aspect-[4/5] items-center justify-center bg-white px-4 text-center text-sm text-muted">
                    Select a product to preview its cover image.
                  </div>
                )}
              </div>
            </section>

            <section className="bg-mist p-6 sm:p-8">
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
                          className="aspect-[4/5] w-full bg-white object-cover"
                        />
                      ) : (
                        <div className="flex aspect-[4/5] items-center justify-center bg-white px-4 text-center text-sm text-muted">
                          Select a product to preview its cover image.
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>

            <section className="bg-mist p-6 sm:p-8">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-ink">Inspiration gallery</h3>
                  <p className="mt-1 text-sm text-muted">
                    Upload photos or videos to show in the inspiration carousel. JPG, PNG, WebP, MP4 and WebM; 50 MB maximum per file.
                  </p>
                </div>
                <p className="shrink-0 text-sm text-muted">
                  Media files: {inspirationMedia.length}/12
                </p>
              </div>

              <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-end">
                <label className="block flex-1 text-sm font-medium text-ink" htmlFor="inspiration-media">
                  Choose photos and videos
                  <input
                    ref={mediaInputRef}
                    id="inspiration-media"
                    type="file"
                    multiple
                    accept="image/jpeg,image/png,image/webp,video/mp4,video/webm"
                    onChange={(event) => {
                      setMediaFiles(Array.from(event.target.files || []));
                      setError('');
                      setSuccess('');
                    }}
                    className="mt-2 block w-full border border-line bg-white px-3 py-2 text-sm text-ink file:mr-4 file:border-0 file:bg-mist file:px-3 file:py-2 file:text-sm file:font-medium file:text-ink"
                  />
                </label>
                <button
                  type="button"
                  onClick={uploadMediaFiles}
                  disabled={!mediaFiles.length || uploadingMedia || inspirationMedia.length >= 12}
                  className="bg-ink px-5 py-3 text-sm font-semibold text-white transition hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {uploadingMedia ? 'Uploading...' : 'Upload media'}
                </button>
              </div>

              {mediaFiles.length ? (
                <ul className="mt-3 space-y-1 text-xs text-muted">
                  {mediaFiles.map((file) => (
                    <li key={`${file.name}-${file.lastModified}`}>{file.name} · {(file.size / (1024 * 1024)).toFixed(1)} MB</li>
                  ))}
                </ul>
              ) : null}

              {inspirationMedia.length ? (
                <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
                  {inspirationMedia.map((item) => (
                    <article key={item._id} className="space-y-2">
                      {item.type === 'video' ? (
                        <video
                          src={imageUrl(item.path)}
                          controls
                          preload="metadata"
                          playsInline
                          className="aspect-[4/5] w-full bg-white object-cover"
                        />
                      ) : (
                        <img
                          src={imageUrl(item.path)}
                          alt=""
                          className="aspect-[4/5] w-full bg-white object-cover"
                        />
                      )}
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-medium uppercase tracking-wide text-muted">
                          {item.type === 'video' ? 'Video' : 'Photo'}
                        </span>
                        <button
                          type="button"
                          onClick={() => setMediaToDelete(item)}
                          className="text-xs font-medium text-accent underline underline-offset-2"
                        >
                          Delete
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <p className="mt-5 text-sm text-muted">No inspiration media has been added yet.</p>
              )}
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
        <ConfirmModal
          isOpen={Boolean(mediaToDelete)}
          title="Delete media"
          message="Are you sure you want to delete this media file?"
          confirmText="Delete"
          onConfirm={confirmDeleteMedia}
          onCancel={() => setMediaToDelete(null)}
          loading={deletingMedia}
        />
      </div>
    </AdminTranslate>
  );
}

export default StorefrontSettingsPage;
