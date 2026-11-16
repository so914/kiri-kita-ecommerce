import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import ShopNotice from '../../components/ShopNotice';
import AuthCard, { buttonClass, inputClass } from '../../components/AuthCard';
import { useAuth } from '../../context/AuthContext';
import { useI18n } from '../../context/I18nContext';
import { resendLoginCode, verifyLoginCode } from '../../services/shopService';

function VerifyLoginPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { login } = useAuth();
  const { t, tError } = useI18n();
  const pendingToken = location.state?.pendingToken;
  const [code, setCode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState(t('verifyLogin.sent', { email: location.state?.email || '' }));

  if (!pendingToken) {
    return <Navigate to="/connexion" replace />;
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setInfo('');
    try {
      setSubmitting(true);
      const response = await verifyLoginCode({ pendingToken, code });
      login(response.token, response.user);
      navigate(location.state?.from || '/', { replace: true });
    } catch (err) {
      setError(tError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async () => {
    setError('');
    setInfo('');
    try {
      await resendLoginCode({ pendingToken });
      setInfo(t('verifyLogin.resent'));
    } catch (err) {
      setError(tError(err));
    }
  };

  return (
    <AuthCard title={t('verifyLogin.title')} subtitle={t('verifyLogin.subtitle')}>
      {info ? <ShopNotice type="info" message={info} /> : null}
      {error ? <ShopNotice type="error" message={error} /> : null}
      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          value={code}
          onChange={(event) => setCode(event.target.value.replace(/\D/g, '').slice(0, 6))}
          inputMode="numeric"
          placeholder={t('verifyEmail.code')}
          required
          className={`${inputClass} text-center text-xl tracking-[0.5em]`}
        />
        <button type="submit" disabled={submitting || code.length !== 6} className={buttonClass}>
          {submitting ? t('verifyEmail.submitting') : t('verifyEmail.submit')}
        </button>
      </form>
      <div className="flex items-center justify-between text-sm">
        <button type="button" onClick={handleResend} className="link-line font-semibold text-ink">
          {t('verifyEmail.resend')}
        </button>
        <Link to="/connexion" className="text-muted hover:text-ink">{t('verifyEmail.back')}</Link>
      </div>
    </AuthCard>
  );
}

export default VerifyLoginPage;
