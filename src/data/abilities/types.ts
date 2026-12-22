/**
 * Ability cards: the "at a glance" layer shown for every spell, feat, class feature, option,
 * race trait, background feature, weapon and skill. The engine (`engine/abilityInfo.ts`)
 * turns the `roll` formula into exact numbers for the current character.
 */

export type AbilityKind =
  | 'dmg' | 'heal' | 'cc' | 'buff' | 'debuff' | 'def' | 'move' | 'util' | 'summon' | 'sense' | 'social' | 'passive';

export const ABILITY_KIND_LABEL: Record<AbilityKind, string> = {
  dmg: 'Žala',
  heal: 'Gydymas',
  cc: 'Kontrolė',
  buff: 'Sustiprinimas',
  debuff: 'Susilpninimas',
  def: 'Gynyba',
  move: 'Judėjimas',
  util: 'Pagalbinis',
  summon: 'Iškvietimas',
  sense: 'Pojūčiai',
  social: 'Bendravimas',
  passive: 'Pasyvi savybė',
};

export interface AbilityInfo {
  kinds: AbilityKind[];
  /** Who or what it affects: "1 padaras", "Savęs", "Visi plote". */
  target: string;
  /** Empty for spells: the spell's own range is used. */
  range: string;
  area: string;
  /**
   * Roll formula, `;`-separated segments (see engine/abilityInfo.ts):
   *   atk | atk:weapon | atk:melee | dmg:EXPR:type | heal:EXPR | thp:EXPR | bonus:EXPR | val:EXPR:label
   *   check:skillOrAbility | save:ability:outcome | dc:EXPR | contest:a/b | passive:skill | up:EXPR
   */
  roll: string;
  /** What it does. "=" means: use the source entry's own summary. */
  effect: string;
  /** What it looks like at the table: the visual description. */
  visual: string;
}

/**
 * Parses compact rows: `key|kinds|target|range|area|roll|effect|visual`.
 * `kinds` is comma-separated. Blank lines and lines starting with `#` are ignored.
 */
export function parseAbilityRows(text: string): Record<string, AbilityInfo> {
  const out: Record<string, AbilityInfo> = {};
  for (const raw of text.split('\n')) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const cols = line.split('|');
    if (cols.length !== 8) throw new Error(`Ability row needs 8 columns, got ${cols.length}: ${line}`);
    const [key, kinds, target, range, area, roll, effect, visual] = cols.map((c) => c.trim());
    if (out[key]) throw new Error(`Duplicate ability row: ${key}`);
    out[key] = { kinds: kinds.split(',').map((k) => k.trim()) as AbilityKind[], target, range, area, roll, effect, visual };
  }
  return out;
}
