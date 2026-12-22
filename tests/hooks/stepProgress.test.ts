import { describe, expect, it } from 'vitest';
import { STEPS } from '../../src/components/steps/registry';
import { derive } from '../../src/engine/calculator';
import { stepProgress } from '../../src/hooks/stepProgress';
import { make } from '../helpers';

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

describe('Step 9 story progress', () => {
  const storyStep = STEPS.find((s) => s.id === 'story')!;

  it('treats prompt 3 (question about the gods) as optional', () => {
    const c = make({
      story: {
        hooks: ['Gimęs Medininkuose', 'Sudegintas kaimas', '', 'Brolis būryje', 'Mokytojas Vykintas', 'Žaltys; Varnų baimė', 'Girių vedlys; Dainos'],
        age: '', appearance: '', personality: '', wants: '', fears: '', secrets: '',
      },
    });
    const d = derive(c);
    expect(storyStep.missing(c, d)).toEqual([]);
    expect(storyStep.summary(c, d)).toBe('6/6');

    const withGodQ = make({
      story: { ...c.story, hooks: c.story.hooks.map((h, i) => (i === 2 ? 'Kodėl Perkūnas tyli?' : h)) },
    });
    expect(storyStep.missing(withGodQ, derive(withGodQ))).toEqual([]);
    expect(storyStep.summary(withGodQ, derive(withGodQ))).toBe('6/6 (+1)');
  });
});
