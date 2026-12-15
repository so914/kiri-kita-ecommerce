import { useMemo, useState } from 'react';
import AlertMessage from '../../components/AlertMessage';
import LoadingSpinner from '../../components/LoadingSpinner';
import { createProduct } from '../../services/productService';
import AdminTranslate from '../../components/AdminTranslate';
import { appendPromotion } from '../../utils/promotionForm';

const initialState = {
  name: '',
  description: '',
  price: '',
  category: '',
  stock: '',
  isavail: true,
  promotionPercent: '',
  promotionStartsAt: '',
  promotionEndsAt: '',
};

function CreateProductPage({ onBack, onCreated }) {
  const [form, setForm] = useState(initialState);
  const [files, setFiles] = useState([]);
  const previews = useMemo(() => files.map((file) => URL.createObjectURL(file)), [files]);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;
    setForm((current) => ({ ...current, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleFiles = (event) => {
    const picked = Array.from(event.target.files);
    if (picked.some((file) => !['image/jpeg', 'image/png', 'image/webp'].includes(file.type))) {
      setError('Only JPG, PNG or WebP images are allowed');
      event.target.value = '';
      return;
    }
    if (picked.length > 5) {
      setError('A product can have 5 images at most');
      event.target.value = '';
      return;
    }
    setError('');
    setFiles(picked);
  };

  const validate = () => {
    if (!form.name.trim()) throw new Error('Product name is required');
    if (!form.description.trim()) throw new Error('Description is required');
    if (!form.category.trim()) throw new Error('Category is required');
    const price = Number(form.price);
    if (!Number.isSafeInteger(price) || price < 0) throw new Error('Price must be a whole XAF amount of zero or greater');
    const stock = Number(form.stock);
    if (Number.isNaN(stock) || stock < 0) throw new Error('Stock must be zero or greater');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSuccess('');
    try {
      validate();
      setLoading(true);
      const payload = new FormData();
      payload.append('name', form.name.trim());
      payload.append('description', form.description.trim());
      payload.append('price', Number(form.price));
      payload.append('category', form.category.trim());
      payload.append('stock', Number(form.stock));
      payload.append('isavail', form.isavail);
      appendPromotion(payload, form);
      files.forEach((file) => payload.append('images', file));
      const response = await createProduct(payload);
      setSuccess(`Product created successfully with id ${response?.data?._id || 'unknown'}`);
      setForm(initialState);
      setFiles([]);
      if (onCreated) onCreated(response?.data);
    } catch (err) {
      setError(err.message || 'Unable to create product');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AdminTranslate>
    <div className="bg-mist p-6 sm:p-8">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.35em] text-muted">Products</p>
          <h2 className="mt-2 text-2xl font-semibold text-ink">Create product</h2>
        </div>
        {onBack ? <button type="button" onClick={onBack} className="border border-line px-4 py-2 text-sm font-semibold text-muted transition hover:bg-mist">Back</button> : null}
      </div>

      {success ? <AlertMessage type="success" title="Success" message={success} /> : null}
      {error ? <AlertMessage type="error" title="Validation error" message={error} /> : null}

      <form onSubmit={handleSubmit} className="mt-6 space-y-5">
        <div>
          <label htmlFor="product-name" className="mb-2 block text-sm font-medium text-ink">Product name</label>
          <input id="product-name" name="name" value={form.name} onChange={handleChange} className="w-full border border-line bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-ink" placeholder="Fox-ear acrylic stand" />
        </div>
        <div>
          <label htmlFor="product-description" className="mb-2 block text-sm font-medium text-ink">Description</label>
          <textarea id="product-description" name="description" value={form.description} onChange={handleChange} rows="4" className="w-full border border-line bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-ink" placeholder="Describe the product" />
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label htmlFor="product-price" className="mb-2 block text-sm font-medium text-ink">Price (XAF)</label>
            <input id="product-price" name="price" type="number" min="0" step="1" value={form.price} onChange={handleChange} className="w-full border border-line bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-ink" placeholder="3980" />
          </div>
          <div>
            <label htmlFor="product-category" className="mb-2 block text-sm font-medium text-ink">Category</label>
            <select id="product-category" name="category" value={form.category} onChange={handleChange} className="w-full border border-line bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-ink">
              <option value="">Select a category</option>
              <option value="figurines">Figures</option>
              <option value="wigs">Wigs</option>
              <option value="postcards">Postcards</option>
              <option value="purses">Coin purses</option>
              <option value="charms">Lucky charms</option>
              <option value="other">Other</option>
            </select>
          </div>
        </div>
        <section className="space-y-4 border border-line bg-white p-5">
          <div>
            <h3 className="text-sm font-semibold text-ink">Promotion (optional)</h3>
            <p className="mt-1 text-sm text-muted">Set a percentage discount and the dates when it is active.</p>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            <div>
              <label htmlFor="product-promotion-percent" className="mb-2 block text-sm font-medium text-ink">Discount percentage</label>
              <input id="product-promotion-percent" name="promotionPercent" type="number" min="1" max="99" step="1" value={form.promotionPercent} onChange={handleChange} className="w-full border border-line bg-white px-4 py-3 text-sm text-ink outline-none focus:border-ink" placeholder="10" />
            </div>
            <div>
              <label htmlFor="product-promotion-start" className="mb-2 block text-sm font-medium text-ink">Starts at</label>
              <input id="product-promotion-start" name="promotionStartsAt" type="datetime-local" value={form.promotionStartsAt} onChange={handleChange} className="w-full border border-line bg-white px-4 py-3 text-sm text-ink outline-none focus:border-ink" />
            </div>
            <div>
              <label htmlFor="product-promotion-end" className="mb-2 block text-sm font-medium text-ink">Ends at</label>
              <input id="product-promotion-end" name="promotionEndsAt" type="datetime-local" value={form.promotionEndsAt} onChange={handleChange} className="w-full border border-line bg-white px-4 py-3 text-sm text-ink outline-none focus:border-ink" />
            </div>
          </div>
        </section>
        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label htmlFor="product-stock" className="mb-2 block text-sm font-medium text-ink">Stock</label>
            <input id="product-stock" name="stock" type="number" min="0" value={form.stock} onChange={handleChange} className="w-full border border-line bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-ink" placeholder="12" />
          </div>
          <label className="flex items-center justify-between border border-line bg-white px-4 py-4 text-sm text-ink">
            <span>Available</span>
            <input name="isavail" type="checkbox" checked={form.isavail} onChange={handleChange} className="h-5 w-5 border-line bg-mist text-ink" />
          </label>
        </div>
        <div>
          <label htmlFor="product-images" className="mb-2 block text-sm font-medium text-ink">Images (5 maximum, JPG, PNG or WebP, 5 MB each)</label>
          <input id="product-images" type="file" multiple accept="image/jpeg,image/png,image/webp" onChange={handleFiles} className="w-full border border-line bg-white px-4 py-3 text-sm text-muted" />
          {previews.length > 0 ? (
            <div className="mt-3 flex flex-wrap gap-3">
              {previews.map((preview) => <img key={preview} src={preview} alt="" className="h-20 w-20 border border-line object-cover" />)}
            </div>
          ) : null}
        </div>
        <button type="submit" disabled={loading} className="inline-flex items-center bg-ink px-5 py-3 text-sm font-semibold text-white transition hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-70">
          {loading ? <LoadingSpinner label="Creating product..." /> : 'Create product'}
        </button>
      </form>
    </div>
    </AdminTranslate>
  );
}

export default CreateProductPage;
