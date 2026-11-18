import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { useI18n } from '../../context/I18nContext';
import { subscribeNewsletter } from '../../services/shopService';
import ShopNotice from '../ShopNotice';
import AnimatedSectionHeading from './AnimatedSectionHeading';

function NewsletterSignup() {
  const { t, tError } = useI18n();
  const [email, setEmail] = useState('');
  const [consent, setConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const submit = async (event) => {
    event.preventDefault();
    try {
      setSubmitting(true);
      setError('');
      setSuccess('');
      await subscribeNewsletter({ email, consent });
      setEmail('');
      setConsent(false);
      setSuccess(t('home.newsletterSuccess'));
    } catch (submitError) {
      setError(tError(submitError));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="border-y border-line bg-mist px-5 py-9 sm:px-8 sm:py-12 lg:px-11">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(20rem,0.9fr)] lg:items-center lg:gap-14">
        <div>
          <p className="mb-2 text-[10px] font-medium uppercase tracking-[0.2em] text-[#795a49]">
            {t('home.newsletterLabel')}
          </p>
          <AnimatedSectionHeading className="font-display text-3xl font-medium tracking-[-0.04em] text-ink sm:text-4xl">
            {t('home.newsletterTitle')}
          </AnimatedSectionHeading>
          <p className="mt-3 max-w-xl text-sm leading-6 text-muted">
            {t('home.newsletterIntro')}
          </p>
        </div>

        <form onSubmit={submit} className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row">
            <label className="sr-only" htmlFor="newsletter-email">{t('home.newsletterEmail')}</label>
            <input
              id="newsletter-email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder={t('home.newsletterEmail')}
              autoComplete="email"
              required
              className="min-w-0 flex-1 border border-line bg-white px-4 py-3 text-sm text-ink outline-none transition-colors placeholder:text-muted focus:border-ink"
            />
            <button
              type="submit"
              disabled={submitting || !consent}
              className="group inline-flex items-center justify-center gap-2 bg-ink px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-[#795a49] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? t('home.newsletterSubmitting') : t('home.newsletterSubmit')}
              {!submitting ? <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" /> : null}
            </button>
          </div>
          <label className="flex items-start gap-3 text-xs leading-5 text-muted">
            <input
              type="checkbox"
              checked={consent}
              onChange={(event) => setConsent(event.target.checked)}
              required
              className="mt-1 accent-[#795a49]"
            />
            <span>{t('home.newsletterConsent')}</span>
          </label>
          {error ? <ShopNotice type="error" message={error} /> : null}
          {success ? <ShopNotice type="success" message={success} /> : null}
        </form>
      </div>
    </section>
  );
}

export default NewsletterSignup;
