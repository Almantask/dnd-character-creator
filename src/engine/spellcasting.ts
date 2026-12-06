/**
 * 2014 spellcasting: Known vs Prepared vs Wizard Spellbook vs Pact Magic, kept distinct.
 */
import { CLASS_BY_ID } from '../data/classes';
import { SPELL_BY_ID, SPELLS } from '../data/spells';
import type { Ability, Character, Class, Spell, Spellcasting, Subclass } from '../data/types';
import { activeSubclass, type Aggregate } from './effectsReducer';
import { tl } from '../i18n';

/** Full-caster slots per spell level (index 0 = 1st-level slots) for caster levels 1–20. */
const FULL_SLOTS: number[][] = [
  [2], [3], [4, 2], [4, 3], [4, 3, 2], [4, 3, 3], [4, 3, 3, 1], [4, 3, 3, 2], [4, 3, 3, 3, 1], [4, 3, 3, 3, 2],
  [4, 3, 3, 3, 2, 1], [4, 3, 3, 3, 2, 1], [4, 3, 3, 3, 2, 1, 1], [4, 3, 3, 3, 2, 1, 1], [4, 3, 3, 3, 2, 1, 1, 1],
  [4, 3, 3, 3, 2, 1, 1, 1], [4, 3, 3, 3, 2, 1, 1, 1, 1], [4, 3, 3, 3, 3, 1, 1, 1, 1], [4, 3, 3, 3, 3, 2, 1, 1, 1],
  [4, 3, 3, 3, 3, 2, 2, 1, 1],
];

const PACT_COUNT = [1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 4, 4, 4, 4];
const PACT_LEVEL = [1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5];

export interface CastingInfo {
  classId: string;
  sc: Spellcasting;
  label: string;
  level: number;
  slots: number[];
  pact?: { count: number; level: number };
  maxSpellLevel: number;
  cantrips: number;
  /** Known casters & warlocks. */
  known?: number;
  /** Prepared casters & wizards. */
  prepared?: number;
  /** Wizards only. */
  spellbookSize?: number;
  dc: number;
  attack: number;
  /** Warlock patron expanded list. */
  expanded: string[];
}

export function casterLevel(progression: Spellcasting['progression'], level: number): number {
  switch (progression) {
    case 'full': return level;
    case 'half': return level < 2 ? 0 : Math.ceil(level / 2);
    case 'artificer': return Math.ceil(level / 2);
    case 'third': return level < 3 ? 0 : Math.ceil(level / 3);
    default: return 0;
  }
}

export function slotsFor(progression: Spellcasting['progression'], level: number): number[] {
  const cl = casterLevel(progression, level);
  return cl > 0 ? FULL_SLOTS[cl - 1] : [];
}

const mod = (score: number) => Math.floor((score - 10) / 2);

/** The class (or subclass, for Eldritch Knight / Arcane Trickster) spellcasting block in effect. */
export function castingBlock(c: Character): { cls: Class; sc: Spellcasting; sub?: Subclass } | undefined {
  const cls = CLASS_BY_ID[c.classId];
  if (!cls) return undefined;
  const sub = activeSubclass(c, cls);
  const sc = cls.spellcasting ?? sub?.spellcasting;
  return sc ? { cls, sc, sub } : undefined;
}

export function getCasting(c: Character, scores: Record<Ability, number>, pb: number): CastingInfo | undefined {
  const block = castingBlock(c);
  if (!block) return undefined;
  const { cls, sc, sub } = block;
  const L = c.level;
  const abilityMod = mod(scores[sc.ability]);
  const info: CastingInfo = {
    classId: cls.id,
    sc,
    label: sub?.spellcasting ? tl(sub.name) : tl(cls.name),
    level: L,
    slots: [],
    maxSpellLevel: 0,
    cantrips: sc.cantrips?.[L - 1] ?? 0,
    dc: 8 + pb + abilityMod,
    attack: pb + abilityMod,
    expanded: cls.id === 'warlock' && sub?.bonusSpells ? sub.bonusSpells.filter((b) => b.level <= L).flatMap((b) => b.spells) : [],
  };

  if (sc.model === 'pact') {
    info.pact = { count: PACT_COUNT[L - 1], level: PACT_LEVEL[L - 1] };
    info.maxSpellLevel = info.pact.level;
  } else {
    info.slots = slotsFor(sc.progression, L);
    info.maxSpellLevel = info.slots.length;
  }

  if (sc.model === 'known' || sc.model === 'pact') info.known = sc.spellsKnown?.[L - 1] ?? 0;
  if (sc.model === 'prepared') {
    const base = sc.progression === 'half' ? Math.floor(L / 2) : sc.progression === 'artificer' ? Math.ceil(L / 2) : L;
    info.prepared = info.maxSpellLevel > 0 ? Math.max(1, base + abilityMod) : 0;
  }
  if (sc.model === 'spellbook') {
    info.spellbookSize = 6 + 2 * (L - 1);
    info.prepared = Math.max(1, L + abilityMod);
  }
  return info;
}

/** Spells the class may choose from at its current level (school limits for third-casters). */
export function selectableSpells(info: CastingInfo, level: 'cantrip' | 'leveled'): Spell[] {
  const pool = SPELLS.filter((s) => s.classes.includes(info.sc.list) || info.expanded.includes(s.id));
  if (level === 'cantrip') return pool.filter((s) => s.level === 0);
  return pool.filter((s) => s.level >= 1 && s.level <= info.maxSpellLevel);
}

/**
 * Third-casters (EK/AT) must take most leveled spells from their schools; the 2014 rules allow
 * one free pick at levels 3, 8, 14, 20. Returns how many off-school picks are allowed.
 */
export function freeSchoolPicks(level: number): number {
  return [3, 8, 14, 20].filter((l) => level >= l).length;
}

export interface SpellValidation {
  cantrips: { have: number; need: number };
  known?: { have: number; need: number };
  spellbook?: { have: number; need: number };
  prepared?: { have: number; need: number };
  offSchool?: { have: number; allowed: number };
  ok: boolean;
}

export function validateSpells(c: Character, info: CastingInfo): SpellValidation {
  const sel = c.spellsByClass[info.classId] ?? { cantrips: [], known: [], spellbook: [], prepared: [] };
  const v: SpellValidation = { cantrips: { have: sel.cantrips.length, need: info.cantrips }, ok: true };
  if (info.known !== undefined) v.known = { have: sel.known.length, need: info.known };
  if (info.spellbookSize !== undefined) v.spellbook = { have: sel.spellbook.length, need: info.spellbookSize };
  if (info.prepared !== undefined) v.prepared = { have: sel.prepared.length, need: info.prepared };
  if (info.sc.schools && info.sc.progression === 'third') {
    const off = sel.known.filter((id) => !info.sc.schools!.includes(SPELL_BY_ID[id]?.school ?? '')).length;
    v.offSchool = { have: off, allowed: freeSchoolPicks(c.level) };
  }
  v.ok = [v.cantrips, v.known, v.spellbook, v.prepared].every((x) => !x || x.have === x.need) && (!v.offSchool || v.offSchool.have <= v.offSchool.allowed);
  return v;
}

/** Spells from race, feats and subclasses (always prepared / innate) — excluded from caps. */
export function bonusSpells(agg: Aggregate) {
  return agg.spellGrants.flatMap((g) => g.spells.map((id) => ({ id, spell: SPELL_BY_ID[id], mode: g.mode, source: g.source, ability: g.ability, castLevel: g.castLevel })));
}

/** Leveled spells a prepared/spellbook caster may prepare (excludes always-prepared bonus spells). */
export function preparedPool(c: Character, info: CastingInfo, agg: Aggregate): Spell[] {
  const leveled = selectableSpells(info, 'leveled');
  if (info.spellbookSize !== undefined) {
    const book = new Set([...(c.spellsByClass[info.classId]?.spellbook ?? []), ...(c.extraSpellbook ?? [])]);
    return leveled.filter((s) => book.has(s.id));
  }
  const alwaysIds = new Set(bonusSpells(agg).filter((b) => b.mode === 'alwaysPrepared').map((b) => b.id));
  return leveled.filter((s) => !alwaysIds.has(s.id));
}

/** Does this character cast spells at all (class, subclass, race or feat)? */
export function hasSpells(c: Character, agg: Aggregate): boolean {
  return !!castingBlock(c) || agg.spellGrants.length > 0 || agg.pending.some((p) => p.effect.type === 'spellChoice');
}

export interface SpellRow {
  spell: Spell;
  prepared: boolean;
}

/** Every spell the character has, grouped by level (0 = cantrips, 1–9 = leveled), with prepared state. */
export function spellRows(c: Character, d: { casting?: CastingInfo; agg: Aggregate }): SpellRow[][] {
  const rows: SpellRow[][] = Array.from({ length: 10 }, () => []);
  const seen = new Set<string>();
  const add = (id: string, prepared: boolean) => {
    const spell = SPELL_BY_ID[id];
    if (!spell || seen.has(id)) return;
    seen.add(id);
    rows[spell.level].push({ spell, prepared: spell.level > 0 && prepared });
  };
  const block = castingBlock(c);
  const sel = d.casting ? c.spellsByClass[d.casting.classId] : undefined;
  for (const g of d.agg.spellGrants) if (g.mode === 'alwaysPrepared') g.spells.forEach((id) => add(id, true));
  if (sel && block) {
    sel.cantrips.forEach((id) => add(id, false));
    if (block.sc.model === 'spellbook') {
      sel.prepared.forEach((id) => add(id, true));
      sel.spellbook.forEach((id) => add(id, false));
      (c.extraSpellbook ?? []).forEach((id) => add(id, false));
    } else if (block.sc.model === 'prepared') {
      sel.prepared.forEach((id) => add(id, true));
    } else {
      sel.known.forEach((id) => add(id, false));
    }
  }
  for (const g of d.agg.spellGrants) if (g.mode !== 'alwaysPrepared') g.spells.forEach((id) => add(id, false));
  return rows;
}
