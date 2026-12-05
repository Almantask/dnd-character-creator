/**
 * Content translation. Data files are written in Lithuanian; `content-en.json` maps each displayed
 * Lithuanian string to its English text. `localizeDeep` turns those string properties into getters
 * that follow the active language, so screens keep reading `spell.summary`, `card.target` etc.
 */
import { getLang } from '../i18n';
import EN from './content-en.json';

const DICT = EN as Record<string, string>;

/** Keys that hold ids, codes or the Lithuanian half of a bilingual label — never translated. */
const SKIP = new Set(['id', 'slug', 'lt', 'en', 'source', 'url', 'classes', 'school', 'castingTime', 'components', 'kinds', 'type', 'alias1398']);

/** English text for a Lithuanian content string, when English is active. */
export const ct = (s: string): string => (getLang() === 'en' ? DICT[s] ?? s : s);

export function localizeDeep<T>(root: T): T {
  const seen = new Set<unknown>();
  const walk = (o: unknown) => {
    if (!o || typeof o !== 'object' || seen.has(o)) return;
    seen.add(o);
    for (const k of Object.keys(o)) {
      if (SKIP.has(k)) continue;
      const v = (o as Record<string, unknown>)[k];
      if (typeof v === 'string') {
        const en = DICT[v];
        if (en === undefined || en === v) continue;
        Object.defineProperty(o, k, { get: () => (getLang() === 'en' ? en : v), enumerable: true, configurable: true });
      } else walk(v);
    }
  };
  walk(root);
  return root;
}
