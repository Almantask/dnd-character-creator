import { describe, expect, it } from 'vitest';
import { navigableSteps, newRequirements } from '../../src/components/steps/registry';
import { derive } from '../../src/engine/calculator';
import { applyLevelUp, canLevelUp, levelUpPreview } from '../../src/engine/levelUp';
import { make } from '../helpers';

const scores = { str: 15, dex: 13, con: 14, int: 8, wis: 12, cha: 10 };

describe('levelUpPreview()', () => {
  it('needs a class and stops at 20', () => {
    expect(canLevelUp(make())).toBe(false);
    expect(canLevelUp(make({ classId: 'fighter', level: 20 }))).toBe(false);
    expect(levelUpPreview(make({ classId: 'fighter', level: 20 }))).toBeNull();
    expect(canLevelUp(make({ classId: 'fighter', level: 19 }))).toBe(true);
  });

  it('flags subclass unlock, ASI and proficiency bonus change', () => {
    const p2 = levelUpPreview(make({ classId: 'fighter', level: 2 }))!;
    expect(p2.to).toBe(3);
    expect(p2.subclassUnlock).toBe(true);
    expect(p2.average).toBe(6);

    const p4 = levelUpPreview(make({ classId: 'fighter', level: 4, subclassByClass: { fighter: 'champion' } }))!;
    expect(p4.subclassUnlock).toBe(false);
    expect(p4.pbFrom).toBe(2);
    expect(p4.pbTo).toBe(3);

    const p3 = levelUpPreview(make({ classId: 'fighter', level: 3, subclassByClass: { fighter: 'champion' } }))!;
    expect(p3.hasAsi).toBe(true);
  });

  it('lists subclass features of the new level', () => {
    const p = levelUpPreview(make({ classId: 'fighter', level: 6, subclassByClass: { fighter: 'champion' } }))!;
    expect(p.features.some((f) => f.subclass && f.name.en === 'Remarkable Athlete')).toBe(true);
  });
});

describe('applyLevelUp()', () => {
  it('adds average HP by default', () => {
    const c = make({ classId: 'fighter', level: 1, baseScores: scores });
    const next = applyLevelUp(c);
    expect(next.level).toBe(2);
    expect(derive(next).hpMax - derive(c).hpMax).toBe(6 + 2);
  });

  it('a roll switches to rolled HP without changing earlier levels', () => {
    const c = make({ classId: 'fighter', level: 3, baseScores: scores, hpRolls: [0, 10, 10] });
    const next = applyLevelUp(c, { hpRoll: 2 });
    expect(next.hpMode).toBe('rolled');
    expect(next.hpRolls).toEqual([0, 0, 0, 2]);
    expect(derive(next).hpMax - derive(c).hpMax).toBe(2 + 2);
  });

  it('keeps existing rolls and takes the average for the new level', () => {
    const c = make({ classId: 'fighter', level: 2, baseScores: scores, hpMode: 'rolled', hpRolls: [0, 9] });
    const next = applyLevelUp(c);
    expect(next.hpRolls).toEqual([0, 9, 0]);
    expect(derive(next).hpMax - derive(c).hpMax).toBe(6 + 2);
  });

  it('ignores out-of-range rolls and sets the subclass', () => {
    const c = make({ classId: 'fighter', level: 2 });
    const next = applyLevelUp(c, { hpRoll: 11, subclassId: 'champion' });
    expect(next.hpMode).toBe('average');
    expect(next.subclassByClass.fighter).toBe('champion');
    expect(applyLevelUp(c, { subclassId: 'nope' }).subclassByClass.fighter).toBeUndefined();
  });
});

describe('level-up step navigation', () => {
  it('returns all visible steps outside level-up mode', () => {
    const c = make({ classId: 'fighter', level: 2 });
    const d = derive(c);
    expect(navigableSteps(c, d, null, null)).toEqual([0, 1, 2, 3, 4, 5, 7, 8, 9]);
  });

  it('restricts navigation to only the changed level-up steps', () => {
    const before = make({
      classId: 'wizard',
      level: 3,
      subclassByClass: { wizard: 'evocation' },
      baseScores: scores,
      spellsByClass: {
        wizard: {
          cantrips: ['fireBolt', 'mageHand', 'prestidigitation'],
          known: [],
          spellbook: ['shield', 'magicMissile', 'mageArmor', 'detectMagic', 'findFamiliar', 'sleep', 'mistyStep', 'web', 'holdPerson', 'mirrorImage'],
          prepared: ['shield', 'magicMissile'],
        },
      },
    });
    const after = applyLevelUp(before);
    const reqs = newRequirements(before, after).map((r) => r.index);
    expect(reqs).toEqual([4, 6]);
    expect(navigableSteps(after, derive(after), reqs, before)).toEqual([4, 6]);
  });

  it('adds newly unlocked steps dynamically (e.g. picking Eldritch Knight unlocks Spells)', () => {
    const before = make({ classId: 'fighter', level: 2, baseScores: scores });
    const after = applyLevelUp(before);
    const reqs = newRequirements(before, after).map((r) => r.index);
    expect(reqs).toEqual([1]);

    const withSubclass = { ...after, subclassByClass: { fighter: 'eldritchKnight' } };
    expect(navigableSteps(withSubclass, derive(withSubclass), reqs, before)).toEqual([1, 6]);
  });
});
