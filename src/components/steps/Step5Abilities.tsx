import { useMemo, useState } from 'react';
import { CLASS_BY_ID } from '../../data/classes';
import { FEATS } from '../../data/feats';
import type { Ability, AbilityMethod, Feat } from '../../data/types';
import { ABILITIES } from '../../data/types';
import { fmt, mod, POINT_BUY_BUDGET, POINT_BUY_COST, pointBuySpent, roll4d6DropLowest, STANDARD_ARRAY, type Derived } from '../../engine/calculator';
import { searchBy } from '../../engine/search';
import { useStore } from '../../store/characterStore';
import { abilityLabel, InfoPopover, Panel, SourcePill, StepHeading, useLabel } from '../ui';
import { ChoiceList, useDerived } from './shared';
import { featCard } from '../../data/abilities';
import { AbilityCard, AbilityLine } from '../abilities/AbilityCard';

const METHODS: [AbilityMethod, string][] = [
  ['pointBuy', 'Taškų pirkimas (27 tšk.)'],
  ['standardArray', 'Standartinis rinkinys'],
  ['roll', '4d6 (atmesti mažiausią)'],
  ['manual', 'Rankinis įvedimas'],
];

export function featPrereqMet(f: Feat, d: Derived, raceId: string): string | null {
  const p = f.prereq;
  if (!p) return null;
  if (p.ability && !p.ability.abilities.some((a) => d.scores[a] >= p.ability!.min)) return `${p.ability.abilities.map((a) => abilityLabel(a).short).join(' arba ')} ≥ ${p.ability.min}`;
  if (p.spellcasting && !d.casting && d.agg.spellGrants.length === 0) return 'Reikia mokėti burti';
  if (p.armor && !d.agg.proficiencies.armor.has(p.armor)) return `Reikia ${p.armor === 'light' ? 'lengvųjų' : p.armor === 'medium' ? 'vidutinių' : 'sunkiųjų'} šarvų įgudimo`;
  if (p.races && !p.races.includes(raceId)) return 'Netinka šiai rasei';
  return null;
}

function AssignFromPool({ pool }: { pool: number[] }) {
  const draft = useStore((s) => s.draft);
  const update = useStore((s) => s.update);
  const assigned = (draft.choices['scores:assign'] ?? []) as string[]; // index per ability: "str:0"
  const map = Object.fromEntries(assigned.map((x) => x.split(':'))) as Record<Ability, string>;
  const set = (a: Ability, idx: string) => {
    const next = { ...map, [a]: idx };
    for (const other of ABILITIES) if (other !== a && next[other] === idx) delete next[other];
    const scores = Object.fromEntries(ABILITIES.map((ab) => [ab, next[ab] !== undefined && next[ab] !== '' ? pool[Number(next[ab])] : 8])) as Record<Ability, number>;
    update((c) => ({ baseScores: scores, choices: { ...c.choices, 'scores:assign': Object.entries(next).filter(([, v]) => v !== '').map(([k, v]) => `${k}:${v}`) } }));
  };
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
      {ABILITIES.map((a) => (
        <label key={a} className="inset-scroll p-2 text-center">
          <div className="label">{abilityLabel(a).lt}</div>
          <select className="field mt-1 text-center" value={map[a] ?? ''} onChange={(e) => set(a, e.target.value)} aria-label={abilityLabel(a).lt}>
            <option value="">—</option>
            {pool.map((v, i) => <option key={i} value={i}>{v}{Object.values(map).includes(String(i)) && map[a] !== String(i) ? ' (užimta)' : ''}</option>)}
          </select>
        </label>
      ))}
    </div>
  );
}

export function Step5Abilities() {
  const draft = useStore((s) => s.draft);
  const update = useStore((s) => s.update);
  const L = useLabel();
  const d = useDerived();
  const cls = CLASS_BY_ID[draft.classId];
  const [featQuery, setFeatQuery] = useState('');
  const spent = pointBuySpent(draft.baseScores);

  const setMethod = (m: AbilityMethod) => {
    const base = m === 'pointBuy' ? { str: 8, dex: 8, con: 8, int: 8, wis: 8, cha: 8 } : draft.baseScores;
    update((c) => ({ abilityMethod: m, baseScores: base, choices: { ...c.choices, 'scores:assign': [] } }));
  };

  const filteredFeats = useMemo(() => searchBy(FEATS, featQuery, (f) => [f.name.lt, f.name.en, f.summary]), [featQuery]);

  return (
    <div className="space-y-5">
      <StepHeading title="5. Savybės ir talentai" subtitle="Ability Scores, gyvybės ir talentai (Feats)" />

      <Panel title="Savybių generavimo būdas">
        <div className="flex flex-wrap gap-2 mb-4">
          {METHODS.map(([m, label]) => <button key={m} type="button" className="chip" aria-pressed={draft.abilityMethod === m} onClick={() => setMethod(m)}>{label}</button>)}
        </div>

        {draft.abilityMethod === 'pointBuy' && (
          <>
            <div className={`pill mb-3 ${spent === POINT_BUY_BUDGET ? 'pill-moss' : spent > POINT_BUY_BUDGET ? 'pill-crimson' : 'pill-amber'}`}>Išleista {spent}/{POINT_BUY_BUDGET} tšk.</div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {ABILITIES.map((a) => {
                const v = draft.baseScores[a];
                const nextCost = (POINT_BUY_COST[v + 1] ?? 99) - POINT_BUY_COST[v];
                return (
                  <div key={a} className="inset-scroll p-2 text-center">
                    <div className="label">{abilityLabel(a).lt}</div>
                    <div className="flex items-center justify-center gap-2 mt-1">
                      <button type="button" className="btn btn-dark !px-2" aria-label={`Mažinti ${abilityLabel(a).lt}`} disabled={v <= 8} onClick={() => update({ baseScores: { ...draft.baseScores, [a]: v - 1 } })}>−</button>
                      <span className="display text-2xl w-8">{v}</span>
                      <button type="button" className="btn btn-dark !px-2" aria-label={`Didinti ${abilityLabel(a).lt}`} disabled={v >= 15 || spent + nextCost > POINT_BUY_BUDGET} onClick={() => update({ baseScores: { ...draft.baseScores, [a]: v + 1 } })}>+</button>
                    </div>
                    <div className="text-xs text-bark">kaina {POINT_BUY_COST[v]}</div>
                  </div>
                );
              })}
            </div>
          </>
        )}
        {draft.abilityMethod === 'standardArray' && <AssignFromPool pool={STANDARD_ARRAY} />}
        {draft.abilityMethod === 'roll' && (
          <>
            <div className="flex items-center gap-3 mb-3">
              <button type="button" className="btn btn-primary" onClick={() => update((c) => ({ rolledPool: Array.from({ length: 6 }, () => roll4d6DropLowest()).sort((a, b) => b - a), choices: { ...c.choices, 'scores:assign': [] }, baseScores: { str: 8, dex: 8, con: 8, int: 8, wis: 8, cha: 8 } }))}>
                🎲 Mesti 6 × 4d6
              </button>
              {draft.rolledPool.length > 0 && <span className="ui">Rezultatai: <b>{draft.rolledPool.join(', ')}</b></span>}
            </div>
            {draft.rolledPool.length > 0 && <AssignFromPool pool={draft.rolledPool} />}
          </>
        )}
        {draft.abilityMethod === 'manual' && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {ABILITIES.map((a) => (
              <label key={a} className="inset-scroll p-2 text-center">
                <div className="label">{abilityLabel(a).lt}</div>
                <input type="number" min={1} max={20} className="field mt-1 text-center" value={draft.baseScores[a]}
                  onChange={(e) => update({ baseScores: { ...draft.baseScores, [a]: Math.max(1, Math.min(20, Number(e.target.value) || 1)) } })} />
              </label>
            ))}
          </div>
        )}
      </Panel>

      <Panel title="Galutinės savybės">
        <div className="overflow-x-auto">
          <table className="w-full ui text-sm">
            <thead><tr className="text-left text-bark"><th className="p-1">Savybė</th><th>Bazė</th><th>Premijos</th><th>Galutinė</th><th>Mod.</th><th>Gelbėjimasis</th></tr></thead>
            <tbody>
              {ABILITIES.map((a) => {
                const parts = d.agg.bonusBreakdown.filter((b) => b.ability === a);
                const primary = cls?.primary.includes(a);
                return (
                  <tr key={a} className="border-t border-ink-line/20">
                    <td className="p-1 font-semibold">{abilityLabel(a).lt} {primary && <span className="pill pill-amber ml-1" title="Pagrindinė klasės savybė">★ pagrindinė</span>}</td>
                    <td>{draft.baseScores[a]}</td>
                    <td className="text-moss">{parts.map((p) => `${fmt(p.value)} ${p.source}`).join(', ') || '—'}</td>
                    <td className="display text-lg">{d.scores[a]}</td>
                    <td className="font-bold">{fmt(mod(d.scores[a]))}</td>
                    <td>{fmt(d.saves[a].bonus)}{d.saves[a].proficient ? ' ●' : ''}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Panel>

      <Panel title="Gyvybės (HP)" aside={<span className="display text-2xl">{d.hpMax}</span>}>
        <div className="flex gap-2 mb-2">
          <button type="button" className="chip" aria-pressed={draft.hpMode === 'average'} onClick={() => update({ hpMode: 'average' })}>Fiksuotas vidurkis (⌊HD/2⌋ + 1)</button>
          <button type="button" className="chip" aria-pressed={draft.hpMode === 'rolled'} onClick={() => update({ hpMode: 'rolled' })}>Mesti kiekvienam lygiui</button>
        </div>
        {draft.hpMode === 'rolled' && draft.level > 1 && cls && (
          <div className="flex flex-wrap gap-2 items-center mb-2">
            {Array.from({ length: draft.level - 1 }, (_, i) => i + 1).map((i) => (
              <label key={i} className="ui text-xs">Lyg. {i + 1}
                <input type="number" min={1} max={cls.hitDie} className="field !w-16 ml-1" value={draft.hpRolls[i] ?? ''} onChange={(e) => {
                  const rolls = [...draft.hpRolls]; rolls[i] = Math.max(1, Math.min(cls.hitDie, Number(e.target.value) || 1)); update({ hpRolls: rolls });
                }} />
              </label>
            ))}
            <button type="button" className="btn btn-dark" onClick={() => update({ hpRolls: [0, ...Array.from({ length: draft.level - 1 }, () => 1 + Math.floor(Math.random() * cls.hitDie))] })}>🎲 Mesti d{cls.hitDie}</button>
          </div>
        )}
        <p className="text-sm text-bark">{d.hpBreakdown.join(' · ')}</p>
      </Panel>

      {d.agg.featSlots.length > 0 && (
        <Panel title="Talentai ir savybių pagerinimai" aside={<InfoPopover title="Talentai (Feats)"><p>Kiekviename savybių pagerinimo lygyje (4, 8, 12, 16, 19; Kariui dar 6 ir 14; Plėšikui 10) galite pasirinkti +2 vienai / +1 dviem savybėms arba talentą. Variantinis žmogus ir Sava giminė gauna talentą 1 lygyje.</p></InfoPopover>}>
          <input type="search" className="field max-w-xs mb-3" placeholder="Ieškoti talento (LT / EN)…" value={featQuery} onChange={(e) => setFeatQuery(e.target.value)} aria-label="Ieškoti talento" />
          <div className="space-y-4">
            {d.agg.featSlots.map((slot) => {
              const featPick = draft.feats.find((f) => f.slotId === slot.id);
              const raceSlot = slot.id.startsWith('race:');
              const asi = draft.asiPicks[slot.id];
              const mode = featPick ? 'feat' : asi ? 'asi' : raceSlot ? 'feat' : '';
              const setFeat = (featId: string) => update((c) => ({ feats: [...c.feats.filter((f) => f.slotId !== slot.id), ...(featId ? [{ slotId: slot.id, featId }] : [])], asiPicks: Object.fromEntries(Object.entries(c.asiPicks).filter(([k]) => k !== slot.id)) }));
              const setAsi = (abilities: Ability[]) => update((c) => ({ asiPicks: { ...c.asiPicks, [slot.id]: abilities }, feats: c.feats.filter((f) => f.slotId !== slot.id) }));
              return (
                <div key={slot.id} className="inset-scroll p-3">
                  <div className="font-bold mb-2">{slot.source}</div>
                  {!raceSlot && (
                    <div className="flex gap-2 mb-2">
                      <button type="button" className="chip" aria-pressed={mode === 'asi'} onClick={() => setAsi(asi ?? [])}>Savybių pagerinimas</button>
                      <button type="button" className="chip" aria-pressed={mode === 'feat'} onClick={() => setFeat(featPick?.featId ?? '')}>Talentas</button>
                    </div>
                  )}
                  {mode === 'asi' && (
                    <div className="flex flex-wrap gap-2 items-center">
                      {[0, 1].map((i) => (
                        <select key={i} className="field !w-48" value={asi?.[i] ?? ''} aria-label={`Pagerinimas ${i + 1}`}
                          onChange={(e) => { const next = [...(asi ?? [])]; next[i] = e.target.value as Ability; setAsi(next.filter(Boolean)); }}>
                          <option value="">— +1 —</option>
                          {ABILITIES.map((a) => <option key={a} value={a} disabled={d.scores[a] >= 20 && asi?.[i] !== a}>{abilityLabel(a).lt} ({d.scores[a]})</option>)}
                        </select>
                      ))}
                      <span className="text-xs text-bark">Abu ta pati savybė = +2</span>
                    </div>
                  )}
                  {mode === 'feat' && (
                    <div className="grid gap-2 max-h-80 overflow-auto pr-1" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(14rem, 1fr))' }}>
                      {filteredFeats.map((f) => {
                        const blocked = featPrereqMet(f, d, draft.raceId);
                        const on = featPick?.featId === f.id;
                        const taken = !on && draft.feats.some((x) => x.featId === f.id) && f.id !== 'resilient' && f.id !== 'elementalAdept';
                        return (
                          <button key={f.id} type="button" aria-pressed={on} disabled={(!!blocked || taken) && !on} onClick={() => setFeat(on ? '' : f.id)}
                            className={`ink-card text-left p-2 ${on ? 'is-selected' : ''} ${(blocked || taken) && !on ? 'opacity-50' : ''}`}>
                            <div className="flex justify-between gap-1"><b>{on ? '✓ ' : ''}{L(f.name)}</b><SourcePill source={f.source} /></div>
                            {f.halfFeat && <span className="pill pill-moss">Pusinis +1</span>}
                            <div><AbilityLine source={featCard(f)} /></div>
                            <div className="text-sm mt-1">{f.summary}</div>
                            {blocked && <div className="text-xs text-crimson mt-1">Reikalavimas: {blocked}</div>}
                          </button>
                        );
                      })}
                    </div>
                  )}
                  {mode === 'feat' && featPick?.featId && (() => {
                    const f = FEATS.find((x) => x.id === featPick.featId);
                    return f ? <div className="mt-2"><AbilityCard title={`✓ ${L(f.name)}`} subtitle={f.name.en} source={featCard(f)}><p>{f.summary}</p></AbilityCard></div> : null;
                  })()}
                </div>
              );
            })}
          </div>
          <div className="mt-4"><ChoiceList origins={['feat']} /></div>
        </Panel>
      )}
    </div>
  );
}
