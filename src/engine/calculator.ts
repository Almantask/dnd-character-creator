/**
 * Pure 2014 math: ability scores, HP, AC, initiative, speed, skills, saves, passives,
 * weapon attacks, resources and encumbrance. `derive()` is the single entry point.
 */
import glossary from '../data/glossary-lt.json';
import { CLASS_BY_ID } from '../data/classes';
import { ITEM_BY_ID, itemLabel } from '../data/equipment';
import { RACE_BY_ID } from '../data/races';
import type { Ability, Character, Item, SkillId } from '../data/types';
import { ABILITIES } from '../data/types';
import { reduceEffects, type Aggregate } from './effectsReducer';
import { castingBlock, getCasting, type CastingInfo } from './spellcasting';
import { getLang, tl, t } from '../i18n';

export const SKILLS = Object.keys(glossary.skills) as SkillId[];
export const SKILL_ABILITY = Object.fromEntries(
  Object.entries(glossary.skills).map(([k, v]) => [k, v.ability as Ability]),
) as Record<SkillId, Ability>;

export const POINT_BUY_COST: Record<number, number> = { 8: 0, 9: 1, 10: 2, 11: 3, 12: 4, 13: 5, 14: 7, 15: 9 };
export const POINT_BUY_BUDGET = 27;
export const STANDARD_ARRAY = [15, 14, 13, 12, 10, 8];

export const mod = (score: number) => Math.floor((score - 10) / 2);
export const fmt = (n: number) => (n >= 0 ? `+${n}` : `${n}`);
export const proficiencyBonus = (level: number) => Math.ceil(level / 4) + 1;


const AC_FORMULA_EN: Record<string, string> = { barbarianUD: 'Unarmored Defense', monkUD: 'Unarmored Defense', draconicResilience: 'Draconic Resilience' };
export function pointBuySpent(scores: Record<Ability, number>): number {
  return ABILITIES.reduce((sum, a) => sum + (POINT_BUY_COST[scores[a]] ?? 99), 0);
}

export function roll4d6DropLowest(rng: () => number = Math.random): number {
  const dice = Array.from({ length: 4 }, () => 1 + Math.floor(rng() * 6)).sort((a, b) => a - b);
  return dice[1] + dice[2] + dice[3];
}

export function evalFormula(formula: string, level: number, mods: Record<Ability, number>, pb: number): number {
  if (formula.startsWith('table:')) return Number(formula.slice(6).split(',')[level - 1] ?? 0);
  const [expr, min] = formula.split('|');
  const value = expr.split('+').reduce((sum, term) => {
    term = term.trim();
    if (term === 'level') return sum + level;
    if (term === 'pb') return sum + pb;
    const mul = term.match(/^level\*(\d+)$/);
    if (mul) return sum + level * Number(mul[1]);
    const m = term.match(/^mod:(\w+)$/);
    if (m) return sum + mods[m[1] as Ability];
    return sum + Number(term);
  }, 0);
  return min !== undefined ? Math.max(Number(min), value) : value;
}

export interface Attack {
  itemId: string;
  name: string;
  bonus: number;
  damage: string;
  type: string;
  range?: string;
  proficient: boolean;
}

const DAMAGE_TYPE: Record<string, { lt: string; en: string; ltShort: string; enShort: string }> = {
  slashing: { lt: 'kertamoji', en: 'slashing', ltShort: 'kert.', enShort: 'slash.' },
  piercing: { lt: 'durtinė', en: 'piercing', ltShort: 'durt.', enShort: 'pierc.' },
  bludgeoning: { lt: 'smūginė', en: 'bludgeoning', ltShort: 'smūg.', enShort: 'bludg.' },
};

/** Weapon damage type in the active language ("durtinė" / "piercing"); `short` for narrow cells. */
export function damageTypeLabel(type: string, short = false): string {
  const d = DAMAGE_TYPE[type];
  if (!d) return type;
  return getLang() === 'en' ? (short ? d.enShort : d.en) : short ? d.ltShort : d.lt;
}

export interface Derived {
  agg: Aggregate;
  base: Record<Ability, number>;
  scores: Record<Ability, number>;
  mods: Record<Ability, number>;
  pb: number;
  hpMax: number;
  hpBreakdown: string[];
  ac: number;
  acSource: string;
  initiative: number;
  speed: number;
  skills: Record<SkillId, { bonus: number; proficient: boolean; expertise: boolean }>;
  saves: Record<Ability, { bonus: number; proficient: boolean }>;
  passive: { perception: number; investigation: number; insight: number };
  attacks: Attack[];
  casting?: CastingInfo;
  castsSpells: boolean;
  resources: { id: string; label: string; max: number; die?: string; resetsOn: string }[];
  carry: { weight: number; capacity: number };
  stealthDisadvantage: boolean;
  warnings: string[];
}

function hasWeaponProf(agg: Aggregate, item: Item): boolean {
  const profs = agg.proficiencies.weapon;
  if (item.kind === 'firearm') return profs.has('firearms');
  return profs.has(item.id) || profs.has(item.weapon!.category);
}

function hasArmorProf(agg: Aggregate, item: Item): boolean {
  return agg.proficiencies.armor.has(item.armor!.category);
}

/**
 * One weapon's attack line: ability (STR, DEX for ranged, better of the two for finesse),
 * proficiency, Archery (+2 ranged) and Dueling (+2 damage, one-handed melee, no other weapon).
 */
export function weaponAttack(
  item: Item,
  d: { agg: Aggregate; mods: Record<Ability, number>; pb: number },
  opts: { twoHanded?: boolean; onlyWeapon?: boolean } = {},
): Attack {
  const w = item.weapon!;
  const { agg, mods, pb } = d;
  const finesse = w.properties.includes('finesse');
  const ability: Ability = w.ranged ? 'dex' : finesse && mods.dex > mods.str ? 'dex' : 'str';
  const proficient = hasWeaponProf(agg, item);
  let bonus = mods[ability] + (proficient ? pb : 0);
  const archery = agg.attackBonuses.find((b) => b.style === 'archery');
  const dueling = agg.attackBonuses.find((b) => b.style === 'dueling');
  if (w.ranged && archery) bonus += archery.value;
  let dmgBonus = mods[ability];
  const twoHanded = w.properties.includes('two-handed') || (!!opts.twoHanded && !!w.versatile);
  if (dueling && !w.ranged && !twoHanded && opts.onlyWeapon !== false) dmgBonus += dueling.value;
  const die = opts.twoHanded && w.versatile ? w.versatile : w.damage;
  return {
    itemId: item.id,
    name: itemLabel(item),
    bonus,
    damage: `${die}${dmgBonus ? fmt(dmgBonus) : ''}`,
    type: w.damageType,
    range: w.range,
    proficient,
  };
}

export function derive(c: Character): Derived {
  const agg = reduceEffects(c);
  const race = RACE_BY_ID[c.raceId];
  const cls = CLASS_BY_ID[c.classId];
  const warnings: string[] = [];

  const scores = {} as Record<Ability, number>;
  for (const a of ABILITIES) scores[a] = Math.min(agg.statCap, c.baseScores[a] + agg.abilityBonuses[a]);
  const mods = Object.fromEntries(ABILITIES.map((a) => [a, mod(scores[a])])) as Record<Ability, number>;
  const pb = proficiencyBonus(c.level);

  // Hit points
  const hd = cls?.hitDie ?? 8;
  const hpBreakdown: string[] = [];
  let hpMax = 0;
  for (let lvl = 1; lvl <= c.level; lvl++) {
    const die = lvl === 1 ? hd : c.hpMode === 'rolled' && c.hpRolls[lvl - 1] ? c.hpRolls[lvl - 1] : Math.floor(hd / 2) + 1;
    hpMax += Math.max(1, die + mods.con);
  }
  hpBreakdown.push(t(`1 lyg.: d${hd} maks. (${hd})`, `Level 1: d${hd} max (${hd})`));
  if (c.level > 1) hpBreakdown.push(`${c.level - 1} × ${c.hpMode === 'rolled' ? t('metimas', 'roll') : `${t('vidurkis', 'average')} ${Math.floor(hd / 2) + 1}`}`);
  hpBreakdown.push(`${t('IŠT', 'CON')} ${fmt(mods.con)} × ${c.level}`);
  if (agg.hpPerLevel) {
    hpMax += agg.hpPerLevel * c.level;
    hpBreakdown.push(`+${agg.hpPerLevel} × ${c.level} (${t('savybės', 'features')})`);
  }

  // Equipment
  const equipped = c.inventory.filter((e) => e.equipped && e.itemId).map((e) => ({ entry: e, item: ITEM_BY_ID[e.itemId!] })).filter((x) => x.item);
  const armor = equipped.find((x) => x.item.armor && x.item.armor.category !== 'shield')?.item;
  const shield = equipped.find((x) => x.item.armor?.category === 'shield')?.item;

  let ac = 10 + mods.dex;
  let acSource = t('Be šarvų (10 + VIK)', 'Unarmored (10 + DEX)');
  if (armor) {
    const a = armor.armor!;
    const dex = a.dexCap === undefined ? mods.dex : Math.min(a.dexCap, mods.dex);
    ac = a.base + dex;
    acSource = tl(armor.name);
    if (!hasArmorProf(agg, armor)) warnings.push(t(`Neįgudęs vilkėti „${tl(armor.name)}“ — JĖG ir VIK metimai su nepalankumu, burti negalima.`, `Not proficient with “${tl(armor.name)}” — STR and DEX rolls have disadvantage and you cannot cast spells.`));
  } else {
    for (const f of agg.acFormulas) {
      const value = f.base + f.abilities.reduce((s, ab) => s + mods[ab], 0);
      if (shield && !f.allowShield) continue;
      if (value > ac) {
        ac = value;
        acSource = t(f.label, AC_FORMULA_EN[f.id] ?? f.label);
      }
    }
  }
  if (shield) {
    ac += shield.armor!.base;
    acSource += ` + ${t('skydas', 'shield')}`;
    if (!agg.proficiencies.armor.has('shield')) warnings.push(t('Neįgudęs naudotis skydu.', 'Not proficient with shields.'));
  }
  for (const b of agg.acBonuses) if (!b.whenArmored || armor) ac += b.value;

  // Speed
  let speed = Math.max(race?.speed ?? 30, agg.speedBase ?? 0);
  const heavy = armor?.armor?.category === 'heavy';
  for (const m of agg.speedMods) {
    if (m.requiresNoHeavyArmor && heavy) continue;
    if (m.requiresNoArmor && (armor || shield)) continue;
    speed += m.value;
  }
  if (heavy && armor!.armor!.strMin && scores.str < armor!.armor!.strMin && race?.id !== 'dwarf') {
    speed -= 10;
    warnings.push(t(`„${tl(armor!.name)}“ reikalauja JĖG ${armor!.armor!.strMin} — greitis −10 pėdų.`, `“${tl(armor!.name)}” requires STR ${armor!.armor!.strMin} — speed −10 ft.`));
  }

  // Initiative
  let initiative = mods.dex;
  for (const i of agg.initiative) initiative += typeof i === 'number' ? i : i === 'halfPb' ? Math.floor(pb / 2) : mods[i];
  if (agg.jackOfAllTrades) initiative += Math.floor(pb / 2);

  // Skills & saves
  const skills = {} as Derived['skills'];
  for (const s of SKILLS) {
    const proficient = agg.proficiencies.skill.has(s);
    const expertise = proficient && agg.expertise.has(s);
    const bonus = mods[SKILL_ABILITY[s]] + (expertise ? pb * 2 : proficient ? pb : agg.jackOfAllTrades ? Math.floor(pb / 2) : 0);
    skills[s] = { bonus, proficient, expertise };
  }
  const saves = {} as Derived['saves'];
  for (const a of ABILITIES) {
    const proficient = agg.proficiencies.save.has(a);
    saves[a] = { bonus: mods[a] + (proficient ? pb : 0), proficient };
  }
  const passiveFor = (s: SkillId) => 10 + skills[s].bonus + agg.passiveBonuses.filter((p) => p.skill === s).reduce((n, p) => n + p.value, 0);

  // Attacks
  const weapons = equipped.filter((x) => x.item.weapon);
  const twoHanded = shield && weapons.find((x) => x.item.weapon!.properties.includes('two-handed'));
  if (twoHanded) warnings.push(t(`„${tl(twoHanded.item.name)}“ laikomas abiem rankomis — kol jį naudojate, skydo ŠK premija negalioja.`, `“${tl(twoHanded.item.name)}” needs both hands — while you use it, the shield's AC bonus does not apply.`));
  const attacks: Attack[] = weapons.map(({ item, entry }) =>
    weaponAttack(item, { agg, mods, pb }, { twoHanded: entry.twoHanded, onlyWeapon: weapons.length === 1 }));

  // Spellcasting
  const casting = getCasting(c, scores, pb);
  const castsSpells = (!!casting && (casting.cantrips > 0 || casting.maxSpellLevel > 0)) || agg.spellGrants.length > 0 || agg.pending.some((p) => p.effect.type === 'spellChoice');
  if (castingBlock(c) && armor && !hasArmorProf(agg, armor)) warnings.push(t('Vilkint šarvus, kuriems neturite įgudimo, burti negalima.', 'You cannot cast spells while wearing armor you are not proficient with.'));

  // Resources
  const resources = agg.resources
    .map((r) => ({ id: r.id, label: tl(r.label), max: evalFormula(r.max, c.level, mods, pb), die: r.die, resetsOn: r.resetsOn }))
    .filter((r) => r.max > 0);
  if (resources.find((r) => r.id === 'bardicInspiration') && c.level >= 5) {
    resources.find((r) => r.id === 'bardicInspiration')!.resetsOn = 'short';
  }

  // Encumbrance
  const weight = c.inventory.reduce((w, e) => w + (e.itemId ? (ITEM_BY_ID[e.itemId]?.weight ?? 0) * e.qty : 0), 0);
  const capacity = scores.str * 15;
  if (weight > capacity) warnings.push(t('Nešate daugiau, nei pajėgiate.', 'You are carrying more than you can.'));

  return {
    agg,
    base: c.baseScores,
    scores,
    mods,
    pb,
    hpMax,
    hpBreakdown,
    ac,
    acSource,
    initiative,
    speed,
    skills,
    saves,
    passive: { perception: passiveFor('perception'), investigation: passiveFor('investigation'), insight: passiveFor('insight') },
    attacks,
    casting,
    castsSpells,
    resources,
    carry: { weight, capacity },
    stealthDisadvantage: !!armor?.armor?.stealthDisadvantage,
    warnings,
  };
}
