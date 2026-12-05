import { useMemo, useState } from 'react';
import { spellCard } from '../../data/abilities';
import type { Ability, Character, Spell, SpellSchool, SpellSelection } from '../../data/types';
import { fmt, type Derived } from '../../engine/calculator';
import { searchBy } from '../../engine/search';
import { bonusSpells, preparedPool, spellRows, type CastingInfo } from '../../engine/spellcasting';
import { useStore } from '../../store/characterStore';
import { AbilityRow } from '../abilities/AbilityCard';
import { Spellbook, type SpellbookTab } from '../spells/Spellbook';
import { Counter, Icon, Modal, SCHOOL_ICON, abilityName, abilityShort, useLabel } from '../ui';
import { PageCornerOrnaments, TaperedRule } from './SheetOrnaments';
import { CORE_HELP } from './statHelp';
import { useDiceRoll } from './DiceRollLog';
import { useStatTip } from './StatTip';
import { t, tl } from '../../i18n';

const MODEL_LT: Record<string, { lt: string; en: string }> = {
  known: { lt: 'Žinomi burtai', en: 'Known spells' },
  prepared: { lt: 'Paruošiami burtai', en: 'Prepared spells' },
  spellbook: { lt: 'Burtų knyga', en: 'Spellbook' },
  pact: { lt: 'Sandėrio magija (trumpas poilsis)', en: 'Pact magic (short rest)' },
};

interface DisplaySpell {
  spell: Spell;
  prepared: boolean;
  source?: string;
  spellAbility?: Ability;
}

export function SheetSpellsPage({ c, d }: { c: Character; d: Derived }) {
  const L = useLabel();
  const tip = useStatTip();
  const dice = useDiceRoll();
  const [spentSlots, setSpentSlots] = useState<Record<number, number>>({});
  const [spentPact, setSpentPact] = useState(0);
  const [editPreparedOpen, setEditPreparedOpen] = useState(false);

  const toggleCount = (current: number, index: number) => (index + 1 === current ? index : index + 1);

  // Merge class spells (with prepared state) + racial/feat/subclass bonus spells
  const baseRows = spellRows(c, d);
  const grantedMap = new Map(
    bonusSpells(d.agg)
      .filter((b) => b.spell)
      .map((b) => [b.id, { source: b.source, ability: b.ability }]),
  );

  const levels: DisplaySpell[][] = baseRows.map((rows) =>
    rows.map((r) => {
      const grant = grantedMap.get(r.spell.id);
      return {
        spell: r.spell,
        prepared: r.prepared,
        source: grant?.source,
        spellAbility: grant?.ability,
      };
    }),
  );

  const casting = d.casting;
  const pact = casting?.pact;
  const canEditPrepared = !!(casting && casting.prepared !== undefined && casting.maxSpellLevel > 0);
  const preparedCount = casting ? (c.spellsByClass[casting.classId]?.prepared.length ?? 0) : 0;

  const slotsForLevel = (lvl: number): number => {
    if (lvl === 0) return 0;
    if (pact) return pact.level === lvl ? pact.count : 0;
    return casting?.slots[lvl - 1] ?? 0;
  };

  const activeLevels = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter(
    (lvl) => lvl === 0 || levels[lvl].length > 0 || slotsForLevel(lvl) > 0,
  );

  return (
    <article className="sheet-page" aria-label={t('Burtų lapas — 3 puslapis', 'Spell sheet — page 3')}>
      <PageCornerOrnaments />

      <div className="sheet-page-tag">
        <Icon name="book" size={14} />
        {t('3 puslapis · Burtų lapas', 'Page 3 · Spell sheet')}
      </div>

      {/* ---------- Standard 5e Page 3 Spellcasting Header ---------- */}
      <header className="sheet-spell-header">
        <div className="sheet-name-banner" {...tip(CORE_HELP.spellClass)}>
          <div className="min-w-0 flex-1">
            <h2 className="sheet-name-value">{casting?.label ?? t('Įgimti burtai', 'Innate spells')}</h2>
            <div className="sheet-meta-lbl">
              {t('Burtų klasė', 'Spellcasting class')} {casting ? `· ${MODEL_LT[casting.sc.model] ? tl(MODEL_LT[casting.sc.model]) : ''}` : ''}
            </div>
            {canEditPrepared && (
              <button
                type="button"
                className="btn btn-dark !min-h-[1.9rem] !py-1 !px-2.5 !text-xs sheet-no-print mt-2"
                onClick={() => setEditPreparedOpen(true)}
              >
                {t('Keisti paruoštus', 'Change prepared')} ({preparedCount}/{casting!.prepared})
              </button>
            )}
          </div>
        </div>

        <div className="sheet-spell-stats">
          <button
            type="button"
            className="sheet-spell-stat sheet-rollable"
            disabled={!casting}
            onClick={() => casting && dice?.rollD20(`${t('Burtų savybė', 'Spellcasting ability')} (${abilityShort(casting.sc.ability)})`, d.mods[casting.sc.ability], t('Burtų patikrinimas', 'Spellcasting check'))}
            {...tip({
              ...CORE_HELP.spellAbility,
              detail: casting ? `${abilityName(casting.sc.ability)}: ${t('modifikatorius', 'modifier')} ${fmt(d.mods[casting.sc.ability])}` : undefined,
            })}
          >
            <div className="display text-xl font-bold">
              {casting ? abilityShort(casting.sc.ability) : '—'}
            </div>
            {casting && <div className="ui text-[0.66rem] sheet-muted">{abilityName(casting.sc.ability)}</div>}
            <div className="sheet-caption">{t('Burtų savybė', 'Spellcasting ability')}</div>
          </button>
          <div
            className="sheet-spell-stat"
            {...tip({
              ...CORE_HELP.spellDc,
              detail: casting ? `8 + ${d.pb} (${t('ĮP', 'PB')}) + ${d.mods[casting.sc.ability]} (${abilityShort(casting.sc.ability)}) = ${casting.dc}` : undefined,
            })}
          >
            <div className="display text-2xl font-bold num">{casting ? casting.dc : '—'}</div>
            <div className="sheet-caption">{t('Gelbėjimosi SK', 'Spell save DC')}</div>
          </div>
          <button
            type="button"
            className="sheet-spell-stat sheet-rollable"
            disabled={!casting}
            onClick={() => casting && dice?.rollD20(casting.label, casting.attack, t('Burtų ataka', 'Spell attack'))}
            {...tip({
              ...CORE_HELP.spellAttack,
              detail: casting ? `${t('Metimas', 'Roll')}: d20 ${fmt(casting.attack)} (${d.pb} ${t('ĮP', 'PB')} + ${d.mods[casting.sc.ability]} ${abilityShort(casting.sc.ability)})` : undefined,
            })}
          >
            <div className="display text-2xl font-bold num">{casting ? fmt(casting.attack) : '—'}</div>
            <div className="sheet-caption">{t('Burtų ataka', 'Spell attack bonus')}</div>
          </button>
        </div>
      </header>

      <TaperedRule />

      {/* Warlock Pact Magic Slot Bar */}
      {pact && (
        <div className="sheet-pact-bar" {...tip({ ...CORE_HELP.pactSlots, detail: t(`Liko ${pact.count - spentPact} iš ${pact.count} (${pact.level} lygio)`, `${pact.count - spentPact} of ${pact.count} left (level ${pact.level})`) })}>
          <div className="ui text-xs font-bold uppercase tracking-wider">
            {t(`Sandėrio lizdai (${pact.level} lygio) · atsinaujina po trumpo poilsio`, `Pact slots (level ${pact.level}) · recharge on a short rest`)}
          </div>
          <div className="flex items-center gap-2">
            <span className="ui text-xs sheet-muted num">{t('Išnaudota', 'Used')} {spentPact}/{pact.count}</span>
            <div className="sheet-pip-group" role="group" aria-label={t('Sandėrio burtų lizdai', 'Pact spell slots')}>
              {Array.from({ length: pact.count }, (_, i) => (
                <button
                  key={i}
                  type="button"
                  className="sheet-pip is-square"
                  aria-pressed={i < spentPact}
                  aria-label={`${t('Pakto lizdas', 'Pact slot')} ${i + 1}`}
                  onClick={() => setSpentPact(toggleCount(spentPact, i))}
                />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ---------- Standard 5e 3-Column Spell Grid ---------- */}
      <div className="sheet-spell-grid">
        {activeLevels.map((lvl) => {
          const slotMax = slotsForLevel(lvl);
          const spent = spentSlots[lvl] ?? 0;
          const list = levels[lvl];
          return (
            <section key={lvl} className="sheet-box" aria-label={lvl === 0 ? t('Triukai', 'Cantrips') : t(`${lvl} lygio burtai`, `Level ${lvl} spells`)}>
              <div
                className="sheet-spell-level-bar"
                {...tip(
                  lvl === 0
                    ? CORE_HELP.cantrips
                    : {
                        ...CORE_HELP.spellSlots,
                        detail: slotMax > 0 && !pact ? t(`${lvl} lygio lizdai: liko ${slotMax - spent} iš ${slotMax}`, `Level ${lvl} slots: ${slotMax - spent} of ${slotMax} left`) : undefined,
                      },
                )}
              >
                <span className="sheet-spell-level-num num">{lvl}</span>
                <div className="sheet-spell-level-meta">
                  <span>{lvl === 0 ? t('Triukai', 'Cantrips') : t(`${lvl} lygio burtai`, `Level ${lvl} spells`)}</span>
                  {lvl > 0 && slotMax > 0 && !pact && (
                    <span className="inline-flex items-center gap-1.5">
                      <span className="text-[0.68rem] sheet-muted num">{t('Lizdai', 'Slots')}: {slotMax - spent}/{slotMax}</span>
                      <span className="sheet-pip-group sheet-no-print" role="group" aria-label={t(`${lvl} lygio burtų lizdai`, `Level ${lvl} spell slots`)}>
                        {Array.from({ length: slotMax }, (_, i) => (
                          <button
                            key={i}
                            type="button"
                            className="sheet-pip is-square"
                            aria-pressed={i < spent}
                            aria-label={t(`${lvl} lygio lizdas ${i + 1}`, `Level ${lvl} slot ${i + 1}`)}
                            onClick={() => setSpentSlots((prev) => ({ ...prev, [lvl]: toggleCount(spent, i) }))}
                          />
                        ))}
                      </span>
                    </span>
                  )}
                </div>
              </div>

              {list.length > 0 ? (
                <ul className="text-sm">
                  {list.map((row) => {
                    const schoolIcon = SCHOOL_ICON[row.spell.school];
                    return (
                      <li key={row.spell.id}>
                        <AbilityRow
                          title={L(row.spell.name)}
                          lead={
                            <span className="inline-flex items-center gap-1 shrink-0">
                              {lvl > 0 && (
                                <span
                                  className="text-xs"
                                  style={{ color: row.prepared ? 'var(--sh-accent)' : 'var(--sh-muted)' }}
                                  title={row.prepared ? t('Paruoštas', 'Prepared') : t('Žinomas / knygoje', 'Known / in book')}
                                  aria-label={row.prepared ? t('Paruoštas', 'Prepared') : t('Neparuoštas', 'Not prepared')}
                                >
                                  {row.prepared ? '●' : '○'}
                                </span>
                              )}
                              {schoolIcon && <Icon name={schoolIcon} size={13} className="sheet-muted shrink-0" />}
                              {row.spell.concentration && <span className="pill pill-lantern" title={t('Susikaupimas', 'Concentration')}>{t('S', 'C')}</span>}
                              {row.spell.ritual && <span className="pill pill-indigo" title={t('Ritualas', 'Ritual')}>R</span>}
                              {row.source && <span className="pill pill-moss">{row.source}</span>}
                            </span>
                          }
                          source={spellCard(row.spell)}
                          opts={row.spellAbility ? { spellAbility: row.spellAbility } : undefined}
                        >
                          <p className="ui text-xs sheet-muted">{row.spell.range} · {row.spell.components} · {row.spell.duration}</p>
                          <p>{row.spell.summary}</p>
                        </AbilityRow>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="text-xs sheet-muted italic opacity-75 py-1">—</p>
              )}
            </section>
          );
        })}
      </div>

      {canEditPrepared && casting && editPreparedOpen && (
        <PreparedSpellsModal
          c={c}
          d={d}
          casting={casting}
          open
          onClose={() => setEditPreparedOpen(false)}
        />
      )}
    </article>
  );
}

const EMPTY_SEL: SpellSelection = { cantrips: [], known: [], spellbook: [], prepared: [] };

function PreparedSpellsModal({ c, d, casting, open, onClose }: {
  c: Character;
  d: Derived;
  casting: CastingInfo;
  open: boolean;
  onClose: () => void;
}) {
  const replaceSaved = useStore((s) => s.replaceSaved);
  const sel = c.spellsByClass[casting.classId] ?? EMPTY_SEL;
  const [draftPrepared, setDraftPrepared] = useState<string[]>(sel.prepared);
  const [q, setQ] = useState('');
  const [level, setLevel] = useState<number>(1);
  const [school, setSchool] = useState<SpellSchool | 'all'>('all');

  const pool = useMemo(() => preparedPool(c, casting, d.agg), [c, casting, d.agg]);
  const cap = casting.prepared ?? 0;
  const effectiveLevel = Math.min(level, Math.max(1, casting.maxSpellLevel));

  const filtered = useMemo(
    () =>
      searchBy(pool, q, (s) => [s.name.lt, s.name.en, s.summary])
        .filter((s) => s.level === effectiveLevel)
        .sort((a, b) => a.level - b.level || a.name.lt.localeCompare(b.name.lt, 'lt')),
    [pool, q, effectiveLevel],
  );

  const selectedSet = new Set(draftPrepared);
  const tabs: SpellbookTab[] = Array.from({ length: casting.maxSpellLevel }, (_, i) => i + 1).map((lvl) => ({
    id: String(lvl),
    label: t(`${lvl} lyg.`, `Lvl ${lvl}`),
    have: pool.filter((s) => s.level === lvl && selectedSet.has(s.id)).length,
  }));

  const toggle = (id: string) => {
    const on = draftPrepared.includes(id);
    if (!on && draftPrepared.length >= cap) return;
    setDraftPrepared(on ? draftPrepared.filter((x) => x !== id) : [...draftPrepared, id]);
  };

  const save = () => {
    const nextSel: SpellSelection = { ...sel, prepared: draftPrepared };
    replaceSaved({
      ...c,
      spellsByClass: { ...c.spellsByClass, [casting.classId]: nextSel },
      updatedAt: new Date().toISOString(),
    });
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      wide
      title={`${t('Paruošti burtai', 'Prepared spells')} · ${casting.label}`}
      footer={
        <>
          <button type="button" className="btn btn-ghost" onClick={onClose}>{t('Atšaukti', 'Cancel')}</button>
          <button type="button" className="btn btn-primary" onClick={save}>{t('Išsaugoti', 'Save')}</button>
        </>
      }
    >
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Counter have={draftPrepared.length} need={cap} label={t('Paruošti', 'Prepared')} />
          <div className="search-wrap flex-1 min-w-[12rem] max-w-sm">
            <Icon name="search" size={16} className="search-icon" />
            <input
              type="search"
              className="field"
              placeholder={t('Ieškoti burto (LT / EN)…', 'Search spells…')}
              value={q}
              onChange={(e) => setQ(e.target.value)}
              aria-label={t('Ieškoti burto', 'Search spells')}
            />
            {q && (
              <button type="button" className="search-clear" aria-label={t('Išvalyti paiešką', 'Clear search')} onClick={() => setQ('')}>
                <Icon name="close" size={14} />
              </button>
            )}
          </div>
        </div>

        <Spellbook
          spells={filtered}
          selected={draftPrepared}
          full={draftPrepared.length >= cap}
          onToggle={toggle}
          school={school}
          onSchool={setSchool}
          tabs={tabs}
          activeTab={String(effectiveLevel)}
          onTab={(id) => setLevel(Number(id))}
          heading={<>{t('Paruošti', 'Prepared')} · L{effectiveLevel} <span className="num">{draftPrepared.length}/{cap}</span></>}
          emptyText={casting.spellbookSize ? t('Burtų knygoje šio lygio burtų nėra.', 'No spells of this level in your spellbook.') : t('Nieko nerasta.', 'Nothing found.')}
        />
      </div>
    </Modal>
  );
}
