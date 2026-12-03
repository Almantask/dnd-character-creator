import type { ReactNode } from 'react';
import { backgroundCard, featCard, featureCard, skillCard, spellCard, traitCard, weaponCard } from '../../data/abilities';
import { BACKGROUND_BY_ID, CUSTOM_BACKGROUND_ID } from '../../data/backgrounds';
import { CLASS_BY_ID } from '../../data/classes';
import { ITEM_BY_ID } from '../../data/equipment';
import { FEATS } from '../../data/feats';
import { RACE_BY_ID } from '../../data/races';
import { SPELL_BY_ID } from '../../data/spells';
import type { Character, SkillId } from '../../data/types';
import { fmt, SKILLS, type Derived } from '../../engine/calculator';
import { bonusSpells } from '../../engine/spellcasting';
import { AbilityCharacterProvider, AbilityRow } from '../abilities/AbilityCard';
import { Panel, skillLabel, useLabel } from '../ui';

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <div className="label mt-3 mb-1">{title}</div>
      <ul className="text-sm">{children}</ul>
    </div>
  );
}

/**
 * Every attack, spell, feature, feat, trait and skill of a saved character as expandable cards:
 * target · range · area, effect, the character's exact rolls and the target's roll, then the visual.
 */
export function SheetAbilities({ c, d }: { c: Character; d: Derived }) {
  const L = useLabel();
  const cls = CLASS_BY_ID[c.classId];
  const subId = cls ? c.subclassByClass[cls.id] : undefined;
  const sub = cls?.subclasses.find((s) => s.id === subId);
  const race = RACE_BY_ID[c.raceId];
  const traits = race
    ? [...(race.mpmm && c.raceRuleset === 'mpmm' ? race.mpmm.traits : race.traits), ...(race.subraces?.find((s) => s.id === c.subraceId)?.traits ?? [])]
    : [];
  const bg = BACKGROUND_BY_ID[c.backgroundId === CUSTOM_BACKGROUND_ID ? c.customBackground.featureFrom : c.backgroundId];
  const classSpells = [...new Set(Object.values(c.spellsByClass).flatMap((s) => [...s.cantrips, ...s.known, ...s.prepared]))];
  const granted = bonusSpells(d.agg);
  const features = cls
    ? [...cls.features.map((f) => ({ f, sub: undefined as string | undefined })), ...(sub?.features ?? []).map((f) => ({ f, sub: subId }))]
        .filter(({ f }) => f.level <= c.level)
        .sort((a, b) => a.f.level - b.f.level)
    : [];
  const feats = c.feats.map((x) => FEATS.find((f) => f.id === x.featId)).filter((f) => !!f);

  return (
    <AbilityCharacterProvider d={d} level={c.level}>
      <Panel title="Gebėjimai, burtai ir atakos">
        <p className="text-xs text-bark ui">Spustelėkite eilutę: taikinys, nuotolis, plotas, poveikis, jūsų metimai ir ką meta taikinys — pagal šio veikėjo savybes.</p>

        <Section title="Atakos">
          {d.attacks.map((a, i) => {
            const item = ITEM_BY_ID[a.itemId];
            return item ? <li key={`${a.itemId}-${i}`}><AbilityRow title={a.name} source={weaponCard(item)} opts={{ weapon: item }} /></li> : null;
          })}
          <li><AbilityRow title="Smūgis be ginklo" source={weaponCard('unarmed')} /></li>
        </Section>

        {(classSpells.length > 0 || granted.length > 0) && (
          <Section title="Burtai">
            {classSpells.map((id) => SPELL_BY_ID[id]).filter((s) => !!s).sort((a, b) => a.level - b.level).map((s) => (
              <li key={s.id}>
                <AbilityRow title={L(s.name)} lead={<span className="pill pill-lantern">{s.level === 0 ? 'Triukas' : `${s.level} lyg.`}</span>} source={spellCard(s)}>
                  <p className="ui text-xs text-bark">{s.range} · {s.components} · {s.duration}</p>
                  <p>{s.summary}</p>
                </AbilityRow>
              </li>
            ))}
            {granted.filter((b) => b.spell).map((b, i) => (
              <li key={`g-${b.id}-${i}`}>
                <AbilityRow title={L(b.spell!.name)} lead={<span className="pill pill-moss">{b.source}</span>} source={spellCard(b.spell!)} opts={{ spellAbility: b.ability }}>
                  <p className="ui text-xs text-bark">{b.spell!.range} · {b.spell!.components} · {b.spell!.duration}</p>
                  <p>{b.spell!.summary}</p>
                </AbilityRow>
              </li>
            ))}
          </Section>
        )}

        {cls && features.length > 0 && (
          <Section title="Klasės savybės">
            {features.map(({ f, sub: s }, i) => (
              <li key={i}>
                <AbilityRow title={L(f.name)} lead={<span className="pill pill-indigo">{f.level}</span>} source={featureCard(cls.id, s, f)}>
                  {f.summary && <p>{f.summary}</p>}
                </AbilityRow>
              </li>
            ))}
          </Section>
        )}

        {feats.length > 0 && (
          <Section title="Talentai">
            {feats.map((f, i) => <li key={`${f.id}-${i}`}><AbilityRow title={L(f.name)} source={featCard(f)}><p>{f.summary}</p></AbilityRow></li>)}
          </Section>
        )}

        {race && traits.length > 0 && (
          <Section title="Rasės savybės">
            {traits.map((t) => <li key={t.name.en}><AbilityRow title={L(t.name)} source={traitCard(race.id, t)}><p>{t.summary}</p></AbilityRow></li>)}
          </Section>
        )}

        {bg && (
          <Section title="Kilmės savybė">
            <li><AbilityRow title={L(bg.feature)} source={backgroundCard(bg)}><p>{bg.feature.summary}</p></AbilityRow></li>
          </Section>
        )}

        <Section title="Įgūdžiai">
          {SKILLS.map((s: SkillId) => (
            <li key={s}>
              <AbilityRow
                title={skillLabel(s).lt}
                lead={<span className="ui text-xs w-8 text-right">{fmt(d.skills[s].bonus)}</span>}
                source={skillCard(s)}
              />
            </li>
          ))}
        </Section>
      </Panel>
    </AbilityCharacterProvider>
  );
}
