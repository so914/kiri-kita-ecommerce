import { ArrowDownRight, ArrowRight } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { useI18n } from '../../context/I18nContext';
import { imageUrl } from '../../services/api';

function StorefrontHero({ product, onShop, onAbout }) {
  const { t } = useI18n();
  const reduceMotion = useReducedMotion();

  return (
    <section className="grid overflow-hidden lg:min-h-[590px] lg:grid-cols-[0.92fr_1.08fr]">
      <div className="flex flex-col items-start justify-center bg-[#f4f1ec] px-6 py-16 sm:px-12 lg:px-16 lg:py-20">
        <motion.p
          className="mb-7 text-[11px] font-medium uppercase tracking-[0.2em] text-[#795a49]"
          initial={reduceMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
          {t('home.kicker')}
        </motion.p>
        <h1 className="max-w-xl font-display text-4xl font-medium leading-[1.08] tracking-[-0.045em] text-ink sm:text-5xl lg:text-[4.25rem]">
          <span className="block overflow-hidden pb-1">
            <motion.span
              className="block"
              initial={reduceMotion ? false : { y: '110%' }}
              animate={{ y: 0 }}
              transition={{ duration: 0.85, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
            >
              {t('hero.title')}
            </motion.span>
          </span>
        </h1>
        <motion.p
          className="mt-6 max-w-md text-base leading-7 text-[#625e58] sm:text-lg sm:leading-8"
          initial={reduceMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.28, ease: [0.22, 1, 0.36, 1] }}
        >
          {t('hero.subtitle')}
        </motion.p>
        <motion.div
          className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-4"
          initial={reduceMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
        >
          <button type="button" onClick={onShop} className="group inline-flex items-center gap-3 border-b border-ink pb-2 text-sm font-medium">
            {t('hero.cta')}
            <ArrowRight size={16} className="transition-transform duration-300 group-hover:translate-x-1" />
          </button>
          <a
            href="#home-notes"
            onClick={(event) => {
              event.preventDefault();
              onAbout();
            }}
            className="inline-flex items-center gap-2 text-sm text-[#625e58] transition-colors hover:text-ink"
          >
            {t('home.aboutLink')}
            <ArrowDownRight size={15} />
          </a>
        </motion.div>
        <motion.p
          className="mt-16 border-t border-[#dcd7d0] pt-4 text-xs tracking-wide text-[#77716a]"
          initial={reduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.7, delay: 0.55 }}
        >
          {t('home.heroNote')}
        </motion.p>
      </div>

      <div className="relative min-h-[340px] overflow-hidden sm:min-h-[470px] lg:min-h-full">
        {product?.images?.[0] ? (
          <motion.img
            src={imageUrl(product.images[0])}
            alt={product.name}
            className="absolute inset-0 h-full w-full object-cover"
            initial={reduceMotion ? false : { scale: 0.9, x: 24, y: 12 }}
            animate={reduceMotion ? { scale: 1, x: 0, y: 0 } : { scale: 1.12, x: -8, y: -4 }}
            transition={{ duration: 2.4, ease: [0.22, 1, 0.36, 1] }}
          />
        ) : null}
      </div>
    </section>
  );
}

export default StorefrontHero;
