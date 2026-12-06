/**
 * Declarative ChoiceEffect aggregator. Walks race → class → subclass → background → feats/ASIs,
 * resolves the player's stored choices, and folds everything into one `Aggregate`.
 * Pure: the same Character always yields the same Aggregate.
 */
import { BACKGROUND_BY_ID, CUSTOM_BACKGROUND_ID } from '../data/backgrounds';
import { CLASS_BY_ID } from '../data/classes';
import { FEAT_BY_ID } from '../data/feats';
import { RACE_BY_ID } from '../data/races';
import type {
  Ability, Character, ChoiceEffect, Class, EffectOrigin, FeatureOption, Label, ProficiencyKind, Race, ResetOn, Subclass,
} from '../data/types';
import { ABILITIES } from '../data/types';
import { tl, t } from '../i18n';

export interface PendingChoice {
  key: string;
  origin: EffectOrigin;
  source: string;
  effect: Extract<ChoiceEffect, { type: 'statChoice' | 'proficiencyChoice' | 'expertiseChoice' | 'featureChoice' | 'spellChoice' }>;
  /** Resolved class list for spellChoice (after `$choice` substitution). */
  spellClass?: string;
  selected: string[];
}

export interface SpellGrant {
  spells: string[];
  ability?: Ability;
  mode: 'alwaysPrepared' | 'known' | 'innate';
  origin: EffectOrigin;
  source: string;
  /** Innate spells cast at a fixed higher slot level (Tiefling: Hellish Rebuke as 2nd level). */
  castLevel?: number;
}

export interface Resource {
  id: string;
  label: Label;
  max: string;
  die?: string;
  resetsOn: ResetOn;
  source: string;
}

export interface Aggregate {
  abilityBonuses: Record<Ability, number>;
  bonusBreakdown: { ability: Ability; value: number; source: string }[];
  /** kind → id → list of sources that granted it (fixed grants and resolved choices). */
  proficiencies: Record<ProficiencyKind, Map<string, string[]>>;
  /** Fixed (non-choice) grants by origin — used by the PHB p.125 duplicate resolver. */
  fixedGrants: { kind: ProficiencyKind; id: string; origin: EffectOrigin; source: string }[];
  expertise: Set<string>;
  languageSlots: number;
  acFormulas: Extract<ChoiceEffect, { type: 'acFormula' }>[];
  acBonuses: Extract<ChoiceEffect, { type: 'acBonus' }>[];
  hpPerLevel: number;
  speedBase?: number;
  speedMods: Extract<ChoiceEffect, { type: 'speedModifier' }>[];
  otherSpeeds: Extract<ChoiceEffect, { type: 'otherSpeed' }>[];
  initiative: (number | Ability | 'halfPb')[];
  darkvision: number;
  attackBonuses: Extract<ChoiceEffect, { type: 'attackBonus' }>[];
  spellGrants: SpellGrant[];
  resources: Resource[];
  featSlots: { id: string; source: string }[];
  passiveBonuses: Extract<ChoiceEffect, { type: 'passiveBonus' }>[];
  jackOfAllTrades: boolean;
  /** Rules perks granted by features/options (see `perk` effects). */
  perks: Set<string>;
  pending: PendingChoice[];
  notes: { text: Label; source: string }[];
  statCap: number;
}

interface Ctx {
  c: Character;
  agg: Aggregate;
}

const emptyProfs = (): Aggregate['proficiencies'] => ({
  skill: new Map(), tool: new Map(), language: new Map(), armor: new Map(), weapon: new Map(), save: new Map(),
});

function addProf(agg: Aggregate, kind: ProficiencyKind, id: string, source: string) {
  const map = agg.proficiencies[kind];
  map.set(id, [...(map.get(id) ?? []), source]);
}

export function activeSubclass(c: Character, cls: Class | undefined = CLASS_BY_ID[c.classId]): Subclass | undefined {
  if (!cls || c.level < cls.subclassLevel) return undefined;
  const id = c.subclassByClass[cls.id];
  return cls.subclasses.find((s) => s.id === id);
}

/** True when the race's own ASIs are replaced by a free +2/+1 or +1/+1/+1 spread. */
export function usesFlexibleAsi(c: Character, race: Race | undefined = RACE_BY_ID[c.raceId]): boolean {
  if (!race || race.id === 'customLineage') return false;
  return c.asiMode === 'tasha' || (!!race.mpmm && c.raceRuleset === 'mpmm');
}

function apply(ctx: Ctx, effects: ChoiceEffect[], origin: EffectOrigin, source: string, scope: string) {
  const { c, agg } = ctx;
  for (const e of effects) {
    const key = scope + ('id' in e ? e.id : '');
    switch (e.type) {
      case 'statBonus':
        agg.abilityBonuses[e.ability] += e.value;
        agg.bonusBreakdown.push({ ability: e.ability, value: e.value, source });
        if (e.value >= 4) agg.statCap = 24;
        break;
      case 'statChoice': {
        const selected = (c.choices[key] ?? []).filter((a): a is Ability => (ABILITIES as string[]).includes(a)).slice(0, e.count);
        agg.pending.push({ key, origin, source, effect: e, selected });
        for (const a of selected) {
          agg.abilityBonuses[a] += e.value;
          agg.bonusBreakdown.push({ ability: a, value: e.value, source });
          if (e.grantsSave) addProf(agg, 'save', a, source);
        }
        break;
      }
      case 'proficiencyGrant':
        for (const id of e.ids) {
          addProf(agg, e.kind, id, source);
          agg.fixedGrants.push({ kind: e.kind, id, origin, source });
        }
        break;
      case 'proficiencyChoice': {
        const selected = (c.choices[key] ?? []).slice(0, e.count);
        agg.pending.push({ key, origin, source, effect: e, selected });
        for (const id of selected) addProf(agg, e.kind, id, source);
        break;
      }
      case 'expertiseChoice': {
        const selected = (c.choices[key] ?? []).slice(0, e.count);
        agg.pending.push({ key, origin, source, effect: e, selected });
        for (const id of selected) agg.expertise.add(id);
        break;
      }
      case 'languageSlots':
        agg.languageSlots += e.count;
        break;
      case 'acFormula':
        agg.acFormulas.push(e);
        break;
      case 'acBonus':
        agg.acBonuses.push(e);
        break;
      case 'hpPerLevelBonus':
        agg.hpPerLevel += e.value;
        break;
      case 'speedModifier':
        agg.speedMods.push(e);
        break;
      case 'speedBase':
        agg.speedBase = Math.max(agg.speedBase ?? 0, e.value);
        break;
      case 'otherSpeed':
        agg.otherSpeeds.push(e);
        break;
      case 'initiativeBonus':
        agg.initiative.push(e.value);
        break;
      case 'darkvision':
        agg.darkvision = Math.max(agg.darkvision, e.range);
        break;
      case 'attackBonus':
        agg.attackBonuses.push(e);
        break;
      case 'spellGrant':
        if (e.minLevel === undefined || c.level >= e.minLevel) {
          agg.spellGrants.push({ spells: e.spells, ability: e.ability, mode: e.mode, origin, source, castLevel: e.castLevel });
        }
        break;
      case 'spellChoice': {
        let spellClass = e.fromClass;
        if (spellClass?.startsWith('$')) spellClass = c.choices[scope + spellClass.slice(1)]?.[0];
        const selected = (c.choices[key] ?? []).slice(0, e.count);
        agg.pending.push({ key, origin, source, effect: e, spellClass, selected });
        if (selected.length) agg.spellGrants.push({ spells: selected, ability: e.ability, mode: e.level === 0 ? 'known' : 'innate', origin, source });
        break;
      }
      case 'resourcePool':
        agg.resources.push({ id: e.id, label: e.label, max: e.max, die: e.die, resetsOn: e.resetsOn, source });
        break;
      case 'featureChoice': {
        const selected = (c.choices[key] ?? []).slice(0, e.count);
        agg.pending.push({ key, origin, source, effect: e, selected });
        for (const optId of selected) {
          const option: FeatureOption | undefined = e.options.find((o) => o.id === optId);
          if (option?.effects) apply(ctx, option.effects, origin, `${source} · ${tl(option.name)}`, scope);
        }
        break;
      }
      case 'featSlot':
        agg.featSlots.push({ id: scope + e.id, source });
        break;
      case 'passiveBonus':
        agg.passiveBonuses.push(e);
        break;
      case 'jackOfAllTrades':
        agg.jackOfAllTrades = true;
        break;
      case 'perk':
        agg.perks.add(e.id);
        break;
      case 'note':
        agg.notes.push({ text: e.text, source });
        break;
    }
  }
}

function raceEffects(c: Character, race: Race): ChoiceEffect[] {
  const base = race.mpmm && c.raceRuleset === 'mpmm' ? race.mpmm.effects : race.effects;
  const sub = race.subraces?.find((s) => s.id === c.subraceId)?.effects ?? [];
  let effects = [...base, ...sub];
  if (usesFlexibleAsi(c, race)) {
    effects = effects.filter((e) => e.type !== 'statBonus' && e.type !== 'statChoice');
    const pattern = c.choices['race:asiPattern']?.[0] ?? '2-1';
    effects.push(
      pattern === '1-1-1'
        ? { type: 'statChoice', id: 'flex1', count: 3, value: 1 }
        : { type: 'statChoice', id: 'flex2', count: 1, value: 2 },
    );
    if (pattern !== '1-1-1') effects.push({ type: 'statChoice', id: 'flex1', count: 1, value: 1 });
  }
  return effects;
}

export function reduceEffects(c: Character): Aggregate {
  const agg: Aggregate = {
    abilityBonuses: { str: 0, dex: 0, con: 0, int: 0, wis: 0, cha: 0 },
    bonusBreakdown: [],
    proficiencies: emptyProfs(),
    fixedGrants: [],
    expertise: new Set(),
    languageSlots: 0,
    acFormulas: [],
    acBonuses: [],
    hpPerLevel: 0,
    speedMods: [],
    otherSpeeds: [],
    initiative: [],
    darkvision: 0,
    attackBonuses: [],
    spellGrants: [],
    resources: [],
    featSlots: [],
    passiveBonuses: [],
    jackOfAllTrades: false,
    perks: new Set(),
    pending: [],
    notes: [],
    statCap: 20,
  };
  const ctx: Ctx = { c, agg };

  // Race
  const race = RACE_BY_ID[c.raceId];
  if (race) apply(ctx, raceEffects(c, race), 'race', tl(race.name), 'race:');

  // Class
  const cls = CLASS_BY_ID[c.classId];
  if (cls) {
    const src = tl(cls.name);
    apply(ctx, [
      { type: 'proficiencyGrant', kind: 'save', ids: cls.saves },
      { type: 'proficiencyGrant', kind: 'armor', ids: cls.armor },
      { type: 'proficiencyGrant', kind: 'weapon', ids: cls.weapons },
      { type: 'proficiencyGrant', kind: 'tool', ids: cls.tools },
      { type: 'proficiencyChoice', id: 'skills', kind: 'skill', count: cls.skillChoices.count, from: cls.skillChoices.from },
    ], 'class', src, `class:${cls.id}:`);
    for (const feat of cls.features.filter((f) => f.level <= c.level)) {
      if (feat.effects) apply(ctx, feat.effects, 'class', `${src} ${feat.level}: ${tl(feat.name)}`, `class:${cls.id}:`);
    }
    const sub = activeSubclass(c, cls);
    if (sub) {
      for (const feat of sub.features.filter((f) => f.level <= c.level)) {
        if (feat.effects) apply(ctx, feat.effects, 'subclass', `${tl(sub.name)}: ${tl(feat.name)}`, `subclass:${sub.id}:`);
      }
      if (sub.bonusSpells && cls.id !== 'warlock') {
        const spells = sub.bonusSpells.filter((b) => b.level <= c.level).flatMap((b) => b.spells);
        if (spells.length) agg.spellGrants.push({ spells, mode: 'alwaysPrepared', origin: 'subclass', source: tl(sub.name) });
      }
    }
  }

  // Background
  if (c.backgroundId === CUSTOM_BACKGROUND_ID) {
    const cb = c.customBackground;
    const src = cb.title || t('Sava kilmė', 'Custom background');
    apply(ctx, [
      { type: 'proficiencyGrant', kind: 'skill', ids: cb.skills.slice(0, 2) },
      { type: 'proficiencyGrant', kind: 'tool', ids: cb.tools.slice(0, 2) },
      { type: 'languageSlots', count: Math.max(0, Math.min(2, cb.languages)) },
    ], 'background', src, 'background:');
  } else {
    const bg = BACKGROUND_BY_ID[c.backgroundId];
    if (bg) {
      const effects: ChoiceEffect[] = [
        { type: 'proficiencyGrant', kind: 'skill', ids: bg.skills },
        { type: 'proficiencyGrant', kind: 'tool', ids: bg.tools },
        { type: 'languageSlots', count: bg.languages },
        ...(bg.effects ?? []),
      ];
      if (bg.toolChoices) effects.push({ type: 'proficiencyChoice', id: 'tools', kind: 'tool', count: bg.toolChoices.count, from: bg.toolChoices.from });
      apply(ctx, effects, 'background', tl(bg.name), 'background:');
    }
  }

  // Feats and ASIs in the slots unlocked so far (iterate: feats may not add slots, so one pass suffices).
  const slotIds = new Set(agg.featSlots.map((s) => s.id));
  for (const { slotId, featId } of c.feats) {
    const feat = FEAT_BY_ID[featId];
    if (!feat || !slotIds.has(slotId)) continue;
    apply(ctx, feat.effects, 'feat', tl(feat.name), `feat:${slotId}:`);
  }
  for (const [slotId, abilities] of Object.entries(c.asiPicks)) {
    if (!slotIds.has(slotId) || c.feats.some((f) => f.slotId === slotId)) continue;
    for (const a of abilities.slice(0, 2)) {
      agg.abilityBonuses[a] += 1;
      agg.bonusBreakdown.push({ ability: a, value: 1, source: t('Savybių pagerinimas', 'Ability Score Improvement') });
    }
  }

  // PHB p.125 replacements chosen by the player.
  for (const [dupKey, replacement] of Object.entries(c.replacements)) {
    const [kind] = dupKey.split(':') as [ProficiencyKind];
    if (replacement) addProf(agg, kind, replacement, t('Pakaitinis įgudimas', 'Replacement proficiency'));
  }

  // Chosen languages (each fills a slot; native language is free).
  for (const lang of c.languages) addProf(agg, 'language', lang, t('Kalbos', 'Languages'));

  return agg;
}
