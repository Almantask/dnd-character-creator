import { useState } from 'react';
import { spellCard } from '../../data/abilities';
import type { Ability, Character, Spell } from '../../data/types';
import { fmt, type Derived } from '../../engine/calculator';
import { bonusSpells, spellRows } from '../../engine/spellcasting';
import { AbilityRow } from '../abilities/AbilityCard';
import { abilityLabel, useLabel } from '../ui';

const MODEL_LT: Record<string, string> = {
  known: 'Žinomi burtai',
  prepared: 'Paruošiami burtai',
  spellbook: 'Burtų knyga',
  pact: 'Pakto magija (trumpas poilsis)',
};

const SPELL_COLUMNS = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8, 9],
];

interface DisplaySpell {
  spell: Spell;
  prepared: boolean;
  source?: string;
  spellAbility?: Ability;
}

export function SheetSpellsPage({ c, d }: { c: Character; d: Derived }) {
  const L = useLabel();
  const [showAllLevels, setShowAllLevels] = useState(false);
  const [spentSlots, setSpentSlots] = useState<Record<number, number>>({});
  const [spentPact, setSpentPact] = useState(0);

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

  const slotsForLevel = (lvl: number): number => {
    if (lvl === 0) return 0;
    if (pact) return pact.level === lvl ? pact.count : 0;
    return casting?.slots[lvl - 1] ?? 0;
  };

  const isLevelVisible = (lvl: number) =>
    showAllLevels || lvl === 0 || levels[lvl].length > 0 || slotsForLevel(lvl) > 0;

  return (
    <article className="sheet-page" aria-label="Burtų lapas — 3 puslapis">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
        <span className="sheet-page-tag !mb-0">3 puslapis · Burtų lapas</span>
        <label className="ui text-xs text-bark flex items-center gap-1.5 cursor-pointer sheet-no-print">
          <input type="checkbox" checked={showAllLevels} onChange={(e) => setShowAllLevels(e.target.checked)} />
          Rodyti visus lygius (0–9)
        </label>
      </div>

      {/* ---------- Standard 5e Page 3 Spellcasting Header ---------- */}
      <header className="sheet-spell-header">
        <div className="sheet-name-banner">
          <div className="min-w-0 flex-1">
            <h2 className="sheet-name-value">{casting?.label ?? 'Įgimti burtai'}</h2>
            <div className="sheet-meta-lbl">
              Burtų klasė {casting ? `· ${MODEL_LT[casting.sc.model] ?? ''}` : ''}
            </div>
          </div>
        </div>

        <div className="sheet-spell-stats">
          <div className="sheet-spell-stat">
            <div className="display text-xl font-bold">
              {casting ? abilityLabel(casting.sc.ability).short : '—'}
            </div>
            {casting && <div className="ui text-[0.66rem] text-bark">{abilityLabel(casting.sc.ability).lt}</div>}
            <div className="sheet-caption">Burtų savybė</div>
          </div>
          <div className="sheet-spell-stat">
            <div className="display text-2xl font-bold num">{casting ? casting.dc : '—'}</div>
            <div className="sheet-caption">Gelbėjimosi SK</div>
          </div>
          <div className="sheet-spell-stat">
            <div className="display text-2xl font-bold num">{casting ? fmt(casting.attack) : '—'}</div>
            <div className="sheet-caption">Burtų ataka</div>
          </div>
        </div>
      </header>

      {/* Warlock Pact Magic Slot Bar */}
      {pact && (
        <div className="mb-4 p-2.5 rounded bg-scroll border border-ink-line flex flex-wrap items-center justify-between gap-3">
          <div className="ui text-xs font-bold uppercase tracking-wider text-ink">
            Pakto lizdai ({pact.level} lygio) · Atsistato per trumpą poilsį
          </div>
          <div className="flex items-center gap-2">
            <span className="ui text-xs text-bark num">Išnaudota {spentPact}/{pact.count}</span>
            <div className="sheet-pip-group" role="group" aria-label="Pakto burtų lizdai">
              {Array.from({ length: pact.count }, (_, i) => (
                <button
                  key={i}
                  type="button"
                  className="sheet-pip is-square"
                  aria-pressed={i < spentPact}
                  aria-label={`Pakto lizdas ${i + 1}`}
                  onClick={() => setSpentPact(toggleCount(spentPact, i))}
                />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ---------- Standard 5e 3-Column Spell Grid ---------- */}
      {(() => {
        const renderLevel = (lvl: number) => {
          const slotMax = slotsForLevel(lvl);
          const spent = spentSlots[lvl] ?? 0;
          const list = levels[lvl];
          return (
            <section key={lvl} className="sheet-box" aria-label={lvl === 0 ? 'Triukai' : `${lvl} lygio burtai`}>
              <div className="sheet-spell-level-bar">
                <span className="sheet-spell-level-num num">{lvl}</span>
                <div className="sheet-spell-level-meta">
                  <span>{lvl === 0 ? 'Triukai (Cantrips)' : `${lvl} lygio burtai`}</span>
                  {lvl > 0 && slotMax > 0 && !pact && (
                    <span className="inline-flex items-center gap-1.5">
                      <span className="text-[0.68rem] text-bark num">Lizdai: {slotMax - spent}/{slotMax}</span>
                      <span className="sheet-pip-group sheet-no-print" role="group" aria-label={`${lvl} lygio burtų lizdai`}>
                        {Array.from({ length: slotMax }, (_, i) => (
                          <button
                            key={i}
                            type="button"
                            className="sheet-pip is-square"
                            aria-pressed={i < spent}
                            aria-label={`${lvl} lygio lizdas ${i + 1}`}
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
                  {list.map((row) => (
                    <li key={row.spell.id}>
                      <AbilityRow
                        title={L(row.spell.name)}
                        lead={
                          <span className="inline-flex items-center gap-1 shrink-0">
                            {lvl > 0 && (
                              <span
                                className="text-xs"
                                title={row.prepared ? 'Paruoštas' : 'Žinomas / knygoje'}
                                aria-label={row.prepared ? 'Paruoštas' : 'Neparuoštas'}
                              >
                                {row.prepared ? '●' : '○'}
                              </span>
                            )}
                            {row.spell.concentration && <span className="pill pill-lantern" title="Susikaupimas">S</span>}
                            {row.spell.ritual && <span className="pill pill-indigo" title="Ritualas">R</span>}
                            {row.source && <span className="pill pill-moss">{row.source}</span>}
                          </span>
                        }
                        source={spellCard(row.spell)}
                        opts={row.spellAbility ? { spellAbility: row.spellAbility } : undefined}
                      >
                        <p className="ui text-xs text-bark">{row.spell.range} · {row.spell.components} · {row.spell.duration}</p>
                        <p>{row.spell.summary}</p>
                      </AbilityRow>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-bark/70 italic py-1">—</p>
              )}
            </section>
          );
        };

        if (showAllLevels) {
          return (
            <div className="sheet-spell-grid">
              {SPELL_COLUMNS.map((colLevels, ci) => (
                <div key={ci} className="sheet-col">
                  {colLevels.map(renderLevel)}
                </div>
              ))}
            </div>
          );
        }

        const activeLevels = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter(isLevelVisible);
        return (
          <div className="sheet-spell-grid">
            {activeLevels.map(renderLevel)}
          </div>
        );
      })()}
    </article>
  );
}
