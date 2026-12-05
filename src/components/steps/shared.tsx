import { useMemo } from 'react';
import glossary from '../../data/glossary-lt.json';
import { SPELLS } from '../../data/spells';
import type { Ability, EffectOrigin, ProficiencyKind } from '../../data/types';
import { ABILITIES } from '../../data/types';
import { derive } from '../../engine/calculator';
import type { PendingChoice } from '../../engine/effectsReducer';
import { heldElsewhere } from '../../engine/proficiencies';
import { useStore } from '../../store/characterStore';
import { ChipSelect, InfoPopover, abilityName, skillLabel, toolLabel, useLabel } from '../ui';
import { t, tl } from '../../i18n';
import { ARTISAN_TOOLS, GAMING_TOOLS, INSTRUMENT_TOOLS } from '../../data/backgrounds';
import { MARTIAL_WEAPONS, SIMPLE_WEAPONS, ITEM_BY_ID } from '../../data/equipment';
import { optionCard, spellCard } from '../../data/abilities';
import { AbilityCard, AbilityLine, AbilityRow } from '../abilities/AbilityCard';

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
                      <AbilityLine source={optionCard(e.id, o)} />
                      {o.summary && <div className="text-sm text-bark">{o.summary}</div>}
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
              {head(e.level === 0 ? t('Triukas', 'Cantrip') : t(`${e.level} lygio burtas`, `Level ${e.level} spell`))}
              {!p.spellClass && e.fromClass?.startsWith('$') ? (
                <p className="text-sm italic text-bark">{t('Pirmiausia pasirinkite klasę aukščiau.', 'Choose a class above first.')}</p>
              ) : (
                <ChipSelect options={list.map((s) => s.id)} selected={p.selected} max={e.count} onChange={(v) => setChoice(p.key, v)} render={(id) => L(SPELLS.find((s) => s.id === id)!.name)} />
              )}
              {p.selected.map((id) => SPELLS.find((s) => s.id === id)).filter((s) => !!s).map((s) => (
                <AbilityRow key={s.id} title={L(s.name)} source={spellCard(s)} opts={{ spellAbility: e.ability }}>
                  <p className="ui text-xs text-bark">{s.range} · {s.components} · {s.duration}</p>
                  <p>{s.summary}</p>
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
      {hook && <div className="mt-1"><span className="label">{t('Kabliukas istorijai', 'Story hook')}:</span> <span className="italic">{hook}</span></div>}
    </div>
  );
}

export function NoMapping() {
  return <p className="mt-2 text-xs italic text-bark">{t('„Rasei ar klasei be atitikmens vietą sugalvosime kartu.“', '“We will find a place in the setting for this together.”')}</p>;
}

export { InfoPopover };
