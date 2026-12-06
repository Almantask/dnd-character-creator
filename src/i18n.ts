/**
 * Active UI language. Bilingual labels show only the selected language — never "LT (EN)" brackets.
 * Kept as a module-level value so engine code (PDF, derived sources) can read it without React;
 * the store keeps it in sync and the app root re-renders on change.
 */
import type { Label } from './data/types';

export type Lang = 'lt' | 'en';

let current: Lang = 'lt';

export const getLang = (): Lang => current;

/** Runs `fn` with another language active (no DOM side effects), e.g. to read the Lithuanian source text. */
export function withLang<T>(lang: Lang, fn: () => T): T {
  const prev = current;
  current = lang;
  try {
    return fn();
  } finally {
    current = prev;
  }
}
export const setCurrentLang = (lang: Lang) => {
  current = lang;
  if (typeof document !== 'undefined') {
    document.documentElement.lang = lang;
    document.title = lang === 'en' ? 'Žemaitija 1398 · Character creation' : 'Žemaitija 1398 · Veikėjo kūrimas';
  }
};

/** The label in the active language (falls back to Lithuanian). */
export const tl = (l: { lt: string; en?: string } | Label | undefined, lang: Lang = current): string =>
  l ? (lang === 'en' ? l.en || l.lt : l.lt) : '';

/** Inline pair for UI text: t('Kalbos', 'Languages'). */
export const t = (lt: string, en: string, lang: Lang = current): string => (lang === 'en' ? en : lt);

const ABILITY_SHORT_EN = { str: 'STR', dex: 'DEX', con: 'CON', int: 'INT', wis: 'WIS', cha: 'CHA' } as const;

/** Ability abbreviation in the active language: JĖG / STR. */
export const abilityShortFor = (a: keyof typeof ABILITY_SHORT_EN, ltShort: string, lang: Lang = current) =>
  lang === 'en' ? ABILITY_SHORT_EN[a] : ltShort;

/** A number in the current language's style (Lithuanian uses a decimal comma), with at most one decimal. */
export const fmtNum = (n: number, lang: Lang = current): string =>
  n.toLocaleString(lang === 'lt' ? 'lt-LT' : 'en-US', { maximumFractionDigits: 1, useGrouping: false });
