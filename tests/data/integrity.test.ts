import { describe, expect, it } from 'vitest';
import glossary from '../../src/data/glossary-lt.json';
import { BACKGROUNDS, CUSTOM_BACKGROUND_ID } from '../../src/data/backgrounds';
import { BACKGROUND_GUIDES, CLASS_GUIDES, RACE_GUIDES, SUBCLASS_GOOD_FOR, SUBRACE_GUIDES } from '../../src/data/choiceGuides';
import { CLASSES } from '../../src/data/classes';
import { DEITIES, DEITY_COUNTS } from '../../src/data/deities';
import { ITEM_BY_ID, ITEMS } from '../../src/data/equipment';
import { FEATS } from '../../src/data/feats';
import { RACES, raceAgePresets } from '../../src/data/races';
import { SPELL_BY_ID, SPELLS } from '../../src/data/spells';
import { SPELL_GUIDES } from '../../src/data/spells/guides';
import contentEn from '../../src/data/content-en.json';
import type { ChoiceEffect } from '../../src/data/types';
import { SOURCEBOOKS } from '../../src/data/sourcebooks';
import { CAMPAIGN } from '../../src/data/zemaiciai-1398';

const SOURCE_CODES = new Set(SOURCEBOOKS.map((s) => s.code));
const allEffects = (effects: ChoiceEffect[] = []): ChoiceEffect[] =>
  effects.flatMap((e) => (e.type === 'featureChoice' ? [e, ...e.options.flatMap((o) => allEffects(o.effects))] : [e]));

describe('content integrity', () => {
  it('has the 13 official classes including Artificer', () => {
    expect(CLASSES.map((c) => c.name.en)).toContain('Artificer');
    expect(CLASSES).toHaveLength(13);
  });

  it('every class has 2014 subclass thresholds and subclasses', () => {
    const thresholds = Object.fromEntries(CLASSES.map((c) => [c.id, c.subclassLevel]));
    expect(thresholds).toMatchObject({ cleric: 1, sorcerer: 1, warlock: 1, druid: 2, wizard: 2, fighter: 3, rogue: 3, artificer: 3 });
    for (const c of CLASSES) expect(c.subclasses.length).toBeGreaterThan(1);
  });

  it('every referenced spell exists in the catalog', () => {
    const refs = new Set<string>();
    const scan = (effects?: ChoiceEffect[]) =>
      allEffects(effects).forEach((e) => e.type === 'spellGrant' && e.spells.forEach((s) => refs.add(s)));
    RACES.forEach((r) => { scan(r.effects); scan(r.mpmm?.effects); r.subraces?.forEach((s) => scan(s.effects)); });
    CLASSES.forEach((c) => {
      c.features.forEach((f) => scan(f.effects));
      c.subclasses.forEach((s) => { s.features.forEach((f) => scan(f.effects)); s.bonusSpells?.forEach((b) => b.spells.forEach((x) => refs.add(x))); });
    });
    FEATS.forEach((f) => scan(f.effects));
    const missing = [...refs].filter((id) => !SPELL_BY_ID[id]);
    expect(missing).toEqual([]);
  });

  it('every starting-equipment and background item exists', () => {
    const ids = [
      ...CLASSES.flatMap((c) => [...c.startingEquipment.fixed, ...c.startingEquipment.choices.flat().flatMap((o) => o.items)].map((i) => i.id)),
      ...BACKGROUNDS.flatMap((b) => b.equipment.map((e) => e.id)),
    ].filter((id) => !id.startsWith('any:'));
    expect(ids.filter((id) => !ITEM_BY_ID[id])).toEqual([]);
  });

  it('every entry carries a valid sourcebook tag', () => {
    const all = [...RACES, ...CLASSES, ...CLASSES.flatMap((c) => c.subclasses), ...BACKGROUNDS, ...FEATS, ...SPELLS, ...ITEMS];
    expect(all.filter((x) => !SOURCE_CODES.has(x.source)).map((x) => x.id)).toEqual([]);
  });

  it('every label has both Lithuanian and original English names', () => {
    const all = [...RACES, ...CLASSES, ...CLASSES.flatMap((c) => c.subclasses), ...BACKGROUNDS, ...FEATS, ...SPELLS];
    expect(all.filter((x) => !x.name.lt || !x.name.en).map((x) => x.id)).toEqual([]);
  });

  it('spell rows are well-formed', () => {
    for (const s of SPELLS) {
      expect(s.level).toBeGreaterThanOrEqual(0);
      expect(s.level).toBeLessThanOrEqual(9);
      expect(Object.keys(glossary.schools)).toContain(s.school);
      expect(s.classes.length).toBeGreaterThan(0);
      expect(s.classes.every(Boolean)).toBe(true);
    }
    expect(new Set(SPELLS.map((s) => s.id)).size).toBe(SPELLS.length);
  });

  it('skills referenced by classes and backgrounds exist in the glossary', () => {
    const skills = new Set(Object.keys(glossary.skills));
    const refs = [...CLASSES.flatMap((c) => c.skillChoices.from), ...BACKGROUNDS.flatMap((b) => b.skills)];
    expect(refs.filter((s) => !skills.has(s))).toEqual([]);
  });

  it('all 20 campaign backgrounds are mapped with a story hook', () => {
    expect(CAMPAIGN.backgrounds).toHaveLength(20);
    expect(BACKGROUNDS.filter((b) => b.lore?.hook)).toHaveLength(20);
  });

  it('all 13 classes and 7 campaign race rows carry Baltic lore', () => {
    expect(CLASSES.filter((c) => c.lore).length).toBe(13);
    for (const id of ['human', 'goliath', 'firbolg', 'elf', 'halfElf', 'halfling', 'gnome', 'dwarf', 'tiefling', 'halfOrc']) {
      expect(RACES.find((r) => r.id === id)?.lore, id).toBeTruthy();
    }
  });

  it('pantheon is synced with all three baltic-gods roles plus Christian/None', () => {
    expect(DEITY_COUNTS.God).toBeGreaterThan(100);
    expect(DEITY_COUNTS.Creature).toBeGreaterThan(5);
    expect(DEITY_COUNTS.Person).toBeGreaterThan(5);
    expect(DEITIES.some((d) => d.role === 'Christian')).toBe(true);
    expect(DEITIES.some((d) => d.role === 'None')).toBe(true);
  });

  it('weapons and armor get 1398 shop aliases', () => {
    expect(ITEM_BY_ID.halfPlate.alias1398).toBe('Bajoro pusiniai plokštiniai šarvai');
    expect(ITEMS.filter((i) => i.weapon || i.armor).filter((i) => i.alias1398).length).toBeGreaterThan(40);
  });

  it('every race declares sensible 5e age ranges and presets', () => {
    for (const r of RACES) {
      expect(r.age.adult, r.id).toBeGreaterThan(0);
      expect(r.age.suggested, r.id).toBeGreaterThan(r.age.adult);
      expect(r.age.max, r.id).toBeGreaterThan(r.age.suggested);
      const p = raceAgePresets(r.id);
      expect(p.young, r.id).toBeGreaterThanOrEqual(r.age.adult);
      expect(p.typical, r.id).toBe(r.age.suggested);
      expect(p.seasoned, r.id).toBeGreaterThan(p.typical);
      expect(p.seasoned, r.id).toBeLessThan(r.age.max);
    }
  });

  it('every race, subrace, class, subclass, and background has bilingual what/goodFor/lore guidance', () => {
    const checkGuide = (g: { what: { lt: string; en: string }; goodFor: { lt: string; en: string }; lore: { lt: string; en: string } } | undefined, key: string) => {
      expect(g, key).toBeDefined();
      expect(g!.what.lt.trim().length, `${key}.what.lt`).toBeGreaterThan(10);
      expect(g!.what.en.trim().length, `${key}.what.en`).toBeGreaterThan(10);
      expect(g!.goodFor.lt.trim().length, `${key}.goodFor.lt`).toBeGreaterThan(10);
      expect(g!.goodFor.en.trim().length, `${key}.goodFor.en`).toBeGreaterThan(10);
      expect(g!.lore.lt.trim().length, `${key}.lore.lt`).toBeGreaterThan(10);
      expect(g!.lore.en.trim().length, `${key}.lore.en`).toBeGreaterThan(10);
    };

    for (const r of RACES) {
      checkGuide(RACE_GUIDES[r.id], `race:${r.id}`);
      for (const sr of r.subraces ?? []) {
        checkGuide(SUBRACE_GUIDES[`${r.id}:${sr.id}`], `subrace:${r.id}:${sr.id}`);
      }
    }
    for (const c of CLASSES) {
      checkGuide(CLASS_GUIDES[c.id], `class:${c.id}`);
      for (const sc of c.subclasses) {
        const gf = SUBCLASS_GOOD_FOR[`${c.id}:${sc.id}`];
        expect(gf?.lt.trim().length, `subclass:${c.id}:${sc.id}.lt`).toBeGreaterThan(10);
        expect(gf?.en.trim().length, `subclass:${c.id}:${sc.id}.en`).toBeGreaterThan(10);
        expect(sc.summary.trim().length, `subclass:${c.id}:${sc.id}.summary`).toBeGreaterThan(5);
        expect((sc.lore ?? '').trim().length, `subclass:${c.id}:${sc.id}.lore`).toBeGreaterThan(5);
      }
    }
    for (const b of BACKGROUNDS) {
      checkGuide(BACKGROUND_GUIDES[b.id], `background:${b.id}`);
    }
    checkGuide(BACKGROUND_GUIDES[CUSTOM_BACKGROUND_ID], `background:${CUSTOM_BACKGROUND_ID}`);
  });

  it('every spell has a recommendation verdict, bilingual rationale, and English summary translation', () => {
    const dict = contentEn as Record<string, string>;
    const ids = new Set(SPELLS.map((s) => s.id));
    expect(Object.keys(SPELL_GUIDES).filter((id) => !ids.has(id))).toEqual([]);

    const missingEn: string[] = [];
    for (const s of SPELLS) {
      expect(typeof s.recommended, s.id).toBe('boolean');
      expect(s.recommendation.lt.trim().length, `${s.id}.rec.lt`).toBeGreaterThan(15);
      expect(s.recommendation.en.trim().length, `${s.id}.rec.en`).toBeGreaterThan(15);
      expect(s.summary.trim().length, `${s.id}.summary`).toBeGreaterThan(20);
      if (!(s.summary in dict)) missingEn.push(s.id);
    }
    expect(missingEn).toEqual([]);
    expect(SPELLS.some((s) => s.recommended)).toBe(true);
    expect(SPELLS.some((s) => !s.recommended)).toBe(true);
  });
});
