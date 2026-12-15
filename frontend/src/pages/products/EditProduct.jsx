import { useEffect, useMemo, useState } from 'react';
import AlertMessage from '../../components/AlertMessage';
import LoadingSpinner from '../../components/LoadingSpinner';
import { imageUrl } from '../../services/api';
import { updateProduct } from '../../services/productService';
import AdminTranslate from '../../components/AdminTranslate';
import { appendPromotion, promotionFormValues } from '../../utils/promotionForm';

function EditProduct({ product, onCancel, onUpdated }) {
  const [form, setForm] = useState({
    name: '',
    description: '',
    price: '',
    category: '',
    stock: '',
    isavail: true,
    promotionPercent: '',
    promotionStartsAt: '',
    promotionEndsAt: '',
  });
  const [files, setFiles] = useState([]);
  const [removed, setRemoved] = useState([]);
  const previews = useMemo(() => files.map((file) => URL.createObjectURL(file)), [files]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (product) {
      setForm({
        name: product.name || '',
        description: product.description || '',
        price: product.price ?? '',
        category: product.category || '',
        stock: product.stock ?? '',
        isavail: Boolean(product.isavail),
        ...promotionFormValues(product.promotion),
      });
    }
  }, [product]);

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;
    setForm((current) => ({ ...current, [name]: type === 'checkbox' ? checked : value }));
  };

  const currentImages = product?.images || [];

  const toggleRemoved = (image) => {
    setRemoved((current) => (current.includes(image) ? current.filter((item) => item !== image) : [...current, image]));
  };

  const handleFiles = (event) => {
    const picked = Array.from(event.target.files);
    if (picked.some((file) => !['image/jpeg', 'image/png', 'image/webp'].includes(file.type))) {
      setError('Only JPG, PNG or WebP images are allowed');
      event.target.value = '';
      return;
    }
    setError('');
    setFiles(picked);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSuccess('');
    try {
      if (!form.name.trim()) throw new Error('Product name is required');
      if (!form.description.trim()) throw new Error('Description is required');
      if (!form.category.trim()) throw new Error('Category is required');
      const price = Number(form.price);
      if (!Number.isSafeInteger(price) || price < 0) throw new Error('Price must be a whole XAF amount of zero or greater');
      const stock = Number(form.stock);
      if (Number.isNaN(stock) || stock < 0) throw new Error('Stock must be zero or greater');
      if (currentImages.length - removed.length + files.length > 5) throw new Error('A product can have 5 images at most');
      setLoading(true);
      const payload = new FormData();
      payload.append('name', form.name.trim());
      payload.append('description', form.description.trim());
      payload.append('price', Number(form.price));
      payload.append('category', form.category.trim());
      payload.append('stock', Number(form.stock));
      payload.append('isavail', form.isavail);
      appendPromotion(payload, form);
      removed.forEach((image) => payload.append('removeImages', image));
      files.forEach((file) => payload.append('images', file));
      const response = await updateProduct(product._id, payload);
      setSuccess('Product updated successfully');
      if (onUpdated) onUpdated(response?.data);
    } catch (err) {
      setError(err.message || 'Unable to update product');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AdminTranslate>
    <div className="bg-mist p-6 sm:p-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.35em] text-muted">Products</p>
          <h2 className="mt-2 text-2xl font-semibold text-ink">Edit product</h2>
        </div>
        <button type="button" onClick={onCancel} className="border border-line px-4 py-2 text-sm font-semibold text-muted transition hover:bg-mist">Cancel</button>
      </div>
      {success ? <AlertMessage type="success" title="Success" message={success} /> : null}
      {error ? <AlertMessage type="error" title="Validation error" message={error} /> : null}
      <form onSubmit={handleSubmit} className="mt-6 space-y-5">
        <div>
          <label htmlFor="edit-product-name" className="mb-2 block text-sm font-medium text-ink">Product name</label>
          <input id="edit-product-name" name="name" value={form.name} onChange={handleChange} className="w-full border border-line bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-ink" />
        </div>
        <div>
          <label htmlFor="edit-product-description" className="mb-2 block text-sm font-medium text-ink">Description</label>
          <textarea id="edit-product-description" name="description" value={form.description} onChange={handleChange} rows="4" className="w-full border border-line bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-ink" />
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label htmlFor="edit-product-price" className="mb-2 block text-sm font-medium text-ink">Price (XAF)</label>
            <input id="edit-product-price" name="price" type="number" min="0" step="1" value={form.price} onChange={handleChange} className="w-full border border-line bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-ink" />
          </div>
          <div>
            <label htmlFor="edit-product-category" className="mb-2 block text-sm font-medium text-ink">Category</label>
            <select id="edit-product-category" name="category" value={form.category} onChange={handleChange} className="w-full border border-line bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-ink">
              <option value="">Select a category</option>
              <option value="figurines">Figures</option>
              <option value="wigs">Wigs</option>
              <option value="postcards">Postcards</option>
              <option value="purses">Coin purses</option>
              <option value="charms">Lucky charms</option>
              <option value="other">Other</option>
              {form.category && !['figurines', 'wigs', 'postcards', 'purses', 'charms', 'other'].includes(form.category) ? (
                <option value={form.category}>{form.category}</option>
              ) : null}
            </select>
          </div>
        </div>
        <section className="space-y-4 border border-line bg-white p-5">
          <div>
            <h3 className="text-sm font-semibold text-ink">Promotion (optional)</h3>
            <p className="mt-1 text-sm text-muted">Set a percentage discount and the dates when it is active. Clear all fields to remove the promotion.</p>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            <div>
              <label htmlFor="edit-product-promotion-percent" className="mb-2 block text-sm font-medium text-ink">Discount percentage</label>
              <input id="edit-product-promotion-percent" name="promotionPercent" type="number" min="1" max="99" step="1" value={form.promotionPercent} onChange={handleChange} className="w-full border border-line bg-white px-4 py-3 text-sm text-ink outline-none focus:border-ink" placeholder="10" />
            </div>
            <div>
              <label htmlFor="edit-product-promotion-start" className="mb-2 block text-sm font-medium text-ink">Starts at</label>
              <input id="edit-product-promotion-start" name="promotionStartsAt" type="datetime-local" value={form.promotionStartsAt} onChange={handleChange} className="w-full border border-line bg-white px-4 py-3 text-sm text-ink outline-none focus:border-ink" />
            </div>
            <div>
              <label htmlFor="edit-product-promotion-end" className="mb-2 block text-sm font-medium text-ink">Ends at</label>
              <input id="edit-product-promotion-end" name="promotionEndsAt" type="datetime-local" value={form.promotionEndsAt} onChange={handleChange} className="w-full border border-line bg-white px-4 py-3 text-sm text-ink outline-none focus:border-ink" />
            </div>
          </div>
        </section>
        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label htmlFor="edit-product-stock" className="mb-2 block text-sm font-medium text-ink">Stock</label>
            <input id="edit-product-stock" name="stock" type="number" min="0" value={form.stock} onChange={handleChange} className="w-full border border-line bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-ink" />
          </div>
          <label className="flex items-center justify-between border border-line bg-white px-4 py-4 text-sm text-ink">
            <span>Available</span>
            <input name="isavail" type="checkbox" checked={form.isavail} onChange={handleChange} className="h-5 w-5 border-line bg-mist text-ink" />
          </label>
        </div>
        <div>
          <p className="mb-2 block text-sm font-medium text-ink">Current images</p>
          {currentImages.length === 0 ? <p className="text-sm text-muted">No image yet</p> : (
            <div className="flex flex-wrap gap-3">
              {currentImages.map((image) => (
                <div key={image} className="space-y-2 text-center">
                  <img src={imageUrl(image)} alt="" className={`h-20 w-20 border border-line object-cover ${removed.includes(image) ? 'opacity-30' : ''}`} />
                  <button type="button" onClick={() => toggleRemoved(image)} className="text-xs font-semibold text-accent hover:underline">{removed.includes(image) ? 'Keep' : 'Remove'}</button>
                </div>
              ))}
            </div>
          )}
        </div>
        <div>
          <label htmlFor="edit-product-images" className="mb-2 block text-sm font-medium text-ink">Add images (5 maximum in total, JPG, PNG or WebP, 5 MB each)</label>
          <input id="edit-product-images" type="file" multiple accept="image/jpeg,image/png,image/webp" onChange={handleFiles} className="w-full border border-line bg-white px-4 py-3 text-sm text-muted" />
          {previews.length > 0 ? (
            <div className="mt-3 flex flex-wrap gap-3">
              {previews.map((preview) => <img key={preview} src={preview} alt="" className="h-20 w-20 border border-line object-cover" />)}
            </div>
          ) : null}
        </div>
        <button type="submit" disabled={loading} className="inline-flex items-center bg-ink px-5 py-3 text-sm font-semibold text-white transition hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-70">
          {loading ? <LoadingSpinner label="Updating product..." /> : 'Save changes'}
        </button>
      </form>
    </div>
    </AdminTranslate>
  );
}

export default EditProduct;
