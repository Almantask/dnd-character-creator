import { describe, expect, it } from 'vitest';
import { FEAT_CARDS, SKILL_CARDS, SPELL_CARDS, weaponCard } from '../../src/data/abilities';
import { ITEM_BY_ID } from '../../src/data/equipment';
import { resolveAbility } from '../../src/engine/abilityInfo';
import { derive } from '../../src/engine/calculator';
import { averageDice, evalDice, formatDice } from '../../src/engine/diceExpr';
import { make } from '../helpers';

describe('dice expressions', () => {
  it('evaluates dice with variables and functions', () => {
    expect(formatDice(evalDice('(cantrip)d10', { cantrip: 2 }))).toBe('2d10');
    expect(formatDice(evalDice('1d(ma)+dex', { ma: 6, dex: 3 }))).toBe('1d6 + 3');
    expect(formatDice(evalDice('(ceil(lvl/2))d6', { lvl: 5 }))).toBe('3d6');
    expect(formatDice(evalDice('1d4-1', {}))).toBe('1d4 − 1');
    expect(formatDice(evalDice('8+pb+max(str, dex)', { pb: 3, str: 1, dex: 4 }))).toBe('15');
    expect(averageDice(evalDice('2d6+1', {}))).toBe(8);
  });

  it('merges like dice and rejects unknown names', () => {
    expect(formatDice(evalDice('1d6+1d6+1d8', {}))).toBe('1d8 + 2d6');
    expect(() => evalDice('foo+1', {})).toThrow();
  });
});

// Human wizard, INT 15 + 1 = 16 (+3). Level 5 → PB +3, spell DC 14, spell attack +6.
const wizard = (level: number) => {
  const c = make({ classId: 'wizard', level, baseScores: { str: 8, dex: 14, con: 13, int: 15, wis: 12, cha: 10 } });
  return { d: derive(c), level };
};

describe('resolveAbility', () => {
  it('fire bolt uses the spell attack and scales its dice with level', () => {
    const r = resolveAbility(SPELL_CARDS.fireBolt, wizard(5), { range: '120 ft' });
    expect(r.yours[0]).toMatchObject({ label: 'Burto ataka', value: 'd20 +6', roll: 'd20 +6' });
    expect(r.yours[1]).toMatchObject({ value: '2d10 ugnies', roll: '2d10' });
    expect(r.theirs[0].label).toBe('Taikinys nemeta');
    expect(r.range).toBe('120 ft');
  });

  it('fireball shows the target DEX save against your spell DC and the upcast dice', () => {
    const r = resolveAbility(SPELL_CARDS.fireball, wizard(5));
    expect(r.theirs[0]).toMatchObject({ value: 'SK 14', note: 'pavykus — perpus žalos' });
    expect(r.yours[0]).toMatchObject({ value: '8d6 ugnies', note: 'vid. 28' });
    expect(r.upcast).toBe('+1d6 už kiekvieną aukštesnį krūvio lygį');
  });

  it('a granted spell uses the grant ability instead of the class one', () => {
    const r = resolveAbility(SPELL_CARDS.cureWounds, { ...wizard(1), spellAbility: 'wis' });
    expect(r.yours[0].value).toBe('1d8 + 1');
  });

  it('weapon cards compute the attack for that weapon even when not equipped', () => {
    const w = ITEM_BY_ID.longsword;
    const card = weaponCard(w)!;
    const ctx = { ...wizard(1), weapon: w };
    const r = resolveAbility(card.info, ctx, card.fallback);
    expect(r.yours[0].label).toMatch(/^Ginklo ataka — /);
    expect(r.yours[1].value).toBe('1d8 − 1 kertamoji');
    expect(r.effect).toContain('1d8 kertamoji');
    expect(r.range).toBe('1,5 m (5 pėdos)');
  });

  it('contested skills list your roll and what the target rolls', () => {
    const r = resolveAbility(SKILL_CARDS.stealth, wizard(1));
    expect(r.yours[0].value).toBe('d20 +2');
    expect(r.theirs.map((t) => t.value)).toEqual(['Pastabumas', 'Pastabumas']);
  });

  it('"=" effects fall back to the summary', () => {
    const r = resolveAbility(FEAT_CARDS.tough, wizard(4), { summary: 'Santrauka' });
    expect(r.effect).toBe('Santrauka');
    expect(r.yours[0].value).toBe('8');
  });
});
