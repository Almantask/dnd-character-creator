import { describe, expect, it } from 'vitest';
import { derive } from '../../src/engine/calculator';
import { casterLevel, preparedPool, slotsFor, validateSpells } from '../../src/engine/spellcasting';
import { make } from '../helpers';

const scores = { str: 8, dex: 14, con: 14, int: 15, wis: 15, cha: 15 };

describe('spell slots', () => {
  it('full / half / third / artificer progressions', () => {
    expect(slotsFor('full', 1)).toEqual([2]);
    expect(slotsFor('full', 5)).toEqual([4, 3, 2]);
    expect(slotsFor('half', 1)).toEqual([]);
    expect(slotsFor('half', 2)).toEqual([2]);
    expect(slotsFor('half', 20)).toEqual([4, 3, 3, 3, 2]);
    expect(slotsFor('artificer', 1)).toEqual([2]);
    expect(slotsFor('third', 2)).toEqual([]);
    expect(slotsFor('third', 3)).toEqual([2]);
    expect(slotsFor('third', 7)).toEqual([4, 2]);
    expect(slotsFor('third', 19)).toEqual([4, 3, 3, 1]);
    expect(casterLevel('half', 5)).toBe(3);
  });
});

describe('casting models', () => {
  it('wizard: spellbook 6 at level 1 (+2/level), prepared = level + INT', () => {
    const d = derive(make({ classId: 'wizard', baseScores: scores }));
    expect(d.casting?.sc.model).toBe('spellbook');
    expect(d.casting?.spellbookSize).toBe(6);
    expect(d.casting?.prepared).toBe(1 + 3);
    expect(d.casting?.cantrips).toBe(3);
    const d5 = derive(make({ classId: 'wizard', level: 5, baseScores: scores }));
    expect(d5.casting?.spellbookSize).toBe(14);
    expect(d5.casting?.maxSpellLevel).toBe(3);
  });

  it('cleric prepares level + WIS and gets domain spells always prepared', () => {
    const d = derive(make({ classId: 'cleric', subclassByClass: { cleric: 'tempest' }, baseScores: scores }));
    expect(d.casting?.prepared).toBe(1 + 3);
    expect(d.casting?.cantrips).toBe(3);
    const domain = d.agg.spellGrants.find((g) => g.mode === 'alwaysPrepared');
    expect(domain?.spells).toEqual(['fogCloud', 'thunderwave']);
    expect(d.agg.proficiencies.armor.has('heavy')).toBe(true);
  });

  it('paladin: no spells at level 1, ⌊L/2⌋ + CHA from level 2', () => {
    const p1 = derive(make({ classId: 'paladin', baseScores: scores }));
    expect(p1.castsSpells).toBe(false);
    const p2 = derive(make({ classId: 'paladin', level: 2, baseScores: scores }));
    expect(p2.castsSpells).toBe(true);
    expect(p2.casting?.prepared).toBe(1 + 3);
  });

  it('artificer prepares ⌈L/2⌉ + INT', () => {
    const d = derive(make({ classId: 'artificer', level: 3, baseScores: scores }));
    expect(d.casting?.prepared).toBe(2 + 3);
  });

  it('warlock pact magic is separate from slots', () => {
    const d = derive(make({ classId: 'warlock', level: 5, subclassByClass: { warlock: 'fiend' }, baseScores: scores }));
    expect(d.casting?.slots).toEqual([]);
    expect(d.casting?.pact).toEqual({ count: 2, level: 3 });
    expect(d.casting?.known).toBe(6);
    expect(d.casting?.expanded).toContain('fireball');
  });

  it('eldritch knight casts only from level 3 with school limits', () => {
    expect(derive(make({ classId: 'fighter', level: 2, subclassByClass: { fighter: 'eldritchKnight' } })).castsSpells).toBe(false);
    const c = make({
      classId: 'fighter', level: 3, subclassByClass: { fighter: 'eldritchKnight' },
      spellsByClass: { fighter: { cantrips: ['fireBolt', 'light'], known: ['shield', 'magicMissile', 'sleep'], spellbook: [], prepared: [] } },
    });
    const d = derive(c);
    expect(d.casting?.known).toBe(3);
    const v = validateSpells(c, d.casting!);
    expect(v.offSchool).toEqual({ have: 1, allowed: 1 });
    expect(v.ok).toBe(true);
  });

  it('racial spells activate a non-caster (High Elf cantrip)', () => {
    const d = derive(make({ raceId: 'elf', subraceId: 'high', classId: 'fighter' }));
    expect(d.castsSpells).toBe(true);
  });

  it('preparedPool returns spellbook spells for wizards and excludes always-prepared domain spells for clerics', () => {
    const wiz = make({
      classId: 'wizard', level: 1,
      spellsByClass: { wizard: { cantrips: [], known: [], spellbook: ['shield', 'magicMissile'], prepared: [] } },
    });
    const wizPool = preparedPool(wiz, derive(wiz).casting!, derive(wiz).agg);
    expect(wizPool.map((s) => s.id).sort()).toEqual(['magicMissile', 'shield']);

    const cleric = make({ classId: 'cleric', level: 1, subclassByClass: { cleric: 'light' } });
    const dc = derive(cleric);
    const clericPool = preparedPool(cleric, dc.casting!, dc.agg);
    expect(clericPool.length).toBeGreaterThan(0);
    expect(clericPool.every((s) => s.level === 1)).toBe(true);
    // Light domain always-prepared spells (burningHands, faerieFire) are excluded from the selectable pool
    expect(clericPool.some((s) => s.id === 'burningHands')).toBe(false);
  });
});
