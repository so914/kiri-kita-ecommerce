import { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useI18n } from '../../context/I18nContext';
import { imageUrl } from '../../services/api';
import AnimatedSectionHeading from './AnimatedSectionHeading';

function InspirationGallery({ media }) {
  const galleryRef = useRef(null);
  const { t } = useI18n();

  const scrollGallery = (direction) => {
    const gallery = galleryRef.current;
    if (!gallery) return;
    gallery.scrollBy({
      left: direction * gallery.clientWidth * 0.75,
      behavior: 'smooth',
    });
  };

  return (
    <section className="overflow-hidden border-y border-line bg-mist px-5 py-9 text-ink sm:px-8 sm:py-12 lg:grid lg:grid-cols-[minmax(16rem,0.78fr)_minmax(0,1.8fr)] lg:items-center lg:gap-8 lg:px-11">
      <div className="mb-7 lg:mb-0">
        <p className="mb-4 text-[10px] font-medium uppercase tracking-[0.2em] text-[#795a49]">{t('home.inspirationKicker')}</p>
        <AnimatedSectionHeading className="max-w-sm font-display text-3xl font-medium leading-[1.08] tracking-[-0.04em] sm:text-4xl">
          {t('home.inspirationTitle')}
        </AnimatedSectionHeading>
        <p className="mt-5 max-w-md text-sm leading-6 text-muted sm:text-base sm:leading-7">
          {t('home.inspirationIntro')}
        </p>
      </div>

      <div className="min-w-0">
        {media.length > 1 ? (
          <div className="mb-4 flex justify-end gap-3">
            <button
              type="button"
              onClick={() => scrollGallery(-1)}
              aria-label={t('home.previousMedia')}
              className="flex h-11 w-11 items-center justify-center border border-line bg-white text-ink transition-colors hover:bg-ink hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
            >
              <ChevronLeft size={24} />
            </button>
            <button
              type="button"
              onClick={() => scrollGallery(1)}
              aria-label={t('home.nextMedia')}
              className="flex h-11 w-11 items-center justify-center border border-line bg-white text-ink transition-colors hover:bg-ink hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
            >
              <ChevronRight size={24} />
            </button>
          </div>
        ) : null}
        <div
          ref={galleryRef}
          role="region"
          className="flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth pb-2"
          aria-label={t('home.inspirationTitle')}
        >
          {media.length ? media.map((item, index) => (
            <div
              key={item._id || item.path}
              className={`h-[22rem] flex-none snap-start overflow-hidden bg-white sm:h-[29rem] ${
                index === 0 ? 'w-[min(78vw,34rem)]' : 'w-[min(66vw,18rem)]'
              }`}
            >
              {item.type === 'video' ? (
                <video
                  src={imageUrl(item.path)}
                  controls
                  playsInline
                  preload="metadata"
                  aria-label={t('home.inspirationMediaAlt')}
                  className="h-full w-full object-cover"
                />
              ) : (
                <img
                  src={imageUrl(item.path)}
                  alt={t('home.inspirationMediaAlt')}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              )}
            </div>
          )) : (
            <div className="flex h-[22rem] w-[min(78vw,34rem)] flex-none snap-start items-center justify-center border border-line bg-white px-8 text-center font-display text-xl sm:h-[29rem]">
              {t('home.inspirationEmpty')}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default InspirationGallery;
