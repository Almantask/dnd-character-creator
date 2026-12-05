/**
 * PHB p.125 duplicate-proficiency resolver: when two sources grant the same skill or tool,
 * the player may pick any other skill (or tool/language) as a free replacement.
 */
import type { Aggregate } from './effectsReducer';
import type { Character, ProficiencyKind } from '../data/types';

export interface Duplicate {
  key: string;
  kind: ProficiencyKind;
  id: string;
  sources: string[];
  replacement?: string;
}

const RESOLVABLE: ProficiencyKind[] = ['skill', 'tool'];

export function findDuplicates(agg: Aggregate, c: Character): Duplicate[] {
  const out: Duplicate[] = [];
  for (const kind of RESOLVABLE) {
    for (const [id, sources] of agg.proficiencies[kind]) {
      const real = sources.filter((s) => s !== 'Pakaitinis įgudimas' && s !== 'Replacement proficiency');
      if (real.length < 2) continue;
      const key = `${kind}:${id}`;
      out.push({ key, kind, id, sources: real, replacement: c.replacements[key] || undefined });
    }
  }
  return out;
}

/** Ids already held for `kind` from sources other than the given choice key — used to filter pickers. */
export function heldElsewhere(agg: Aggregate, kind: ProficiencyKind, ownSelected: string[] = []): Set<string> {
  const held = new Set<string>();
  for (const [id, sources] of agg.proficiencies[kind]) {
    const count = sources.length - (ownSelected.includes(id) ? 1 : 0);
    if (count > 0) held.add(id);
  }
  return held;
}

/** Drop stale replacements whose duplicate no longer exists (e.g. after changing background). */
export function pruneReplacements(c: Character, dups: Duplicate[]): Record<string, string> {
  const live = new Set(dups.map((d) => d.key));
  return Object.fromEntries(Object.entries(c.replacements).filter(([k]) => live.has(k)));
}
