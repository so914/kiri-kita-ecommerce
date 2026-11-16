import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import ShopNotice from '../../components/ShopNotice';
import AuthCard, { buttonClass, inputClass } from '../../components/AuthCard';
import { useI18n } from '../../context/I18nContext';
import { registerCustomer } from '../../services/shopService';

function RegisterPage() {
  const navigate = useNavigate();
  const { lang, t, tError } = useI18n();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirm: '' });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    if (form.password.length < 8) {
      setError(t('error.PASSWORD_SHORT'));
      return;
    }
    if (form.password !== form.confirm) {
      setError(t('register.mismatch'));
      return;
    }
    try {
      setSubmitting(true);
      const response = await registerCustomer({
        name: form.name,
        email: form.email,
        phone: form.phone,
        password: form.password,
        language: lang,
      });
      navigate('/verification-email', { state: { email: response.email } });
    } catch (err) {
      setError(tError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthCard title={t('register.title')} subtitle={t('register.subtitle')}>
      {error ? <ShopNotice type="error" message={error} /> : null}
      <form onSubmit={handleSubmit} className="space-y-4">
        <input name="name" value={form.name} onChange={handleChange} placeholder={t('register.name')} required className={inputClass} />
        <input name="email" type="email" value={form.email} onChange={handleChange} placeholder={t('register.email')} required className={inputClass} />
        <input name="phone" value={form.phone} onChange={handleChange} placeholder={t('register.phone')} className={inputClass} />
        <input name="password" type="password" value={form.password} onChange={handleChange} placeholder={t('register.password')} required className={inputClass} />
        <input name="confirm" type="password" value={form.confirm} onChange={handleChange} placeholder={t('register.confirm')} required className={inputClass} />
        <button type="submit" disabled={submitting} className={buttonClass}>
          {submitting ? t('register.submitting') : t('register.submit')}
        </button>
      </form>
      <p className="text-center text-sm text-muted">
        {t('register.haveAccount')} <Link to="/connexion" className="link-line font-semibold text-ink">{t('register.login')}</Link>
      </p>
    </AuthCard>
  );
}

export default RegisterPage;
