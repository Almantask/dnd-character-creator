import { describe, expect, it } from 'vitest';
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
