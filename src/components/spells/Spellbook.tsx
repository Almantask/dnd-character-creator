import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import glossary from '../../data/glossary-lt.json';
import type { Spell, SpellSchool } from '../../data/types';
import { useStore } from '../../store/characterStore';
import { Art, Icon, InfoPopover, SCHOOL_ICON, SourcePill } from '../ui';
import { SpellArt } from './SpellArt';
import { spellCard } from '../../data/abilities';
import { AbilityFacts, useAbility } from '../abilities/AbilityCard';
import { t, tl } from '../../i18n';

/** Cantrips whose dice do not grow with level. */
const FLAT_CANTRIPS = new Set(['guidance', 'resistance', 'magicStone']);
/** Damage cantrips list their level-1 dice; say that the dice grow. */
export const cantripScaling = (s: Spell): string =>
  s.level === 0 && !FLAT_CANTRIPS.has(s.id) && /\dd\d/.test(s.summary) ? t(' Kauliukų daugėja 5, 11 ir 17 lygyje.', ' More dice at levels 5, 11 and 17.') : '';

const SCHOOLS = glossary.schools as Record<SpellSchool, { lt: string; en: string }>;
const SCHOOL_ORDER: SpellSchool[] = ['abj', 'con', 'div', 'enc', 'evo', 'ill', 'nec', 'trs'];
const TIME_LABELS: Record<string, { lt: string; en: string }> = {
  A: { lt: 'Veiksmas', en: 'Action' }, BA: { lt: 'Papild. veiksmas', en: 'Bonus action' }, R: { lt: 'Reakcija', en: 'Reaction' }, min: { lt: '1+ min', en: '1+ min' }, hr: { lt: '1+ val', en: '1+ hr' },
};
const timeLabel = (k: string) => (TIME_LABELS[k] ? tl(TIME_LABELS[k]) : k);
/** Spells per page: a 2 × 3 grid, so an open book shows 12. */
const PER_PAGE = 6;
/** Below this book width only one page is shown. */
const SPREAD_MIN_WIDTH = 640;

export interface SpellbookTab { id: string; label: string; have?: number; need?: number }

interface Props {
  /** Spells to lay out, already filtered (except by school) and sorted. */
  spells: Spell[];
  selected: string[];
  /** True when nothing more can be picked on this tab. */
  full: boolean;
  onToggle: (id: string) => void;
  school: SpellSchool | 'all';
  onSchool: (s: SpellSchool | 'all') => void;
  tabs: SpellbookTab[];
  activeTab: string;
  onTab: (id: string) => void;
  /** Running head on the right page, e.g. "Paruošti 3/5". */
  heading: ReactNode;
  emptyText: string;
}

/**
 * Open-spellbook spell picker: leather cover, two parchment pages with six spell seals each,
 * school bookmarks on the fore-edge, dog-ear corners to turn pages and a description strip at the bottom.
 */
export function Spellbook({ spells, selected, full, onToggle, school, onSchool, tabs, activeTab, onTab, heading, emptyText }: Props) {
  const lang = useStore((s) => s.lang);
  const wrapRef = useRef<HTMLDivElement>(null);
  const spreadRef = useRef<HTMLDivElement>(null);
  const [double, setDouble] = useState(true);
  const [page, setPage] = useState(0);
  const [dir, setDir] = useState<'next' | 'prev'>('next');
  const [hoverId, setHoverId] = useState<string | null>(null);
  /** What to focus once the turned spread has mounted (the old one, and the focused control, unmount). */
  const focusAfterTurn = useRef<'tile' | 'next' | 'prev' | null>(null);

  useLayoutEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setDouble(entry.contentRect.width >= SPREAD_MIN_WIDTH));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const counts = new Map<SpellSchool, number>();
  for (const s of spells) counts.set(s.school, (counts.get(s.school) ?? 0) + 1);
  const shown = school === 'all' ? spells : spells.filter((s) => s.school === school);

  const perSpread = double ? PER_PAGE * 2 : PER_PAGE;
  const spreads = Math.max(1, Math.ceil(shown.length / perSpread));
  const listKey = `${activeTab}|${school}|${shown.map((s) => s.id).join()}`;
  // A new list (tab, filter or search) opens the book at its first page.
  const [lastKey, setLastKey] = useState(listKey);
  if (lastKey !== listKey) { setLastKey(listKey); setPage(0); }
  const current = Math.min(page, spreads - 1);
  const start = current * perSpread;
  const pages = double
    ? [shown.slice(start, start + PER_PAGE), shown.slice(start + PER_PAGE, start + perSpread)]
    : [shown.slice(start, start + PER_PAGE)];

  const turn = (delta: number, focus: 'tile' | 'corner') => {
    const next = current + delta;
    if (next < 0 || next >= spreads) return;
    setDir(delta > 0 ? 'next' : 'prev');
    setPage(next);
    focusAfterTurn.current = focus === 'tile' ? 'tile' : delta > 0 ? 'next' : 'prev';
  };

  useEffect(() => {
    const want = focusAfterTurn.current;
    if (!want) return;
    focusAfterTurn.current = null;
    const root = spreadRef.current;
    const corner = want === 'tile' ? null : root?.querySelector<HTMLButtonElement>(`.spellbook-corner[data-corner='${want}']`);
    (corner ?? root?.querySelector<HTMLButtonElement>('.spell-tile'))?.focus();
  }, [current]);

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'PageDown' || e.key === 'ArrowRight') { e.preventDefault(); turn(1, 'tile'); }
    if (e.key === 'PageUp' || e.key === 'ArrowLeft') { e.preventDefault(); turn(-1, 'tile'); }
  };

  const detail = shown.find((s) => s.id === hoverId) ?? null;
  const name = (s: Spell) => (lang === 'lt' ? s.name.lt : s.name.en);
  const schoolTitle = school === 'all' ? t('Visos mokyklos', 'All schools') : tl(SCHOOLS[school], lang);

  return (
    <div ref={wrapRef} className="spellbook-wrap" data-spread={double ? 'double' : 'single'}>
      <div className="spellbook-bar">
        <div className="spellbook-tabs" role="tablist" aria-label={t('Burtų skirtukai', 'Spell tabs')}>
          {tabs.map((tab) => (
            <button key={tab.id} type="button" role="tab" aria-selected={activeTab === tab.id} className="spellbook-tab" onClick={() => onTab(tab.id)}>
              <span>{tab.label}</span>
              {tab.need !== undefined ? (
                <span className="spellbook-tab-count" data-done={tab.have === tab.need || undefined}>
                  {tab.have ?? 0}/{tab.need}
                </span>
              ) : tab.have !== undefined && tab.have > 0 ? (
                <span className="spellbook-tab-count">{tab.have}</span>
              ) : null}
            </button>
          ))}
        </div>
        <span className="spellbook-help">
          <InfoPopover title={t('Burteliai ir burtai', 'Cantrips and spells')}>
            <p>
              <b>{t('Burteliai (0 lygio burtai)', 'Cantrips (level 0 spells)')}</b> —{' '}
              {t(
                'paprasčiausi burtai, kuriuos moki visada ir gali burti kiek tik nori kartų. Jiems nereikia burtų krūvių, o žalos burteliai automatiškai stiprėja 5, 11 ir 17 veikėjo lygyje.',
                'simple spells you always know and can cast as many times as you like. They do not use spell slots, and damage cantrips automatically grow stronger at character levels 5, 11 and 17.',
              )}
            </p>
            <p>
              <b>{t('Burtai (1–9 lygio)', 'Spells (levels 1–9)')}</b> —{' '}
              {t(
                'galingesnė magija, kuriai kiekvieną kartą reikia sunaudoti atitinkamo arba aukštesnio lygio burtų krūvį. Išnaudoti krūviai atsinaujina po ilgo poilsio (raganiui — po trumpo).',
                'stronger magic that spends a spell slot of the spell’s level or higher each time you cast it. Spent slots recharge after a long rest (or a short rest for warlocks).',
              )}
            </p>
            <p className="text-bark text-sm">
              {t(
                'Ritualus [R] galima burti be krūvio, pridedant 10 minučių. Susikaupimo [S] burtai trunka tol, kol nenutrauki dėmesio — vienu metu galima laikyti tik vieną tokį burtą.',
                'Rituals [R] can be cast without a slot by adding 10 minutes. Concentration [C] spells last as long as you hold focus — you can maintain only one at a time.',
              )}
            </p>
          </InfoPopover>
        </span>
      </div>

      <div className="spellbook">
        <div className="spellbook-marks" role="group" aria-label={t('Burtų mokykla', 'School of magic')}>
          <button type="button" className="spellbook-mark" data-school="all" aria-pressed={school === 'all'} onClick={() => onSchool('all')} title={`${t('Visos mokyklos', 'All schools')} (${spells.length})`}>
            <Art kind="school" id="all" className="art-mark" />
            <span className="spellbook-mark-label">{t('Visos', 'All')} ({spells.length})</span>
            <span className="visually-hidden">{t('Visos mokyklos', 'All schools')} ({spells.length})</span>
          </button>
          {SCHOOL_ORDER.map((k) => {
            const n = counts.get(k) ?? 0;
            return (
              <button key={k} type="button" className="spellbook-mark" data-school={k} aria-pressed={school === k} disabled={n === 0 && school !== k}
                onClick={() => onSchool(school === k ? 'all' : k)} title={`${tl(SCHOOLS[k], lang)} — ${n}`}>
                <Art kind="school" id={k} className="art-mark" />
                <span className="spellbook-mark-label">{tl(SCHOOLS[k], lang)} ({n})</span>
                <span className="visually-hidden">{tl(SCHOOLS[k], lang)} ({n})</span>
              </button>
            );
          })}
        </div>

        <div ref={spreadRef} key={`${current}-${double}`} className="spellbook-spread" data-dir={dir} onKeyDown={onKey}
          aria-label={`${t('Burtų knyga', 'Spellbook')}, ${double ? `${t('puslapiai', 'pages')} ${current * 2 + 1}–${current * 2 + 2}` : `${t('puslapis', 'page')} ${current + 1}`} ${t('iš', 'of')} ${double ? spreads * 2 : spreads}`} role="region">
          {pages.map((list, i) => {
            const pageNo = double ? current * 2 + i + 1 : current + 1;
            const isLeft = i === 0;
            const isLast = i === pages.length - 1;
            return (
              <section key={i} className="spellbook-page" data-side={double ? (isLeft ? 'left' : 'right') : 'single'}>
                <header className="spellbook-head">{isLeft ? schoolTitle : heading}</header>
                {list.length > 0 ? (
                  <ul className="spellbook-grid">
                    {list.map((s) => {
                      const on = selected.includes(s.id);
                      const blocked = !on && full;
                      return (
                        <li key={s.id}>
                          <button type="button" className="spell-tile" data-school={s.school} aria-pressed={on} aria-disabled={blocked || undefined}
                            onClick={() => { setHoverId(s.id); if (!blocked) onToggle(s.id); }}
                            onMouseEnter={() => setHoverId(s.id)} onFocus={() => setHoverId(s.id)}>
                            <span className="spell-seal" aria-hidden="true">
                              <SpellArt id={s.id} />
                              <span className="spell-school"><Icon name={SCHOOL_ICON[s.school]} size={13} strokeWidth={2} /></span>
                              <span className="spell-level">{s.level === 0 ? t('B', '0') : s.level}</span>
                              {s.recommended && <span className="spell-rec" title={t('Rekomenduojamas burtas', 'Recommended spell')}>★</span>}
                              {(s.concentration || s.ritual) && (
                                <span className="spell-flags">{s.concentration && <span title={t('Susikaupimas', 'Concentration')}>{t('S', 'C')}</span>}{s.ritual && <span title={t('Ritualas', 'Ritual')}>R</span>}</span>
                              )}
                              {on && <span className="spell-check"><Icon name="check" size={14} strokeWidth={3} /></span>}
                            </span>
                            <span className="spell-name">{name(s)}</span>
                            <span className="spell-meta">{s.level === 0 ? t('Burtelis', 'Cantrip') : t(`${s.level} lyg.`, `Lvl ${s.level}`)} · {timeLabel(s.castingTime)}</span>
                            <span className="visually-hidden">
                              {s.recommended ? t('Rekomenduojamas. ', 'Recommended. ') : ''}{tl(SCHOOLS[s.school], lang)}. {s.concentration ? t('Susikaupimas. ', 'Concentration. ') : ''}{s.ritual ? t('Ritualas. ', 'Ritual. ') : ''}{s.range}, {s.duration}. {s.summary}{cantripScaling(s)}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  isLeft && <p className="spellbook-empty">{emptyText}</p>
                )}
                <footer className="spellbook-foot">
                  {isLeft && current > 0 && (
                    <button type="button" className="spellbook-corner" data-corner="prev" onClick={() => turn(-1, 'corner')} aria-label={t('Ankstesnis puslapis', 'Previous page')}>
                      <Icon name="left" size={16} />
                    </button>
                  )}
                  <span className="spellbook-pageno num" aria-hidden="true">{pageNo} / {double ? spreads * 2 : spreads}</span>
                  {isLast && current < spreads - 1 && (
                    <button type="button" className="spellbook-corner" data-corner="next" onClick={() => turn(1, 'corner')} aria-label={t('Kitas puslapis', 'Next page')}>
                      <Icon name="right" size={16} />
                    </button>
                  )}
                </footer>
              </section>
            );
          })}
        </div>

        <div className="spellbook-status" aria-live="polite">
          {detail ? (
            <>
              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                <b className="display">{name(detail)}</b>
                {detail.recommended
                  ? <span className="pill pill-amber">★ {t('Rekomenduojamas', 'Recommended')}</span>
                  : <span className="pill pill-src">{t('Situacinis', 'Situational')}</span>}
                <span className="pill pill-indigo">{tl(SCHOOLS[detail.school], lang)}</span>
                <span className="pill pill-lantern">{detail.level === 0 ? t('Burtelis', 'Cantrip') : t(`${detail.level} lyg.`, `Level ${detail.level}`)}</span>
                {detail.concentration && <span className="pill pill-amber" title={t('Reikia susikaupimo', 'Requires concentration')}>{t('Susikaupimas', 'Concentration')}</span>}
                {detail.ritual && <span className="pill pill-moss">[R] {t('Ritualas', 'Ritual')}</span>}
                <SourcePill source={detail.source} />
              </div>
              <SpellFacts spell={detail} />
              <div className="ui text-xs text-bark mt-1">{timeLabel(detail.castingTime)} · {detail.range} · {detail.components} · {detail.duration}</div>
              <p className="text-sm mt-1">{detail.summary}{cantripScaling(detail)}</p>
              <SpellRecommendationNote spell={detail} />
            </>
          ) : (
            <div className="space-y-1.5">
              <p className="italic text-bark text-sm">{t('Užveskite pelę, fokusuokite arba bakstelėkite burtą, kad pamatytumėte jo aprašymą ir metimus. Puslapius verskite apatiniais kampais arba ← →.', 'Hover, focus or tap a spell to see its description and rolls. Turn pages with the bottom corners or ← →.')}</p>
              <p className="ui text-xs text-bark"><b>{t('Žymėjimai', 'Legend')}:</b> <b>★</b> — {t('Rekomenduojamas', 'Recommended')} · <b>{t('B', '0')}</b> — {t('Burtelis', 'Cantrip')} · <b>{t('S', 'C')}</b> — {t('Susikaupimas', 'Concentration')} · <b>R</b> — {t('Ritualas', 'Ritual')}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/** Recommendation verdict and rationale for any spell. */
export function SpellRecommendationNote({ spell }: { spell: Spell }) {
  const lang = useStore((s) => s.lang);
  return (
    <div className="spell-rec-box" data-recommended={spell.recommended || undefined}>
      <span className="spell-rec-label">
        {spell.recommended ? `★ ${t('Rekomenduojamas', 'Recommended')}:` : `${t('Situacinis', 'Situational')}:`}
      </span>{' '}
      <span>{tl(spell.recommendation, lang)}</span>
    </div>
  );
}

/** Target · range · area, effect, your roll and the target's roll for the hovered spell. */
function SpellFacts({ spell }: { spell: Spell }) {
  const r = useAbility(spellCard(spell));
  return r ? <div className="mt-1"><AbilityFacts r={r} compact /></div> : null;
}
