import { describe, expect, it } from 'vitest';
import { formatAnketa } from '../../src/engine/anketaFormatter';
import { make } from '../helpers';

describe('Kopijuoti anketą', () => {
  const c = make({
    name: 'Vykintas', classId: 'cleric', subclassByClass: { cleric: 'tempest' }, backgroundId: 'acolyte',
    homeland: 'Medininkai', village: 'Varniai', deitySlug: 'perkunas',
    story: { hooks: ['Gimęs Medininkuose', 'Brolis nelaisvėje', '', '', '', '', 'Nebijo mirusiųjų'], age: '24', appearance: 'Aukštas', personality: '', wants: '', fears: 'Varnų', secrets: 'SLAPTA: dirba Ordinui' },
  });
  const text = formatAnketa(c);

  it('fills the verbatim template', () => {
    expect(text.startsWith('VEIKĖJO ANKETA · Žemaitija 1398')).toBe(true);
    expect(text).toContain('- Vardas: Vykintas');
    expect(text).toContain('- Klasė (subklasė): Vaidila (kunigas) (Cleric), Audros sritis (Tempest Domain)');
    expect(text).toContain('- Iš kur (žemė, kaimas): Medininkai, Varniai');
    expect(text).toContain('1. Ryšys su Žemaitija: Gimęs Medininkuose');
    expect(text).toContain('7. Dvi stiprybės: Nebijo mirusiųjų');
    expect(text).toContain('- Ko bijo: Varnų');
    expect(text).toContain('- Tikėjimas: Perkūnas');
  });

  it('never includes secrets', () => {
    expect(text).not.toContain('SLAPTA');
  });
});
