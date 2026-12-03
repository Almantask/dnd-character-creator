import { describe, expect, it } from 'vitest';
import { stepProgress } from '../../src/hooks/stepProgress';

const row = (o: Partial<{ locked: boolean; done: boolean; current: boolean; missing: string[] }> = {}) => ({
  locked: false, done: false, current: false, missing: ['x'], ...o,
});

describe('stepProgress (Legend meter)', () => {
  it('counts only visible steps and ignores locked ones', () => {
    const p = stepProgress([
      row({ done: true, missing: [] }),
      row({ current: true }),
      row({ locked: true, missing: [] }),
      row({ missing: ['a', 'b'] }),
    ]);
    expect(p).toEqual({ done: 1, total: 3, ratio: 1 / 3, position: 1, missingTotal: 3 });
  });

  it('reports position among visible steps, skipping locked ones before it', () => {
    const p = stepProgress([row({ locked: true }), row(), row({ current: true })]);
    expect(p.position).toBe(1);
  });

  it('is empty-safe', () => {
    expect(stepProgress([])).toEqual({ done: 0, total: 0, ratio: 0, position: 0, missingTotal: 0 });
  });
});
