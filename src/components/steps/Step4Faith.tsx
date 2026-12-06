import { useCallback, useMemo, useState } from 'react';
import { CLASS_BY_ID } from '../../data/classes';
import { DEITIES, DEITY_BY_SLUG, DEITY_COUNTS, ROLE_LABELS } from '../../data/deities';
import type { Deity } from '../../data/types';
import { activeSubclass } from '../../engine/effectsReducer';
import { useStore } from '../../store/characterStore';
import { CardPicker } from '../carousel/CardPicker';
import { Ornament, ORNAMENTS, Panel, StepHeading } from '../ui';
import { getLang, tl, t } from '../../i18n';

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
      <StepHeading title={t('4. Tikėjimas', '4. Faith')} subtitle={t('Baltų panteonas iš baltic-gods.lt — ar kitas tikėjimas', 'The Baltic pantheon from baltic-gods.lt — or another faith')} />

      <div className="flex flex-wrap gap-2" role="tablist" aria-label={t('Panteono rodinys', 'Pantheon view')}>
        {([['major', `${t('Svarbiausi', 'Major')} (${majorCount})`], ['all', `${t('Visas archyvas', 'Full archive')} (${total})`], ['other', t('Krikščionybė ir kt.', 'Christianity & other')]] as [Tab, string][]).map(([id, label]) => (
          <button key={id} role="tab" aria-selected={tab === id} type="button" className={`btn ${tab === id ? 'btn-primary' : 'btn-hud'}`}
            onClick={() => { setTab(id); if (id === 'other') setRole('all'); }}>{label}</button>
        ))}
      </div>
      {tab !== 'other' && (
        <div className="flex flex-wrap gap-2 items-center" role="group" aria-label={t('Filtruoti pagal vaidmenį', 'Filter by role')}>
          <span className="ui text-sm text-linen/85">{t('Vaidmuo', 'Role')}:</span>
          {(['all', 'God', 'Creature', 'Person'] as const).map((r) => {
            const count = tabRoleCounts[r] ?? 0;
            return (
              <button key={r} type="button" className="chip" aria-pressed={role === r} disabled={r !== 'all' && count === 0}
                onClick={() => setRole(r)} title={r === 'all' ? '' : tl(ROLE_LABELS[r].hint)}>
                {r === 'all' ? `${t('Visi', 'All')} (${count})` : `${tl(ROLE_LABELS[r])} (${count})`}
              </button>
            );
          })}
        </div>
      )}
      {role !== 'all' && <p className="text-linen/85 italic text-sm">{tl(ROLE_LABELS[role].hint)}</p>}

      <CardPicker
        label={t('Dievai ir būtybės', 'Gods and beings')}
        items={items}
        getId={(d) => d.slug}
        getTitle={(d) => d.name}
        getTier={(d) => (synergy.has(d.slug) ? 'gold' : d.major ? 'bronze' : 'silver')}
        selectedId={draft.deitySlug}
        searchFields={fields}
        searchPlaceholder={t('Ieškoti dievo ar srities (pvz. Perkūnas, žemė, ugnis)…', 'Search a god or domain (e.g. Perkūnas, earth, fire)…')}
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
                  {isSelected && <span className="pill pill-amber">✓ {t('Pasirinkta', 'Selected')}</span>}
                  <span className={`pill ${d.role === 'God' ? 'pill-moss' : d.role === 'Creature' ? 'pill-lantern' : 'pill-indigo'}`}>{tl(ROLE_LABELS[d.role])}</span>
                  {synergy.has(d.slug) && <span className="pill pill-amber">{t('Dera su subklase', 'Fits your subclass')}</span>}
                </div>
              </div>
            </div>
            <p className="text-sm italic text-bark mt-2.5">{tl(d.epithet)}</p>
            <p className="text-sm mt-1 line-clamp-3">{tl(d.summary)}</p>
          </div>
        )}
      />

      {selected && (
        <Panel title={selected.name}>
          <p className="italic text-bark">{tl(selected.epithet)}</p>
          <p className="mt-2">{tl(selected.summary)}</p>
          {selected.altNames && <p className="text-sm mt-2"><span className="label">{t('Kiti vardai', 'Other names')}:</span> {selected.altNames}</p>}
          {/* Keywords exist only in English in the source data, so they are shown in English mode only. */}
          {getLang() === 'en' && selected.keywords.length > 0 && <p className="text-sm mt-1"><span className="label">{t('Sritys ir simboliai', 'Domains and symbols')}:</span> {selected.keywords.join(', ')}</p>}
          {selected.url && <a className="inline-block mt-3 text-indigo underline" href={selected.url} target="_blank" rel="noreferrer">{t('Plačiau baltic-gods.lt', 'More on baltic-gods.lt')} →</a>}
          {matchingSubs.length > 0 && (
            <div className="mt-3 inset-scroll p-3">
              <div className="label mb-1">{t('Šiai dievybei tinka', 'Suits this deity')} ({tl(cls!.name)}):</div>
              <div className="flex flex-wrap gap-2">
                {matchingSubs.map((s) => (
                  <button key={s.id} type="button" className="chip" aria-pressed={draft.subclassByClass[cls!.id] === s.id}
                    onClick={() => update((c) => ({ subclassByClass: { ...c.subclassByClass, [cls!.id]: s.id } }))}>
                    {tl(s.name)}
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
