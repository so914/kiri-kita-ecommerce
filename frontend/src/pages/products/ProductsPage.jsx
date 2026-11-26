import { useEffect, useMemo, useState } from 'react';
import AlertMessage from '../../components/AlertMessage';
import ConfirmModal from '../../components/ConfirmModal';
import EmptyState from '../../components/EmptyState';
import LoadingSpinner from '../../components/LoadingSpinner';
import { imageUrl } from '../../services/api';
import { deleteProduct, getProducts } from '../../services/productService';
import AdminTranslate from '../../components/AdminTranslate';
import { useI18n } from '../../context/I18nContext';

function ProductsPage({ onSwitchView, onViewProduct, onEditProduct, onCreateProduct }) {
  const { formatPrice, ta } = useI18n();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [availability, setAvailability] = useState('all');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadProducts = async () => {
    try {
      setLoading(true);
      const response = await getProducts();
      setProducts(Array.isArray(response?.data) ? response.data : []);
      setError('');
    } catch (err) {
      setError(err.message || 'Unable to load products');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const filteredProducts = useMemo(() => {
    const query = search.toLowerCase();
    return products.filter((product) => {
      const matchesQuery = `${product.name || ''} ${product.description || ''}`.toLowerCase().includes(query);
      const matchesCategory = category === 'all' || product.category === category;
      const matchesAvailability = availability === 'all' || String(product.isavail) === availability;
      return matchesQuery && matchesCategory && matchesAvailability;
    });
  }, [availability, category, products, search]);

  const categories = useMemo(() => Array.from(new Set(products.map((product) => product.category).filter(Boolean))), [products]);

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      await deleteProduct(deleteTarget._id);
      setSuccess(`Deleted ${deleteTarget.name}`);
      setDeleteTarget(null);
      await loadProducts();
    } catch (err) {
      setError(err.message || 'Unable to delete product');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AdminTranslate>
    <div className="mt-8 space-y-7">
      <div className="flex flex-wrap items-end justify-between gap-4 bg-gradient-to-r from-[#edf7f1] via-white to-white px-6 py-8">
        <div>
          <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-brand-strong">Kiri Kita</p>
          <h2 className="heading text-3xl">{ta('Product management')}</h2>
        </div>
        <div className="flex flex-wrap gap-3">
            <button type="button" onClick={() => onSwitchView('products-list')} className="bg-ink px-4 py-2 text-sm font-semibold text-white transition hover:opacity-85">All products</button>
            <button type="button" onClick={onCreateProduct} className="border border-line px-4 py-2 text-sm font-semibold text-muted transition hover:bg-mist">Create product</button>
        </div>
      </div>

      {success ? <AlertMessage type="success" title="Success" message={success} /> : null}
      {error ? <AlertMessage type="error" title="Error" message={error} /> : null}

      <div className="space-y-4 border border-[#e5eee9] bg-white p-5 shadow-[0_8px_24px_rgba(36,103,83,0.05)] sm:p-6">
        <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search by name or description" className="w-full border border-line bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-ink lg:max-w-sm" />
          <div className="flex flex-wrap gap-3">
            <select value={category} onChange={(event) => setCategory(event.target.value)} className="border border-line bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-ink">
              <option value="all">All categories</option>
              {categories.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
            <select value={availability} onChange={(event) => setAvailability(event.target.value)} className="border border-line bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-ink">
              <option value="all">All availability</option>
              <option value="true">Available</option>
              <option value="false">Unavailable</option>
            </select>
          </div>
        </div>

        {loading ? (
          <LoadingSpinner label="Loading products..." />
        ) : filteredProducts.length === 0 ? (
          <EmptyState title="No products found" message="Create a new product or adjust your filters." actionLabel="Create product" onAction={onCreateProduct} />
        ) : (
          <div className="overflow-x-auto border border-[#e5eee9] bg-white">
            <table className="min-w-full divide-y divide-line text-sm">
              <thead>
                <tr className="bg-[#edf7f1] text-left text-brand-strong">
                  <th className="px-3 py-3 font-medium">Name</th>
                  <th className="px-3 py-3 font-medium">Category</th>
                  <th className="px-3 py-3 font-medium">Price (XAF)</th>
                  <th className="px-3 py-3 font-medium">Stock</th>
                  <th className="px-3 py-3 font-medium">Availability</th>
                  <th className="px-3 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filteredProducts.map((product) => (
                  <tr key={product._id} className="text-muted transition-colors hover:bg-[#f6fbf8]">
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-3">
                        {product.images?.[0] ? <img src={imageUrl(product.images[0])} alt="" className="h-12 w-12 object-cover" /> : null}
                        <div>
                          <div className="font-medium text-ink">{product.name}</div>
                          <div className="text-xs text-muted">{product.description}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3">{product.category}</td>
                    <td className="px-3 py-3">{formatPrice(product.price)}</td>
                    <td className="px-3 py-3">{product.stock}</td>
                    <td className="px-3 py-3">
                      <span className={`px-3 py-1 text-xs font-semibold ${product.isavail ? ' text-ink' : ' text-accent'}`}>
                        {product.isavail ? 'Available' : 'Unavailable'}
                      </span>
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex flex-wrap gap-2">
                        <button type="button" onClick={() => onViewProduct(product._id)} className="border border-line px-3 py-1.5 text-xs font-semibold text-muted transition hover:bg-mist">View</button>
                        <button type="button" onClick={() => onEditProduct(product)} className="border border-ink px-3 py-1.5 text-xs font-semibold text-muted transition hover:bg-mist">Edit</button>
                        <button type="button" onClick={() => setDeleteTarget(product)} className="border border-accent px-3 py-1.5 text-xs font-semibold text-accent transition hover:bg-mist">Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete product"
        message={`Are you sure you want to delete ${deleteTarget?.name || 'this product'}?`}
        confirmText="Delete"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
        loading={deleting}
      />
    </div>
    </AdminTranslate>
  );
}

export default ProductsPage;
