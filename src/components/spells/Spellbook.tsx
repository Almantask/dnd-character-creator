import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import glossary from '../../data/glossary-lt.json';
import type { Spell, SpellSchool } from '../../data/types';
import { useStore } from '../../store/characterStore';
import { Icon, SCHOOL_ICON, SourcePill } from '../ui';
import { spellCard } from '../../data/abilities';
import { AbilityFacts, useAbility } from '../abilities/AbilityCard';

const SCHOOLS = glossary.schools as Record<SpellSchool, { lt: string; en: string }>;
const SCHOOL_ORDER: SpellSchool[] = ['abj', 'con', 'div', 'enc', 'evo', 'ill', 'nec', 'trs'];
const TIME_LABEL: Record<string, string> = { A: 'Veiksmas', BA: 'Papild. veiksmas', R: 'Reakcija', min: '1+ min', hr: '1+ val' };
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
  /** Unlocked spell levels to split by (e.g. L1..Lmax for prepared spells). */
  levelTabs?: { level: number; count: number }[];
  activeLevel?: number | 'all';
  onLevel?: (l: number | 'all') => void;
}

/**
 * Open-spellbook spell picker: leather cover, two parchment pages with six spell seals each,
 * school bookmarks on the fore-edge, dog-ear corners to turn pages and a description strip at the bottom.
 */
export function Spellbook({ spells, selected, full, onToggle, school, onSchool, tabs, activeTab, onTab, heading, emptyText, levelTabs, activeLevel = 'all', onLevel }: Props) {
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
  const other = (s: Spell) => (lang === 'lt' ? s.name.en : s.name.lt);
  const schoolTitle = school === 'all' ? 'Visos mokyklos' : SCHOOLS[school].lt;

  return (
    <div ref={wrapRef} className="spellbook-wrap" data-spread={double ? 'double' : 'single'}>
      <div className="spellbook-tabs" role="tablist" aria-label="Burtų skirtukai">
        {tabs.map((t) => (
          <button key={t.id} type="button" role="tab" aria-selected={activeTab === t.id} className="spellbook-tab" onClick={() => onTab(t.id)}>
            <span>{t.label}</span>
            {t.need !== undefined && (
              <span className="spellbook-tab-count" data-done={t.have === t.need || undefined}>
                {t.have ?? 0}/{t.need}
              </span>
            )}
          </button>
        ))}
      </div>

      <div className="spellbook">
        {levelTabs && levelTabs.length > 0 && onLevel && (
          <div className="spellbook-levels" role="group" aria-label="Burtų lygiai">
            <button type="button" className="spellbook-level-btn" aria-pressed={activeLevel === 'all'} onClick={() => onLevel('all')}>
              Visi
            </button>
            {levelTabs.map((lt) => (
              <button key={lt.level} type="button" className="spellbook-level-btn" aria-pressed={activeLevel === lt.level} onClick={() => onLevel(lt.level)}>
                <span>L{lt.level}</span>
                {lt.count > 0 && <span className="spellbook-level-count">{lt.count}</span>}
              </button>
            ))}
          </div>
        )}
        <div className="spellbook-marks" role="group" aria-label="Burtų mokykla">
          <button type="button" className="spellbook-mark" data-school="all" aria-pressed={school === 'all'} onClick={() => onSchool('all')} title={`Visos mokyklos (${spells.length})`}>
            <Icon name="book" size={18} />
            <span className="spellbook-mark-label">Visos ({spells.length})</span>
            <span className="visually-hidden">Visos mokyklos ({spells.length})</span>
          </button>
          {SCHOOL_ORDER.map((k) => {
            const n = counts.get(k) ?? 0;
            return (
              <button key={k} type="button" className="spellbook-mark" data-school={k} aria-pressed={school === k} disabled={n === 0 && school !== k}
                onClick={() => onSchool(school === k ? 'all' : k)} title={`${SCHOOLS[k].lt} (${SCHOOLS[k].en}) — ${n}`}>
                <Icon name={SCHOOL_ICON[k]} size={18} />
                <span className="spellbook-mark-label">{SCHOOLS[k].lt} ({n})</span>
                <span className="visually-hidden">{SCHOOLS[k].lt} ({n})</span>
              </button>
            );
          })}
        </div>

        <div ref={spreadRef} key={`${current}-${double}`} className="spellbook-spread" data-dir={dir} onKeyDown={onKey}
          aria-label={`Burtų knyga, ${double ? `puslapiai ${current * 2 + 1}–${current * 2 + 2}` : `puslapis ${current + 1}`} iš ${double ? spreads * 2 : spreads}`} role="region">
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
                              <Icon name={SCHOOL_ICON[s.school]} size={34} strokeWidth={1.5} />
                              <span className="spell-level">{s.level === 0 ? 'T' : s.level}</span>
                              {(s.concentration || s.ritual) && (
                                <span className="spell-flags">{s.concentration && <span title="Susikaupimas">S</span>}{s.ritual && <span title="Ritualas">R</span>}</span>
                              )}
                              {on && <span className="spell-check"><Icon name="check" size={14} strokeWidth={3} /></span>}
                            </span>
                            <span className="spell-name">{name(s)}</span>
                            <span className="spell-meta">{s.level === 0 ? 'Triukas' : `${s.level} lyg.`} · {TIME_LABEL[s.castingTime]}</span>
                            <span className="visually-hidden">
                              {SCHOOLS[s.school].lt}. {s.concentration ? 'Susikaupimas. ' : ''}{s.ritual ? 'Ritualas. ' : ''}{s.range}, {s.duration}. {s.summary}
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
                    <button type="button" className="spellbook-corner" data-corner="prev" onClick={() => turn(-1, 'corner')} aria-label="Ankstesnis puslapis">
                      <Icon name="left" size={16} />
                    </button>
                  )}
                  <span className="spellbook-pageno num" aria-hidden="true">{pageNo} / {double ? spreads * 2 : spreads}</span>
                  {isLast && current < spreads - 1 && (
                    <button type="button" className="spellbook-corner" data-corner="next" onClick={() => turn(1, 'corner')} aria-label="Kitas puslapis">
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
                {other(detail) !== name(detail) && <i className="text-bark">({other(detail)})</i>}
                <span className="pill pill-indigo">{SCHOOLS[detail.school].lt}</span>
                <span className="pill pill-lantern">{detail.level === 0 ? 'Triukas' : `${detail.level} lyg.`}</span>
                {detail.concentration && <span className="pill pill-amber">[S] Susikaupimas</span>}
                {detail.ritual && <span className="pill pill-moss">[R] Ritualas</span>}
                <SourcePill source={detail.source} />
              </div>
              <SpellFacts spell={detail} />
              <div className="ui text-xs text-bark mt-1">{TIME_LABEL[detail.castingTime]} · {detail.range} · {detail.components} · {detail.duration}</div>
              <p className="text-sm mt-1">{detail.summary}</p>
            </>
          ) : (
            <div className="space-y-1.5">
              <p className="italic text-bark text-sm">Užveskite pelę, fokusuokite arba bakstelėkite burtą, kad pamatytumėte jo aprašymą ir metimus. Puslapius verskite apatiniais kampais arba ← →.</p>
              <p className="ui text-xs text-bark"><b>Žymėjimai:</b> <b>T</b> — Triukas (Cantrip) · <b>S</b> — Susikaupimas (Concentration) · <b>R</b> — Ritualas</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/** Target · range · area, effect, your roll and the target's roll for the hovered spell. */
function SpellFacts({ spell }: { spell: Spell }) {
  const r = useAbility(spellCard(spell));
  return r ? <div className="mt-1"><AbilityFacts r={r} compact /></div> : null;
}
