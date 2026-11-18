import { useEffect, useMemo, useState } from 'react';
import AlertMessage from '../../components/AlertMessage';
import ConfirmModal from '../../components/ConfirmModal';
import EmptyState from '../../components/EmptyState';
import LoadingSpinner from '../../components/LoadingSpinner';
import { deleteOrder, getOrders } from '../../services/orderService';
import AdminTranslate from '../../components/AdminTranslate';
import { useI18n } from '../../context/I18nContext';

function OrdersPage({ onSwitchView, onViewOrder, onEditOrder, onCreateOrder }) {
  const { formatPrice } = useI18n();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [paymentStatus, setPaymentStatus] = useState('all');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadOrders = async () => {
    try {
      setLoading(true);
      const response = await getOrders();
      setOrders(Array.isArray(response?.data) ? response.data : []);
      setError('');
    } catch (err) {
      setError(err.message || 'Unable to load orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const filteredOrders = useMemo(() => {
    const query = search.toLowerCase();
    return orders.filter((order) => {
      const customerName = order?.user?.name || '';
      const matchesQuery = `${order._id || ''} ${customerName}`.toLowerCase().includes(query);
      const matchesStatus = status === 'all' || order.status === status;
      const matchesPayment = paymentStatus === 'all' || order.paymentStatus === paymentStatus;
      return matchesQuery && matchesStatus && matchesPayment;
    });
  }, [orders, paymentStatus, search, status]);

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      await deleteOrder(deleteTarget._id);
      setSuccess(`Deleted order ${deleteTarget._id.slice(-6)}`);
      setDeleteTarget(null);
      await loadOrders();
    } catch (err) {
      setError(err.message || 'Unable to delete order');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AdminTranslate>
    <div className="space-y-6">
      <div className="bg-mist p-6 sm:p-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.35em] text-muted">Orders</p>
            <h2 className="mt-2 text-2xl font-semibold text-ink">Order management</h2>
          </div>
          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={() => onSwitchView('orders-list')} className="bg-ink px-4 py-2 text-sm font-semibold text-white transition hover:opacity-85">All orders</button>
            <button type="button" onClick={onCreateOrder} className="border border-line px-4 py-2 text-sm font-semibold text-muted transition hover:bg-mist">Create order</button>
          </div>
        </div>
      </div>

      {success ? <AlertMessage type="success" title="Success" message={success} /> : null}
      {error ? <AlertMessage type="error" title="Error" message={error} /> : null}

      <div className="bg-mist p-6">
        <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search by order ID or customer" className="w-full border border-line bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-ink lg:max-w-sm" />
          <div className="flex flex-wrap gap-3">
            <select value={status} onChange={(event) => setStatus(event.target.value)} className="border border-line bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-ink">
              <option value="all">All statuses</option>
              <option value="pending">pending</option>
              <option value="confirmed">confirmed</option>
              <option value="shipped">shipped</option>
              <option value="delivered">delivered</option>
              <option value="cancelled">cancelled</option>
            </select>
            <select value={paymentStatus} onChange={(event) => setPaymentStatus(event.target.value)} className="border border-line bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-ink">
              <option value="all">All payments</option>
              <option value="pending">pending</option>
              <option value="paid">paid</option>
              <option value="failed">failed</option>
            </select>
          </div>
        </div>

        {loading ? (
          <LoadingSpinner label="Loading orders..." />
        ) : filteredOrders.length === 0 ? (
          <EmptyState title="No orders found" message="Create a new order or adjust your filters." actionLabel="Create order" onAction={onCreateOrder} />
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-line text-sm">
              <thead>
                <tr className="text-left text-muted">
                  <th className="px-3 py-3 font-medium">Order ID</th>
                  <th className="px-3 py-3 font-medium">Customer</th>
                  <th className="px-3 py-3 font-medium">Items</th>
                  <th className="px-3 py-3 font-medium">Total</th>
                  <th className="px-3 py-3 font-medium">Status</th>
                  <th className="px-3 py-3 font-medium">Payment</th>
                  <th className="px-3 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filteredOrders.map((order) => (
                  <tr key={order._id} className="text-muted">
                    <td className="px-3 py-3 font-medium text-ink">{order._id?.slice(-6)}</td>
                    <td className="px-3 py-3">{order.user?.name || order.user || '—'}</td>
                    <td className="px-3 py-3">{order.products?.length || 0}</td>
                    <td className="px-3 py-3">{formatPrice(order.totalAmount, order.currency || 'JPY')}</td>
                    <td className="px-3 py-3">{order.status}</td>
                    <td className="px-3 py-3">{order.paymentStatus}</td>
                    <td className="px-3 py-3">
                      <div className="flex flex-wrap gap-2">
                        <button type="button" onClick={() => onViewOrder(order._id)} className="border border-line px-3 py-1.5 text-xs font-semibold text-muted transition hover:bg-mist">View</button>
                        <button type="button" onClick={() => onEditOrder(order)} className="border border-ink px-3 py-1.5 text-xs font-semibold text-muted transition hover:bg-mist">Edit</button>
                        <button type="button" onClick={() => setDeleteTarget(order)} className="border border-accent px-3 py-1.5 text-xs font-semibold text-accent transition hover:bg-mist">Delete</button>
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
        title="Delete order"
        message={`Are you sure you want to delete order ${deleteTarget?._id?.slice(-6) || ''}?`}
        confirmText="Delete"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
        loading={deleting}
      />
    </div>
    </AdminTranslate>
  );
}

export default OrdersPage;
