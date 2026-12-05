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
import { t } from '../../i18n';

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
      <StepHeading title={t('2. Klasė, subklasė ir lygis', '2. Class, Subclass & Level')} subtitle={t('Kuo tavo veikėjas užsiima ir kokio jis patyrimo?', 'What does your character do, and how experienced are they?')}>
        <label className="flex items-center gap-2 ink-card px-3 py-2">
          <span className="label">{t('Lygis', 'Level')}</span>
          <select className="field !w-20" value={draft.level} onChange={(e) => update({ level: Number(e.target.value) })} aria-label={t('Veikėjo lygis', 'Character level')}>
            {Array.from({ length: 20 }, (_, i) => i + 1).map((l) => <option key={l} value={l}>{l}</option>)}
          </select>
          {draft.level === 1 && <span className="pill pill-moss">{t('Kampanijos pradžia', 'Campaign start')}</span>}
        </label>
      </StepHeading>

      <CardPicker
        label={t('Klasės', 'Classes')}
        items={classes}
        getId={(c) => c.id}
        getTitle={(c) => L(c.name)}
        getTier={(c) => (c.lore ? 'gold' : c.source === 'PHB' ? 'bronze' : 'silver')}
        selectedId={draft.classId}
        searchFields={fields}
        searchPlaceholder={t('Ieškoti klasės ar subklasės (pvz. karys)…', 'Search class or subclass (e.g. fighter)…')}
        onSelect={(id) => update({ classId: id })}
        renderAction={(c) => (
          <InfoPopover title={L(c.name)}>
            <p><b>{t('Gelbėjimosi metimai', 'Saving throws')}:</b> {c.saves.map((a) => abilityName(a)).join(', ')}</p>
            <p><b>{t('Šarvai', 'Armor')}:</b> {c.armor.map((a) => L(toolLabel(a))).join(', ') || '—'}</p>
            <p><b>{t('Ginklai', 'Weapons')}:</b> {c.weapons.map((w) => L(toolLabel(w))).join(', ')}</p>
            <p><b>{L(c.subclassLabel)}</b> {t(`nuo ${c.subclassLevel} lygio.`, `from level ${c.subclassLevel}.`)}</p>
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
              {selected && <span className="pill pill-amber">✓ {t('Pasirinkta', 'Selected')}</span>}
              <SourcePill source={c.source} />
              {c.spellcasting && <span className="pill pill-lantern">{t('Burtai', 'Spells')}</span>}
            </div>
            <dl className="ui text-sm mt-3 grid grid-cols-2 gap-x-2 gap-y-0.5">
              <dt className="text-bark">{t('Gyvybės k.', 'Hit die')}</dt><dd className="num font-medium">d{c.hitDie}</dd>
              <dt className="text-bark">{t('Pagrindinė', 'Primary')}</dt><dd className="font-medium">{c.primary.map((a) => abilityShort(a)).join(' / ')}</dd>
              <dt className="text-bark">{t('Įgūdžiai', 'Skills')}</dt><dd className="num font-medium">{t(`renkatės ${c.skillChoices.count}`, `choose ${c.skillChoices.count}`)}</dd>
            </dl>
            {c.lore && <div className="mt-auto pt-2"><LoreBox archetype={c.lore.archetype} /></div>}
          </div>
        )}
      />

      {cls && (
        <>
          <Panel title={`${L(cls.subclassLabel)}${draft.level < cls.subclassLevel ? t(` — atsiveria ${cls.subclassLevel} lygyje`, ` — unlocks at level ${cls.subclassLevel}`) : ''}`}>
            {draft.level < cls.subclassLevel ? (
              <p className="italic text-bark">{t(`Subklasė pasirenkama ${cls.subclassLevel} lygyje. Galite planuoti dabar — pasirinkimas išliks.`, `The subclass is chosen at level ${cls.subclassLevel}. You can plan now — your choice is kept.`)}</p>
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
                      <div className="text-xs mt-1 text-moss">{t('Dievai', 'Deities')}: {s.deitySynergy.map((d) => DEITY_BY_SLUG[d]?.name ?? d).join(', ')}</div>
                    )}
                    <div className="text-xs mt-1 text-bark">{s.features.filter((f) => f.level <= Math.max(draft.level, cls.subclassLevel)).map((f) => `${f.level}: ${L(f.name)}`).join(' · ')}</div>
                  </button>
                );
              })}
            </div>
          </Panel>

          <Panel title={t('Klasės pasirinkimai', 'Class choices')}>
            <ChoiceList origins={['class', 'subclass']} />
          </Panel>

          <Panel title={t(`Savybės iki ${draft.level} lygio`, `Features up to level ${draft.level}`)}>
            <p className="text-xs text-bark mb-2 ui">{t('Spustelėkite savybę ir pamatysite taikinį, nuotolį, poveikį bei savo metimus pagal dabartines reikšmes.', 'Click a feature to see its target, range, effect and your rolls with your current scores.')}</p>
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
