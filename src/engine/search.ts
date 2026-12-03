/** Fold Lithuanian (and other Latin-Extended) diacritics: Žemyna → zemyna. */
export function fold(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim();
}

/** True when every whitespace-separated term of `query` occurs in any of the haystack strings. */
export function matches(query: string, ...haystack: (string | undefined | null)[]): boolean {
  const terms = fold(query).split(/\s+/).filter(Boolean);
  if (terms.length === 0) return true;
  const hay = fold(haystack.filter(Boolean).join(' \u0001 '));
  return terms.every((t) => hay.includes(t));
}

export function searchBy<T>(items: T[], query: string, fields: (item: T) => (string | undefined | null)[]): T[] {
  if (!query.trim()) return items;
  return items.filter((item) => matches(query, ...fields(item)));
}
