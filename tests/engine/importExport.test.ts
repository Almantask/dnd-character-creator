import { describe, expect, it } from 'vitest';
import { exportEnvelope, parseImport } from '../../src/engine/importExport';
import { make } from '../helpers';

describe('JSON backup', () => {
  it('round-trips losslessly', () => {
    const c = make({ name: 'Žadvilė', classId: 'wizard', story: { hooks: ['ą', 'č', '', '', '', '', ''], age: '19', appearance: '', personality: '', wants: '', fears: '', secrets: 's' } });
    const r = parseImport(JSON.stringify(exportEnvelope(c)));
    expect(r.ok && r.character).toEqual(c);
  });
  it('migrates partial payloads and rejects garbage', () => {
    const r = parseImport(JSON.stringify({ schemaVersion: 1, id: 'x', name: 'A', raceId: 'elf', classId: 'bard', level: 3, backgroundId: '', baseScores: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 } }));
    expect(r.ok).toBe(true);
    expect(parseImport('{nope').ok).toBe(false);
    expect(parseImport(JSON.stringify({ schemaVersion: 1, level: 99 })).ok).toBe(false);
  });
});
