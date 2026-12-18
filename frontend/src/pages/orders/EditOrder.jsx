import { useEffect, useMemo, useState } from 'react';
import AlertMessage from '../../components/AlertMessage';
import LoadingSpinner from '../../components/LoadingSpinner';
import { updateOrder } from '../../services/orderService';
import { getProducts } from '../../services/productService';
import { getUsers } from '../../services/userService';
import AdminTranslate from '../../components/AdminTranslate';
import { useI18n } from '../../context/I18nContext';
import { useAuth } from '../../context/AuthContext';

const initialItem = { product: '', quantity: 1, price: '' };
const initialShipping = { address: '', city: '', state: '', pincode: '' };

function EditOrder({ order, onCancel, onUpdated }) {
  const { user } = useAuth();
  const isAgent = user?.role === 'agent';
  const { formatPrice } = useI18n();
  const [users, setUsers] = useState([]);
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState({
    user: '',
    products: [initialItem],
    totalAmount: '',
    status: 'pending',
    shippingAddress: initialShipping,
    paymentMethod: 'COD',
    paymentStatus: 'pending',
  });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    async function loadReferenceData() {
      if (isAgent) {
        setLoading(false);
        return;
      }
      try {
        setLoading(true);
        const [usersResponse, productsResponse] = await Promise.all([getUsers(), getProducts()]);
        setUsers(Array.isArray(usersResponse?.data) ? usersResponse.data : []);
        setProducts(Array.isArray(productsResponse?.data) ? productsResponse.data : []);
      } catch (err) {
        setError(err.message || 'Unable to load users and products');
      } finally {
        setLoading(false);
      }
    }

    loadReferenceData();
  }, [isAgent]);

  useEffect(() => {
    if (order) {
      setForm({
        user: order.user?._id || order.user || '',
        products: (order.products || []).map((item) => ({
          product: item.product?._id || item.product || '',
          quantity: item.quantity || 1,
          price: item.price ?? '',
        })),
        totalAmount: order.totalAmount ?? '',
        status: order.status || 'pending',
        shippingAddress: {
          address: order.shippingAddress?.address || '',
          city: order.shippingAddress?.city || '',
          state: order.shippingAddress?.state || '',
          pincode: order.shippingAddress?.pincode || '',
        },
        paymentMethod: order.paymentMethod || 'COD',
        paymentStatus: order.paymentStatus || 'pending',
      });
    }
  }, [order]);

  const calculatedTotal = useMemo(() => {
    return form.products.reduce((sum, item) => {
      const selectedProduct = products.find((product) => product._id === item.product);
      const price = item.price !== '' ? Number(item.price) : selectedProduct?.price ?? 0;
      const quantity = Number(item.quantity || 1);
      return sum + price * quantity;
    }, 0);
  }, [form.products, products]);

  useEffect(() => {
    setForm((current) => ({ ...current, totalAmount: String(calculatedTotal) }));
  }, [calculatedTotal]);

  const handleFieldChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleShippingChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, shippingAddress: { ...current.shippingAddress, [name]: value } }));
  };

  const handleItemChange = (index, event) => {
    const { name, value } = event.target;
    setForm((current) => ({
      ...current,
      products: current.products.map((item, itemIndex) => (itemIndex === index ? { ...item, [name]: value } : item)),
    }));
  };

  const addItem = () => setForm((current) => ({ ...current, products: [...current.products, { ...initialItem }] }));
  const removeItem = (index) => setForm((current) => ({ ...current, products: current.products.filter((_, itemIndex) => itemIndex !== index) }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSuccess('');
    try {
      if (isAgent) {
        setSubmitting(true);
        const response = await updateOrder(order._id, { status: form.status });
        setSuccess('Order status updated successfully');
        if (onUpdated) onUpdated(response?.data);
        return;
      }
      if (!form.user) throw new Error('Please select a user');
      if (!form.products.length) throw new Error('Add at least one product');
      setSubmitting(true);
      const payload = {
        user: form.user,
        products: form.products.map((item) => ({
          product: item.product,
          quantity: Number(item.quantity),
          price: item.price !== '' ? Number(item.price) : (products.find((product) => product._id === item.product)?.price ?? 0),
        })),
        totalAmount: Number(calculatedTotal),
        status: form.status,
        shippingAddress: {
          address: form.shippingAddress.address.trim(),
          city: form.shippingAddress.city.trim(),
          state: form.shippingAddress.state.trim(),
          pincode: form.shippingAddress.pincode.trim(),
        },
        paymentMethod: form.paymentMethod,
        paymentStatus: form.paymentStatus,
      };
      const response = await updateOrder(order._id, payload);
      setSuccess('Order updated successfully');
      if (onUpdated) onUpdated(response?.data);
    } catch (err) {
      setError(err.message || 'Unable to update order');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading order form..." />;

  if (isAgent) {
    const nextStatuses = {
      pending: ['confirmed', 'cancelled'],
      confirmed: ['shipped', 'cancelled'],
      shipped: ['delivered'],
      delivered: [],
      cancelled: [],
    }[order?.status] || [];
    return (
      <AdminTranslate>
        <div className="bg-mist p-6 sm:p-8">
          <div className="mb-8 flex items-center justify-between">
            <div><p className="text-sm font-semibold uppercase tracking-[0.35em] text-muted">Orders</p><h2 className="mt-2 text-2xl font-semibold text-ink">Update fulfillment status</h2></div>
            <button type="button" onClick={onCancel} className="border border-line px-4 py-2 text-sm font-semibold text-muted">Cancel</button>
          </div>
          {error ? <AlertMessage type="error" title="Update failed" message={error} /> : null}
          <form onSubmit={handleSubmit} className="max-w-lg space-y-5">
            <p className="text-sm text-muted">Order {order?._id?.slice(-6)} · current status: {order?.status}</p>
            <label className="block text-sm font-medium text-ink">Next status
              <select value={form.status} onChange={(event) => setForm((current) => ({ ...current, status: event.target.value }))} className="mt-2 w-full border border-line bg-white px-4 py-3">
                <option value={order?.status}>Keep current status</option>
                {nextStatuses.map((status) => <option key={status} value={status}>{status}</option>)}
              </select>
            </label>
            <button type="submit" disabled={submitting || form.status === order?.status} className="bg-ink px-5 py-3 text-sm font-semibold text-white disabled:opacity-50">{submitting ? 'Saving...' : 'Save status'}</button>
          </form>
        </div>
      </AdminTranslate>
    );
  }

  return (
    <AdminTranslate>
    <div className="bg-mist p-6 sm:p-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.35em] text-muted">Orders</p>
          <h2 className="mt-2 text-2xl font-semibold text-ink">Edit order</h2>
        </div>
        <button type="button" onClick={onCancel} className="border border-line px-4 py-2 text-sm font-semibold text-muted transition hover:bg-mist">Cancel</button>
      </div>

      {success ? <AlertMessage type="success" title="Success" message={success} /> : null}
      {error ? <AlertMessage type="error" title="Validation error" message={error} /> : null}

      <form onSubmit={handleSubmit} className="mt-6 space-y-6">
        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label htmlFor="edit-order-user" className="mb-2 block text-sm font-medium text-ink">Customer</label>
            <select id="edit-order-user" name="user" value={form.user} onChange={handleFieldChange} className="w-full border border-line bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-ink">
              <option value="">Select a user</option>
              {users.map((user) => <option key={user._id} value={user._id}>{user.name} ({user.email})</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="edit-order-status" className="mb-2 block text-sm font-medium text-ink">Order status</label>
            <select id="edit-order-status" name="status" value={form.status} onChange={handleFieldChange} className="w-full border border-line bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-ink">
              <option value="pending">pending</option>
              <option value="confirmed">confirmed</option>
              <option value="shipped">shipped</option>
              <option value="delivered">delivered</option>
              <option value="cancelled">cancelled</option>
            </select>
          </div>
        </div>

        <div className="border border-line bg-mist p-4">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-ink">Order items</h3>
            <button type="button" onClick={addItem} className="border border-ink px-3 py-2 text-sm font-medium text-muted transition hover:bg-mist">+ Add item</button>
          </div>
          <div className="space-y-4">
            {form.products.map((item, index) => (
              <div key={`${item.product || 'new'}-${index}`} className="grid gap-4 bg-mist p-4 md:grid-cols-[2fr_1fr_1fr_auto]">
                <div>
                  <label htmlFor={`edit-product-${index}`} className="mb-2 block text-sm font-medium text-ink">Product</label>
                  <select id={`edit-product-${index}`} name="product" value={item.product} onChange={(event) => handleItemChange(index, event)} className="w-full border border-line bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-ink">
                    <option value="">Select a product</option>
                    {products.map((product) => <option key={product._id} value={product._id}>{product.name} • {formatPrice(product.price)} • stock {product.stock}</option>)}
                  </select>
                </div>
                <div>
                  <label htmlFor={`edit-quantity-${index}`} className="mb-2 block text-sm font-medium text-ink">Quantity</label>
                  <input id={`edit-quantity-${index}`} name="quantity" type="number" min="1" value={item.quantity} onChange={(event) => handleItemChange(index, event)} className="w-full border border-line bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-ink" />
                </div>
                <div>
                  <label htmlFor={`edit-price-${index}`} className="mb-2 block text-sm font-medium text-ink">Price (XAF)</label>
                  <input id={`edit-price-${index}`} name="price" type="number" min="0" step="1" value={item.price} onChange={(event) => handleItemChange(index, event)} className="w-full border border-line bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-ink" placeholder={products.find((prod) => prod._id === item.product)?.price ?? '0'} />
                </div>
                <div className="flex items-end">
                  <button type="button" onClick={() => removeItem(index)} className="border border-accent px-3 py-2 text-sm font-medium text-accent transition hover:bg-mist">Remove</button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="border border-line bg-mist p-4">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-ink">Shipping details</h3>
            <div className="bg-mist px-3 py-1 text-sm text-muted">Total: {formatPrice(calculatedTotal)}</div>
          </div>
          <div className="grid gap-5 md:grid-cols-2">
            <div className="md:col-span-2">
              <label htmlFor="edit-shipping-address" className="mb-2 block text-sm font-medium text-ink">Address</label>
              <input id="edit-shipping-address" name="address" value={form.shippingAddress.address} onChange={handleShippingChange} className="w-full border border-line bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-ink" />
            </div>
            <div>
              <label htmlFor="edit-shipping-city" className="mb-2 block text-sm font-medium text-ink">City</label>
              <input id="edit-shipping-city" name="city" value={form.shippingAddress.city} onChange={handleShippingChange} className="w-full border border-line bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-ink" />
            </div>
            <div>
              <label htmlFor="edit-shipping-state" className="mb-2 block text-sm font-medium text-ink">State</label>
              <input id="edit-shipping-state" name="state" value={form.shippingAddress.state} onChange={handleShippingChange} className="w-full border border-line bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-ink" />
            </div>
            <div>
              <label htmlFor="edit-shipping-pincode" className="mb-2 block text-sm font-medium text-ink">Pincode</label>
              <input id="edit-shipping-pincode" name="pincode" value={form.shippingAddress.pincode} onChange={handleShippingChange} className="w-full border border-line bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-ink" />
            </div>
            <div>
              <label htmlFor="edit-payment-method" className="mb-2 block text-sm font-medium text-ink">Payment method</label>
              <select id="edit-payment-method" name="paymentMethod" value={form.paymentMethod} onChange={handleFieldChange} className="w-full border border-line bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-ink">
                <option value="COD">COD</option>
                <option value="Simulated">Simulated</option>
              </select>
            </div>
            <div>
              <label htmlFor="edit-payment-status" className="mb-2 block text-sm font-medium text-ink">Payment status</label>
              <select id="edit-payment-status" name="paymentStatus" value={form.paymentStatus} onChange={handleFieldChange} className="w-full border border-line bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-ink">
                <option value="pending">pending</option>
                <option value="paid">paid</option>
                <option value="failed">failed</option>
              </select>
            </div>
          </div>
        </div>

        <button type="submit" disabled={submitting} className="inline-flex items-center bg-ink px-5 py-3 text-sm font-semibold text-white transition hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-70">
          {submitting ? <LoadingSpinner label="Updating order..." /> : 'Save changes'}
        </button>
      </form>
    </div>
    </AdminTranslate>
  );
}

export default EditOrder;
