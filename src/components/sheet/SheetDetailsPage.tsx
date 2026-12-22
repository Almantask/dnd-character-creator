import { useState } from 'react';
import { DEITY_BY_SLUG } from '../../data/deities';
import { RACE_BY_ID } from '../../data/races';
import type { Character } from '../../data/types';
import { CAMPAIGN, SECRET_WARNING } from '../../data/zemaiciai-1398';
import { parseStoryTraits, traitConfigForHook } from '../../data/storyTraits';
import { formatAnketa } from '../../engine/anketaFormatter';
import { backgroundLabel, deityLabel, raceLabel } from '../../engine/character';
import { useLabel } from '../ui';
import { PageCornerOrnaments, TaperedRule } from './SheetOrnaments';
import { SheetPortraitFrame } from './SheetPortrait';
import { CORE_HELP } from './statHelp';
import { useStatTip } from './StatTip';
import { tl, t } from '../../i18n';
import { ct } from '../../data/localize';

const SIZE_LABEL: Record<string, { lt: string; en: string }> = {
  Small: { lt: 'Mažas', en: 'Small' },
  Medium: { lt: 'Vidutinis', en: 'Medium' },
  'Small/Medium': { lt: 'Mažas / Vidutinis', en: 'Small / Medium' },
};

const ESSENTIALS = (CAMPAIGN.questionnaire as { essentialsFields: string[] }).essentialsFields;

export function SheetDetailsPage({ c }: { c: Character }) {
  const L = useLabel();
  const tip = useStatTip();
  const [copied, setCopied] = useState(false);
  const race = RACE_BY_ID[c.raceId];
  const deity = DEITY_BY_SLUG[c.deitySlug];
  const anketa = formatAnketa(c);

  const copyAnketa = async () => {
    try {
      await navigator.clipboard.writeText(anketa);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch { /* clipboard unavailable */ }
  };

  return (
    <article className="sheet-page" aria-label={t('Veikėjo aprašymas ir istorija — 2 puslapis', 'Character description and story — page 2')}>
      <PageCornerOrnaments />
      <div className="sheet-page-tag">{t('2 puslapis · Aprašymas, portretas ir istorija', 'Page 2 · Description, portrait and story')}</div>

      {/* ---------- Standard 5e Page 2 Header ---------- */}
      <header className="sheet-header">
        <div className="sheet-name-banner" {...tip(CORE_HELP.characterName)}>
          <div className="min-w-0 flex-1">
            <h2 className="sheet-name-value">{c.name || t('Bevardis', 'Nameless')}</h2>
            <div className="sheet-meta-lbl">{t('Veikėjo vardas', 'Character name')}</div>
          </div>
        </div>

        <div className="sheet-meta-grid">
          <div className="sheet-meta-cell" {...tip(CORE_HELP.age)}>
            <span className="sheet-meta-val">{c.story.age || '—'}</span>
            <span className="sheet-meta-lbl">{t('Amžius (1398 m.)', 'Age (in 1398)')}</span>
          </div>
          <div className="sheet-meta-cell" {...tip(CORE_HELP.size)}>
            <span className="sheet-meta-val">{race ? tl(SIZE_LABEL[race.size]) || race.size : '—'}</span>
            <span className="sheet-meta-lbl">{t('Dydis', 'Size')}</span>
          </div>
          <div className="sheet-meta-cell" {...tip(CORE_HELP.homeland)}>
            <span className="sheet-meta-val">{c.homeland ? ct(c.homeland) : '—'}</span>
            <span className="sheet-meta-lbl">{t('Žemė / kraštas', 'Land / homeland')}</span>
          </div>
          <div className="sheet-meta-cell" {...tip(CORE_HELP.homeland)}>
            <span className="sheet-meta-val">{c.village || '—'}</span>
            <span className="sheet-meta-lbl">{t('Kaimas / miestas', 'Village / town')}</span>
          </div>
          <div className="sheet-meta-cell" {...tip(CORE_HELP.deity)}>
            <span className="sheet-meta-val">{deityLabel(c) || '—'}</span>
            <span className="sheet-meta-lbl">{t('Tikėjimas', 'Faith')}</span>
          </div>
          <div className="sheet-meta-cell" {...tip(CORE_HELP.background)}>
            <span className="sheet-meta-val">{backgroundLabel(c) || raceLabel(c) || '—'}</span>
            <span className="sheet-meta-lbl">{t('Kilmė', 'Background')}</span>
          </div>
        </div>
      </header>

      <TaperedRule />

      {/* ---------- Standard 5e Page 2 Two-Column Body ---------- */}
      <div className="sheet-p2-grid">
        {/* Left: Portrait, Faith / Allies, Local Secrets */}
        <div className="sheet-col">
          <section className="sheet-box" aria-label={t('Veikėjo portretas', 'Character portrait')}>
            <SheetPortraitFrame c={c} />
            <div className="sheet-caption">{t('Veikėjo portretas', 'Character portrait')}</div>
          </section>

          <section className="sheet-box" aria-label={t('Tikėjimas ir sąjungininkai', 'Faith and allies')}>
            <div className="sheet-box-head">{t('Tikėjimas ir ryšiai', 'Faith and bonds')}</div>
            {deity ? (
              <div className="space-y-1 text-sm">
                <div className="font-bold display text-base" style={{ color: 'var(--sh-accent)' }}>{deity.name}</div>
                {deity.epithet && <div className="italic sheet-muted text-xs">{L(deity.epithet)}</div>}
                {deity.summary && <p className="text-sm leading-snug">{L(deity.summary)}</p>}
                {deity.url && (
                  <a href={deity.url} target="_blank" rel="noreferrer" className="ui text-xs sheet-link inline-block mt-1">
                    baltic-gods.lt ↗
                  </a>
                )}
              </div>
            ) : (
              <p className="text-sm sheet-muted italic">{t('Tikėjimas nepasirinktas.', 'No faith chosen.')}</p>
            )}
          </section>

          {c.story.secrets && (
            <details className="sheet-box sheet-no-print">
              <summary className="cursor-pointer ui text-xs font-bold uppercase tracking-wider sheet-danger-text">
                {t('Paslaptys (matote tik jūs — spustelėkite, kad atskleistumėte)', 'Secrets (only you see these — click to reveal)')}
              </summary>
              <p className="text-xs sheet-muted italic mt-1.5">{ct(SECRET_WARNING)}</p>
              <p className="text-sm whitespace-pre-wrap mt-2 pt-2" style={{ borderTop: '1px solid var(--sh-border-soft)' }}>{c.story.secrets}</p>
            </details>
          )}
        </div>

        {/* Right: Appearance, 7 Campaign Hooks (Backstory), Anketa */}
        <div className="sheet-col">
          <section className="sheet-box" aria-label={t('Išvaizda', 'Appearance')}>
            <div className="sheet-box-head">{t('Išvaizda', 'Appearance')}</div>
            <p className="text-sm whitespace-pre-wrap leading-relaxed">
              {c.story.appearance || <span className="sheet-muted italic opacity-75">{t('Išvaizda neaprašyta.', 'Appearance not described.')}</span>}
            </p>
          </section>

          <section className="sheet-box" aria-label={t('Veikėjo istorija', 'Character story')}>
            <div className="sheet-box-head">{t('Veikėjo istorija (Žemaitija 1398)', 'Character story (Samogitia 1398)')}</div>
            <dl className="space-y-2.5 text-sm">
              {ESSENTIALS.map((prompt, i) => {
                const traitCfg = traitConfigForHook(i);
                const parsedTraits = traitCfg ? parseStoryTraits(c.story.hooks[i], traitCfg.options) : [];
                return (
                  <div key={i} className="pb-2 last:pb-0" style={{ borderBottom: i < ESSENTIALS.length - 1 ? '1px solid var(--sh-border-soft)' : 'none' }}>
                    <dt className="sheet-sublabel">{prompt}</dt>
                    <dd className="mt-1">
                      {traitCfg && parsedTraits.length > 0 ? (
                        <div className="sheet-story-traits">
                          {parsedTraits.map((entry, idx) => (
                            <div key={`${entry.option?.id ?? entry.raw}-${idx}`} className="sheet-story-trait" data-tone={traitCfg.kind}>
                              <span className="sheet-story-trait-glyph" aria-hidden="true">
                                {traitCfg.kind === 'quirk' ? '✦' : '◆'}
                              </span>
                              <div className="min-w-0">
                                {entry.option ? (
                                  <>
                                    <div className="font-bold leading-snug">{L(entry.option.title)}</div>
                                    <div className="text-xs sheet-muted leading-snug mt-0.5">{L(entry.option.text)}</div>
                                  </>
                                ) : (
                                  <div className="leading-snug">{entry.raw}</div>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <span className="whitespace-pre-wrap leading-snug">
                          {c.story.hooks[i] || <span className="sheet-muted italic opacity-60">—</span>}
                        </span>
                      )}
                    </dd>
                  </div>
                );
              })}
            </dl>
          </section>

          <details className="sheet-box sheet-no-print">
            <summary className="cursor-pointer flex items-center justify-between gap-2">
              <span className="sheet-sublabel">
                {t('Žaidimo anketa (tekstas kopijavimui)', 'Game questionnaire (text to copy)')}
              </span>
            </summary>
            <div className="mt-2 pt-2" style={{ borderTop: '1px solid var(--sh-border-soft)' }}>
              <div className="flex justify-end mb-2">
                <button type="button" className="btn btn-dark !min-h-0 !py-1 !text-xs" onClick={() => void copyAnketa()}>
                  {copied ? t('✓ Nukopijuota!', '✓ Copied!') : t('Kopijuoti anketą', 'Copy questionnaire')}
                </button>
              </div>
              <pre className="sheet-anketa-pre">{anketa}</pre>
            </div>
          </details>
        </div>
      </div>
    </article>
  );
}
