import { useCallback, useMemo, useState } from 'react';
import { CLASS_BY_ID } from '../../data/classes';
import { DEITIES, DEITY_BY_SLUG, DEITY_COUNTS, ROLE_LABELS } from '../../data/deities';
import type { Deity } from '../../data/types';
import { activeSubclass } from '../../engine/effectsReducer';
import { useStore } from '../../store/characterStore';
import { CardPicker } from '../carousel/CardPicker';
import { Ornament, ORNAMENTS, Panel, StepHeading } from '../ui';

const MOTIF_ORNAMENT: Record<string, keyof typeof ORNAMENTS> = {
  thunder: 'perkunas', sun: 'saulute', fire: 'ugnis', creature: 'zaltys', water: 'zaltys', moon: 'saulute', fate: 'juosta', earth: 'saulute', person: 'perkunas',
};

type Tab = 'major' | 'all' | 'other';

export function Step4Faith() {
  const draft = useStore((s) => s.draft);
  const update = useStore((s) => s.update);
  const [tab, setTab] = useState<Tab>('major');
  const [role, setRole] = useState<'all' | Deity['role']>('all');
  const cls = CLASS_BY_ID[draft.classId];
  const sub = activeSubclass(draft, cls);
  const plannedSub = cls?.subclasses.find((s) => s.id === draft.subclassByClass[cls.id]);
  const synergy = new Set(sub?.deitySynergy ?? plannedSub?.deitySynergy ?? []);

  const tabItems = useMemo(() => {
    if (tab === 'major') return DEITIES.filter((d) => d.major && (d.role === 'God' || d.role === 'Creature' || d.role === 'Person'));
    if (tab === 'other') return DEITIES.filter((d) => d.role === 'Christian' || d.role === 'None');
    return DEITIES.filter((d) => d.role !== 'Christian' && d.role !== 'None');
  }, [tab]);

  const tabRoleCounts = useMemo(() => {
    const counts: Record<string, number> = { all: tabItems.length };
    for (const d of tabItems) counts[d.role] = (counts[d.role] ?? 0) + 1;
    return counts;
  }, [tabItems]);

  const items = useMemo(() => {
    const list = role === 'all' ? tabItems : tabItems.filter((d) => d.role === role);
    return [...list].sort((a, b) => Number(synergy.has(b.slug)) - Number(synergy.has(a.slug)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tabItems, role, [...synergy].join()]);
  const fields = useCallback((d: Deity) => [d.name, d.altNames, d.epithet.lt, d.epithet.en, ...d.keywords], []);
  const selected = DEITY_BY_SLUG[draft.deitySlug];
  const majorCount = DEITIES.filter((d) => d.major && ['God', 'Creature', 'Person'].includes(d.role)).length;
  const total = (DEITY_COUNTS.God ?? 0) + (DEITY_COUNTS.Creature ?? 0) + (DEITY_COUNTS.Person ?? 0);

  // Subclasses (Cleric domains, Warlock patrons, Paladin oaths) matching the chosen deity.
  const matchingSubs = selected && cls ? cls.subclasses.filter((s) => s.deitySynergy?.includes(selected.slug)) : [];

  return (
    <div className="space-y-5">
      <StepHeading title="4. Tikėjimas" subtitle="Baltų panteonas iš baltic-gods.lt — ar kitas tikėjimas" />

      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Panteono rodinys">
        {([['major', `Svarbiausi (${majorCount})`], ['all', `Visas archyvas (${total})`], ['other', 'Krikščionybė ir kt.']] as [Tab, string][]).map(([id, label]) => (
          <button key={id} role="tab" aria-selected={tab === id} type="button" className={`btn ${tab === id ? 'btn-primary' : 'btn-hud'}`}
            onClick={() => { setTab(id); if (id === 'other') setRole('all'); }}>{label}</button>
        ))}
      </div>
      {tab !== 'other' && (
        <div className="flex flex-wrap gap-2 items-center" role="group" aria-label="Filtruoti pagal vaidmenį">
          <span className="ui text-sm text-linen/85">Vaidmuo:</span>
          {(['all', 'God', 'Creature', 'Person'] as const).map((r) => {
            const count = tabRoleCounts[r] ?? 0;
            return (
              <button key={r} type="button" className="chip" aria-pressed={role === r} disabled={r !== 'all' && count === 0}
                onClick={() => setRole(r)} title={r === 'all' ? '' : ROLE_LABELS[r].hint}>
                {r === 'all' ? `Visi (${count})` : `${ROLE_LABELS[r].lt} (${count})`}
              </button>
            );
          })}
        </div>
      )}
      {role !== 'all' && <p className="text-linen/85 italic text-sm">{ROLE_LABELS[role].hint}</p>}

      <CardPicker
        label="Dievai ir būtybės"
        items={items}
        getId={(d) => d.slug}
        getTitle={(d) => d.name}
        getTier={(d) => (synergy.has(d.slug) ? 'gold' : d.major ? 'bronze' : 'silver')}
        selectedId={draft.deitySlug}
        searchFields={fields}
        searchPlaceholder="Ieškoti dievo ar srities (pvz. Perkūnas, žemė, ugnis)…"
        onSelect={(id) => update({ deitySlug: id })}
        renderCard={(d, isSelected, titleTrigger) => (
          <div className="p-4 flex flex-col h-full">
            <div className="flex items-start gap-3">
              <div className="w-12 h-12 rounded-full grid place-items-center border-2 border-ink-line shrink-0" style={{ background: d.accent, color: '#1c150e' }} aria-hidden="true">
                <Ornament name={MOTIF_ORNAMENT[d.motif] ?? 'saulute'} size={24} />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="display text-lg leading-tight break-words">{titleTrigger}</h3>
                <div className="flex flex-wrap gap-1 mt-1.5">
                  {isSelected && <span className="pill pill-amber">✓ Pasirinkta</span>}
                  <span className={`pill ${d.role === 'God' ? 'pill-moss' : d.role === 'Creature' ? 'pill-lantern' : 'pill-indigo'}`}>{ROLE_LABELS[d.role].lt}</span>
                  {synergy.has(d.slug) && <span className="pill pill-amber">Dera su subklase</span>}
                </div>
              </div>
            </div>
            <p className="text-sm italic text-bark mt-2.5">{d.epithet.lt}</p>
            <p className="text-sm mt-1 line-clamp-3">{d.summary.lt}</p>
          </div>
        )}
      />

      {selected && (
        <Panel title={selected.name}>
          <p className="italic text-bark">{selected.epithet.lt} <span className="text-xs">({selected.epithet.en})</span></p>
          <p className="mt-2">{selected.summary.lt}</p>
          {selected.altNames && <p className="text-sm mt-2"><span className="label">Kiti vardai:</span> {selected.altNames}</p>}
          {selected.keywords.length > 0 && <p className="text-sm mt-1"><span className="label">Sritys ir simboliai:</span> {selected.keywords.join(', ')}</p>}
          {selected.url && <a className="inline-block mt-3 text-indigo underline" href={selected.url} target="_blank" rel="noreferrer">Plačiau baltic-gods.lt →</a>}
          {matchingSubs.length > 0 && (
            <div className="mt-3 inset-scroll p-3">
              <div className="label mb-1">Šiam dievui tinka ({cls!.name.lt}):</div>
              <div className="flex flex-wrap gap-2">
                {matchingSubs.map((s) => (
                  <button key={s.id} type="button" className="chip" aria-pressed={draft.subclassByClass[cls!.id] === s.id}
                    onClick={() => update((c) => ({ subclassByClass: { ...c.subclassByClass, [cls!.id]: s.id } }))}>
                    {s.name.lt} ({s.name.en})
                  </button>
                ))}
              </div>
            </div>
          )}
        </Panel>
      )}
    </div>
  );
}
