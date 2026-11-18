import { useI18n } from '../../context/I18nContext';
import AnimatedSectionHeading from './AnimatedSectionHeading';
import Reveal from './Reveal';

function ShopNotes() {
  const { t } = useI18n();
  const notes = [
    { number: '01', title: t('home.noteOriginalTitle'), text: t('home.noteOriginalText') },
    { number: '02', title: t('home.noteOrderTitle'), text: t('home.noteOrderText') },
    { number: '03', title: t('home.noteGiftTitle'), text: t('home.noteGiftText') },
  ];

  return (
    <Reveal>
      <section id="home-notes" className="scroll-mt-28 border-y border-[#eaeaea] py-10 sm:py-14" aria-labelledby="home-notes-title">
        <div className="mb-8">
          <p className="mb-2 text-[10px] font-medium uppercase tracking-[0.2em] text-[#795a49]">{t('home.notesLabel')}</p>
          <AnimatedSectionHeading
            id="home-notes-title"
            className="font-display text-3xl font-medium tracking-[-0.04em] text-ink sm:text-4xl"
          >
            {t('home.notesHeading')}
          </AnimatedSectionHeading>
        </div>
        <div className="grid gap-8 border-t border-[#eaeaea] pt-7 sm:grid-cols-3 sm:gap-6">
          {notes.map((note) => (
            <div key={note.number} className="flex gap-4">
              <span className="pt-1 text-[10px] tracking-[0.16em] text-[#795a49]">{note.number}</span>
              <div>
                <h3 className="text-sm font-medium text-ink">{note.title}</h3>
                <p className="mt-1.5 max-w-xs text-sm leading-6 text-muted">{note.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </Reveal>
  );
}

export default ShopNotes;
