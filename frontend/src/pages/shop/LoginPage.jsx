import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import ShopNotice from '../../components/ShopNotice';
import AuthCard, { buttonClass, inputClass } from '../../components/AuthCard';
import { useI18n } from '../../context/I18nContext';
import { loginCustomer } from '../../services/shopService';

function LoginPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { lang, t, tError } = useI18n();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    try {
      setSubmitting(true);
      const response = await loginCustomer({ email, password, language: lang });
      navigate('/verification-connexion', {
        state: {
          pendingToken: response.pendingToken,
          email: response.email,
          from: location.state?.from || '/',
        },
      });
    } catch (err) {
      if (err.data?.needsVerification) {
        navigate('/verification-email', { state: { email: err.data.email } });
        return;
      }
      setError(tError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthCard title={t('login.title')} subtitle={t('login.subtitle')}>
      {location.state?.messageKey ? <ShopNotice type="success" message={t(location.state.messageKey)} /> : null}
      {error ? <ShopNotice type="error" message={error} /> : null}
      <form onSubmit={handleSubmit} className="space-y-4">
        <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder={t('login.email')} required className={inputClass} />
        <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder={t('login.password')} required className={inputClass} />
        <button type="submit" disabled={submitting} className={buttonClass}>
          {submitting ? t('login.submitting') : t('login.submit')}
        </button>
      </form>
      <p className="text-center text-sm text-muted">
        {t('login.noAccount')} <Link to="/inscription" className="link-line font-semibold text-ink">{t('login.register')}</Link>
      </p>
    </AuthCard>
  );
}

export default LoginPage;
