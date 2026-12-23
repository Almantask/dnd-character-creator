/**
 * Card lookup: finds the "at a glance" card for a spell, class feature, option, race trait,
 * feat, background feature, weapon or skill, plus the fallbacks the resolver needs
 * (the source's own range and summary).
 */
import type { Background, ClassFeature, Feat, FeatureOption, Item, SkillId, Spell, Trait } from '../types';
import { BACKGROUND_CARDS } from './backgrounds';
import { FEAT_CARDS } from './feats';
import { FEATURE_CARDS } from './features';
import { OPTION_CARDS } from './options';
import { SKILL_CARDS } from './skills';
import { SPELL_CARDS } from './spells';
import { TRAIT_CARDS } from './traits';
import type { AbilityInfo } from './types';
import { WEAPON_CARDS } from './weapons';
import { localizeDeep } from '../localize';
import { getLang, t } from '../../i18n';

for (const table of [BACKGROUND_CARDS, FEAT_CARDS, FEATURE_CARDS, OPTION_CARDS, SKILL_CARDS, SPELL_CARDS, TRAIT_CARDS, WEAPON_CARDS]) localizeDeep(table);

export { ABILITY_KIND_LABEL, type AbilityInfo, type AbilityKind } from './types';
export { BACKGROUND_CARDS, FEAT_CARDS, FEATURE_CARDS, OPTION_CARDS, SKILL_CARDS, SPELL_CARDS, TRAIT_CARDS, WEAPON_CARDS };

export interface CardSource {
  info: AbilityInfo;
  fallback: { range?: string; summary?: string };
}

/** Choices whose options are spell lists or ancestry pickers, not abilities of their own. */
export const NON_CARD_CHOICES = new Set(['magicInitiateClass', 'ritualCasterClass', 'draconicAncestry']);

const first = <T,>(table: Record<string, T>, keys: string[]): T | undefined => {
  for (const k of keys) if (table[k]) return table[k];
  return undefined;
};

export function spellCard(spell: Spell): CardSource | undefined {
  const info = SPELL_CARDS[spell.id];
  return info && { info, fallback: { range: spell.range, summary: spell.summary } };
}

export function featureCard(classId: string, subclassId: string | undefined, feature: ClassFeature): CardSource | undefined {
  const en = feature.name.en;
  const info = first(FEATURE_CARDS, [...(subclassId ? [`${subclassId}:${en}`] : []), `${classId}:${en}`, en]);
  return info && { info, fallback: { summary: feature.summary } };
}

export function optionCard(choiceId: string, option: FeatureOption): CardSource | undefined {
  if (NON_CARD_CHOICES.has(choiceId)) return undefined;
  const info = first(OPTION_CARDS, [`${choiceId}:${option.id}`, option.id]);
  return info && { info, fallback: { summary: option.summary } };
}

export function traitCard(raceId: string, trait: Trait): CardSource | undefined {
  const info = first(TRAIT_CARDS, [`${raceId}:${trait.name.en}`, trait.name.en]);
  return info && { info, fallback: { summary: trait.summary } };
}

export function featCard(feat: Feat): CardSource | undefined {
  const info = FEAT_CARDS[feat.id];
  return info && { info, fallback: { summary: feat.summary } };
}

export function backgroundCard(bg: Background): CardSource | undefined {
  const info = BACKGROUND_CARDS[bg.id];
  return info && { info, fallback: { summary: bg.feature.summary } };
}

const PROP_LT: Record<string, string> = {
  light: 'lengvas', finesse: 'vikrus', thrown: 'mėtomas', 'two-handed': 'dvirankis', versatile: 'universalus',
  heavy: 'sunkus', reach: 'ilgas pasiekiamumas', loading: 'užtaisomas', ammunition: 'šaudmenys', special: 'ypatingas',
};
const DMG_LT: Record<string, string> = { slashing: 'kertamoji', piercing: 'durtinė', bludgeoning: 'smūginė' };

/** "20/60" feet → "6/18 m (20/60 pėdų)" in LT, "20/60 ft." in EN. */
function feetRange(r: string): string {
  if (getLang() === 'en') return `${r} ft.`;
  const m = r.split('/').map((x) => Math.round((Number(x) * 0.3) * 10) / 10);
  return `${m.join('/').replace(/\./g, ',')} m (${r} pėdų)`;
}

export function weaponRange(item: Item): string {
  const w = item.weapon;
  const near = t('1,5 m (5 pėdos)', '5 ft.');
  if (!w) return near;
  const melee = w.properties.includes('reach') ? t('3 m (10 pėdų)', '10 ft.') : near;
  if (w.ranged) return w.range ? feetRange(w.range) : melee;
  return w.range ? `${melee}; ${t('metus', 'thrown')} ${feetRange(w.range)}` : melee;
}

export function weaponSummary(item: Item): string {
  const w = item.weapon;
  if (!w) return '';
  const en = getLang() === 'en';
  const props = w.properties.map((p) => (en ? p : PROP_LT[p] ?? p));
  const versatile = w.versatile ? ` (${t('abiem rankom', 'two-handed')} ${w.versatile})` : '';
  const dmg = en ? `${w.damage} ${w.damageType} damage` : `${w.damage} ${DMG_LT[w.damageType]} žala`;
  return `${dmg}${versatile}.${props.length ? ` ${t('Savybės', 'Properties')}: ${props.join(', ')}.` : ''}`;
}

export function weaponCard(item: Item | 'unarmed'): CardSource | undefined {
  if (item === 'unarmed') return { info: WEAPON_CARDS.unarmed, fallback: {} };
  const info = WEAPON_CARDS[item.id];
  return info && { info, fallback: { range: weaponRange(item), summary: weaponSummary(item) } };
}

export function skillCard(skill: SkillId): CardSource | undefined {
  const info = SKILL_CARDS[skill];
  return info && { info, fallback: {} };
}

const RESOURCE_FEATURE_KEY: Record<string, string> = {
  rage: 'Rage',
  secondWind: 'Second Wind',
  actionSurge: 'Action Surge',
  superiority: 'Combat Superiority',
  ki: 'Ki',
  channelDivinity: 'Channel Divinity',
  divineSense: 'Divine Sense',
  layOnHands: 'Lay on Hands',
  bardicInspiration: 'Bardic Inspiration',
  wrathOfStorm: 'Wrath of the Storm',
  warPriest: 'War Priest',
  wildShape: 'Wild Shape',
  sorceryPoints: 'Font of Magic',
  arcaneRecovery: 'Arcane Recovery',
};

const RESOURCE_FEAT_KEY: Record<string, string> = {
  luck: 'lucky',
  martialAdept: 'martialAdept',
};

export function resourceCard(resourceId: string, classId?: string, subclassId?: string): CardSource | undefined {
  const featKey = RESOURCE_FEAT_KEY[resourceId];
  if (featKey && FEAT_CARDS[featKey]) return { info: FEAT_CARDS[featKey], fallback: {} };
  const en = RESOURCE_FEATURE_KEY[resourceId];
  if (!en) return undefined;
  const keys = [
    ...(subclassId ? [`${subclassId}:${en}`] : []),
    ...(classId ? [`${classId}:${en}`] : []),
    en,
  ];
  const info = first(FEATURE_CARDS, keys);
  return info && { info, fallback: {} };
}
