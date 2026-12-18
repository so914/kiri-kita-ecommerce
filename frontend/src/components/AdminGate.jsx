import { useState } from 'react';
import { Link } from 'react-router-dom';
import ShopNotice from './ShopNotice';
import AuthCard, { buttonClass, inputClass } from './AuthCard';
import ShopSpinner from './ShopSpinner';
import { useAuth } from '../context/AuthContext';
import { languages, useI18n } from '../context/I18nContext';
import { loginCustomer, resendLoginCode, verifyLoginCode } from '../services/shopService';
import AdminTranslate from './AdminTranslate';

function Page({ children }) {
  const { lang, setLang, ta } = useI18n();

  return (
    <div className="relative min-h-screen bg-white px-4 py-16">
      <select
        value={lang}
        onChange={(event) => setLang(event.target.value)}
        aria-label={ta('Language')}
        className="absolute right-4 top-4 bg-transparent text-sm font-medium outline-none sm:right-6"
      >
        {languages.map((item) => <option key={item.code} value={item.code}>{item.label}</option>)}
      </select>
      <AdminTranslate>{children}</AdminTranslate>
    </div>
  );
}

function AdminGate({ children }) {
  const { user, checking, login, logout } = useAuth();
  const { lang } = useI18n();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [pendingToken, setPendingToken] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  if (checking) {
    return <Page><div className="mx-auto max-w-md"><ShopSpinner /></div></Page>;
  }

  if (user && ['admin', 'agent'].includes(user.role || (user.isAdmin ? 'admin' : 'client'))) {
    return children;
  }

  if (user) {
    return (
      <Page>
        <AuthCard title="Access denied" subtitle="This account is not allowed to open the dashboard.">
          <button type="button" onClick={logout} className={buttonClass}>Log out</button>
          <Link to="/" className="block text-center text-sm text-muted hover:text-ink">Back to the shop</Link>
        </AuthCard>
      </Page>
    );
  }

  const handleCredentials = async (event) => {
    event.preventDefault();
    setError('');
    try {
      setSubmitting(true);
      const response = await loginCustomer({ email, password, language: lang });
      setPendingToken(response.pendingToken);
      setInfo(`A 6-digit code has been sent to ${response.email}.`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCode = async (event) => {
    event.preventDefault();
    setError('');
    setInfo('');
    try {
      setSubmitting(true);
      const response = await verifyLoginCode({ pendingToken, code });
      login(response.token, response.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async () => {
    setError('');
    setInfo('');
    try {
      await resendLoginCode({ pendingToken });
      setInfo('A new code has been sent.');
    } catch (err) {
      setError(err.message);
    }
  };

  const restart = () => {
    setPendingToken('');
    setCode('');
    setError('');
    setInfo('');
  };

  if (!pendingToken) {
    return (
      <Page>
        <AuthCard title="Staff login" subtitle="Sign in with your staff account. A security code will be sent by email.">
          {error ? <ShopNotice type="error" message={error} /> : null}
          <form onSubmit={handleCredentials} className="space-y-4">
            <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Email address" required className={inputClass} />
            <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Password" required className={inputClass} />
            <button type="submit" disabled={submitting} className={buttonClass}>
              {submitting ? 'Checking...' : 'Continue'}
            </button>
          </form>
          <Link to="/" className="block text-center text-sm text-muted hover:text-ink">Back to the shop</Link>
        </AuthCard>
      </Page>
    );
  }

  return (
    <Page>
      <AuthCard title="Two-factor authentication" subtitle="Enter the code received by email. It is valid for 10 minutes.">
        {info ? <ShopNotice type="info" message={info} /> : null}
        {error ? <ShopNotice type="error" message={error} /> : null}
        <form onSubmit={handleCode} className="space-y-4">
          <input
            value={code}
            onChange={(event) => setCode(event.target.value.replace(/\D/g, '').slice(0, 6))}
            inputMode="numeric"
            placeholder="6-digit code"
            required
            className={`${inputClass} text-center text-xl tracking-[0.5em]`}
          />
          <button type="submit" disabled={submitting || code.length !== 6} className={buttonClass}>
            {submitting ? 'Checking...' : 'Open the dashboard'}
          </button>
        </form>
        <div className="flex items-center justify-between text-sm">
          <button type="button" onClick={handleResend} className="link-line font-semibold">Resend code</button>
          <button type="button" onClick={restart} className="text-muted hover:text-ink">Start over</button>
        </div>
      </AuthCard>
    </Page>
  );
}

export default AdminGate;
