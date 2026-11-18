import { useEffect, useMemo, useState } from 'react';
import AlertMessage from '../../components/AlertMessage';
import LoadingSpinner from '../../components/LoadingSpinner';
import { createOrder } from '../../services/orderService';
import { getProducts } from '../../services/productService';
import { getUsers } from '../../services/userService';
import AdminTranslate from '../../components/AdminTranslate';
import { useI18n } from '../../context/I18nContext';

const initialItem = { product: '', quantity: 1, price: '' };
const initialShipping = { address: '', city: '', state: '', pincode: '' };
const initialState = {
  user: '',
  products: [initialItem],
  totalAmount: '',
  status: 'pending',
  shippingAddress: initialShipping,
  paymentMethod: 'COD',
  paymentStatus: 'pending',
};

function CreateOrderPage({ onBack, onCreated }) {
  const { formatPrice } = useI18n();
  const [users, setUsers] = useState([]);
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(initialState);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    async function loadReferenceData() {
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
  }, []);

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

  const validate = () => {
    if (!form.user) throw new Error('Please select a user');
    if (!form.products.length) throw new Error('Add at least one product');
    if (form.products.some((item) => !item.product)) throw new Error('Each order item must select a product');
    if (form.products.some((item) => Number(item.quantity) < 1)) throw new Error('Quantity must be at least 1');
    if (!form.shippingAddress.address.trim()) throw new Error('Shipping address is required');
    if (!form.shippingAddress.city.trim()) throw new Error('Shipping city is required');
    if (!form.shippingAddress.state.trim()) throw new Error('Shipping state is required');
    if (!form.shippingAddress.pincode.trim()) throw new Error('Shipping pincode is required');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSuccess('');
    try {
      validate();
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
      const response = await createOrder(payload);
      setSuccess(`Order created successfully with id ${response?.data?._id || 'unknown'}`);
      setForm(initialState);
      if (onCreated) onCreated(response?.data);
    } catch (err) {
      setError(err.message || 'Unable to create order');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading users and products..." />;
  }

  return (
    <AdminTranslate>
    <div className="bg-mist p-6 sm:p-8">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.35em] text-muted">Orders</p>
          <h2 className="mt-2 text-2xl font-semibold text-ink">Create order</h2>
        </div>
        {onBack ? <button type="button" onClick={onBack} className="border border-line px-4 py-2 text-sm font-semibold text-muted transition hover:bg-mist">Back</button> : null}
      </div>

      {success ? <AlertMessage type="success" title="Success" message={success} /> : null}
      {error ? <AlertMessage type="error" title="Validation error" message={error} /> : null}

      <form onSubmit={handleSubmit} className="mt-6 space-y-6">
        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label htmlFor="order-user" className="mb-2 block text-sm font-medium text-ink">Customer</label>
            <select id="order-user" name="user" value={form.user} onChange={handleFieldChange} className="w-full border border-line bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-ink">
              <option value="">Select a user</option>
              {users.map((user) => <option key={user._id} value={user._id}>{user.name} ({user.email})</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="order-status" className="mb-2 block text-sm font-medium text-ink">Order status</label>
            <select id="order-status" name="status" value={form.status} onChange={handleFieldChange} className="w-full border border-line bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-ink">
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
                  <label htmlFor={`product-${index}`} className="mb-2 block text-sm font-medium text-ink">Product</label>
                  <select id={`product-${index}`} name="product" value={item.product} onChange={(event) => handleItemChange(index, event)} className="w-full border border-line bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-ink">
                    <option value="">Select a product</option>
                    {products.map((product) => <option key={product._id} value={product._id}>{product.name} • {formatPrice(product.price)} • stock {product.stock}</option>)}
                  </select>
                </div>
                <div>
                  <label htmlFor={`quantity-${index}`} className="mb-2 block text-sm font-medium text-ink">Quantity</label>
                  <input id={`quantity-${index}`} name="quantity" type="number" min="1" value={item.quantity} onChange={(event) => handleItemChange(index, event)} className="w-full border border-line bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-ink" />
                </div>
                <div>
                  <label htmlFor={`price-${index}`} className="mb-2 block text-sm font-medium text-ink">Price (XAF)</label>
                  <input id={`price-${index}`} name="price" type="number" min="0" step="1" value={item.price} onChange={(event) => handleItemChange(index, event)} className="w-full border border-line bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-ink" placeholder={products.find((prod) => prod._id === item.product)?.price ?? '0'} />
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
              <label htmlFor="shipping-address" className="mb-2 block text-sm font-medium text-ink">Address</label>
              <input id="shipping-address" name="address" value={form.shippingAddress.address} onChange={handleShippingChange} className="w-full border border-line bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-ink" placeholder="123 Main Street" />
            </div>
            <div>
              <label htmlFor="shipping-city" className="mb-2 block text-sm font-medium text-ink">City</label>
              <input id="shipping-city" name="city" value={form.shippingAddress.city} onChange={handleShippingChange} className="w-full border border-line bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-ink" placeholder="Vijayawada" />
            </div>
            <div>
              <label htmlFor="shipping-state" className="mb-2 block text-sm font-medium text-ink">State</label>
              <input id="shipping-state" name="state" value={form.shippingAddress.state} onChange={handleShippingChange} className="w-full border border-line bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-ink" placeholder="Andhra Pradesh" />
            </div>
            <div>
              <label htmlFor="shipping-pincode" className="mb-2 block text-sm font-medium text-ink">Pincode</label>
              <input id="shipping-pincode" name="pincode" value={form.shippingAddress.pincode} onChange={handleShippingChange} className="w-full border border-line bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-ink" placeholder="520010" />
            </div>
            <div>
              <label htmlFor="payment-method" className="mb-2 block text-sm font-medium text-ink">Payment method</label>
              <select id="payment-method" name="paymentMethod" value={form.paymentMethod} onChange={handleFieldChange} className="w-full border border-line bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-ink">
                <option value="COD">COD</option>
                <option value="UPI">UPI</option>
                <option value="Card">Card</option>
                <option value="MobileMoney">MobileMoney</option>
                <option value="Konbini">Konbini</option>
                <option value="BankTransfer">BankTransfer</option>
                <option value="StripeTest">StripeTest</option>
                <option value="MTNMoMo">MTNMoMo</option>
              </select>
            </div>
            <div>
              <label htmlFor="payment-status" className="mb-2 block text-sm font-medium text-ink">Payment status</label>
              <select id="payment-status" name="paymentStatus" value={form.paymentStatus} onChange={handleFieldChange} className="w-full border border-line bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-ink">
                <option value="pending">pending</option>
                <option value="paid">paid</option>
                <option value="failed">failed</option>
              </select>
            </div>
          </div>
        </div>

        <button type="submit" disabled={submitting} className="inline-flex items-center bg-ink px-5 py-3 text-sm font-semibold text-white transition hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-70">
          {submitting ? <LoadingSpinner label="Creating order..." /> : 'Create order'}
        </button>
      </form>
    </div>
    </AdminTranslate>
  );
}

export default CreateOrderPage;
