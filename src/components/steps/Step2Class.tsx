import { useCallback } from 'react';
import { CLASSES } from '../../data/classes';
import type { Class } from '../../data/types';
import { DEITY_BY_SLUG } from '../../data/deities';
import { useStore } from '../../store/characterStore';
import { CardPicker } from '../carousel/CardPicker';
import { abilityLabel, InfoPopover, Panel, SourcePill, StepHeading, toolLabel, useLabel } from '../ui';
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
        selectedId={draft.classId}
        searchFields={fields}
        onSelect={(id) => update({ classId: id })}
        renderCard={(c) => (
          <div className="p-4 flex flex-col h-full">
            <div className="flex items-start justify-between gap-2">
              <h3 className="display text-xl leading-tight">{L(c.name)}</h3>
              <InfoPopover title={L(c.name)}>
                <p><b>Gelbėjimosi metimai:</b> {c.saves.map((a) => abilityLabel(a).lt).join(', ')}</p>
                <p><b>Šarvai:</b> {c.armor.map((a) => toolLabel(a).lt).join(', ') || '—'}</p>
                <p><b>Ginklai:</b> {c.weapons.map((w) => toolLabel(w).lt).join(', ')}</p>
                <p><b>{L(c.subclassLabel)}</b> nuo {c.subclassLevel} lygio.</p>
              </InfoPopover>
            </div>
            <div className="flex flex-wrap gap-1 mt-1"><SourcePill source={c.source} />{c.spellcasting && <span className="pill pill-lantern">Burtai</span>}</div>
            <dl className="ui text-sm mt-2 grid grid-cols-2 gap-x-2">
              <dt className="text-bark">Gyvybės k.</dt><dd>d{c.hitDie}</dd>
              <dt className="text-bark">Pagrindinė</dt><dd>{c.primary.map((a) => abilityLabel(a).short).join(' / ')}</dd>
              <dt className="text-bark">Įgūdžiai</dt><dd>{c.skillChoices.count} pasirinkti</dd>
            </dl>
            {c.lore && <LoreBox archetype={c.lore.archetype} />}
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
                    <div className="text-xs mt-1 text-bark">{s.features.filter((f) => f.level <= Math.max(draft.level, cls.subclassLevel)).map((f) => `${f.level}: ${f.name.lt}`).join(' · ')}</div>
                  </button>
                );
              })}
            </div>
          </Panel>

          <Panel title="Klasės pasirinkimai">
            <ChoiceList origins={['class', 'subclass']} />
          </Panel>

          <Panel title={`Savybės iki ${draft.level} lygio`}>
            <p className="text-xs text-bark mb-2 ui">Spustelėkite savybę: taikinys, nuotolis, poveikis ir jūsų metimai pagal dabartines savybes.</p>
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
