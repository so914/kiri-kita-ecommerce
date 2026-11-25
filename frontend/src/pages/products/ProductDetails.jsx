import { useEffect, useState } from 'react';
import AlertMessage from '../../components/AlertMessage';
import LoadingSpinner from '../../components/LoadingSpinner';
import { imageUrl } from '../../services/api';
import { getProductById } from '../../services/productService';
import AdminTranslate from '../../components/AdminTranslate';
import { useI18n } from '../../context/I18nContext';

function ProductDetails({ productId, onBack }) {
  const { lang, formatPrice } = useI18n();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadProduct() {
      try {
        setLoading(true);
        const response = await getProductById(productId);
        setProduct(response?.data || null);
      } catch (err) {
        setError(err.message || 'Unable to load product');
      } finally {
        setLoading(false);
      }
    }

    if (productId) loadProduct();
  }, [productId]);

  return (
    <AdminTranslate>
    <div className="bg-mist p-6 sm:p-8">
      <div className="mb-8 flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.35em] text-muted">Products</p>
          <h2 className="mt-2 text-2xl font-semibold text-ink">Product details</h2>
        </div>
        <button type="button" onClick={onBack} className="border border-line px-4 py-2 text-sm font-semibold text-muted transition hover:bg-mist">Back</button>
      </div>

      {error ? <AlertMessage type="error" title="Error" message={error} /> : null}

      {loading ? (
        <LoadingSpinner label="Loading product details..." />
      ) : product ? (
        <div className="space-y-4 border border-line bg-mist p-6 text-sm text-muted">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <p className="text-muted">Name</p>
              <p className="mt-1 font-semibold text-ink">{product.name}</p>
            </div>
            <div>
              <p className="text-muted">Category</p>
              <p className="mt-1 font-semibold text-ink">{product.category}</p>
            </div>
            <div>
              <p className="text-muted">Price (XAF)</p>
              <p className="mt-1 font-semibold text-ink">{formatPrice(product.price)}</p>
            </div>
            <div>
              <p className="text-muted">Stock</p>
              <p className="mt-1 font-semibold text-ink">{product.stock}</p>
            </div>
            <div>
              <p className="text-muted">Availability</p>
              <p className={`mt-1 inline-flex px-3 py-1 text-xs font-semibold ${product.isavail ? ' text-ink' : ' text-accent'}`}>{product.isavail ? 'Available' : 'Unavailable'}</p>
            </div>
            <div>
              <p className="text-muted">Promotion</p>
              <p className="mt-1 font-semibold text-ink">
                {product.promotion
                  ? `${product.promotion.discountPercent}% · ${new Date(product.promotion.startsAt).toLocaleString(lang)} – ${new Date(product.promotion.endsAt).toLocaleString(lang)}`
                  : 'No promotion'}
              </p>
            </div>
            <div>
              <p className="text-muted">Created</p>
              <p className="mt-1 font-semibold text-ink">{product.createdAt ? new Date(product.createdAt).toLocaleString(lang) : '—'}</p>
            </div>
          </div>
          {product.images?.length > 0 ? (
            <div>
              <p className="text-muted">Images</p>
              <div className="mt-2 flex flex-wrap gap-3">
                {product.images.map((image) => <img key={image} src={imageUrl(image)} alt="" className="h-28 w-28 border border-line object-cover" />)}
              </div>
            </div>
          ) : null}
          <div>
            <p className="text-muted">Description</p>
            <p className="mt-1 text-muted">{product.description}</p>
          </div>
        </div>
      ) : null}
    </div>
    </AdminTranslate>
  );
}

export default ProductDetails;
