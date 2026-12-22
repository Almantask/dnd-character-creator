import { useCallback, useState } from 'react';
import { CLASSES } from '../../data/classes';
import { BEGINNER_CLASSES, CLASS_GUIDES, SUBCLASS_GOOD_FOR } from '../../data/choiceGuides';
import type { Class } from '../../data/types';
import { DEITY_BY_SLUG } from '../../data/deities';
import { BACKGROUND_BY_ID } from '../../data/backgrounds';
import { useStore } from '../../store/characterStore';
import { CardPicker } from '../carousel/CardPicker';
import { abilityName, abilityShort, CLASS_ICON, Icon, InfoPopover, Panel, skillLabel, SourcePill, StepHeading, toolLabel, useLabel } from '../ui';
import { ChoiceGuideBlock, ChoiceList, StepGuide } from './shared';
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
  const fields = useCallback((c: Class) => {
    const g = CLASS_GUIDES[c.id];
    return [
      c.name.lt, c.name.en, c.lore?.archetype,
      g?.what.lt, g?.what.en, g?.goodFor.lt, g?.goodFor.en, g?.lore.lt, g?.lore.en,
      ...c.subclasses.flatMap((s) => [s.name.lt, s.name.en, s.summary, s.lore]),
    ];
  }, []);
  const subclassId = cls ? draft.subclassByClass[cls.id] : '';
  /** Class skill picks that the chosen background also grants (PHB lets you swap, but it is easier to avoid). */
  const bgSkills = new Set<string>(BACKGROUND_BY_ID[draft.backgroundId]?.skills ?? []);
  const overlap = cls ? (draft.choices[`class:${cls.id}:skills`] ?? []).filter((id) => bgSkills.has(id)) : [];
  /** Set when the class changed while the inventory already held items from the old class kit. */
  const [staleKit, setStaleKit] = useState(false);
  const pickClass = (id: string) => {
    if (id === draft.classId) return;
    // Kit (a)/(b) choices are per class, so they start over; items already moved to the inventory stay.
    if (draft.classId && draft.inventory.length > 0) setStaleKit(true);
    update({ classId: id, equipmentChoices: {} });
  };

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

      <StepGuide
        character={t(
          'Apibrėžia tavo pašaukimą ir vietą 1398 m. visuomenėje — nuo vaidilos, girių žynio ar bajoro raitelio iki Ordino perbėgėlio ar su nešvaria galia sandėrį sudariusio raganiaus.',
          'Defines your calling and role in 1398 society — from a Baltic vaidila, sacred-grove druid, or noble rider to an Order defector or a warlock bound to an otherworldly pact.',
        )}
        gameplay={t(
          'Svarbiausias mechaninis pasirinkimas: lemia gyvybės kauliuką, šarvų ir ginklų įgudimus, gelbėjimosi metimus, pagrindinius veiksmus kovoje ir ar atsivers burtų žingsnis. Subklasė dar labiau išskiria tavo žaidimo stilių.',
          'Your biggest mechanical choice: sets your Hit Die, armor and weapon proficiencies, saving throws, core combat loop, and whether the Spells step unlocks. Your subclass specializes how you play.',
        )}
      />

      {staleKit && (
        <p role="status" className="ink-card p-3 text-sm border-amber">
          ⚠ {t('Pakeitėte klasę. Inventoriuje liko ankstesnės klasės daiktai — peržiūrėkite juos Įrangos žingsnyje.', 'You changed class. The inventory still holds items from the previous class — review them in the Equipment step.')}
        </p>
      )}

      <CardPicker
        label={t('Klasės', 'Classes')}
        items={classes}
        getId={(c) => c.id}
        getTitle={(c) => L(c.name)}
        getTier={(c) => (c.lore ? 'gold' : c.source === 'PHB' ? 'bronze' : 'silver')}
        selectedId={draft.classId}
        searchFields={fields}
        searchPlaceholder={t('Ieškoti klasės ar subklasės (pvz. karys, gydymas)…', 'Search class or subclass (e.g. fighter, healing)…')}
        onSelect={pickClass}
        renderAction={(c) => (
          <InfoPopover title={L(c.name)}>
            <ChoiceGuideBlock guide={CLASS_GUIDES[c.id]} archetype={c.lore?.archetype} variant="popover" />
            <div className="space-y-1 text-sm">
              <p><b>{t('Gelbėjimosi metimai', 'Saving throws')}:</b> {c.saves.map((a) => abilityName(a)).join(', ')}</p>
              <p><b>{t('Šarvai', 'Armor')}:</b> {c.armor.map((a) => L(toolLabel(a))).join(', ') || '—'}</p>
              <p><b>{t('Ginklai', 'Weapons')}:</b> {c.weapons.map((w) => L(toolLabel(w))).join(', ')}</p>
              <p><b>{L(c.subclassLabel)}</b> {t(`nuo ${c.subclassLevel} lygio.`, `from level ${c.subclassLevel}.`)}</p>
            </div>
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
              {BEGINNER_CLASSES.has(c.id) && <span className="pill pill-moss" title={t('Paprasta pirmam žaidimui', 'Easy for a first game')}>{t('Tinka pradedantiesiems', 'Good for beginners')}</span>}
            </div>
            <dl className="ui text-sm mt-2.5 grid grid-cols-2 gap-x-2 gap-y-0.5">
              <dt className="text-bark">{t('Gyvybės kauliukas', 'Hit die')}</dt><dd className="num font-medium">d{c.hitDie}</dd>
              <dt className="text-bark">{t('Pagrindinė', 'Primary')}</dt><dd className="font-medium">{c.primary.map((a) => abilityShort(a)).join(' / ')}</dd>
              <dt className="text-bark">{t('Įgūdžiai', 'Skills')}</dt><dd className="num font-medium">{t(`renkatės ${c.skillChoices.count}`, `choose ${c.skillChoices.count}`)}</dd>
            </dl>
            <ChoiceGuideBlock guide={CLASS_GUIDES[c.id]} archetype={c.lore?.archetype} variant="card" />
          </div>
        )}
      />

      {cls && overlap.length > 0 && (
        <p role="status" className="ink-card p-3 text-sm">
          ⚠ {t('Šiuos įgūdžius jau suteikia jūsų kilmė', 'Your background already gives these skills')}: <b>{overlap.map((id) => L(skillLabel(id))).join(', ')}</b>.{' '}
          {t('Rinkitės kitus — kitaip kilmės žingsnyje teks juos pakeisti.', 'Pick others — otherwise you will have to swap them in the background step.')}
        </p>
      )}

      {cls && (
        <>
          <Panel title={`${L(cls.name)} — ${t('apžvalga', 'overview')}`}>
            <ChoiceGuideBlock guide={CLASS_GUIDES[cls.id]} archetype={cls.lore?.archetype} variant="panel" />
            <div className="flex flex-wrap gap-x-5 gap-y-1 ui text-sm text-bark">
              <span><b>{t('Gelbėjimasis', 'Saves')}:</b> {cls.saves.map((a) => abilityName(a)).join(', ')}</span>
              <span><b>{t('Šarvai', 'Armor')}:</b> {cls.armor.map((a) => L(toolLabel(a))).join(', ') || '—'}</span>
              <span><b>{t('Ginklai', 'Weapons')}:</b> {cls.weapons.map((w) => L(toolLabel(w))).join(', ')}</span>
            </div>
          </Panel>

          <Panel title={`${L(cls.subclassLabel)}${draft.level < cls.subclassLevel ? t(` — atsiveria ${cls.subclassLevel} lygyje`, ` — unlocks at level ${cls.subclassLevel}`) : ''}`}>
            {draft.level < cls.subclassLevel ? (
              <p className="italic text-bark mb-3">{t(`Subklasė pasirenkama ${cls.subclassLevel} lygyje. Galite planuoti dabar — pasirinkimas išliks.`, `The subclass is chosen at level ${cls.subclassLevel}. You can plan now — your choice is kept.`)}</p>
            ) : null}
            <div className="grid gap-3" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(16.5rem, 1fr))' }}>
              {cls.subclasses.filter((s) => rules.sources.includes(s.source)).map((s) => {
                const on = subclassId === s.id;
                const goodFor = SUBCLASS_GOOD_FOR[`${cls.id}:${s.id}`];
                return (
                  <button key={s.id} type="button" aria-pressed={on} className={`inset-scroll text-left p-3 flex flex-col gap-1.5 ${on ? 'ring-3 ring-amber' : ''}`}
                    onClick={() => update((c) => ({ subclassByClass: { ...c.subclassByClass, [cls.id]: s.id } }))}>
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-bold">{on ? '✓ ' : ''}{L(s.name)}</span>
                      <SourcePill source={s.source} />
                    </div>
                    <div className="text-sm leading-snug">
                      <span className="guide-tag text-bark mr-1.5">{t('Kas tai', 'What')}:</span>
                      {s.summary}
                    </div>
                    {goodFor && (
                      <div className="text-sm leading-snug">
                        <span className="guide-tag text-moss mr-1.5">{t('Kam tinka', 'Good for')}:</span>
                        {L(goodFor)}
                      </div>
                    )}
                    {s.lore && (
                      <div className="text-xs italic text-indigo leading-snug">
                        <span className="guide-tag not-italic mr-1.5">{t('Lore', 'Lore')}:</span>
                        {s.lore}
                      </div>
                    )}
                    {s.deitySynergy && (
                      <div className="text-xs text-moss">{t('Dievai', 'Deities')}: {s.deitySynergy.map((d) => DEITY_BY_SLUG[d]?.name ?? d).join(', ')}</div>
                    )}
                    <div className="text-xs mt-auto pt-1 text-bark">{s.features.filter((f) => f.level <= Math.max(draft.level, cls.subclassLevel)).map((f) => `${f.level}: ${L(f.name)}`).join(' · ')}</div>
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
