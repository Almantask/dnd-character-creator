import { useCallback } from 'react';
import glossary from '../../data/glossary-lt.json';
import { ARTISAN_TOOLS, BACKGROUNDS, CUSTOM_BACKGROUND_ID, GAMING_TOOLS, INSTRUMENT_TOOLS } from '../../data/backgrounds';
import { BACKGROUND_GUIDES } from '../../data/choiceGuides';
import type { Background, SkillId } from '../../data/types';
import { CAMPAIGN, LANGUAGE_POOL, NATIVE_LANGUAGE, languageName } from '../../data/zemaiciai-1398';
import { findDuplicates } from '../../engine/proficiencies';
import { useStore } from '../../store/characterStore';
import { CardPicker } from '../carousel/CardPicker';
import { Art, ChipSelect, InfoPopover, Panel, SourcePill, StepHeading, useLabel } from '../ui';
import { ChoiceGuideBlock, ChoiceList, StepGuide, profLabel, useDerived } from './shared';
import { backgroundCard } from '../../data/abilities';
import { AbilityCard } from '../abilities/AbilityCard';
import { getLang, t, tl } from '../../i18n';

const CUSTOM: Background = {
  id: CUSTOM_BACKGROUND_ID, name: { lt: 'Sava kilmė', en: 'Custom Background' }, source: 'PHB', skills: [], tools: [], languages: 0,
  feature: { lt: 'Pasirinkta savybė', en: 'Any feature', summary: '' }, equipment: [], gold: 10,
  lore: { get archetype() { return t('Papasakokite idėją — suderinsime kartu.', 'Pitch your idea — we will work it out together.'); } },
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
  const fields = useCallback((b: Background) => {
    const g = BACKGROUND_GUIDES[b.id];
    return [
      b.name.lt, b.name.en, b.feature.lt, b.feature.en,
      g?.what.lt, g?.what.en, g?.goodFor.lt, g?.goodFor.en,
    ];
  }, []);
  const dups = findDuplicates(d.agg, draft);
  const cb = draft.customBackground;

  const fixedLangs = [...d.agg.proficiencies.language.entries()].filter(([id, src]) => !src.every((s) => s === 'Kalbos') && !draft.languages.includes(id)).map(([id]) => id);
  const pool = LANGUAGE_POOL.filter((l) => !l.fantasy || rules.fantasyLanguages || (FANTASY_BY_RACE[draft.raceId] ?? []).includes(l.id));

  return (
    <div className="space-y-5">
      <StepHeading scene="background" title={t('3. Kilmė ir kalbos', '3. Background & Languages')} subtitle={t('Kuo veikėjas buvo prieš nuotykius?', 'Who was your character before adventuring?')} />

      <StepGuide
        character={t(
          'Parodo, kuo gyvenai iki nuotykių pradžios, kokius ryšius išsinešei iš praeities ir su kuo gali susikalbėti — nuo žemaičių ir rusėnų iki Ordino vokiečių ar lotyniškų raštų.',
          'Shows who you were before adventuring, the social ties you bring with you, and who you can speak with or read — from Samogitian and Ruthenian to Order German or Latin writs.',
        )}
        gameplay={t(
          'Suteikia 2 įgūdžius, įrankius ar kalbas, pradinės įrangos bei auksinų ir unikalią kilmės savybę, kuri dažniausiai praverčia už kovos ribų — miestuose, derybose ir kelionėse.',
          'Grants 2 skills, tool or language proficiencies, starting gear and gold, plus a unique Background Feature that shines outside combat — in towns, negotiations, and travel.',
        )}
      />

      <CardPicker
        label={t('Kilmės', 'Backgrounds')}
        items={items}
        getId={(b) => b.id}
        getTitle={(b) => L(b.name)}
        getTier={(b) => (b.lore?.hook ? 'gold' : b.source === 'PHB' ? 'bronze' : 'silver')}
        selectedId={draft.backgroundId}
        searchFields={fields}
        searchPlaceholder={t('Ieškoti kilmės (pvz. raštininkas, kalvis)…', 'Search backgrounds (e.g. sage, smith)…')}
        onSelect={(id) => update({ backgroundId: id })}
        renderAction={(b) => (
          <InfoPopover title={L(b.name)}>
            <ChoiceGuideBlock guide={BACKGROUND_GUIDES[b.id]} hideLore variant="popover" />
            {b.id !== CUSTOM_BACKGROUND_ID ? (
              <div className="text-sm">
                <div className="label mb-0.5">{t('Kilmės savybė', 'Background feature')}: {L(b.feature)}</div>
                <p>{b.feature.summary}</p>
              </div>
            ) : (
              <p className="text-sm">{CAMPAIGN.customBackgroundNote}</p>
            )}
          </InfoPopover>
        )}
        renderCard={(b, selected, titleTrigger) => (
          <div className="p-4 flex flex-col h-full">
            <Art kind="background" id={b.id} fallback="custom" className="art-emblem" />
            <h3 className="display text-2xl leading-tight text-center">{titleTrigger}</h3>
            <div className="flex flex-wrap justify-center gap-1.5 mt-2">
              {selected && <span className="pill pill-amber">✓ {t('Pasirinkta', 'Selected')}</span>}
              <SourcePill source={b.source} />
              {b.settingBonus && <span className="pill pill-lantern">Setting Bonus</span>}
            </div>
            {b.id !== CUSTOM_BACKGROUND_ID && (
              <div className="ui text-sm mt-2.5 space-y-0.5">
                <div><span className="text-bark">{t('Įgūdžiai', 'Skills')}:</span> {b.skills.map((s) => tl(glossary.skills[s])).join(', ') || t('pasirinktiniai', 'your choice')}</div>
                {(b.tools.length > 0 || b.toolChoices) && <div><span className="text-bark">{t('Įrankiai', 'Tools')}:</span> {[...b.tools.map((tlId) => profLabel('tool', tlId)), ...(b.toolChoices ? [t(`+${b.toolChoices.count} pasirinktinai`, `+${b.toolChoices.count} of your choice`)] : [])].join(', ')}</div>}
                {b.languages > 0 && <div><span className="text-bark">{t('Kalbos', 'Languages')}:</span> +{b.languages}</div>}
              </div>
            )}
            <ChoiceGuideBlock guide={BACKGROUND_GUIDES[b.id]} hideLore variant="card" />
          </div>
        )}
      />

      {draft.backgroundId === CUSTOM_BACKGROUND_ID && (
        <Panel art={<Art kind="background" id="custom" className="art-title" />} title={t('Sava kilmė', 'Custom Background')} aside={<InfoPopover title={t('Sava kilmė', 'Custom Background')}><p>{CAMPAIGN.customBackgroundNote}</p></InfoPopover>}>
          <ChoiceGuideBlock guide={BACKGROUND_GUIDES.custom} hideLore variant="panel" />
          <label className="block mb-3"><span className="label">{t('Pavadinimas', 'Title')}</span>
            <input className="field mt-1" value={cb.title} onChange={(e) => update({ customBackground: { ...cb, title: e.target.value } })} placeholder={t('pvz. Drevių bitininkas', 'e.g. Forest beekeeper')} />
          </label>
          <div className="label mb-1">{t('Du įgūdžiai', 'Two skills')}</div>
          <ChipSelect options={ALL_SKILLS} selected={cb.skills} max={2} onChange={(v) => update({ customBackground: { ...cb, skills: v as SkillId[] } })} render={(s) => profLabel('skill', s)} />
          <div className="label mt-3 mb-1">{t(`Iš viso du įrankiai ar kalbos — įrankių: ${cb.tools.length}, kalbų: ${cb.languages}`, `Two tools or languages in total — tools: ${cb.tools.length}, languages: ${cb.languages}`)}</div>
          <ChipSelect options={ALL_TOOLS} selected={cb.tools} max={2 - cb.languages} onChange={(v) => update({ customBackground: { ...cb, tools: v } })} render={(tlId) => profLabel('tool', tlId)} />
          <div className="flex gap-2 mt-2">
            {[0, 1, 2].map((n) => (
              <button key={n} type="button" className="chip" aria-pressed={cb.languages === n} disabled={n + cb.tools.length > 2}
                onClick={() => update({ customBackground: { ...cb, languages: n } })}>{t(`${n} kalb.`, `${n} lang.`)}</button>
            ))}
          </div>
          <label className="block mt-3"><span className="label">{t('Kilmės savybė, paimta iš bet kurios kilmės', 'Background feature taken from any background')}</span>
            <select className="field mt-1" value={cb.featureFrom} onChange={(e) => update({ customBackground: { ...cb, featureFrom: e.target.value } })}>
              <option value="">— {t('pasirinkite', 'choose')} —</option>
              {BACKGROUNDS.map((b) => <option key={b.id} value={b.id}>{L(b.feature)} — {L(b.name)}</option>)}
            </select>
          </label>
        </Panel>
      )}

      {(() => {
        const selectedBg = BACKGROUNDS.find((b) => b.id === draft.backgroundId);
        const featBg = BACKGROUNDS.find((b) => b.id === (draft.backgroundId === CUSTOM_BACKGROUND_ID ? cb.featureFrom : draft.backgroundId));
        return featBg ? (
          <Panel art={<Art kind="background" id={selectedBg?.id ?? 'custom'} fallback="custom" className="art-title" />} title={selectedBg ? `${L(selectedBg.name)} — ${t('kilmės savybė', 'background feature')}` : t('Kilmės savybė', 'Background feature')}>
            {selectedBg && (
              <ChoiceGuideBlock guide={BACKGROUND_GUIDES[selectedBg.id]} hideLore variant="panel" />
            )}
            <AbilityCard title={L(featBg.feature)} source={backgroundCard(featBg)}>
              <p>{featBg.feature.summary}</p>
            </AbilityCard>
          </Panel>
        ) : null;
      })()}

      <Panel title={t('Kilmės pasirinkimai', 'Background choices')}>
        <ChoiceList origins={['background']} />
        {!d.agg.pending.some((p) => p.origin === 'background') && <p className="italic text-bark text-sm">{t('Papildomų pasirinkimų nėra.', 'No extra choices.')}</p>}
      </Panel>

      {dups.length > 0 && (
        <Panel title={t('Pasikartojantys įgūdžiai', 'Duplicate proficiencies')} className="!border-crimson">
          <p className="text-sm mb-3">{t('Tą patį įgūdį suteikia ir rasė ar klasė, ir kilmė. Taisyklės leidžia vietoj pasikartojančio nemokamai pasirinkti kitą.', 'Your race or class and your background grant the same proficiency. The rules let you pick a different one instead of the duplicate.')}</p>
          {dups.map((dup) => {
            const options = (dup.kind === 'skill' ? ALL_SKILLS : ALL_TOOLS).filter((id) => id === dup.replacement || !(d.agg.proficiencies[dup.kind].has(id)));
            return (
              <div key={dup.key} className="mb-3">
                <div className="text-sm"><b>{profLabel(dup.kind, dup.id)}</b> — {dup.sources.join(' + ')}</div>
                <select className="field mt-1 max-w-sm" value={dup.replacement ?? ''} aria-label={`${t('Pakaitinis įgūdis vietoje', 'Replacement for')} ${profLabel(dup.kind, dup.id)}`}
                  onChange={(e) => update((c) => ({ replacements: { ...c.replacements, [dup.key]: e.target.value } }))}>
                  <option value="">— {t('pasirinkite pakaitinį', 'choose a replacement')} —</option>
                  {options.map((id) => <option key={id} value={id}>{profLabel(dup.kind, id)}</option>)}
                </select>
              </div>
            );
          })}
        </Panel>
      )}

      <Panel title={t('Kalbos', 'Languages')} aside={<span className={`pill ${draft.languages.length === d.agg.languageSlots ? 'pill-moss' : 'pill-amber'}`}>{draft.languages.length}/{d.agg.languageSlots} {t('pasirinkta', 'chosen')}</span>}>
        <div className="flex flex-wrap gap-2 mb-3">
          <span className="pill pill-moss">{tl(NATIVE_LANGUAGE)} — {t('gimtoji', 'native')}</span>
          {fixedLangs.map((id) => (
            <span key={id} className="pill pill-indigo">{languageName(id, getLang())}</span>
          ))}
        </div>
        <ChipSelect
          options={pool.map((l) => l.id).filter((id) => !fixedLangs.includes(id))}
          selected={draft.languages}
          max={d.agg.languageSlots}
          onChange={(v) => update({ languages: v })}
          render={(id) => { const l = pool.find((x) => x.id === id)!; const n = languageName(id, getLang()); return l.note ? `${n} — ${l.note}` : n; }}
        />
        {!rules.fantasyLanguages && <p className="text-xs italic mt-2 text-bark">{t('Klasikinės 5e fantastinės kalbos rodomos tik toms rasėms, kurios jas moka (visas galite įjungti „Šaltiniuose“).', 'Classic 5e fantasy languages only show for races that speak them (enable them all in Settings).')}</p>}
      </Panel>
    </div>
  );
}
