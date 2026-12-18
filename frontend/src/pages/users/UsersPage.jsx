import { useEffect, useMemo, useState } from 'react';
import AlertMessage from '../../components/AlertMessage';
import ConfirmModal from '../../components/ConfirmModal';
import EmptyState from '../../components/EmptyState';
import LoadingSpinner from '../../components/LoadingSpinner';
import { deleteUser, getUsers } from '../../services/userService';
import AdminTranslate from '../../components/AdminTranslate';
import { useI18n } from '../../context/I18nContext';

function UsersPage({ onSwitchView, onViewUser, onEditUser, onCreateUser }) {
  const { lang, ta } = useI18n();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [search, setSearch] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const response = await getUsers();
      setUsers(Array.isArray(response?.data) ? response.data : []);
      setError('');
    } catch (err) {
      setError(err.message || 'Unable to load users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const filteredUsers = useMemo(() => {
    const query = search.toLowerCase();
    return users.filter((user) => {
      const haystack = `${user.name || ''} ${user.email || ''}`.toLowerCase();
      return haystack.includes(query);
    });
  }, [search, users]);

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      await deleteUser(deleteTarget._id);
      setSuccess(`Deleted ${deleteTarget.name}`);
      setDeleteTarget(null);
      await loadUsers();
    } catch (err) {
      setError(err.message || 'Unable to delete user');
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
          <h2 className="heading text-3xl">{ta('User management')}</h2>
        </div>
        <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onSwitchView('users-list')}
              className="bg-ink px-4 py-2 text-sm font-semibold text-white transition hover:opacity-85"
            >
              All users
            </button>
            <button
              type="button"
              onClick={onCreateUser}
              className="border border-line px-4 py-2 text-sm font-semibold text-muted transition hover:bg-mist"
            >
              Create user
            </button>
        </div>
      </div>

      {success ? <AlertMessage type="success" title="Success" message={success} /> : null}
      {error ? <AlertMessage type="error" title="Error" message={error} /> : null}

      <div className="space-y-4 border border-[#e5eee9] bg-white p-5 shadow-[0_8px_24px_rgba(36,103,83,0.05)] sm:p-6">
        <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by name or email"
            className="w-full border border-line bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-ink md:max-w-sm"
          />
          <p className="text-sm text-muted">{filteredUsers.length} users</p>
        </div>

        {loading ? (
          <LoadingSpinner label="Loading users..." />
        ) : filteredUsers.length === 0 ? (
          <EmptyState title="No users found" message="Create a new user or adjust your search." actionLabel="Create user" onAction={onCreateUser} />
        ) : (
          <div className="overflow-x-auto border border-[#e5eee9] bg-white">
            <table className="min-w-full divide-y divide-line text-sm">
              <thead>
                <tr className="bg-[#edf7f1] text-left text-brand-strong">
                  <th className="px-3 py-3 font-medium">Name</th>
                  <th className="px-3 py-3 font-medium">Email</th>
                  <th className="px-3 py-3 font-medium">Age</th>
                  <th className="px-3 py-3 font-medium">Role</th>
                  <th className="px-3 py-3 font-medium">Created</th>
                  <th className="px-3 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filteredUsers.map((user) => (
                  <tr key={user._id} className="text-muted transition-colors hover:bg-[#f6fbf8]">
                    <td className="px-3 py-3 font-medium text-ink">{user.name}</td>
                    <td className="px-3 py-3">{user.email}</td>
                    <td className="px-3 py-3">{user.age ?? '—'}</td>
                    <td className="px-3 py-3">{user.role || (user.isAdmin ? 'admin' : 'client')}</td>
                    <td className="px-3 py-3">{user.createdAt ? new Date(user.createdAt).toLocaleDateString(lang) : '—'}</td>
                    <td className="px-3 py-3">
                      <div className="flex flex-wrap gap-2">
                        <button type="button" onClick={() => onViewUser(user._id)} className="border border-line px-3 py-1.5 text-xs font-semibold text-muted transition hover:bg-mist">View</button>
                        <button type="button" onClick={() => onEditUser(user)} className="border border-ink px-3 py-1.5 text-xs font-semibold text-muted transition hover:bg-mist">Edit</button>
                        <button type="button" onClick={() => setDeleteTarget(user)} className="border border-accent px-3 py-1.5 text-xs font-semibold text-accent transition hover:bg-mist">Delete</button>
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
        title="Delete user"
        message={`Are you sure you want to delete ${deleteTarget?.name || 'this user'}?`}
        confirmText="Delete"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
        loading={deleting}
      />
    </div>
    </AdminTranslate>
  );
}

export default UsersPage;
