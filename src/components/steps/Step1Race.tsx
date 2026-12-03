import { useCallback } from 'react';
import { RACES } from '../../data/races';
import type { Race } from '../../data/types';
import { HOMELANDS, SETTING_BRIEF } from '../../data/zemaiciai-1398';
import { usesFlexibleAsi } from '../../engine/effectsReducer';
import { useStore } from '../../store/characterStore';
import { CardPicker } from '../carousel/CardPicker';
import { InfoPopover, Panel, SourcePill, StepHeading, useLabel } from '../ui';
import { ChoiceList, LoreBox, NoMapping } from './shared';
import { traitCard } from '../../data/abilities';
import { AbilityRow } from '../abilities/AbilityCard';

const ABBR: Record<string, string> = { str: 'JĖG', dex: 'VIK', con: 'IŠT', int: 'INT', wis: 'IŠM', cha: 'CHA' };

function asiSummary(r: Race): string {
  const parts = r.effects.filter((e) => e.type === 'statBonus').map((e) => (e.type === 'statBonus' ? `${ABBR[e.ability]} +${e.value}` : ''));
  return parts.length ? parts.join(', ') : 'Kintamos';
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
  const fields = useCallback((r: Race) => [r.name.lt, r.name.en, r.lore?.archetype, ...(r.subraces?.map((s) => s.name.en) ?? [])], []);

  return (
    <div className="space-y-5">
      <StepHeading title="1. Kraštas ir rasė" subtitle="Iš kur tavo veikėjas ir kokio jis kraujo?" />

      <Panel title="Iš kur — žemė, kaimas" aside={
        <InfoPopover title="1398 m. ruduo — po Salyno sutarties"><p>{SETTING_BRIEF}</p></InfoPopover>
      }>
        {HOMELANDS.map((g) => (
          <div key={g.group} className="mb-3">
            <div className="label mb-1">{g.group}</div>
            <div className="flex flex-wrap gap-2">
              {g.items.map((h) => (
                <button key={h} type="button" className="chip" aria-pressed={draft.homeland === h} onClick={() => update({ homeland: draft.homeland === h ? '' : h })}>{h}</button>
              ))}
            </div>
          </div>
        ))}
        <label className="block mt-2">
          <span className="label">Kaimas ar vieta (laisvas tekstas)</span>
          <input className="field mt-1" value={draft.village} onChange={(e) => update({ village: e.target.value })} placeholder="pvz. Varniai, Šventosios upės slėnis…" />
        </label>
        <details className="mt-3 text-sm">
          <summary className="cursor-pointer label">1398 m. ruduo — po Salyno sutarties</summary>
          <p className="mt-2 leading-relaxed">{SETTING_BRIEF}</p>
        </details>
      </Panel>

      <CardPicker
        label="Rasės"
        items={races}
        getId={(r) => r.id}
        selectedId={draft.raceId}
        searchFields={fields}
        onSelect={(id) => {
          const r = RACES.find((x) => x.id === id)!;
          update({ raceId: id, subraceId: r.subraces?.[0]?.id ?? '' });
        }}
        renderCard={(r) => (
          <div className="p-4 flex flex-col h-full">
            <div className="flex items-start justify-between gap-2">
              <h3 className="display text-xl leading-tight">{L(r.name)}</h3>
              <div className="flex gap-1 items-center">
                {r.isDefault && <span className="pill pill-moss">Numatytoji</span>}
                <InfoPopover title={L(r.name)}>
                  <ul className="list-disc pl-5">{r.traits.map((t) => <li key={t.name.en}><b>{L(t.name)}</b>: {t.summary}</li>)}</ul>
                </InfoPopover>
              </div>
            </div>
            <div className="flex flex-wrap gap-1 mt-1">
              <SourcePill source={r.source} />
              {r.mpmm && <span className="pill pill-indigo">Legacy / MPMM</span>}
            </div>
            <dl className="ui text-sm mt-2 grid grid-cols-2 gap-x-2">
              <dt className="text-bark">Savybės</dt><dd>{asiSummary(r)}</dd>
              <dt className="text-bark">Greitis</dt><dd>{r.speed} pėd.</dd>
              <dt className="text-bark">Dydis</dt><dd>{r.size}</dd>
            </dl>
            {r.lore ? <LoreBox archetype={r.lore.archetype} note={r.lore.note} /> : <NoMapping />}
          </div>
        )}
      />

      {race && (
        <Panel title={`${L(race.name)} — pasirinkimai`}>
          {race.subraces && (
            <div className="mb-4">
              <div className="label mb-1">Porasė / variantas</div>
              <div className="flex flex-wrap gap-2">
                {race.subraces.map((s) => (
                  <button key={s.id} type="button" className="chip" aria-pressed={draft.subraceId === s.id} onClick={() => update({ subraceId: s.id })}>{L(s.name)}</button>
                ))}
              </div>
            </div>
          )}

          <div className="mb-4">
            <div className="label mb-1">Rasės savybės</div>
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
              <div className="label mb-1">Taisyklių versija</div>
              <div className="flex gap-2">
                <button type="button" className="chip" aria-pressed={draft.raceRuleset === 'legacy'} onClick={() => update({ raceRuleset: 'legacy' })}>2014 Legacy ({race.source})</button>
                <button type="button" className="chip" aria-pressed={draft.raceRuleset === 'mpmm'} onClick={() => update({ raceRuleset: 'mpmm' })}>MPMM</button>
              </div>
            </div>
          )}

          {race.id !== 'customLineage' && rules.customizingOrigin && !(race.mpmm && draft.raceRuleset === 'mpmm') && (
            <div className="mb-4">
              <div className="label mb-1 flex items-center gap-2">
                Savybių didinimo režimas
                <InfoPopover title="Tasha's Customizing Your Origin">
                  <p>Rasės fiksuotus savybių padidinimus galima perkelti į bet kurias savybes: +2 ir +1 arba tris kartus +1.</p>
                </InfoPopover>
              </div>
              <div className="flex gap-2">
                <button type="button" className="chip" aria-pressed={draft.asiMode === 'standard'} onClick={() => update({ asiMode: 'standard' })}>Klasikinis 2014 ({asiSummary(race)})</button>
                <button type="button" className="chip" aria-pressed={draft.asiMode === 'tasha'} onClick={() => update({ asiMode: 'tasha' })}>Tasha: laisvas paskirstymas</button>
              </div>
            </div>
          )}

          {usesFlexibleAsi(draft, race) && (
            <div className="mb-4">
              <div className="label mb-1">Paskirstymas</div>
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
