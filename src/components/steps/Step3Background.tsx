import { useCallback } from 'react';
import glossary from '../../data/glossary-lt.json';
import { ARTISAN_TOOLS, BACKGROUNDS, CUSTOM_BACKGROUND_ID, GAMING_TOOLS, INSTRUMENT_TOOLS } from '../../data/backgrounds';
import type { Background, SkillId } from '../../data/types';
import { CAMPAIGN, LANGUAGE_POOL, NATIVE_LANGUAGE, SECRET_LANGUAGES } from '../../data/zemaiciai-1398';
import { findDuplicates } from '../../engine/proficiencies';
import { useStore } from '../../store/characterStore';
import { CardPicker } from '../carousel/CardPicker';
import { ChipSelect, InfoPopover, Panel, SourcePill, StepHeading, useLabel } from '../ui';
import { ChoiceList, LoreBox, profLabel, useDerived } from './shared';
import { backgroundCard } from '../../data/abilities';
import { AbilityCard } from '../abilities/AbilityCard';

const CUSTOM: Background = {
  id: CUSTOM_BACKGROUND_ID, name: { lt: 'Sava kilmė', en: 'Custom Background' }, source: 'PHB', skills: [], tools: [], languages: 0,
  feature: { lt: 'Pasirinkta savybė', en: 'Any feature', summary: '' }, equipment: [], gold: 10,
  lore: { archetype: 'Papasakokite idėją — suderinsime kartu.' },
};

const ALL_SKILLS = Object.keys(glossary.skills) as SkillId[];
const ALL_TOOLS = [...ARTISAN_TOOLS, ...INSTRUMENT_TOOLS, ...GAMING_TOOLS, 'thievesTools', 'herbalismKit', 'disguiseKit', 'forgeryKit', 'navigatorsTools', 'vehiclesLand', 'vehiclesWater'];
/** Fantasy languages a race's own lore justifies even with the toggle off. */
const FANTASY_BY_RACE: Record<string, string[]> = {
  dwarf: ['dwarvish'], elf: ['elvish', 'sylvan'], halfElf: ['elvish', 'sylvan'], halfling: ['halfling'], gnome: ['gnomish'],
  halfOrc: ['orc'], tiefling: ['infernal'], dragonborn: ['draconic'], goliath: ['giant'], firbolg: ['giant', 'elvish', 'sylvan'],
};

export function Step3Background() {
  const draft = useStore((s) => s.draft);
  const rules = useStore((s) => s.rules);
  const update = useStore((s) => s.update);
  const L = useLabel();
  const d = useDerived();
  const items = [...BACKGROUNDS.filter((b) => rules.sources.includes(b.source)), CUSTOM];
  items.sort((a, b) => Number(!!b.lore?.hook) - Number(!!a.lore?.hook));
  const fields = useCallback((b: Background) => [b.name.lt, b.name.en, b.lore?.archetype, b.feature.lt], []);
  const dups = findDuplicates(d.agg, draft);
  const cb = draft.customBackground;

  const fixedLangs = [...d.agg.proficiencies.language.entries()].filter(([id, src]) => !src.every((s) => s === 'Kalbos') && !draft.languages.includes(id)).map(([id]) => id);
  const pool = LANGUAGE_POOL.filter((l) => !l.fantasy || rules.fantasyLanguages || (FANTASY_BY_RACE[draft.raceId] ?? []).includes(l.id));

  return (
    <div className="space-y-5">
      <StepHeading title="3. Kilmė ir kalbos" subtitle="Kuo veikėjas buvo prieš nuotykius?" />

      <CardPicker
        label="Kilmės"
        items={items}
        getId={(b) => b.id}
        getTitle={(b) => L(b.name)}
        getTier={(b) => (b.lore?.hook ? 'gold' : b.source === 'PHB' ? 'bronze' : 'silver')}
        selectedId={draft.backgroundId}
        searchFields={fields}
        searchPlaceholder="Ieškoti kilmės (pvz. raštininkas, sailor)…"
        onSelect={(id) => update({ backgroundId: id })}
        renderAction={(b) =>
          b.id !== CUSTOM_BACKGROUND_ID ? (
            <InfoPopover title={L(b.feature)}><p>{b.feature.summary}</p></InfoPopover>
          ) : null
        }
        renderCard={(b, selected, titleTrigger) => (
          <div className="p-4 flex flex-col h-full">
            <div className={b.id !== CUSTOM_BACKGROUND_ID ? 'pr-9' : ''}>
              <h3 className="display text-lg leading-tight">{titleTrigger}</h3>
            </div>
            <div className="flex flex-wrap gap-1.5 mt-2">
              {selected && <span className="pill pill-amber">✓ Pasirinkta</span>}
              <SourcePill source={b.source} />
              {b.settingBonus && <span className="pill pill-lantern">Setting Bonus</span>}
            </div>
            {b.id !== CUSTOM_BACKGROUND_ID && (
              <div className="ui text-sm mt-2.5 space-y-0.5">
                <div><span className="text-bark">Įgūdžiai:</span> {b.skills.map((s) => glossary.skills[s].lt).join(', ') || 'pasirinktiniai'}</div>
                {(b.tools.length > 0 || b.toolChoices) && <div><span className="text-bark">Įrankiai:</span> {[...b.tools.map((t) => profLabel('tool', t)), ...(b.toolChoices ? [`+${b.toolChoices.count} pasirinktinai`] : [])].join(', ')}</div>}
                {b.languages > 0 && <div><span className="text-bark">Kalbos:</span> +{b.languages}</div>}
              </div>
            )}
            {b.lore && <div className="mt-auto pt-2"><LoreBox archetype={b.lore.archetype} hook={b.lore.hook} /></div>}
          </div>
        )}
      />

      {draft.backgroundId === CUSTOM_BACKGROUND_ID && (
        <Panel title="Sava kilmė (Custom Background)" aside={<InfoPopover title="Sava kilmė"><p>{CAMPAIGN.customBackgroundNote}</p></InfoPopover>}>
          <label className="block mb-3"><span className="label">Pavadinimas</span>
            <input className="field mt-1" value={cb.title} onChange={(e) => update({ customBackground: { ...cb, title: e.target.value } })} placeholder="pvz. Drevių bitininkas" />
          </label>
          <div className="label mb-1">Du įgūdžiai</div>
          <ChipSelect options={ALL_SKILLS} selected={cb.skills} max={2} onChange={(v) => update({ customBackground: { ...cb, skills: v as SkillId[] } })} render={(s) => profLabel('skill', s)} />
          <div className="label mt-3 mb-1">Iš viso du įrankiai ar kalbos — įrankių: {cb.tools.length}, kalbų: {cb.languages}</div>
          <ChipSelect options={ALL_TOOLS} selected={cb.tools} max={2 - cb.languages} onChange={(v) => update({ customBackground: { ...cb, tools: v } })} render={(t) => profLabel('tool', t)} />
          <div className="flex gap-2 mt-2">
            {[0, 1, 2].map((n) => (
              <button key={n} type="button" className="chip" aria-pressed={cb.languages === n} disabled={n + cb.tools.length > 2}
                onClick={() => update({ customBackground: { ...cb, languages: n } })}>{n} kalb.</button>
            ))}
          </div>
          <label className="block mt-3"><span className="label">Kilmės savybė (feature), paimta iš bet kurios kilmės</span>
            <select className="field mt-1" value={cb.featureFrom} onChange={(e) => update({ customBackground: { ...cb, featureFrom: e.target.value } })}>
              <option value="">— pasirinkite —</option>
              {BACKGROUNDS.map((b) => <option key={b.id} value={b.id}>{L(b.feature)} — {b.name.lt}</option>)}
            </select>
          </label>
        </Panel>
      )}

      {(() => {
        const featBg = BACKGROUNDS.find((b) => b.id === (draft.backgroundId === CUSTOM_BACKGROUND_ID ? cb.featureFrom : draft.backgroundId));
        return featBg ? (
          <Panel title="Kilmės savybė">
            <AbilityCard title={L(featBg.feature)} subtitle={featBg.feature.en} source={backgroundCard(featBg)}>
              <p>{featBg.feature.summary}</p>
            </AbilityCard>
          </Panel>
        ) : null;
      })()}

      <Panel title="Kilmės pasirinkimai">
        <ChoiceList origins={['background']} />
        {!d.agg.pending.some((p) => p.origin === 'background') && <p className="italic text-bark text-sm">Papildomų pasirinkimų nėra.</p>}
      </Panel>

      {dups.length > 0 && (
        <Panel title="Pasikartojantys įgudimai (PHB p. 125)" className="!border-crimson">
          <p className="text-sm mb-3">Tą patį įgudimą suteikia keli šaltiniai. Pagal PHB vietoj jo galite nemokamai pasirinkti kitą.</p>
          {dups.map((dup) => {
            const options = (dup.kind === 'skill' ? ALL_SKILLS : ALL_TOOLS).filter((id) => id === dup.replacement || !(d.agg.proficiencies[dup.kind].has(id)));
            return (
              <div key={dup.key} className="mb-3">
                <div className="text-sm"><b>{profLabel(dup.kind, dup.id)}</b> — {dup.sources.join(' + ')}</div>
                <select className="field mt-1 max-w-sm" value={dup.replacement ?? ''} aria-label={`Pakaitinis įgudimas vietoje ${profLabel(dup.kind, dup.id)}`}
                  onChange={(e) => update((c) => ({ replacements: { ...c.replacements, [dup.key]: e.target.value } }))}>
                  <option value="">— pasirinkite pakaitinį —</option>
                  {options.map((id) => <option key={id} value={id}>{profLabel(dup.kind, id)}</option>)}
                </select>
              </div>
            );
          })}
        </Panel>
      )}

      <Panel title="Kalbos" aside={<span className={`pill ${draft.languages.length === d.agg.languageSlots ? 'pill-moss' : 'pill-amber'}`}>{draft.languages.length}/{d.agg.languageSlots} pasirinkta</span>}>
        <div className="flex flex-wrap gap-2 mb-3">
          <span className="pill pill-moss">{NATIVE_LANGUAGE} — gimtoji</span>
          {fixedLangs.map((id) => (
            <span key={id} className="pill pill-indigo">{SECRET_LANGUAGES[id === 'druidic' ? 'druid' : id === 'thievesCant' ? 'rogue' : ''] ?? LANGUAGE_POOL.find((l) => l.id === id)?.name ?? id}</span>
          ))}
        </div>
        <ChipSelect
          options={pool.map((l) => l.id).filter((id) => !fixedLangs.includes(id))}
          selected={draft.languages}
          max={d.agg.languageSlots}
          onChange={(v) => update({ languages: v })}
          render={(id) => { const l = pool.find((x) => x.id === id)!; return l.note ? `${l.name} — ${l.note}` : l.name; }}
        />
        {!rules.fantasyLanguages && <p className="text-xs italic mt-2 text-bark">Klasikinės 5e fantastinės kalbos rodomos tik toms rasėms, kurios jas moka (visas galite įjungti „Šaltiniuose“).</p>}
      </Panel>
    </div>
  );
}
