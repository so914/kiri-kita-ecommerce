import { useState } from 'react';
import AlertMessage from '../../components/AlertMessage';
import LoadingSpinner from '../../components/LoadingSpinner';
import { createUser } from '../../services/userService';
import AdminTranslate from '../../components/AdminTranslate';

const initialState = {
  name: '',
  email: '',
  age: '',
  role: 'client',
};

function CreateUserPage({ onBack, onCreated }) {
  const [form, setForm] = useState(initialState);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const validate = () => {
    if (!form.name.trim()) throw new Error('Name is required');
    if (!form.email.trim()) throw new Error('Email is required');
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(form.email)) throw new Error('Please enter a valid email address');
    if (form.age !== '') {
      const age = Number(form.age);
      if (!Number.isInteger(age) || age < 1) throw new Error('Age must be a positive whole number');
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSuccess('');
    try {
      validate();
      setLoading(true);
      const payload = {
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        role: form.role,
        ...(form.age !== '' ? { age: Number(form.age) } : {}),
      };
      const response = await createUser(payload);
      setSuccess(`User created successfully with id ${response?.data?._id || 'unknown'}`);
      setForm(initialState);
      if (onCreated) onCreated(response?.data);
    } catch (err) {
      setError(err.message || 'Unable to create user');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AdminTranslate>
    <div className="bg-mist p-6 sm:p-8">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.35em] text-muted">Users</p>
          <h2 className="mt-2 text-2xl font-semibold text-ink">Create user</h2>
        </div>
        {onBack ? (
          <button type="button" onClick={onBack} className="border border-line px-4 py-2 text-sm font-semibold text-muted transition hover:bg-mist">Back</button>
        ) : null}
      </div>

      {success ? <AlertMessage type="success" title="Success" message={success} /> : null}
      {error ? <AlertMessage type="error" title="Validation error" message={error} /> : null}

      <form onSubmit={handleSubmit} className="mt-6 space-y-5">
        <div>
          <label htmlFor="user-name" className="mb-2 block text-sm font-medium text-ink">Full name</label>
          <input id="user-name" name="name" value={form.name} onChange={handleChange} className="w-full border border-line bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-ink" placeholder="jaswanth" />
        </div>
        <div>
          <label htmlFor="user-email" className="mb-2 block text-sm font-medium text-ink">Email address</label>
          <input id="user-email" name="email" type="email" value={form.email} onChange={handleChange} className="w-full border border-line bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-ink" placeholder="jaswanthbadipati@gmail.com" />
        </div>
        <div>
          <label htmlFor="user-age" className="mb-2 block text-sm font-medium text-ink">Age</label>
          <input id="user-age" name="age" type="number" min="1" value={form.age} onChange={handleChange} className="w-full border border-line bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-ink" placeholder="25" />
        </div>
        <div>
          <label htmlFor="user-role" className="mb-2 block text-sm font-medium text-ink">Role</label>
          <select id="user-role" name="role" value={form.role} onChange={handleChange} className="w-full border border-line bg-white px-4 py-3 text-sm text-ink">
            <option value="client">Client</option><option value="agent">Agent</option><option value="admin">Admin</option>
          </select>
        </div>
        <button type="submit" disabled={loading} className="inline-flex items-center bg-ink px-5 py-3 text-sm font-semibold text-white transition hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-70">
          {loading ? <LoadingSpinner label="Creating user..." /> : 'Create user'}
        </button>
      </form>
    </div>
    </AdminTranslate>
  );
}

export default CreateUserPage;
