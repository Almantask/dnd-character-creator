/**
 * Level-up from the character sheet: preview what the next level brings, then apply it.
 * Pure functions so the maths stays unit-testable without React.
 */
import { CLASS_BY_ID } from '../data/classes';
import type { Character, Label } from '../data/types';
import { proficiencyBonus } from './calculator';

export const MAX_LEVEL = 20;

export interface LevelUpFeature {
  name: Label;
  summary?: string;
  /** Set for subclass features. */
  subclass?: Label;
}

export interface LevelUpPreview {
  from: number;
  to: number;
  hitDie: number;
  /** Fixed HP per level (PHB: half the die + 1). */
  average: number;
  pbFrom: number;
  pbTo: number;
  features: LevelUpFeature[];
  /** The new level is where the subclass is picked and none is chosen yet. */
  subclassUnlock: boolean;
  /** The new level grants an Ability Score Improvement / feat slot. */
  hasAsi: boolean;
}

export function canLevelUp(c: Character): boolean {
  return !!CLASS_BY_ID[c.classId] && c.level < MAX_LEVEL;
}

export function levelUpPreview(c: Character): LevelUpPreview | null {
  const cls = CLASS_BY_ID[c.classId];
  if (!cls || c.level >= MAX_LEVEL) return null;
  const to = c.level + 1;
  const sub = to >= cls.subclassLevel ? cls.subclasses.find((s) => s.id === c.subclassByClass[cls.id]) : undefined;
  const classFeatures = cls.features.filter((f) => f.level === to);
  const subFeatures = sub?.features.filter((f) => f.level === to) ?? [];
  return {
    from: c.level,
    to,
    hitDie: cls.hitDie,
    average: Math.floor(cls.hitDie / 2) + 1,
    pbFrom: proficiencyBonus(c.level),
    pbTo: proficiencyBonus(to),
    features: [
      ...classFeatures.map((f) => ({ name: f.name, summary: f.summary })),
      ...subFeatures.map((f) => ({ name: f.name, summary: f.summary, subclass: sub!.name })),
    ],
    subclassUnlock: to >= cls.subclassLevel && !sub,
    hasAsi: [...classFeatures, ...subFeatures].some((f) => f.effects?.some((e) => e.type === 'featSlot')),
  };
}

export interface LevelUpOptions {
  /** Hit-die result for the new level; omit to take the average. */
  hpRoll?: number;
  /** Subclass to pick when the new level unlocks it. */
  subclassId?: string;
}

/** Returns the character one level higher. HP for earlier levels is left untouched. */
export function applyLevelUp(c: Character, opts: LevelUpOptions = {}): Character {
  const cls = CLASS_BY_ID[c.classId];
  if (!cls || c.level >= MAX_LEVEL) return c;
  const to = c.level + 1;
  const next: Character = { ...c, level: to, updatedAt: new Date().toISOString() };

  const roll = opts.hpRoll !== undefined ? Math.round(opts.hpRoll) : undefined;
  if (roll !== undefined && roll >= 1 && roll <= cls.hitDie) {
    // Switching from average to rolled: earlier levels keep the average (0 = use average).
    const rolls = c.hpMode === 'rolled' ? [...c.hpRolls] : [];
    while (rolls.length < to) rolls.push(0);
    rolls[to - 1] = roll;
    next.hpMode = 'rolled';
    next.hpRolls = rolls;
  } else if (c.hpMode === 'rolled') {
    const rolls = [...c.hpRolls];
    while (rolls.length < to) rolls.push(0);
    rolls[to - 1] = 0;
    next.hpRolls = rolls;
  }

  if (opts.subclassId && to >= cls.subclassLevel && cls.subclasses.some((s) => s.id === opts.subclassId)) {
    next.subclassByClass = { ...c.subclassByClass, [cls.id]: opts.subclassId };
  }
  return next;
}
