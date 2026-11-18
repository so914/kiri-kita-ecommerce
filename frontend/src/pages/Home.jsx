import { useEffect, useState } from 'react';
import AlertMessage from '../components/AlertMessage';
import StatsDashboard from '../components/dashboard/StatsDashboard';
import { getOrders } from '../services/orderService';
import { getProducts } from '../services/productService';
import { getUsers } from '../services/userService';
import AdminTranslate from '../components/AdminTranslate';

function Home({ onNavigate }) {
  const [totals, setTotals] = useState({ users: 0, products: 0, orders: 0 });
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadTotals() {
      try {
        const [usersResponse, productsResponse, ordersResponse] = await Promise.all([
          getUsers(),
          getProducts(),
          getOrders(),
        ]);

        setTotals({
          users: Array.isArray(usersResponse?.data) ? usersResponse.data.length : 0,
          products: Array.isArray(productsResponse?.data) ? productsResponse.data.length : 0,
          orders: Array.isArray(ordersResponse?.data) ? ordersResponse.data.length : 0,
        });
      } catch (err) {
        setError(err.message || 'Could not load dashboard data');
      }
    }

    loadTotals();
  }, []);

  return (
    <AdminTranslate>
    <div className="space-y-6">
      {error ? <AlertMessage type="error" title="Connection issue" message={error} /> : null}
      <StatsDashboard totals={totals} onNavigate={onNavigate} />
    </div>
    </AdminTranslate>
  );
}

export default Home;
