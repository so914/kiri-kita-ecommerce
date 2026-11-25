import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useI18n } from '../../context/I18nContext';
import { imageUrl } from '../../services/api';
import AnimatedSectionHeading from './AnimatedSectionHeading';
import ProductPrice from '../ProductPrice';

function FeaturedProducts({ products }) {
  const { t, tCategory, formatPrice } = useI18n();
  const reduceMotion = useReducedMotion();
  const featured = products
    .filter((product) => product.images?.[0])
    .slice(0, 4);

  if (!featured.length) return null;

  return (
    <section id="home-featured" className="scroll-mt-28">
      <div className="mb-8 flex flex-col gap-4 border-b border-[#eaeaea] pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-2 text-[10px] font-medium uppercase tracking-[0.2em] text-brand">{t('home.curated')}</p>
          <AnimatedSectionHeading className="font-display text-3xl font-medium tracking-[-0.04em] text-ink sm:text-4xl">
            {t('home.featured')}
          </AnimatedSectionHeading>
          <p className="mt-2 max-w-lg text-sm leading-6 text-muted">{t('home.featuredIntro')}</p>
        </div>
        <a href="#catalog" className="group inline-flex shrink-0 items-center gap-2 pb-1 text-sm font-medium transition-colors hover:text-brand">
          {t('home.browseAll')}
          <ArrowRight size={15} className="transition-transform duration-300 group-hover:translate-x-1" />
        </a>
      </div>

      <motion.div
        className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-3 xl:grid-cols-4"
        initial={reduceMotion ? false : 'hidden'}
        whileInView={reduceMotion ? undefined : 'visible'}
        viewport={{ once: true, amount: 0.18 }}
        variants={{
          hidden: {},
          visible: { transition: { staggerChildren: 0.16 } },
        }}
      >
        {featured.map((product, index) => {
          const isUpperImage = index % 2 === 0;

          return (
            <motion.div
              key={product._id}
              className={`group relative ${isUpperImage ? '' : 'mt-12 sm:mt-20 lg:mt-36'}`}
              variants={{
                hidden: { opacity: 0, y: isUpperImage ? -80 : 80, scale: 0.97 },
                visible: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.85, ease: [0.22, 1, 0.36, 1] } },
              }}
            >
              <Link
                to={`/article/${product._id}`}
                aria-label={`${product.name} — ${formatPrice(product.promotionalPrice ?? product.price)}`}
                className="relative block aspect-[4/5] overflow-hidden bg-[#f3f1ee]"
              >
                <img
                  src={imageUrl(product.images[0])}
                  alt={product.name}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.035]"
                />
                {product.stock < 1 ? (
                  <span className="absolute left-3 top-3 bg-white/95 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.14em] text-ink">
                    {t('card.out')}
                  </span>
                ) : null}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/0 to-black/0 opacity-80 transition-opacity duration-500 group-hover:opacity-100" />
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-4 text-white sm:p-6">
                  <div>
                    <p className="text-[9px] uppercase tracking-[0.18em] text-white/75 sm:text-[10px]">{tCategory(product.category)}</p>
                    <p className="mt-1 font-display text-base font-medium leading-tight sm:text-xl">{product.name}</p>
                  </div>
                  <ProductPrice
                    price={product.price}
                    promotionalPrice={product.promotionalPrice}
                    discountPercent={product.promotion?.discountPercent}
                    className="shrink-0 text-xs sm:text-sm"
                    currentClassName="text-white"
                    originalClassName="text-white/75"
                    discountClassName="text-white"
                  />
                </div>
              </Link>
            </motion.div>
          );
        })}
      </motion.div>
    </section>
  );
}

export default FeaturedProducts;
