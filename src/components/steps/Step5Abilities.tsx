import { useMemo, useState } from 'react';
import { CLASS_BY_ID } from '../../data/classes';
import { FEATS } from '../../data/feats';
import type { Ability, AbilityMethod, Feat } from '../../data/types';
import { ABILITIES } from '../../data/types';
import { fmt, mod, POINT_BUY_BUDGET, POINT_BUY_COST, pointBuySpent, roll4d6DropLowest, STANDARD_ARRAY, type Derived } from '../../engine/calculator';
import { searchBy } from '../../engine/search';
import { useStore } from '../../store/characterStore';
import { abilityLabel, Icon, InfoPopover, Meter, Panel, SourcePill, StepHeading, useLabel } from '../ui';
import { ChoiceList, useDerived } from './shared';
import { featCard } from '../../data/abilities';
import { AbilityCard, AbilityLine } from '../abilities/AbilityCard';

const METHODS: [AbilityMethod, string, string][] = [
  ['pointBuy', 'Taškų pirkimas', '27 tšk. biudžetas'],
  ['standardArray', 'Standartinis rinkinys', '15, 14, 13, 12, 10, 8'],
  ['roll', '4d6 metimas', 'Mažiausias kauliukas atmetamas'],
  ['manual', 'Rankinis įvedimas', 'Bet kokios reikšmės nuo 1 iki 20'],
];

/** Priority order of abilities for one-click class recommendation. */
function recommendedOrder(primary: Ability[] = []): Ability[] {
  const order: Ability[] = [];
  for (const a of [...primary, 'con', 'dex', 'wis', 'cha', 'int', 'str'] as Ability[]) {
    if (!order.includes(a)) order.push(a);
  }
  return order;
}

export function featPrereqMet(f: Feat, d: Derived, raceId: string): string | null {
  const p = f.prereq;
  if (!p) return null;
  if (p.ability && !p.ability.abilities.some((a) => d.scores[a] >= p.ability!.min)) return `${p.ability.abilities.map((a) => abilityLabel(a).short).join(' arba ')} ≥ ${p.ability.min}`;
  if (p.spellcasting && !d.casting && d.agg.spellGrants.length === 0) return 'Reikia mokėti burti';
  if (p.armor && !d.agg.proficiencies.armor.has(p.armor)) return `Reikia ${p.armor === 'light' ? 'lengvųjų' : p.armor === 'medium' ? 'vidutinių' : 'sunkiųjų'} šarvų įgudimo`;
  if (p.races && !p.races.includes(raceId)) return 'Netinka šiai rasei';
  return null;
}

function AssignFromPool({ pool, primary }: { pool: number[]; primary: Ability[] }) {
  const draft = useStore((s) => s.draft);
  const update = useStore((s) => s.update);
  const [pickedIdx, setPickedIdx] = useState<string | null>(null);
  const assigned = (draft.choices['scores:assign'] ?? []) as string[]; // index per ability: "str:0"
  const map = Object.fromEntries(assigned.map((x) => x.split(':'))) as Partial<Record<Ability, string>>;
  const usedByIdx = new Map<string, Ability>(Object.entries(map).map(([ab, idx]) => [idx!, ab as Ability]));
  const unassignedCount = ABILITIES.filter((a) => !map[a]).length;

  const commitMap = (next: Partial<Record<Ability, string>>) => {
    const scores = Object.fromEntries(
      ABILITIES.map((ab) => [ab, next[ab] !== undefined && next[ab] !== '' ? pool[Number(next[ab])] : 8]),
    ) as Record<Ability, number>;
    update((c) => ({
      baseScores: scores,
      choices: { ...c.choices, 'scores:assign': Object.entries(next).filter(([, v]) => v !== '' && v !== undefined).map(([k, v]) => `${k}:${v}`) },
    }));
  };

  const set = (a: Ability, idx: string) => {
    const next: Partial<Record<Ability, string>> = { ...map, [a]: idx };
    if (idx !== '') {
      for (const other of ABILITIES) if (other !== a && next[other] === idx) delete next[other];
    } else {
      delete next[a];
    }
    setPickedIdx(null);
    commitMap(next);
  };

  const autoAssign = () => {
    const sortedIndices = pool.map((v, i) => ({ v, i })).sort((a, b) => b.v - a.v).map((x) => String(x.i));
    const order = recommendedOrder(primary);
    const next: Partial<Record<Ability, string>> = {};
    order.forEach((ab, i) => { if (sortedIndices[i] !== undefined) next[ab] = sortedIndices[i]; });
    setPickedIdx(null);
    commitMap(next);
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Galimos reikšmės — spustelėkite, kad priskirtumėte">
          <span className="label mr-1">Reikšmės:</span>
          {pool.map((v, i) => {
            const key = String(i);
            const owner = usedByIdx.get(key);
            const isPicked = pickedIdx === key;
            return (
              <button
                key={i}
                type="button"
                className={`chip num ${isPicked ? '!bg-amber !text-timber !border-ink-line' : ''}`}
                aria-pressed={isPicked}
                onClick={() => setPickedIdx(isPicked ? null : key)}
                title={owner ? `Priskirta: ${abilityLabel(owner).lt}` : 'Spustelėkite, tada pasirinkite savybę apačioje'}
              >
                <b>{v}</b>
                {owner && <span className="text-xs opacity-80">· {abilityLabel(owner).short}</span>}
              </button>
            );
          })}
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn btn-dark" onClick={autoAssign}>Paskirstyti pagal klasę</button>
          {assigned.length > 0 && (
            <button type="button" className="btn btn-ghost" onClick={() => { setPickedIdx(null); commitMap({}); }}>Išvalyti</button>
          )}
        </div>
      </div>

      {pickedIdx !== null && (
        <p className="ui text-xs font-semibold text-indigo" role="status">
          Pasirinkta reikšmė {pool[Number(pickedIdx)]} — spustelėkite bet kurią savybę apačioje, kad ją priskirtumėte.
        </p>
      )}

      {unassignedCount > 0 && (
        <p className="ui text-xs text-bark bg-scroll/80 border border-amber/60 rounded-lg px-3 py-1.5" role="status">
          Dar nepriskirta reikšmių: <b className="num">{unassignedCount} iš 6</b>. Kol reikšmė nepriskirta, savybė laikoma lygia 8.
        </p>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
        {ABILITIES.map((a) => {
          const isPrimary = primary.includes(a);
          const hasVal = map[a] !== undefined && map[a] !== '';
          return (
            <div
              key={a}
              className={`inset-scroll p-2.5 text-center flex flex-col gap-1.5 ${pickedIdx !== null ? 'ring-2 ring-amber/70 cursor-pointer' : ''} ${!hasVal ? 'border-dashed' : ''}`}
              onClick={() => { if (pickedIdx !== null) set(a, pickedIdx); }}
            >
              <div className="flex items-center justify-center gap-1 label">
                <Icon name={a} size={14} className="text-bark shrink-0" />
                <span>{abilityLabel(a).lt}</span>
                {isPrimary && <span className="text-amber" title="Pagrindinė klasės savybė">★</span>}
              </div>
              <select
                className="field text-center num font-semibold"
                value={map[a] ?? ''}
                onClick={(e) => e.stopPropagation()}
                onChange={(e) => set(a, e.target.value)}
                aria-label={`Pradinė reikšmė: ${abilityLabel(a).lt}`}
              >
                <option value="">—</option>
                {pool.map((v, i) => {
                  const owner = usedByIdx.get(String(i));
                  return (
                    <option key={i} value={i}>
                      {v}{owner && owner !== a ? ` (${abilityLabel(owner).short})` : ''}
                    </option>
                  );
                })}
              </select>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function Step5Abilities() {
  const draft = useStore((s) => s.draft);
  const update = useStore((s) => s.update);
  const L = useLabel();
  const d = useDerived();
  const cls = CLASS_BY_ID[draft.classId];
  const primary = cls?.primary ?? [];
  const [featQuery, setFeatQuery] = useState('');
  const spent = pointBuySpent(draft.baseScores);
  const remaining = POINT_BUY_BUDGET - spent;
  const assignedMap = Object.fromEntries(((draft.choices['scores:assign'] ?? []) as string[]).map((x) => x.split(':'))) as Partial<Record<Ability, string>>;
  const usesAssign = draft.abilityMethod === 'standardArray' || draft.abilityMethod === 'roll';

  const setMethod = (m: AbilityMethod) => {
    const base = m === 'pointBuy' ? { str: 8, dex: 8, con: 8, int: 8, wis: 8, cha: 8 } : draft.baseScores;
    update((c) => ({ abilityMethod: m, baseScores: base, choices: { ...c.choices, 'scores:assign': [] } }));
  };

  const applyRecommendedPointBuy = () => {
    const order = recommendedOrder(primary);
    const next = { ...draft.baseScores };
    order.forEach((ab, i) => { next[ab] = STANDARD_ARRAY[i]; });
    update({ baseScores: next });
  };

  const filteredFeats = useMemo(() => searchBy(FEATS, featQuery, (f) => [f.name.lt, f.name.en, f.summary]), [featQuery]);
  const avgHpPerLevel = cls ? Math.floor(cls.hitDie / 2) + 1 : null;

  return (
    <div className="space-y-5">
      <StepHeading title="5. Savybės ir talentai" subtitle="Savybių reikšmės, gyvybės ir talentai" />

      <Panel title="Savybių generavimo būdas">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 mb-4" role="group" aria-label="Generavimo būdas">
          {METHODS.map(([m, label, hint]) => {
            const on = draft.abilityMethod === m;
            return (
              <button
                key={m}
                type="button"
                className="inset-scroll p-2.5 text-left flex flex-col justify-center min-h-[3.5rem]"
                aria-pressed={on}
                onClick={() => setMethod(m)}
              >
                <span className="ui font-semibold text-sm leading-tight">{on ? '✓ ' : ''}{label}</span>
                <span className="ui text-xs text-bark mt-0.5">{hint}</span>
              </button>
            );
          })}
        </div>

        {draft.abilityMethod === 'pointBuy' && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              <span className={`pill num ${spent === POINT_BUY_BUDGET ? 'pill-moss' : spent > POINT_BUY_BUDGET ? 'pill-crimson' : 'pill-amber'}`}>
                Išleista {spent}/{POINT_BUY_BUDGET} tšk.{remaining > 0 ? ` · liko ${remaining}` : ''}
              </span>
              <Meter
                className="is-light flex-1 min-w-[8rem]"
                value={spent / POINT_BUY_BUDGET}
                label="Taškų pirkimo biudžetas"
                valueText={`Išleista ${spent} iš ${POINT_BUY_BUDGET} taškų`}
              />
              <div className="flex gap-2">
                <button type="button" className="btn btn-dark" onClick={applyRecommendedPointBuy}>Paskirstyti pagal klasę</button>
                {spent > 0 && (
                  <button type="button" className="btn btn-ghost" onClick={() => update({ baseScores: { str: 8, dex: 8, con: 8, int: 8, wis: 8, cha: 8 } })}>Išvalyti</button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {ABILITIES.map((a) => {
                const v = draft.baseScores[a];
                const isPrimary = primary.includes(a);
                const nextCost = (POINT_BUY_COST[v + 1] ?? 99) - POINT_BUY_COST[v];
                const canInc = v < 15 && spent + nextCost <= POINT_BUY_BUDGET;
                return (
                  <div key={a} className="inset-scroll p-2.5 text-center flex flex-col items-center gap-1.5">
                    <div className="flex items-center justify-center gap-1 label">
                      <Icon name={a} size={14} className="text-bark shrink-0" />
                      <span>{abilityLabel(a).lt}</span>
                      {isPrimary && <span className="text-amber" title="Pagrindinė klasės savybė">★</span>}
                    </div>
                    <div className="flex items-center justify-center gap-1.5">
                      <button type="button" className="btn btn-dark icon-btn !min-w-[2.5rem] !min-h-[2.5rem]" aria-label={`Mažinti ${abilityLabel(a).lt}`} disabled={v <= 8} onClick={() => update({ baseScores: { ...draft.baseScores, [a]: v - 1 } })}>−</button>
                      <span className="display text-2xl num w-8 text-center">{v}</span>
                      <button type="button" className="btn btn-dark icon-btn !min-w-[2.5rem] !min-h-[2.5rem]" aria-label={`Didinti ${abilityLabel(a).lt}`} disabled={!canInc} onClick={() => update({ baseScores: { ...draft.baseScores, [a]: v + 1 } })}>+</button>
                    </div>
                    <div className="ui text-xs text-bark num">
                      {v < 15 ? `kaina ${POINT_BUY_COST[v]} · +1: ${nextCost} tšk.` : `maks. (${POINT_BUY_COST[v]} tšk.)`}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {draft.abilityMethod === 'standardArray' && <AssignFromPool pool={STANDARD_ARRAY} primary={primary} />}

        {draft.abilityMethod === 'roll' && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              <button type="button" className="btn btn-primary" onClick={() => update((c) => ({ rolledPool: Array.from({ length: 6 }, () => roll4d6DropLowest()).sort((a, b) => b - a), choices: { ...c.choices, 'scores:assign': [] }, baseScores: { str: 8, dex: 8, con: 8, int: 8, wis: 8, cha: 8 } }))}>
                🎲 Mesti 6 × 4d6
              </button>
              {draft.rolledPool.length > 0 && (
                <span className="ui text-sm">
                  Rezultatai: <b className="num">{draft.rolledPool.join(', ')}</b>{' '}
                  <span className="text-bark text-xs">(suma {draft.rolledPool.reduce((s, n) => s + n, 0)})</span>
                </span>
              )}
            </div>
            {draft.rolledPool.length > 0 ? (
              <AssignFromPool pool={draft.rolledPool} primary={primary} />
            ) : (
              <p className="text-sm italic text-bark">Paspauskite „Mesti 6 × 4d6“, kad sugeneruotumėte šešias reikšmes ir priskirtumėte jas savybėms.</p>
            )}
          </div>
        )}

        {draft.abilityMethod === 'manual' && (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {ABILITIES.map((a) => (
              <label key={a} className="inset-scroll p-2.5 text-center flex flex-col gap-1.5">
                <span className="flex items-center justify-center gap-1 label">
                  <Icon name={a} size={14} className="text-bark shrink-0" />
                  <span>{abilityLabel(a).lt}</span>
                  {primary.includes(a) && <span className="text-amber" title="Pagrindinė klasės savybė">★</span>}
                </span>
                <input
                  type="number"
                  min={1}
                  max={20}
                  className="field text-center num font-semibold"
                  aria-label={`Pradinė reikšmė: ${abilityLabel(a).lt}`}
                  value={draft.baseScores[a]}
                  onChange={(e) => update({ baseScores: { ...draft.baseScores, [a]: Math.max(1, Math.min(20, Number(e.target.value) || 1)) } })}
                />
              </label>
            ))}
          </div>
        )}
      </Panel>

      <Panel title="Galutinės savybės">
        {/* Mobile card list (< 640px): zero column collisions or overflow */}
        <ul className="sm:hidden grid grid-cols-1 gap-2">
          {ABILITIES.map((a) => {
            const parts = d.agg.bonusBreakdown.filter((b) => b.ability === a);
            const isPrimary = primary.includes(a);
            const unassigned = usesAssign && !assignedMap[a];
            return (
              <li key={a} className="inset-scroll p-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 font-semibold ui text-sm">
                    <span>{abilityLabel(a).lt}</span>
                    {isPrimary && <span className="pill pill-amber">★ pagr.</span>}
                  </div>
                  <div className="ui text-xs text-bark mt-0.5 num">
                    Pradinė: {unassigned ? '— (8)' : draft.baseScores[a]}
                    {parts.length > 0 && <span className="text-moss"> · {parts.map((p) => `${fmt(p.value)} ${p.source}`).join(', ')}</span>}
                  </div>
                  <div className="ui text-xs text-bark mt-0.5 num">
                    Gelbėjimasis: <b className="text-ink">{fmt(d.saves[a].bonus)}</b>{d.saves[a].proficient && <span className="text-moss font-bold"> ● įgudęs</span>}
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="display text-2xl num leading-none">{d.scores[a]}</div>
                  <div className="ui text-xs font-bold text-bark num mt-0.5">{fmt(mod(d.scores[a]))}</div>
                </div>
              </li>
            );
          })}
        </ul>

        {/* Desktop & tablet table (≥ 640px) */}
        <div className="hidden sm:block overflow-x-auto">
          <table className="w-full ui text-sm border-collapse">
            <thead>
              <tr className="text-left text-bark border-b border-ink-line/25">
                <th className="py-2 pr-3">Savybė</th>
                <th className="py-2 px-2 text-right">Pradinė</th>
                <th className="py-2 px-3">Premijos</th>
                <th className="py-2 px-2 text-right">Galutinė</th>
                <th className="py-2 px-2 text-right">Mod.</th>
                <th className="py-2 pl-2 text-right">Gelbėjimasis</th>
              </tr>
            </thead>
            <tbody>
              {ABILITIES.map((a) => {
                const parts = d.agg.bonusBreakdown.filter((b) => b.ability === a);
                const isPrimary = primary.includes(a);
                const unassigned = usesAssign && !assignedMap[a];
                return (
                  <tr key={a} className="border-t border-ink-line/15">
                    <td className="py-2 pr-3 font-semibold">
                      <span className="inline-flex items-center gap-1.5">
                        <span>{abilityLabel(a).lt}</span>
                        {isPrimary && <span className="pill pill-amber" title="Pagrindinė klasės savybė">★ pagrindinė</span>}
                      </span>
                    </td>
                    <td className={`py-2 px-2 text-right num ${unassigned ? 'text-bark italic' : ''}`}>
                      {unassigned ? '— (8)' : draft.baseScores[a]}
                    </td>
                    <td className="py-2 px-3 text-moss">{parts.map((p) => `${fmt(p.value)} ${p.source}`).join(', ') || '—'}</td>
                    <td className="py-2 px-2 text-right display text-lg num">{d.scores[a]}</td>
                    <td className="py-2 px-2 text-right font-bold num">{fmt(mod(d.scores[a]))}</td>
                    <td className="py-2 pl-2 text-right num whitespace-nowrap">
                      {fmt(d.saves[a].bonus)}
                      {d.saves[a].proficient && <span className="text-moss ml-1" title="Įgudęs gelbėjimosi metimas" aria-label="įgudęs">●</span>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="ui text-xs text-bark mt-3 flex flex-wrap gap-x-4 gap-y-1">
          <span><b className="text-amber">★</b> Pagrindinė klasės savybė</span>
          <span><b className="text-moss">●</b> Įgudęs gelbėjimosi metimas (+{d.pb} ĮP)</span>
        </p>
      </Panel>

      <Panel title="Gyvybės (HP)" aside={<span className="display text-2xl num">{d.hpMax} GT</span>}>
        <div className="flex flex-wrap gap-2 mb-3">
          <button type="button" className="chip" aria-pressed={draft.hpMode === 'average'} onClick={() => update({ hpMode: 'average' })}>
            Fiksuotas vidurkis{avgHpPerLevel ? ` (+${avgHpPerLevel}/lyg.)` : ''}
          </button>
          <button type="button" className="chip" aria-pressed={draft.hpMode === 'rolled'} onClick={() => update({ hpMode: 'rolled' })}>
            Mesti kiekvienam lygiui
          </button>
        </div>
        {draft.hpMode === 'rolled' && draft.level > 1 && cls && (
          <div className="flex flex-wrap gap-2 items-center mb-3">
            {Array.from({ length: draft.level - 1 }, (_, i) => i + 1).map((i) => (
              <label key={i} className="ui text-xs flex items-center gap-1">Lyg. {i + 1}
                <input type="number" min={1} max={cls.hitDie} className="field !w-16 num text-center" value={draft.hpRolls[i] ?? ''} onChange={(e) => {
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
        <Panel title="Talentai ir savybių pagerinimai" aside={<InfoPopover title="Talentai (Feats)"><p>Pasiekę savybių pagerinimo lygį (4, 8, 12, 16, 19; kariui dar 6 ir 14, plėšikui — 10), galite vieną savybę padidinti +2, dvi savybes — po +1 arba pasirinkti talentą. Žmogaus variantas ir Sava giminė talentą gauna jau 1 lygyje.</p></InfoPopover>}>
          <div className="search-wrap max-w-xs mb-3">
            <Icon name="search" size={16} className="search-icon" />
            <input type="search" className="field" placeholder="Ieškoti talento (LT / EN)…" value={featQuery} onChange={(e) => setFeatQuery(e.target.value)} aria-label="Ieškoti talento" />
            {featQuery && (
              <button type="button" className="search-clear" aria-label="Išvalyti paiešką" onClick={() => setFeatQuery('')}>
                <Icon name="close" size={14} />
              </button>
            )}
          </div>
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
                    <div className="flex flex-wrap gap-2 mb-2">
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
                      <span className="text-xs text-bark">Dukart ta pati savybė = +2</span>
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
                            className={`ink-card text-left p-2.5 cursor-pointer ${on ? 'is-selected' : ''} ${(blocked || taken) && !on ? 'opacity-50' : ''}`}>
                            <div className="flex justify-between gap-1"><b>{on ? '✓ ' : ''}{L(f.name)}</b><SourcePill source={f.source} /></div>
                            {f.halfFeat && <span className="pill pill-moss mt-1">Pusinis +1</span>}
                            <div className="mt-1"><AbilityLine source={featCard(f)} /></div>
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
