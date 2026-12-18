import { useEffect, useState } from 'react';
import AlertMessage from '../../components/AlertMessage';
import LoadingSpinner from '../../components/LoadingSpinner';
import { getUserById } from '../../services/userService';
import AdminTranslate from '../../components/AdminTranslate';
import { useI18n } from '../../context/I18nContext';

function UserDetails({ userId, onBack }) {
  const { lang } = useI18n();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadUser() {
      try {
        setLoading(true);
        const response = await getUserById(userId);
        setUser(response?.data || null);
      } catch (err) {
        setError(err.message || 'Unable to load user');
      } finally {
        setLoading(false);
      }
    }

    if (userId) {
      loadUser();
    }
  }, [userId]);

  return (
    <AdminTranslate>
    <div className="bg-mist p-6 sm:p-8">
      <div className="mb-8 flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.35em] text-muted">Users</p>
          <h2 className="mt-2 text-2xl font-semibold text-ink">User details</h2>
        </div>
        <button type="button" onClick={onBack} className="border border-line px-4 py-2 text-sm font-semibold text-muted transition hover:bg-mist">Back</button>
      </div>

      {error ? <AlertMessage type="error" title="Error" message={error} /> : null}

      {loading ? (
        <LoadingSpinner label="Loading user details..." />
      ) : user ? (
        <div className="space-y-4 border border-line bg-mist p-6 text-sm text-muted">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <p className="text-muted">Name</p>
              <p className="mt-1 font-semibold text-ink">{user.name}</p>
            </div>
            <div>
              <p className="text-muted">Email</p>
              <p className="mt-1 font-semibold text-ink">{user.email}</p>
            </div>
            <div>
              <p className="text-muted">Age</p>
              <p className="mt-1 font-semibold text-ink">{user.age ?? '—'}</p>
            </div>
            <div>
              <p className="text-muted">Role</p>
              <p className="mt-1 font-semibold text-ink">{user.role || (user.isAdmin ? 'admin' : 'client')}</p>
            </div>
            <div>
              <p className="text-muted">Created</p>
              <p className="mt-1 font-semibold text-ink">{user.createdAt ? new Date(user.createdAt).toLocaleString(lang) : '—'}</p>
            </div>
          </div>
        </div>
      ) : null}
    </div>
    </AdminTranslate>
  );
}

export default UserDetails;
