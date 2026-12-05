import { useCallback } from 'react';
import { CLASSES } from '../../data/classes';
import type { Class } from '../../data/types';
import { DEITY_BY_SLUG } from '../../data/deities';
import { useStore } from '../../store/characterStore';
import { CardPicker } from '../carousel/CardPicker';
import { abilityName, abilityShort, CLASS_ICON, Icon, InfoPopover, Panel, SourcePill, StepHeading, toolLabel, useLabel } from '../ui';
import { ChoiceList, LoreBox } from './shared';
import { featureCard } from '../../data/abilities';
import { AbilityRow } from '../abilities/AbilityCard';

export function Step2Class() {
  const draft = useStore((s) => s.draft);
  const rules = useStore((s) => s.rules);
  const update = useStore((s) => s.update);
  const L = useLabel();
  const cls = CLASSES.find((c) => c.id === draft.classId);
  const classes = CLASSES.filter((c) => rules.sources.includes(c.source));
  const fields = useCallback((c: Class) => [c.name.lt, c.name.en, c.lore?.archetype, ...c.subclasses.flatMap((s) => [s.name.lt, s.name.en])], []);
  const subclassId = cls ? draft.subclassByClass[cls.id] : '';

  return (
    <div className="space-y-5">
      <StepHeading title="2. Klasė, subklasė ir lygis" subtitle="Kuo tavo veikėjas užsiima ir kokio jis patyrimo?">
        <label className="flex items-center gap-2 ink-card px-3 py-2">
          <span className="label">Lygis</span>
          <select className="field !w-20" value={draft.level} onChange={(e) => update({ level: Number(e.target.value) })} aria-label="Veikėjo lygis">
            {Array.from({ length: 20 }, (_, i) => i + 1).map((l) => <option key={l} value={l}>{l}</option>)}
          </select>
          {draft.level === 1 && <span className="pill pill-moss">Kampanijos pradžia</span>}
        </label>
      </StepHeading>

      <CardPicker
        label="Klasės"
        items={classes}
        getId={(c) => c.id}
        getTitle={(c) => L(c.name)}
        getTier={(c) => (c.lore ? 'gold' : c.source === 'PHB' ? 'bronze' : 'silver')}
        selectedId={draft.classId}
        searchFields={fields}
        searchPlaceholder="Ieškoti klasės ar subklasės (pvz. karys, wizard)…"
        onSelect={(id) => update({ classId: id })}
        renderAction={(c) => (
          <InfoPopover title={L(c.name)}>
            <p><b>Gelbėjimosi metimai:</b> {c.saves.map((a) => abilityName(a)).join(', ')}</p>
            <p><b>Šarvai:</b> {c.armor.map((a) => L(toolLabel(a))).join(', ') || '—'}</p>
            <p><b>Ginklai:</b> {c.weapons.map((w) => L(toolLabel(w))).join(', ')}</p>
            <p><b>{L(c.subclassLabel)}</b> nuo {c.subclassLevel} lygio.</p>
          </InfoPopover>
        )}
        renderCard={(c, selected, titleTrigger) => (
          <div className="p-4 flex flex-col h-full">
            <div className="flex items-start gap-2.5 pr-9">
              <div className="w-10 h-10 rounded-lg bg-scroll border border-ink-line/60 grid place-items-center text-ink shrink-0" aria-hidden="true">
                <Icon name={CLASS_ICON[c.id] ?? 'hero'} size={22} />
              </div>
              <h3 className="display text-lg leading-tight min-w-0">{titleTrigger}</h3>
            </div>
            <div className="flex flex-wrap gap-1.5 mt-2">
              {selected && <span className="pill pill-amber">✓ Pasirinkta</span>}
              <SourcePill source={c.source} />
              {c.spellcasting && <span className="pill pill-lantern">Burtai</span>}
            </div>
            <dl className="ui text-sm mt-3 grid grid-cols-2 gap-x-2 gap-y-0.5">
              <dt className="text-bark">Gyvybės k.</dt><dd className="num font-medium">d{c.hitDie}</dd>
              <dt className="text-bark">Pagrindinė</dt><dd className="font-medium">{c.primary.map((a) => abilityShort(a)).join(' / ')}</dd>
              <dt className="text-bark">Įgūdžiai</dt><dd className="num font-medium">renkatės {c.skillChoices.count}</dd>
            </dl>
            {c.lore && <div className="mt-auto pt-2"><LoreBox archetype={c.lore.archetype} /></div>}
          </div>
        )}
      />

      {cls && (
        <>
          <Panel title={`${L(cls.subclassLabel)}${draft.level < cls.subclassLevel ? ` — atsiveria ${cls.subclassLevel} lygyje` : ''}`}>
            {draft.level < cls.subclassLevel ? (
              <p className="italic text-bark">Subklasė pasirenkama {cls.subclassLevel} lygyje. Galite planuoti dabar — pasirinkimas išliks.</p>
            ) : null}
            <div className="grid gap-3" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(15rem, 1fr))' }}>
              {cls.subclasses.filter((s) => rules.sources.includes(s.source)).map((s) => {
                const on = subclassId === s.id;
                return (
                  <button key={s.id} type="button" aria-pressed={on} className={`inset-scroll text-left p-3 ${on ? 'ring-3 ring-amber' : ''}`}
                    onClick={() => update((c) => ({ subclassByClass: { ...c.subclassByClass, [cls.id]: s.id } }))}>
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-bold">{on ? '✓ ' : ''}{L(s.name)}</span>
                      <SourcePill source={s.source} />
                    </div>
                    <div className="text-sm mt-1">{s.summary}</div>
                    {s.lore && <div className="text-sm italic text-indigo mt-1">{s.lore}</div>}
                    {s.deitySynergy && (
                      <div className="text-xs mt-1 text-moss">Dievai: {s.deitySynergy.map((d) => DEITY_BY_SLUG[d]?.name ?? d).join(', ')}</div>
                    )}
                    <div className="text-xs mt-1 text-bark">{s.features.filter((f) => f.level <= Math.max(draft.level, cls.subclassLevel)).map((f) => `${f.level}: ${L(f.name)}`).join(' · ')}</div>
                  </button>
                );
              })}
            </div>
          </Panel>

          <Panel title="Klasės pasirinkimai">
            <ChoiceList origins={['class', 'subclass']} />
          </Panel>

          <Panel title={`Savybės iki ${draft.level} lygio`}>
            <p className="text-xs text-bark mb-2 ui">Spustelėkite savybę ir pamatysite taikinį, nuotolį, poveikį bei savo metimus pagal dabartines reikšmes.</p>
            <ol className="text-sm">
              {[
                ...cls.features.map((f) => ({ f, sub: undefined as string | undefined })),
                ...(cls.subclasses.find((s) => s.id === subclassId)?.features ?? []).map((f) => ({ f, sub: subclassId })),
              ]
                .filter(({ f }) => f.level <= draft.level)
                .sort((a, b) => a.f.level - b.f.level)
                .map(({ f, sub }, i) => (
                  <li key={i}>
                    <AbilityRow
                      title={L(f.name)}
                      lead={<><span className="pill pill-indigo">{f.level}</span>{sub && <span className="pill pill-lantern">{L(cls.subclasses.find((s) => s.id === sub)!.name)}</span>}</>}
                      source={featureCard(cls.id, sub, f)}
                    >
                      {f.summary && <p>{f.summary}</p>}
                    </AbilityRow>
                  </li>
                ))}
            </ol>
          </Panel>
        </>
      )}
    </div>
  );
}
