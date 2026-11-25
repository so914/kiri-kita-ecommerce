import { ArrowDownRight, ArrowRight } from 'lucide-react';
import { useI18n } from '../../context/I18nContext';

function StorefrontHero({ onShop, onPromotions }) {
  const { t } = useI18n();

  return (
    <section className="mt-4 bg-mist text-ink">
      <div className="mx-auto grid min-h-[360px] w-full max-w-screen-2xl items-center gap-5 px-4 py-8 sm:min-h-[420px] sm:gap-8 sm:px-8 sm:py-10 lg:min-h-[480px] lg:grid-cols-[1fr_0.85fr] lg:gap-16 lg:px-10 lg:py-14">
        <div>
          <p className="flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.22em] text-brand-strong">
            <span className="h-px w-8 bg-brand-strong" />
            {t('home.kicker')}
          </p>
          <h1 className="hero-title mt-7 max-w-[15ch] font-display text-5xl font-medium leading-[0.98] tracking-[-0.055em] sm:text-6xl lg:text-7xl">
            {t('hero.title')}
          </h1>
          <p className="mt-6 max-w-xl text-base leading-7 text-muted sm:text-lg sm:leading-8">
            {t('hero.subtitle')}
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-4">
            <button
              type="button"
              onClick={onShop}
              className="promo-cta"
            >
              <span>{t('home.promotionCta')}</span>
              <span className="promo-cta-ic"><ArrowRight size={14} /></span>
            </button>
            <button
              type="button"
              onClick={onPromotions}
              className="inline-flex items-center gap-2 border border-line px-5 py-3 text-sm font-medium text-ink transition-colors hover:border-brand-strong hover:text-brand-strong"
            >
              {t('home.heroPromotionsCta')}
              <ArrowDownRight size={15} />
            </button>
          </div>
          <p className="mt-12 w-fit border-t border-line pt-4 text-xs tracking-wide text-muted">
            {t('home.heroNote')}
          </p>
        </div>

        <img
          src="/tanjiro.png"
          alt="Tanjiro"
          fetchPriority="high"
          className="mx-auto block h-[280px] w-auto max-w-full object-contain sm:h-[360px] lg:h-[440px]"
        />
      </div>
    </section>
  );
}

export default StorefrontHero;
