import { createContext, useContext, useMemo, type ReactNode } from 'react';
import type { CardSource } from '../../data/abilities';
import type { Ability, Item } from '../../data/types';
import { resolveAbility, type ResolvedAbility, type RollLine } from '../../engine/abilityInfo';
import type { Derived } from '../../engine/calculator';
import { useStore } from '../../store/characterStore';
import { InfoPopover } from '../ui';
import { parseDiceString, useDiceRoll } from '../sheet/DiceRollLog';
import { useDerived } from '../steps/shared';
import { t } from '../../i18n';

export interface CardOptions {
  /** Ability behind DC / spell attack for granted spells (racial, feat, subclass grants). */
  spellAbility?: Ability;
  /** Weapon cards: compute the attack for this weapon. */
  weapon?: Item;
  /** Spell cards: the spell's level and the slot level it is cast at. */
  spellLevel?: number;
  castLevel?: number;
}

/** Overrides whose numbers the cards use (the character sheet shows a saved character, not the draft). */
const CharacterCtx = createContext<{ d: Derived; level: number } | null>(null);

export function AbilityCharacterProvider({ d, level, children }: { d: Derived; level: number; children: ReactNode }) {
  const value = useMemo(() => ({ d, level }), [d, level]);
  return <CharacterCtx.Provider value={value}>{children}</CharacterCtx.Provider>;
}

/** Resolves a card for the current character; undefined when there is no card. */
export function useAbility(source: CardSource | undefined, opts: CardOptions = {}): ResolvedAbility | undefined {
  const override = useContext(CharacterCtx);
  const draftD = useDerived();
  const draftLevel = useStore((s) => s.draft.level);
  const d = override?.d ?? draftD;
  const level = override?.level ?? draftLevel;
  const { spellAbility, weapon, spellLevel, castLevel } = opts;
  return useMemo(
    () => (source ? resolveAbility(source.info, { d, level, spellAbility, weapon, spellLevel, castLevel }, source.fallback) : undefined),
    [source, d, level, spellAbility, weapon, spellLevel, castLevel],
  );
}

const KIND_PILL: Record<string, string> = {
  dmg: 'pill-crimson', heal: 'pill-moss', cc: 'pill-lantern', debuff: 'pill-lantern', buff: 'pill-amber', def: 'pill-indigo',
};

function Rolls({ title, lines }: { title: string; lines: RollLine[] }) {
  const dice = useDiceRoll();
  return (
    <div className="af-rolls">
      <div className="af-label">{title}</div>
      <ul>
        {lines.map((l, i) => {
          // Plain numbers (DC 13, 1 beam) are values, not rolls: only dice strings become roll buttons.
          const expr = l.roll ?? (l.value !== '—' && /\dd\d/.test(l.value) && parseDiceString(l.value) !== null ? l.value : undefined);
          const canRoll = !!(dice && expr);
          return (
            <li key={i}>
              <span className="af-roll-label">{l.label}</span>
              {l.value !== '—' && (
                <>
                  {' '}
                  {canRoll ? (
                    <button
                      type="button"
                      className="af-roll-value sheet-roll-inline font-bold"
                      title={`${t('Mesti', 'Roll')} ${expr}`}
                      onClick={() => dice.rollExpr(l.label, expr, undefined, l.note, l.apply ? { apply: l.apply } : undefined)}
                    >
                      {l.value}
                    </button>
                  ) : (
                    <b className="af-roll-value">{l.value}</b>
                  )}
                </>
              )}
              {l.note && <span className="af-roll-note"> — {l.note}</span>}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/**
 * The "at a glance" block shown before any details: target · range · area, what it does,
 * your roll with your exact numbers, what the target rolls, then the visual description.
 */
export function AbilityFacts({ r, compact = false }: { r: ResolvedAbility; compact?: boolean }) {
  return (
    <div className={`ability-facts${compact ? ' is-compact' : ''}`}>
      <dl className="af-where">
        <div><dt>{t('Taikinys', 'Target')}</dt><dd>{r.target}</dd></div>
        <div><dt>{t('Nuotolis', 'Range')}</dt><dd>{r.range}</dd></div>
        <div><dt>{t('Plotas', 'Area')}</dt><dd>{r.area || '—'}</dd></div>
      </dl>
      <div className="af-effect">
        <span className="af-kinds">
          {r.kinds.map((k) => <span key={k.id} className={`pill ${KIND_PILL[k.id] ?? 'pill-src'}`}>{k.label}</span>)}
        </span>
        {r.effect && <span>{r.effect}</span>}
      </div>
      <div className="af-roll-grid">
        <Rolls title={t('Tavo metimas', 'Your roll')} lines={r.yours} />
        <Rolls title={t('Taikinys meta', 'Target rolls')} lines={r.theirs} />
      </div>
      {r.upcast && <div className="af-upcast">{t('Naudojant aukštesnio lygio krūvį', 'At higher levels')}: {r.upcast}</div>}
      {r.visual && (
        <p className="af-visual">
          <span className="af-visual-tag">✦ {t('Kaip atrodo', 'Visual')}:</span>{' '}
          {r.visual}
        </p>
      )}
    </div>
  );
}

/** Full card: name, facts, then any details. Renders nothing extra when there is no card. */
export function AbilityCard({ title, subtitle, source, opts, compact, children }: {
  title: ReactNode;
  subtitle?: ReactNode;
  source: CardSource | undefined;
  opts?: CardOptions;
  compact?: boolean;
  children?: ReactNode;
}) {
  const r = useAbility(source, opts);
  return (
    <section className="ability-card">
      <header className="flex flex-wrap items-baseline gap-x-2">
        <h4 className="display text-base">{title}</h4>
        {subtitle && <span className="ui text-xs text-bark">{subtitle}</span>}
      </header>
      {r && <AbilityFacts r={r} compact={compact} />}
      {children && <div className="ability-details text-sm">{children}</div>}
    </section>
  );
}

/** One line for tight spots (list rows, option buttons): kinds · target · range · the key roll. */
export function AbilityLine({ source, opts }: { source: CardSource | undefined; opts?: CardOptions }) {
  const r = useAbility(source, opts);
  if (!r) return null;
  const mine = r.yours.find((l) => l.value !== '—');
  const theirs = r.theirs.find((l) => l.value !== '—');
  const bits = [r.target, r.range !== '—' ? r.range : '', mine ? `${mine.label}: ${mine.value}` : '', theirs ? `${theirs.label} ${theirs.value}` : '']
    .filter(Boolean);
  return (
    <span className="ability-line">
      {r.kinds.map((k) => <span key={k.id} className={`pill ${KIND_PILL[k.id] ?? 'pill-src'}`}>{k.label}</span>)}
      <span>{bits.join(' · ')}</span>
    </span>
  );
}

/** "?" button that opens the full card in a popover. */
export function AbilityPopover({ title, source, opts, children }: {
  title: string;
  source: CardSource | undefined;
  opts?: CardOptions;
  children?: ReactNode;
}) {
  const r = useAbility(source, opts);
  if (!r && !children) return null;
  return (
    <InfoPopover title={title}>
      {r && <AbilityFacts r={r} />}
      {children}
    </InfoPopover>
  );
}

/**
 * Expandable list row: the closed row shows the name and a one-line gist,
 * opening it shows the full facts block first, then the details.
 */
export function AbilityRow({ title, lead, source, opts, children }: {
  title: ReactNode;
  /** Small things before the name (level pill, source…). */
  lead?: ReactNode;
  source: CardSource | undefined;
  opts?: CardOptions;
  children?: ReactNode;
}) {
  const r = useAbility(source, opts);
  return (
    <details className="ability-row">
      <summary>
        <span className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
          {lead}
          <b>{title}</b>
          {r && <AbilityLine source={source} opts={opts} />}
        </span>
      </summary>
      <div className="ability-row-body">
        {r && <AbilityFacts r={r} />}
        {children && <div className="ability-details text-sm mt-1">{children}</div>}
      </div>
    </details>
  );
}
