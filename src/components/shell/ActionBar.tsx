import { useStepProgress } from '../../hooks/useStepProgress';
import { useStepNav, useViewNav } from '../../hooks/useStepNav';
import { useStore } from '../../store/characterStore';
import { Icon } from '../ui';
import { t } from '../../i18n';

/** Bottom bar: back / next (or save on last step), what is still missing on this step, and drawer triggers on narrow screens. */
export function ActionBar({ onOpenQuest, onOpenHero, questOpen, heroOpen }: {
  onOpenQuest: () => void;
  onOpenHero: () => void;
  questOpen: boolean;
  heroOpen: boolean;
}) {
  const { rows, position, total } = useStepProgress();
  const { back, next, canBack, canNext } = useStepNav();
  const saveDraft = useStore((s) => s.saveDraft);
  const goView = useViewNav();
  const current = rows.find((r) => r.current);
  const missing = current?.missing ?? [];
  const complete = !!current && missing.length === 0;

  return (
    <nav className="action-bar hud-band" aria-label={t('Žingsnių valdymas', 'Step navigation')}>
      <div className="mx-auto max-w-[1680px] px-3 h-[var(--actionbar-h)] flex items-center gap-2">
        <button type="button" className="btn btn-hud lg:hidden" onClick={onOpenQuest}
          aria-label={t(`Užduočių knyga, žingsnis ${position + 1} iš ${total}`, `Quest log, step ${position + 1} of ${total}`)} aria-haspopup="dialog" aria-expanded={questOpen}>
          <Icon name="quest" size={18} /><span className="num">{position + 1}/{total}</span>
        </button>
        <button type="button" className="btn btn-ghost text-linen max-sm:min-w-[2.75rem] max-sm:px-2.5" onClick={back} disabled={!canBack} aria-label={t('Atgal', 'Back')}>
          <Icon name="left" size={18} /><span className="max-sm:hidden">{t('Atgal', 'Back')}</span>
        </button>

        <p className="flex-1 min-w-0 text-center ui text-sm truncate px-1 max-sm:hidden" aria-live="polite">
          {complete
            ? <span className="text-moss-light font-semibold">✓ {t('Žingsnis baigtas', 'Step complete')}</span>
            : missing.length > 0 && (
              <span className="text-gold-bright" title={missing.join(' · ')}>
                {t('Dar reikia', 'Still to do')}: {missing[0]}{missing.length > 1 ? ` (+${missing.length - 1})` : ''}
              </span>
            )}
        </p>
        <span className="flex-1 sm:hidden" />

        <button type="button" className="btn btn-hud icon-btn xl:hidden" onClick={onOpenHero}
          aria-label={t('Herojaus suvestinė', 'Hero summary')} title={t('Herojaus suvestinė', 'Hero summary')} aria-haspopup="dialog" aria-expanded={heroOpen}>
          <Icon name="hero" size={18} />
        </button>
        {canNext ? (
          <button type="button" className={`btn btn-primary btn-next shrink-0 ${complete ? 'is-ready' : ''}`} onClick={next}>
            {t('Toliau', 'Next')} <Icon name="right" size={18} />
          </button>
        ) : (
          <button
            type="button"
            className={`btn btn-primary btn-next shrink-0 ${complete ? 'is-ready' : ''}`}
            onClick={() => { const id = saveDraft(); goView('sheet', id); }}
          >
            <Icon name="check" size={18} /> {t('Išsaugoti', 'Save')}
          </button>
        )}
      </div>
    </nav>
  );
}
