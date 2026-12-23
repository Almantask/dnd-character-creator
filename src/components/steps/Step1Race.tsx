import { RACES } from '../../data/races';
import { RACE_GUIDES, SUBRACE_GUIDES } from '../../data/choiceGuides';
import type { Race, Subrace } from '../../data/types';
import { HOMELANDS, SETTING_BRIEF } from '../../data/zemaiciai-1398';
import { usesFlexibleAsi } from '../../engine/effectsReducer';
import { useStore } from '../../store/characterStore';
import { CardPicker } from '../carousel/CardPicker';
import { InfoPopover, Panel, SourcePill, StepHeading, abilityShort, sizeLabel, useLabel } from '../ui';
import { ChoiceGuideBlock, ChoiceList, StepGuide } from './shared';
import { traitCard } from '../../data/abilities';
import { AbilityRow } from '../abilities/AbilityCard';
import { t } from '../../i18n';
import { ct } from '../../data/localize';

/** Hand-drawn emblem per race, keyed by race id. */
const EMBLEMS = import.meta.glob<string>('../../assets/zolynas/race/*.webp', { eager: true, query: '?url', import: 'default' });
const raceEmblem = (id: string) => EMBLEMS[`../../assets/zolynas/race/${id}.webp`];


function asiSummary(r: Race): string {
  const parts = r.effects.filter((e) => e.type === 'statBonus').map((e) => (e.type === 'statBonus' ? `${abilityShort(e.ability)} +${e.value}` : ''));
  return parts.length ? parts.join(', ') : t('Kintamos', 'Variable');
}

function subraceBonusSummary(s: Subrace): string {
  const bonuses = s.effects.filter((e) => e.type === 'statBonus').map((e) => (e.type === 'statBonus' ? `${abilityShort(e.ability)} +${e.value}` : ''));
  if (bonuses.length === 6) return t('Visos +1', 'All +1');
  if (bonuses.length > 0) return bonuses.join(', ');
  if (s.effects.some((e) => e.type === 'featSlot')) return t('2× +1 · Įgūdis · Talentas', '2× +1 · Skill · Feat');
  return '';
}

export function Step1Race() {
  const draft = useStore((s) => s.draft);
  const rules = useStore((s) => s.rules);
  const update = useStore((s) => s.update);
  const L = useLabel();
  const race = RACES.find((r) => r.id === draft.raceId);
  const races = RACES.filter((r) => rules.sources.includes(r.source) || r.isDefault || (r.mpmm && rules.sources.includes('MPMM')));
  // Campaign-mapped races first, default (Human) leading.
  races.sort((a, b) => Number(!!b.isDefault) - Number(!!a.isDefault) || Number(!!b.lore) - Number(!!a.lore));

  return (
    <div className="space-y-5">
      <StepHeading title={t('1. Kraštas ir rasė', '1. Homeland & Race')} subtitle={t('Iš kur tavo veikėjas ir kokio jis kraujo?', 'Where is your character from, and what blood runs in their veins?')} />

      <StepGuide
        character={t(
          'Nustato tavo šaknis 1398 m. rudenį — kur užaugai, kokios tarmės ir papročiai tau artimi bei kokia baltų tautosakos kilmė (žmogus, laumės vaikas, kalvių giminė ar kt.) tave išskiria pasaulyje.',
          'Anchors your roots in autumn 1398 — where you grew up, which customs feel like home, and what folkloric lineage (human, laumė’s child, smith-kin, etc.) sets you apart in the world.',
        )}
        gameplay={t(
          'Duoda pradines savybių premijas, judėjimo greitį, dydį ir įgimtus rasės bruožus (pvz., regėjimą tamsoje, atsparumą, papildomus burtus ar 1 lygio talentą pasirinktiniam žmogui).',
          'Sets your racial ability bonuses, walking speed, size, and innate traits (such as darkvision, resistances, bonus spells, or a level-1 feat for Variant Human).',
        )}
      />

      <Panel title={t('Iš kur — žemė, kaimas', 'Homeland — land, village')} aside={
        <InfoPopover title={t('1398 m. ruduo — po Salyno sutarties', 'Autumn 1398 — after the Treaty of Salynas')}><p>{ct(SETTING_BRIEF)}</p></InfoPopover>
      }>
        {HOMELANDS.map((g) => (
          <div key={g.group} className="mb-3">
            <div className="label mb-1">{ct(g.group)}</div>
            <div className="flex flex-wrap gap-2">
              {g.items.map((h) => (
                <button key={h} type="button" className="chip" aria-pressed={draft.homeland === h} onClick={() => update({ homeland: draft.homeland === h ? '' : h })}>{ct(h)}</button>
              ))}
            </div>
          </div>
        ))}
        <label className="block mt-2">
          <span className="label">{t('Kaimas ar vieta (laisvas tekstas)', 'Village or place (free text)')}</span>
          <input className="field mt-1" value={draft.village} onChange={(e) => update({ village: e.target.value })} placeholder={t('pvz. Varniai, Šventosios upės slėnis…', 'e.g. Varniai, the Šventoji river valley…')} />
        </label>
        <details className="mt-3 text-sm">
          <summary className="cursor-pointer label">{t('1398 m. ruduo — po Salyno sutarties', 'Autumn 1398 — after the Treaty of Salynas')}</summary>
          <p className="mt-2 leading-relaxed">{ct(SETTING_BRIEF)}</p>
        </details>
      </Panel>

      <CardPicker
        label={t('Rasės', 'Races')}
        items={races}
        getId={(r) => r.id}
        getTitle={(r) => L(r.name)}
        getTier={(r) => (r.isDefault || r.lore ? 'gold' : r.mpmm ? 'indigo' : r.source === 'PHB' ? 'bronze' : 'silver')}
        selectedId={draft.raceId}
        onSelect={(id) => {
          const r = RACES.find((x) => x.id === id)!;
          update({ raceId: id, subraceId: r.subraces?.[0]?.id ?? '' });
        }}
        renderAction={(r) => (
          <InfoPopover title={L(r.name)}>
            <ChoiceGuideBlock guide={RACE_GUIDES[r.id]} archetype={r.lore?.archetype} unmappedNote={!r.lore} variant="popover" />
            <div className="label mb-1">{t('Rasės bruožai', 'Racial traits')}</div>
            <ul className="list-disc pl-5 space-y-1">{r.traits.map((tr) => <li key={tr.name.en}><b>{L(tr.name)}</b>: {tr.summary}</li>)}</ul>
          </InfoPopover>
        )}
        renderCard={(r, selected, titleTrigger) => (
          <div className="p-4 flex flex-col h-full">
            {raceEmblem(r.id) && <img src={raceEmblem(r.id)} alt="" width={440} height={440} loading="lazy" className="race-emblem" />}
            <h3 className="display text-2xl leading-tight text-center">{titleTrigger}</h3>
            <div className="flex flex-wrap justify-center gap-1.5 mt-2">
              {selected && <span className="pill pill-amber">✓ {t('Pasirinkta', 'Selected')}</span>}
              {r.isDefault && <span className="pill pill-moss">{t('Numatytoji', 'Default')}</span>}
              <SourcePill source={r.source} />
              {r.mpmm && <span className="pill pill-indigo">{t('Senoji versija / MPMM', 'Legacy / MPMM')}</span>}
            </div>
            <dl className="ui text-sm mt-2.5 grid grid-cols-2 gap-x-2 gap-y-0.5">
              <dt className="text-bark">{t('Savybės', 'Abilities')}</dt><dd className="font-medium">{asiSummary(r)}</dd>
              <dt className="text-bark">{t('Greitis', 'Speed')}</dt><dd className="num font-medium">{r.speed} {t('pėd.', 'ft.')}</dd>
              <dt className="text-bark">{t('Dydis', 'Size')}</dt><dd className="font-medium">{sizeLabel(r.size)}</dd>
            </dl>
            <ChoiceGuideBlock guide={RACE_GUIDES[r.id]} archetype={r.lore?.archetype} unmappedNote={!r.lore} variant="card" />
          </div>
        )}
      />

      {race && (
        <Panel title={`${L(race.name)} — ${t('pasirinkimai', 'choices')}`}>
          <ChoiceGuideBlock guide={RACE_GUIDES[race.id]} archetype={race.lore?.archetype} unmappedNote={!race.lore} variant="panel" />

          {race.subraces && (
            <div className="mb-4">
              <div className="label mb-2">{t('Porasė / atmaina', 'Subrace / variant')}</div>
              <div className="grid gap-3" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(16rem, 1fr))' }}>
                {race.subraces.map((s) => {
                  const on = draft.subraceId === s.id;
                  const subGuide = SUBRACE_GUIDES[`${race.id}:${s.id}`];
                  const bonusText = subraceBonusSummary(s);
                  return (
                    <button
                      key={s.id}
                      type="button"
                      aria-pressed={on}
                      className={`inset-scroll text-left p-3 flex flex-col gap-1.5 ${on ? 'ring-3 ring-wax' : ''}`}
                      onClick={() => update({ subraceId: s.id })}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-bold leading-snug">{on ? '✓ ' : ''}{L(s.name)}</span>
                        {bonusText && <span className="pill pill-src">{bonusText}</span>}
                      </div>
                      {subGuide && (
                        <>
                          <div className="text-sm leading-snug">
                            <span className="guide-tag text-crimson mr-1.5">{t('Kas tai', 'What')}:</span>
                            {L(subGuide.what)}
                          </div>
                          <div className="text-sm leading-snug">
                            <span className="guide-tag text-crimson mr-1.5">{t('Kam tinka', 'Good for')}:</span>
                            {L(subGuide.goodFor)}
                          </div>
                          <div className="text-xs italic text-indigo leading-snug mt-auto pt-1">
                            <span className="guide-tag not-italic mr-1.5">{t('Lore', 'Lore')}:</span>
                            {L(subGuide.lore)}
                          </div>
                        </>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="mb-4">
            <div className="label mb-1">{t('Rasės bruožai', 'Racial traits')}</div>
            <ul className="text-sm">
              {[
                ...(race.mpmm && draft.raceRuleset === 'mpmm' ? race.mpmm.traits : race.traits),
                ...(race.subraces?.find((s) => s.id === draft.subraceId)?.traits ?? []),
              ].map((t) => (
                <li key={t.name.en}>
                  <AbilityRow title={L(t.name)} source={traitCard(race.id, t)}><p>{t.summary}</p></AbilityRow>
                </li>
              ))}
            </ul>
          </div>

          {race.mpmm && (
            <div className="mb-4">
              <div className="label mb-1">{t('Taisyklių versija', 'Rules version')}</div>
              <div className="flex gap-2">
                <button type="button" className="chip" aria-pressed={draft.raceRuleset === 'legacy'} onClick={() => update({ raceRuleset: 'legacy' })}>2014 Legacy ({race.source})</button>
                <button type="button" className="chip" aria-pressed={draft.raceRuleset === 'mpmm'} onClick={() => update({ raceRuleset: 'mpmm' })}>MPMM</button>
              </div>
            </div>
          )}

          {race.id !== 'customLineage' && rules.customizingOrigin && !(race.mpmm && draft.raceRuleset === 'mpmm') && (
            <div className="mb-4">
              <div className="label mb-1 flex items-center gap-2">
                {t('Savybių didinimo režimas', 'Ability increase mode')}
                <InfoPopover title={t('Kilmės pritaikymas (Tasha)', "Tasha's Customizing Your Origin")}>
                  <p>{t('Rasės fiksuotus savybių padidinimus galima perkelti į bet kurias savybes: +2 ir +1 arba tris kartus +1.', 'Your race’s fixed ability increases can be moved to any abilities: +2 and +1, or +1 three times.')}</p>
                </InfoPopover>
              </div>
              <div className="flex gap-2">
                <button type="button" className="chip" aria-pressed={draft.asiMode === 'standard'} onClick={() => update({ asiMode: 'standard' })}>{t('Klasikinis 2014', 'Classic 2014')} ({asiSummary(race)})</button>
                <button type="button" className="chip" aria-pressed={draft.asiMode === 'tasha'} onClick={() => update({ asiMode: 'tasha' })}>{t('Tasha: laisvas paskirstymas', 'Tasha: free assignment')}</button>
              </div>
            </div>
          )}

          {usesFlexibleAsi(draft, race) && (
            <div className="mb-4">
              <div className="label mb-1">{t('Paskirstymas', 'Distribution')}</div>
              <div className="flex gap-2">
                {['2-1', '1-1-1'].map((p) => (
                  <button key={p} type="button" className="chip" aria-pressed={(draft.choices['race:asiPattern']?.[0] ?? '2-1') === p}
                    onClick={() => update((c) => ({ choices: { ...c.choices, 'race:asiPattern': [p], 'race:flex1': [], 'race:flex2': [] } }))}>
                    {p === '2-1' ? '+2 / +1' : '+1 / +1 / +1'}
                  </button>
                ))}
              </div>
            </div>
          )}

          <ChoiceList origins={['race']} />
        </Panel>
      )}
    </div>
  );
}
