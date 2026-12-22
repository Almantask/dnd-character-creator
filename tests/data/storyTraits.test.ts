import { describe, expect, it } from 'vitest';
import {
  QUIRK_CATEGORIES,
  QUIRK_HOOK_INDEX,
  QUIRK_OPTIONS,
  STRENGTH_CATEGORIES,
  STRENGTH_HOOK_INDEX,
  STRENGTH_OPTIONS,
  TRAIT_LIMIT,
  localizeTraitHook,
  parseStoryTraits,
  pickRandomTraits,
  serializeStoryTraits,
} from '../../src/data/storyTraits';
import { formatAnketa } from '../../src/engine/anketaFormatter';
import { withLang } from '../../src/i18n';
import { make } from '../helpers';

describe('storyTraits (20 quirks & 20 strengths)', () => {
  it('provides exactly 20 unique bilingual quirks and 20 unique bilingual strengths', () => {
    expect(QUIRK_OPTIONS).toHaveLength(20);
    expect(STRENGTH_OPTIONS).toHaveLength(20);

    const qIds = new Set(QUIRK_OPTIONS.map((o) => o.id));
    const sIds = new Set(STRENGTH_OPTIONS.map((o) => o.id));
    expect(qIds.size).toBe(20);
    expect(sIds.size).toBe(20);

    const qCatIds = new Set(QUIRK_CATEGORIES.map((c) => c.id));
    const sCatIds = new Set(STRENGTH_CATEGORIES.map((c) => c.id));

    for (const o of QUIRK_OPTIONS) {
      expect(qCatIds.has(o.category)).toBe(true);
      expect(o.title.lt.trim().length).toBeGreaterThan(2);
      expect(o.title.en.trim().length).toBeGreaterThan(2);
      expect(o.text.lt.trim().length).toBeGreaterThan(5);
      expect(o.text.en.trim().length).toBeGreaterThan(5);
    }
    for (const o of STRENGTH_OPTIONS) {
      expect(sCatIds.has(o.category)).toBe(true);
      expect(o.title.lt.trim().length).toBeGreaterThan(2);
      expect(o.title.en.trim().length).toBeGreaterThan(2);
      expect(o.text.lt.trim().length).toBeGreaterThan(5);
      expect(o.text.en.trim().length).toBeGreaterThan(5);
    }
  });

  it('round-trips preset and custom entries across LT and EN', () => {
    const q1 = QUIRK_OPTIONS[0];
    const q2 = QUIRK_OPTIONS[15];
    const ltHook = serializeStoryTraits(
      [
        { kind: 'preset', option: q1, raw: q1.text.lt },
        { kind: 'preset', option: q2, raw: q2.text.lt },
      ],
      'lt',
    );

    const parsed = parseStoryTraits(ltHook, QUIRK_OPTIONS);
    expect(parsed).toHaveLength(2);
    expect(parsed.map((p) => p.option?.id)).toEqual([q1.id, q2.id]);

    const enHook = localizeTraitHook(QUIRK_HOOK_INDEX, ltHook, 'en');
    expect(enHook).toBe(`${q1.text.en}; ${q2.text.en}`);

    const parsedFromEn = parseStoryTraits(enHook, QUIRK_OPTIONS);
    expect(parsedFromEn.map((p) => p.option?.id)).toEqual([q1.id, q2.id]);
  });

  it('preserves custom freeform entries alongside preset selections', () => {
    const s1 = STRENGTH_OPTIONS[0];
    const raw = `${s1.text.lt}; Moka kalbėtis su bitėmis`;
    const parsed = parseStoryTraits(raw, STRENGTH_OPTIONS);
    expect(parsed).toHaveLength(2);
    expect(parsed[0].kind).toBe('preset');
    expect(parsed[0].option?.id).toBe(s1.id);
    expect(parsed[1].kind).toBe('custom');
    expect(parsed[1].raw).toBe('Moka kalbėtis su bitėmis');

    expect(localizeTraitHook(STRENGTH_HOOK_INDEX, raw, 'en')).toBe(
      `${s1.text.en}; Moka kalbėtis su bitėmis`,
    );
  });

  it('picks 2 distinct random traits avoiding excluded ids when possible', () => {
    const exclude = [QUIRK_OPTIONS[0].id, QUIRK_OPTIONS[1].id];
    const picked = pickRandomTraits(QUIRK_OPTIONS, TRAIT_LIMIT, exclude);
    expect(picked).toHaveLength(2);
    expect(picked[0].id).not.toBe(picked[1].id);
    expect(exclude).not.toContain(picked[0].id);
    expect(exclude).not.toContain(picked[1].id);
  });

  it('localizes preset quirks and strengths inside formatAnketa', () => {
    const q1 = QUIRK_OPTIONS[0];
    const q2 = QUIRK_OPTIONS[10];
    const s1 = STRENGTH_OPTIONS[5];
    const s2 = STRENGTH_OPTIONS[15];
    const c = make({
      name: 'Birutė',
      story: {
        hooks: ['', '', '', '', '', `${q1.text.lt}; ${q2.text.lt}`, `${s1.text.lt}; ${s2.text.lt}`],
        age: '21',
        appearance: '',
        personality: '',
        wants: '',
        fears: '',
        secrets: '',
      },
    });
    const enAnketa = withLang('en', () => formatAnketa(c));
    expect(enAnketa).toContain(`6. Two quirks: ${q1.text.en}; ${q2.text.en}`);
    expect(enAnketa).toContain(`7. Two strengths: ${s1.text.en}; ${s2.text.en}`);
  });
});
