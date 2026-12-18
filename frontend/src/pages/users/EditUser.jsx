import { useEffect, useState } from 'react';
import AlertMessage from '../../components/AlertMessage';
import LoadingSpinner from '../../components/LoadingSpinner';
import { updateUser } from '../../services/userService';
import AdminTranslate from '../../components/AdminTranslate';

function EditUser({ user, onCancel, onUpdated }) {
  const [form, setForm] = useState({ name: '', email: '', age: '', role: 'client' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || '',
        email: user.email || '',
        age: user.age ?? '',
        role: user.role || (user.isAdmin ? 'admin' : 'client'),
      });
    }
  }, [user]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSuccess('');
    try {
      if (!form.name.trim()) throw new Error('Name is required');
      if (!form.email.trim()) throw new Error('Email is required');
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailPattern.test(form.email)) throw new Error('Please enter a valid email address');
      if (form.age !== '') {
        const age = Number(form.age);
        if (!Number.isInteger(age) || age < 1) throw new Error('Age must be a positive whole number');
      }
      setLoading(true);
      const payload = {
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        ...(form.age !== '' ? { age: Number(form.age) } : {}),
        role: form.role,
      };
      const response = await updateUser(user._id, payload);
      setSuccess('User updated successfully');
      if (onUpdated) onUpdated(response?.data);
    } catch (err) {
      setError(err.message || 'Unable to update user');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AdminTranslate>
    <div className="bg-mist p-6 sm:p-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.35em] text-muted">Users</p>
          <h2 className="mt-2 text-2xl font-semibold text-ink">Edit user</h2>
        </div>
        <button type="button" onClick={onCancel} className="border border-line px-4 py-2 text-sm font-semibold text-muted transition hover:bg-mist">Cancel</button>
      </div>

      {success ? <AlertMessage type="success" title="Success" message={success} /> : null}
      {error ? <AlertMessage type="error" title="Validation error" message={error} /> : null}

      <form onSubmit={handleSubmit} className="mt-6 space-y-5">
        <div>
          <label htmlFor="edit-user-name" className="mb-2 block text-sm font-medium text-ink">Full name</label>
          <input id="edit-user-name" name="name" value={form.name} onChange={handleChange} className="w-full border border-line bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-ink" />
        </div>
        <div>
          <label htmlFor="edit-user-email" className="mb-2 block text-sm font-medium text-ink">Email address</label>
          <input id="edit-user-email" name="email" type="email" value={form.email} onChange={handleChange} className="w-full border border-line bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-ink" />
        </div>
        <div>
          <label htmlFor="edit-user-age" className="mb-2 block text-sm font-medium text-ink">Age</label>
          <input id="edit-user-age" name="age" type="number" min="1" value={form.age} onChange={handleChange} className="w-full border border-line bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-ink" />
        </div>
        <div>
          <label htmlFor="edit-user-role" className="mb-2 block text-sm font-medium text-ink">Role</label>
          <select id="edit-user-role" name="role" value={form.role} onChange={handleChange} className="w-full border border-line bg-white px-4 py-3 text-sm text-ink">
            <option value="client">Client</option><option value="agent">Agent</option><option value="admin">Admin</option>
          </select>
        </div>
        <button type="submit" disabled={loading} className="inline-flex items-center bg-ink px-5 py-3 text-sm font-semibold text-white transition hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-70">
          {loading ? <LoadingSpinner label="Updating user..." /> : 'Save changes'}
        </button>
      </form>
    </div>
    </AdminTranslate>
  );
}

export default EditUser;
