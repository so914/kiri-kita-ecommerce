import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import ShopNotice from '../../components/ShopNotice';
import AuthCard, { buttonClass, inputClass } from '../../components/AuthCard';
import { useI18n } from '../../context/I18nContext';
import { resendEmailCode, verifyEmailCode } from '../../services/shopService';

function VerifyEmailPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { t, tError } = useI18n();
  const [email, setEmail] = useState(location.state?.email || '');
  const [code, setCode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState(
    location.state?.email ? t('verifyEmail.sent', { email: location.state.email }) : ''
  );

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setInfo('');
    try {
      setSubmitting(true);
      await verifyEmailCode({ email, code });
      navigate('/connexion', { state: { messageKey: 'login.verified' } });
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
      await resendEmailCode({ email });
      setInfo(t('verifyEmail.resent'));
    } catch (err) {
      setError(tError(err));
    }
  };

  return (
    <AuthCard title={t('verifyEmail.title')} subtitle={t('verifyEmail.subtitle')}>
      {info ? <ShopNotice type="info" message={info} /> : null}
      {error ? <ShopNotice type="error" message={error} /> : null}
      <form onSubmit={handleSubmit} className="space-y-4">
        <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder={t('verifyEmail.email')} required className={inputClass} />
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
        <button type="button" onClick={handleResend} disabled={!email} className="link-line font-semibold disabled:opacity-50">
          {t('verifyEmail.resend')}
        </button>
        <Link to="/connexion" className="text-muted hover:text-ink">{t('verifyEmail.back')}</Link>
      </div>
    </AuthCard>
  );
}

export default VerifyEmailPage;
