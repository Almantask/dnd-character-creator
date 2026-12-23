import { useMemo } from 'react';
import glossary from '../../data/glossary-lt.json';
import { SPELLS } from '../../data/spells';
import type { ChoiceGuide } from '../../data/choiceGuides';
import type { Ability, EffectOrigin, ProficiencyKind } from '../../data/types';
import { ABILITIES } from '../../data/types';
import { derive } from '../../engine/calculator';
import type { PendingChoice } from '../../engine/effectsReducer';
import { heldElsewhere } from '../../engine/proficiencies';
import { useStore } from '../../store/characterStore';
import { ChipSelect, Icon, InfoPopover, abilityName, skillLabel, toolLabel, useLabel } from '../ui';
import { t, tl } from '../../i18n';
import { ARTISAN_TOOLS, GAMING_TOOLS, INSTRUMENT_TOOLS } from '../../data/backgrounds';
import { MARTIAL_WEAPONS, SIMPLE_WEAPONS, ITEM_BY_ID } from '../../data/equipment';
import { optionCard, spellCard } from '../../data/abilities';
import { AbilityCard, AbilityLine, AbilityRow } from '../abilities/AbilityCard';
import { SpellRecommendationNote } from '../spells/Spellbook';

export function useDerived() {
  const draft = useStore((s) => s.draft);
  const lang = useStore((s) => s.lang);
  return useMemo(() => derive(draft), [draft, lang]);
}

const ALL_SKILLS = Object.keys(glossary.skills);
const ALL_TOOLS = [...ARTISAN_TOOLS, ...INSTRUMENT_TOOLS, ...GAMING_TOOLS, 'thievesTools', 'herbalismKit', 'disguiseKit', 'forgeryKit', 'poisonersKit', 'navigatorsTools', 'vehiclesLand', 'vehiclesWater'];

function optionsFor(kind: ProficiencyKind, from?: string[]): string[] {
  if (from) return from;
  if (kind === 'skill') return ALL_SKILLS;
  if (kind === 'tool') return ALL_TOOLS;
  if (kind === 'weapon') return [...SIMPLE_WEAPONS, ...MARTIAL_WEAPONS];
  return [];
}

export function profLabel(kind: ProficiencyKind, id: string): string {
  if (kind === 'skill') return skillLabel(id) ? tl(skillLabel(id)) : id;
  if (kind === 'weapon') return ITEM_BY_ID[id] ? tl(ITEM_BY_ID[id].name) : tl(toolLabel(id));
  if (kind === 'save') return glossary.abilities[id as Ability] ? tl(glossary.abilities[id as Ability]) : id;
  return tl(toolLabel(id));
}

export function isChoiceComplete(p: PendingChoice): boolean {
  const e = p.effect;
  const need = e.count;
  return p.selected.length >= need;
}

/** Renders every pending choice from the given origins. */
export function ChoiceList({ origins, exclude = [] }: { origins: EffectOrigin[]; exclude?: string[] }) {
  const d = useDerived();
  const setChoice = useStore((s) => s.setChoice);
  const L = useLabel();
  const pending = d.agg.pending.filter((p) => origins.includes(p.origin) && !exclude.some((x) => p.key.endsWith(x)));
  if (pending.length === 0) return null;

  return (
    <div className="space-y-4">
      {pending.map((p) => {
        const e = p.effect;
        const head = (title: string) => (
          <div className="flex items-center gap-2 mb-2">
            <span className="label">{title}</span>
            <span className={`pill ${isChoiceComplete(p) ? 'pill-moss' : 'pill-amber'}`}>{p.selected.length}/{e.count}</span>
            <span className="text-xs text-bark italic">— {p.source}</span>
          </div>
        );
        if (e.type === 'statChoice') {
          const from = e.from ?? ABILITIES;
          return (
            <div key={p.key}>
              {head(`${t('Savybių padidinimas', 'Ability Score Increase')} +${e.value}${e.count > 1 ? t(` (${e.count} skirtingoms savybėms)`, ` (${e.count} different abilities)`) : ''}`)}
              <ChipSelect
                options={from}
                selected={p.selected}
                max={e.count}
                onChange={(v) => setChoice(p.key, v)}
                disabled={(a) => p.key.endsWith('flex1') && (d.agg.pending.find((x) => x.key === 'race:flex2')?.selected.includes(a) ?? false)}
                render={(a) => abilityName(a as Ability)}
              />
            </div>
          );
        }
        if (e.type === 'proficiencyChoice' || e.type === 'expertiseChoice') {
          const kind: ProficiencyKind = e.type === 'proficiencyChoice' ? e.kind : 'skill';
          let options = e.type === 'proficiencyChoice' ? optionsFor(kind, e.from) : [...d.agg.proficiencies.skill.keys()].filter((s) => ALL_SKILLS.includes(s));
          if (e.type === 'expertiseChoice' && e.includeThievesTools && d.agg.proficiencies.tool.has('thievesTools')) options = [...options, 'thievesTools'];
          const held = e.type === 'proficiencyChoice' ? heldElsewhere(d.agg, kind, p.selected) : new Set<string>();
          const otherExpertise = e.type === 'expertiseChoice' ? new Set([...d.agg.expertise].filter((x) => !p.selected.includes(x))) : new Set<string>();
          return (
            <div key={p.key}>
              {head(e.type === 'expertiseChoice' ? t('Meistriškumas', 'Expertise') : kind === 'skill' ? t('Įgūdžiai', 'Skills') : kind === 'tool' ? t('Įrankiai', 'Tools') : t('Ginklai', 'Weapons'))}
              <ChipSelect
                options={options}
                selected={p.selected}
                max={e.count}
                onChange={(v) => setChoice(p.key, v)}
                disabled={(id) => held.has(id) || otherExpertise.has(id)}
                render={(id) => profLabel(id === 'thievesTools' ? 'tool' : kind, id)}
              />
            </div>
          );
        }
        if (e.type === 'featureChoice') {
          return (
            <div key={p.key}>
              {head(L(e.label))}
              <div className="grid gap-2" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(13rem, 1fr))' }}>
                {e.options.map((o) => {
                  const on = p.selected.includes(o.id);
                  const blocked = !on && e.count > 1 && p.selected.length >= e.count;
                  const card = optionCard(e.id, o);
                  return (
                    <button
                      key={o.id}
                      type="button"
                      aria-pressed={on}
                      disabled={blocked}
                      onClick={() => setChoice(p.key, on ? p.selected.filter((x) => x !== o.id) : e.count === 1 ? [o.id] : [...p.selected, o.id])}
                      className={`inset-scroll text-left p-2 ${on ? 'ring-3 ring-amber' : ''} ${blocked ? 'opacity-50' : ''}`}
                    >
                      <div className="font-bold">{on ? '✓ ' : ''}{L(o.name)}</div>
                      <AbilityLine source={card} />
                      {o.summary && <div className="text-sm text-bark">{o.summary}</div>}
                      {card?.info.visual && <div className="text-xs italic text-bark/90 mt-1">✦ {card.info.visual}</div>}
                    </button>
                  );
                })}
              </div>
              {e.options.filter((o) => p.selected.includes(o.id) && optionCard(e.id, o)).length > 0 && (
                <div className="grid gap-2 mt-2" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(20rem, 1fr))' }}>
                  {e.options.filter((o) => p.selected.includes(o.id)).map((o) => {
                    const card = optionCard(e.id, o);
                    return card ? <AbilityCard key={o.id} title={`✓ ${L(o.name)}`} source={card} /> : null;
                  })}
                </div>
              )}
            </div>
          );
        }
        if (e.type === 'spellChoice') {
          const list = SPELLS.filter((s) => s.level === e.level && (!p.spellClass || s.classes.includes(p.spellClass)) && (!e.schools || e.schools.includes(s.school)));
          return (
            <div key={p.key}>
              {head(e.level === 0 ? t('Burtelis', 'Cantrip') : t(`${e.level} lygio burtas`, `Level ${e.level} spell`))}
              {!p.spellClass && e.fromClass?.startsWith('$') ? (
                <p className="text-sm italic text-bark">{t('Pirmiausia pasirinkite klasę aukščiau.', 'Choose a class above first.')}</p>
              ) : (
                <ChipSelect options={list.map((s) => s.id)} selected={p.selected} max={e.count} onChange={(v) => setChoice(p.key, v)} render={(id) => { const sp = SPELLS.find((s) => s.id === id)!; return `${sp.recommended ? '★ ' : ''}${L(sp.name)}`; }} />
              )}
              {p.selected.map((id) => SPELLS.find((s) => s.id === id)).filter((s) => !!s).map((s) => (
                <AbilityRow key={s.id} title={L(s.name)} lead={s.recommended ? <span className="pill pill-amber">★</span> : undefined} source={spellCard(s)} opts={{ spellAbility: e.ability }}>
                  <p className="ui text-xs text-bark">{s.range} · {s.components} · {s.duration}</p>
                  <p>{s.summary}</p>
                  <SpellRecommendationNote spell={s} />
                </AbilityRow>
              ))}
            </div>
          );
        }
        return null;
      })}
    </div>
  );
}

export function LoreBox({ archetype, note, hook }: { archetype: string; note?: string; hook?: string }) {
  return (
    <div className="mt-2 rounded border-l-4 border-indigo bg-linen/80 p-2 text-sm">
      <div className="flex items-center gap-1"><span className="pill pill-indigo">Žemaitija 1398</span></div>
      <div className="mt-1 font-semibold text-indigo">{archetype}</div>
      {note && <div className="italic text-bark">{note}</div>}
      {hook && <div className="mt-1"><span className="label">{t('Istorijos užuomazga', 'Story hook')}:</span> <span className="italic">{hook}</span></div>}
    </div>
  );
}

/**
 * Structured explanation block ("Kas tai" / "Kam tinka" / "Lore") used on race, class,
 * and background cards, popovers, and selected summary panels.
 */
export function ChoiceGuideBlock({
  guide,
  archetype,
  hook,
  unmappedNote,
  hideLore = false,
  variant = 'card',
}: {
  guide?: ChoiceGuide;
  archetype?: string;
  hook?: string;
  unmappedNote?: boolean;
  hideLore?: boolean;
  variant?: 'card' | 'panel' | 'popover';
}) {
  const L = useLabel();
  const loreSection = !hideLore && (archetype || guide?.lore || hook) && (
    <div className="guide-lore">
      <div className="flex items-center gap-1.5 flex-wrap">
        <span className="pill pill-indigo">Žemaitija 1398</span>
        <span className="guide-tag text-indigo">{t('Lore', 'Lore')}</span>
      </div>
      {archetype && <div className="mt-1 font-semibold text-indigo text-sm leading-snug">{archetype}</div>}
      {guide?.lore && <p className="mt-1 text-sm text-ink/90 leading-snug">{L(guide.lore)}</p>}
      {hook && (
        <p className="mt-1.5 text-xs leading-snug">
          <span className="label">{t('Istorijos užuomazga', 'Story hook')}:</span>{' '}
          <span className="italic text-bark">{hook}</span>
        </p>
      )}
      {unmappedNote && (
        <p className="mt-1 text-xs italic text-bark">
          {t('Rasei be fiksuoto atitikmens vietą pasaulyje galima laisvai priderinti kartu su vedėju.', 'A race without a fixed campaign entry can be freely woven into the world with your DM.')}
        </p>
      )}
    </div>
  );

  if (!guide?.what && !guide?.goodFor && !loreSection) return null;

  if (variant === 'panel') {
    const cols = [guide?.what, guide?.goodFor, loreSection].filter(Boolean).length;
    const gridCols = cols >= 3 ? 'md:grid-cols-3' : cols === 2 ? 'md:grid-cols-2' : '';
    return (
      <div className={`grid grid-cols-1 ${gridCols} gap-2.5 mb-4`}>
        {guide?.what && (
          <div className="guide-box guide-box-what">
            <div className="guide-tag text-bark">{t('Kas tai', 'What it is')}</div>
            <p className="text-sm text-ink leading-snug mt-0.5">{L(guide.what)}</p>
          </div>
        )}
        {guide?.goodFor && (
          <div className="guide-box guide-box-fit">
            <div className="guide-tag text-moss">{t('Kam tinka', 'Good for')}</div>
            <p className="text-sm text-ink leading-snug mt-0.5">{L(guide.goodFor)}</p>
          </div>
        )}
        {loreSection}
      </div>
    );
  }

  return (
    <div className={variant === 'popover' ? 'space-y-2 mb-3' : 'flex flex-col flex-1 gap-2 mt-2.5'}>
      {guide?.what && (
        <div className="guide-box guide-box-what">
          <div className="guide-tag text-bark">{t('Kas tai', 'What it is')}</div>
          <p className="text-sm text-ink leading-snug mt-0.5">{L(guide.what)}</p>
        </div>
      )}
      {guide?.goodFor && (
        <div className="guide-box guide-box-fit">
          <div className="guide-tag text-moss">{t('Kam tinka', 'Good for')}</div>
          <p className="text-sm text-ink leading-snug mt-0.5">{L(guide.goodFor)}</p>
        </div>
      )}
      {loreSection && <div className={variant === 'card' ? 'mt-auto' : undefined}>{loreSection}</div>}
    </div>
  );
}

export function NoMapping() {
  return <p className="mt-2 text-xs italic text-bark">{t('„Rasei ar klasei be atitikmens vietą sugalvosime kartu.“', '“We will find a place in the setting for this together.”')}</p>;
}

/** Compact stage guide explaining what this step means for the character and for D&D 5e gameplay. */
export function StepGuide({ character, gameplay, note }: { character: string; gameplay: string; note?: string }) {
  return (
    <details className="hud-panel step-guide" open>
      <summary className="step-guide-head">
        <span className="inline-flex items-center gap-2 min-w-0">
          <Icon name="book" size={15} className="text-gold-bright shrink-0" />
          <span className="hud-title">{t('Ką lemia šis žingsnis', 'Why this step matters')}</span>
        </span>
        <span className="step-guide-toggle ui text-xs text-scroll/85 inline-flex items-center gap-1 shrink-0" aria-hidden="true">
          <Icon name="down" size={14} className="step-guide-chevron" />
        </span>
      </summary>
      <div className="step-guide-body">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          <div className="step-guide-col">
            <div className="step-guide-label">
              <Icon name="hero" size={14} className="text-gold-bright shrink-0" />
              <span>{t('Veikėjui', 'For your character')}</span>
            </div>
            <p className="text-sm text-linen/90 leading-relaxed">{character}</p>
          </div>
          <div className="step-guide-col">
            <div className="step-guide-label">
              <Icon name="pb" size={14} className="text-gold-bright shrink-0" />
              <span>{t('Žaidimui', 'For gameplay')}</span>
            </div>
            <p className="text-sm text-linen/90 leading-relaxed">{gameplay}</p>
          </div>
        </div>
        {note && <p className="step-guide-note text-xs text-scroll italic">{note}</p>}
      </div>
    </details>
  );
}

export { InfoPopover };
