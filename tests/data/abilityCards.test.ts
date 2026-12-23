import { describe, expect, it } from 'vitest';
import glossary from '../../src/data/glossary-lt.json';
import contentEn from '../../src/data/content-en.json';
import {
  ABILITY_KIND_LABEL, BACKGROUND_CARDS, FEAT_CARDS, FEATURE_CARDS, OPTION_CARDS, SKILL_CARDS, SPELL_CARDS, TRAIT_CARDS, WEAPON_CARDS,
  backgroundCard, featCard, featureCard, optionCard, resourceCard, skillCard, spellCard, traitCard, weaponCard, NON_CARD_CHOICES,
} from '../../src/data/abilities';
import type { AbilityInfo } from '../../src/data/abilities';
import { BACKGROUNDS } from '../../src/data/backgrounds';
import { CLASSES } from '../../src/data/classes';
import { ITEMS } from '../../src/data/equipment';
import { FEATS } from '../../src/data/feats';
import { RACES } from '../../src/data/races';
import { SPELLS } from '../../src/data/spells';
import type { ChoiceEffect, SkillId } from '../../src/data/types';
import { ABILITIES } from '../../src/data/types';
import { abilityVars } from '../../src/engine/abilityInfo';
import { derive } from '../../src/engine/calculator';
import { evalDice } from '../../src/engine/diceExpr';
import { make } from '../helpers';

const ALL_TABLES: Record<string, Record<string, AbilityInfo>> = {
  spells: SPELL_CARDS, features: FEATURE_CARDS, options: OPTION_CARDS, traits: TRAIT_CARDS,
  feats: FEAT_CARDS, backgrounds: BACKGROUND_CARDS, weapons: WEAPON_CARDS, skills: SKILL_CARDS,
};

const choices = (effects: ChoiceEffect[] = []) =>
  effects.filter((e): e is Extract<ChoiceEffect, { type: 'featureChoice' }> => e.type === 'featureChoice');

const SKILL_IDS = new Set(Object.keys(glossary.skills));
const CHECK_IDS = new Set<string>([...SKILL_IDS, ...ABILITIES, 'init', 'mod']);
const SEGMENTS = new Set(['atk', 'dmg', 'heal', 'thp', 'bonus', 'val', 'check', 'selfsave', 'contest', 'dc', 'save', 'vs', 'passive', 'their', 'up']);

/** Every way a roll formula can be wrong, as readable strings. */
function formulaErrors(key: string, info: AbilityInfo): string[] {
  const errors: string[] = [];
  for (const k of info.kinds) if (!(k in ABILITY_KIND_LABEL)) errors.push(`${key}: unknown kind ${k}`);
  if (!info.visual) errors.push(`${key}: no visual description`);
  if (!info.effect) errors.push(`${key}: no effect`);
  if (!info.target) errors.push(`${key}: no target`);
  for (let lvl = 1; lvl <= 20; lvl++) {
    const vars = abilityVars({ d: derive(make({ level: lvl })), level: lvl, spellAbility: 'int' });
    const expr = (src: string) => {
      try {
        evalDice(src, vars);
      } catch (e) {
        errors.push(`${key}: "${src}" → ${(e as Error).message}`);
      }
    };
    for (const seg of info.roll.split(';').map((s) => s.trim()).filter(Boolean)) {
      const [kind, arg = '', ...tail] = seg.split(':');
      if (!SEGMENTS.has(kind)) { errors.push(`${key}: unknown segment ${seg}`); continue; }
      if (lvl > 1) { if (['dmg', 'heal', 'thp', 'bonus', 'val', 'dc', 'up'].includes(kind) && arg !== 'weapon') expr(arg); continue; }
      switch (kind) {
        case 'atk': if (!['', 'weapon', 'unarmed', 'martial'].includes(arg) && !/^weapon\/(melee|ranged|crossbow|heavy|polearm|light)$/.test(arg)) errors.push(`${key}: atk:${arg}`); break;
        case 'dmg': if (arg !== 'weapon') expr(arg); if (arg !== 'weapon' && !tail[0]) errors.push(`${key}: dmg without type`); break;
        case 'heal': case 'thp': case 'bonus': case 'val': case 'dc': case 'up': expr(arg); break;
        case 'check': if (!CHECK_IDS.has(arg)) errors.push(`${key}: check:${arg}`); break;
        case 'selfsave': if (arg !== 'any' && !(ABILITIES as string[]).includes(arg)) errors.push(`${key}: selfsave:${arg}`); break;
        case 'save': if (!(ABILITIES as string[]).includes(arg)) errors.push(`${key}: save:${arg}`); if (!tail.join(':')) errors.push(`${key}: save without outcome`); break;
        case 'contest': {
          const [mine, theirs = ''] = arg.split('/');
          for (const id of [mine, ...theirs.split(',')]) if (!CHECK_IDS.has(id)) errors.push(`${key}: contest ${id}`);
          break;
        }
        case 'vs': case 'passive': if (!CHECK_IDS.has(arg)) errors.push(`${key}: ${kind}:${arg}`); break;
      }
    }
  }
  return [...new Set(errors)];
}

describe('ability cards', () => {
  it('every spell has a card', () => {
    expect(SPELLS.filter((s) => !spellCard(s)).map((s) => s.id)).toEqual([]);
  });

  it('every class and subclass feature has a card', () => {
    const missing: string[] = [];
    for (const c of CLASSES) {
      for (const f of c.features) if (!featureCard(c.id, undefined, f)) missing.push(`${c.id}: ${f.name.en}`);
      for (const s of c.subclasses) for (const f of s.features) if (!featureCard(c.id, s.id, f)) missing.push(`${s.id}: ${f.name.en}`);
    }
    expect(missing).toEqual([]);
  });

  it('every feature option has a card (except spell-list and ancestry pickers)', () => {
    const missing: string[] = [];
    const scan = (effects?: ChoiceEffect[]) => {
      for (const ch of choices(effects)) {
        if (NON_CARD_CHOICES.has(ch.id)) continue;
        for (const o of ch.options) if (!optionCard(ch.id, o)) missing.push(`${ch.id}:${o.id}`);
      }
    };
    for (const c of CLASSES) { c.features.forEach((f) => scan(f.effects)); c.subclasses.forEach((s) => s.features.forEach((f) => scan(f.effects))); }
    for (const r of RACES) { scan(r.effects); scan(r.mpmm?.effects); r.subraces?.forEach((s) => scan(s.effects)); }
    FEATS.forEach((f) => scan(f.effects));
    expect(missing).toEqual([]);
  });

  it('every race trait has a card', () => {
    const missing: string[] = [];
    for (const r of RACES) {
      for (const t of [...r.traits, ...(r.mpmm?.traits ?? []), ...(r.subraces ?? []).flatMap((s) => s.traits)]) {
        if (!traitCard(r.id, t)) missing.push(`${r.id}: ${t.name.en}`);
      }
    }
    expect(missing).toEqual([]);
  });

  it('every feat, background, weapon and skill has a card', () => {
    expect(FEATS.filter((f) => !featCard(f)).map((f) => f.id)).toEqual([]);
    expect(BACKGROUNDS.filter((b) => !backgroundCard(b)).map((b) => b.id)).toEqual([]);
    expect(ITEMS.filter((i) => i.weapon && !weaponCard(i)).map((i) => i.id)).toEqual([]);
    expect((Object.keys(glossary.skills) as SkillId[]).filter((s) => !skillCard(s))).toEqual([]);
  });

  it('every card has a visual, an effect and a roll formula that parses at every level', () => {
    const errors = Object.entries(ALL_TABLES).flatMap(([table, rows]) =>
      Object.entries(rows).flatMap(([key, info]) => formulaErrors(`${table}/${key}`, info)));
    expect(errors).toEqual([]);
  });

  it('has no orphan spell cards', () => {
    const ids = new Set(SPELLS.map((s) => s.id));
    expect(Object.keys(SPELL_CARDS).filter((k) => !ids.has(k))).toEqual([]);
  });

  it('every resource pool maps to a card with a visual description', () => {
    const missing: string[] = [];
    const scan = (effects: ChoiceEffect[] | undefined, classId?: string, subId?: string) => {
      for (const e of effects ?? []) {
        if (e.type === 'resourcePool') {
          const card = resourceCard(e.id, classId, subId);
          if (!card?.info.visual) missing.push(`${classId ?? 'feat'}:${e.id}`);
        }
        if (e.type === 'featureChoice') e.options.forEach((o) => scan(o.effects, classId, subId));
      }
    };
    for (const c of CLASSES) {
      c.features.forEach((f) => scan(f.effects, c.id));
      c.subclasses.forEach((s) => s.features.forEach((f) => scan(f.effects, c.id, s.id)));
    }
    FEATS.forEach((f) => scan(f.effects));
    expect(missing).toEqual([]);
  });

  it('every spell, feature, and option visual has an English translation and wizard subclass visuals are unique', () => {
    const dict = contentEn as Record<string, string>;
    const missing: string[] = [];
    for (const [table, rows] of Object.entries({ spells: SPELL_CARDS, features: FEATURE_CARDS, options: OPTION_CARDS })) {
      for (const [key, info] of Object.entries(rows)) {
        if (!(info.visual in dict)) missing.push(`${table}/${key}`);
      }
    }
    expect(missing).toEqual([]);

    const wizardSubFeatures = [
      'Arcane Ward', 'Projected Ward', 'Minor Conjuration', 'Benign Transposition', 'Portent', 'The Third Eye',
      'Hypnotic Gaze', 'Instinctive Charm', 'Sculpt Spells', 'Overchannel', 'Illusory Self', 'Illusory Reality',
      'Grim Harvest', 'Command Undead', 'Minor Alchemy', 'Bladesong', 'Song of Defense', 'Manifest Mind',
      'Arcane Deflection', 'Power Surge',
    ];
    const visuals = wizardSubFeatures.map((k) => FEATURE_CARDS[k]?.visual);
    expect(new Set(visuals).size).toBe(wizardSubFeatures.length);
  });
});
