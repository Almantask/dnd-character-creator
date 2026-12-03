import { describe, expect, it } from 'vitest';
import { reduceEffects } from '../../src/engine/effectsReducer';
import { findDuplicates } from '../../src/engine/proficiencies';
import { make } from '../helpers';

describe('PHB p.125 duplicate resolver', () => {
  it('flags a background skill already chosen for the class', () => {
    const c = make({ classId: 'fighter', backgroundId: 'soldier', choices: { 'class:fighter:skills': ['athletics', 'perception'] } });
    const dups = findDuplicates(reduceEffects(c), c);
    expect(dups.map((d) => d.key)).toEqual(['skill:athletics']);
  });

  it('flags race + background overlap (half-orc Intimidation + soldier)', () => {
    const c = make({ raceId: 'halfOrc', classId: 'wizard', backgroundId: 'soldier' });
    expect(findDuplicates(reduceEffects(c), c).map((d) => d.key)).toEqual(['skill:intimidation']);
  });

  it('a chosen replacement grants the new skill', () => {
    const c = make({
      classId: 'fighter', backgroundId: 'soldier',
      choices: { 'class:fighter:skills': ['athletics', 'perception'] },
      replacements: { 'skill:athletics': 'stealth' },
    });
    const agg = reduceEffects(c);
    expect(agg.proficiencies.skill.has('stealth')).toBe(true);
    expect(findDuplicates(agg, c)[0].replacement).toBe('stealth');
  });

  it('rogue thieves’ tools + criminal does not collide (criminal grants a gaming set choice instead)', () => {
    const c = make({ classId: 'rogue', backgroundId: 'criminal' });
    expect(findDuplicates(reduceEffects(c), c).map((d) => d.key)).toEqual(['tool:thievesTools']);
  });
});
