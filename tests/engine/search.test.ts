import { describe, expect, it } from 'vitest';
import { fold, matches } from '../../src/engine/search';
import { SPELLS } from '../../src/data/spells';
import { DEITIES } from '../../src/data/deities';
import { searchBy } from '../../src/engine/search';

describe('bilingual diacritic-insensitive search', () => {
  it('folds Lithuanian letters', () => {
    expect(fold('Žemyna ąčęėįšųūž')).toBe('zemyna aceeisuuz');
  });
  it('matches ASCII, Lithuanian and English', () => {
    expect(matches('zemyna', 'Žemyna')).toBe(true);
    expect(matches('ugnies', 'Ugnies kamuolys', 'Fireball')).toBe(true);
    expect(matches('fireball', 'Ugnies kamuolys', 'Fireball')).toBe(true);
    expect(matches('war caster', 'Kovinis burtininkas', 'War Caster')).toBe(true);
  });
  it('finds spells and deities by either language', () => {
    expect(searchBy(SPELLS, 'fireball', (s) => [s.name.lt, s.name.en]).map((s) => s.id)).toEqual(['fireball']);
    expect(searchBy(SPELLS, 'ugnies kamuolys', (s) => [s.name.lt, s.name.en]).map((s) => s.id)).toEqual(['fireball']);
    expect(searchBy(DEITIES, 'perkunas', (d) => [d.name]).length).toBeGreaterThan(0);
  });
});
