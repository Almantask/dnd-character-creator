/**
 * Core schemas for the Žemaitija 1398 D&D 5e (2014) character creator.
 * Content entries declare `ChoiceEffect[]` instead of hard-coding math in the engine.
 */

export type Ability = 'str' | 'dex' | 'con' | 'int' | 'wis' | 'cha';
export const ABILITIES: Ability[] = ['str', 'dex', 'con', 'int', 'wis', 'cha'];

export type SkillId =
  | 'acrobatics' | 'animalHandling' | 'arcana' | 'athletics' | 'deception' | 'history'
  | 'insight' | 'intimidation' | 'investigation' | 'medicine' | 'nature' | 'perception'
  | 'performance' | 'persuasion' | 'religion' | 'sleightOfHand' | 'stealth' | 'survival';

/** Bilingual label: Lithuanian first, original 5e English name kept for brackets. */
export interface Label {
  lt: string;
  en: string;
}

/** Official 2014 sourcebook codes (plus campaign-local content). */
export type SourceCode =
  | 'PHB' | 'DMG' | 'XGtE' | 'TCoE' | 'VGM' | 'MTF' | 'MPMM' | 'FTD' | 'BGG' | 'BMT' | 'EEPC'
  | 'SCAG' | 'DSotDQ' | 'ERLW' | 'VRGR' | 'CoS' | 'EGW' | 'GGR' | 'MOT' | 'SCC' | 'AAG'
  | 'SatO' | 'WBtW' | 'AI' | 'GoS' | 'ToA' | 'BGDiA' | 'IDRotF';

export type ProficiencyKind = 'skill' | 'tool' | 'language' | 'armor' | 'weapon' | 'save';

/** Where an effect came from — used by the duplicate-proficiency resolver and UI badges. */
export type EffectOrigin = 'race' | 'class' | 'subclass' | 'background' | 'feat' | 'item';

export type ResetOn = 'short' | 'long' | 'dawn';

/** Declarative modifier DSL. The reducer folds these into derived character state. */
export type ChoiceEffect =
  | { type: 'statBonus'; ability: Ability; value: number }
  /** Pick `count` distinct abilities from `from` (default: all) and add `value` to each. */
  | { type: 'statChoice'; id: string; count: number; value: number; from?: Ability[]; grantsSave?: boolean }
  | { type: 'proficiencyGrant'; kind: ProficiencyKind; ids: string[] }
  | { type: 'proficiencyChoice'; id: string; kind: ProficiencyKind; count: number; from?: string[] }
  | { type: 'expertiseChoice'; id: string; count: number; includeThievesTools?: boolean }
  | { type: 'languageSlots'; count: number }
  | { type: 'acFormula'; id: string; label: string; base: number; abilities: Ability[]; allowShield: boolean; requiresNoArmor: boolean }
  | { type: 'acBonus'; value: number; whenArmored?: boolean }
  | { type: 'hpPerLevelBonus'; value: number }
  | { type: 'speedModifier'; value: number; requiresNoHeavyArmor?: boolean; requiresNoArmor?: boolean }
  | { type: 'speedBase'; value: number }
  | { type: 'otherSpeed'; mode: 'climb' | 'swim' | 'fly'; value: number | 'walk' }
  | { type: 'initiativeBonus'; value: number | Ability | 'halfPb' }
  | { type: 'darkvision'; range: number }
  | { type: 'attackBonus'; style: 'archery' | 'dueling'; value: number }
  | { type: 'spellGrant'; spells: string[]; ability?: Ability; mode: 'alwaysPrepared' | 'known' | 'innate'; minLevel?: number; castLevel?: number }
  | { type: 'spellChoice'; id: string; count: number; level: number; fromClass?: string; ability?: Ability; schools?: string[] }
  | { type: 'resourcePool'; id: string; label: Label; max: string; die?: string; resetsOn: ResetOn }
  | { type: 'featureChoice'; id: string; label: Label; count: number; options: FeatureOption[] }
  | { type: 'featSlot'; id: string }
  | { type: 'passiveBonus'; skill: SkillId; value: number }
  | { type: 'jackOfAllTrades' }
  /** A named rules perk the calculators look up (e.g. 'discipleOfLife', 'agonizingBlast'). */
  | { type: 'perk'; id: string }
  | { type: 'note'; text: Label };

export interface FeatureOption {
  id: string;
  name: Label;
  summary: string;
  effects?: ChoiceEffect[];
}

export interface Trait {
  name: Label;
  summary: string;
}

/** Baltic 1398 lore mapping shown on cards. */
export interface CampaignLore {
  archetype: string;
  note?: string;
  hook?: string;
}

export interface Subrace {
  id: string;
  name: Label;
  source: SourceCode;
  effects: ChoiceEffect[];
  traits: Trait[];
}

export interface RaceAge {
  /** Typical age of adulthood (5e rules). */
  adult: number;
  /** Suggested starting age for a 1st-level adventurer. */
  suggested: number;
  /** Typical maximum lifespan. */
  max: number;
}

export interface Race {
  id: string;
  name: Label;
  source: SourceCode;
  /** Races reprinted in MPMM: the alternate ruleset lives on the same card. */
  mpmm?: { effects: ChoiceEffect[]; traits: Trait[] };
  size: 'Small' | 'Medium' | 'Small/Medium';
  speed: number;
  age: RaceAge;
  isDefault?: boolean;
  effects: ChoiceEffect[];
  traits: Trait[];
  subraces?: Subrace[];
  lore?: CampaignLore;
  /** Racial weapon/armor/tool proficiencies Tasha's Customizing Origin lets you swap. */
  swappable?: string[];
}

export type CastingModel = 'known' | 'prepared' | 'spellbook' | 'pact';
export type CasterProgression = 'full' | 'half' | 'third' | 'artificer' | 'pact';

export interface Spellcasting {
  ability: Ability;
  model: CastingModel;
  progression: CasterProgression;
  /** Cantrips known by class level (index 0 = level 1). */
  cantrips?: number[];
  /** Spells known by class level for known casters / warlocks. */
  spellsKnown?: number[];
  /** Class whose spell list is used (Eldritch Knight / Arcane Trickster use 'wizard'). */
  list: string;
  /** Third-casters may only take spells from these schools (except a few free picks). */
  schools?: string[];
  ritualCasting?: boolean;
}

export interface ClassFeature {
  level: number;
  name: Label;
  summary?: string;
  effects?: ChoiceEffect[];
}

export interface Subclass {
  id: string;
  name: Label;
  source: SourceCode;
  summary: string;
  features: ClassFeature[];
  spellcasting?: Spellcasting;
  /** Always-prepared / expanded spells by class level. */
  bonusSpells?: { level: number; spells: string[] }[];
  /** Baltic deity slugs that suit this subclass (Cleric domains, Warlock patrons, Paladin oaths). */
  deitySynergy?: string[];
  lore?: string;
}

export interface EquipmentOption {
  label: string;
  items: { id: string; qty?: number }[];
}

export interface Class {
  id: string;
  name: Label;
  source: SourceCode;
  hitDie: number;
  primary: Ability[];
  saves: Ability[];
  armor: string[];
  weapons: string[];
  tools: string[];
  skillChoices: { count: number; from: SkillId[] };
  subclassLevel: number;
  subclassLabel: Label;
  features: ClassFeature[];
  subclasses: Subclass[];
  spellcasting?: Spellcasting;
  /** Starting-equipment (a)/(b) choices. */
  startingEquipment: { choices: EquipmentOption[][]; fixed: { id: string; qty?: number }[] };
  /** Starting wealth dice, e.g. "5d4" × multiplier GP. */
  startingWealth: { dice: string; multiplier: number };
  lore?: CampaignLore;
  /** Multiclass entry prerequisites (all must be ≥ 13; `any` means one of them). */
  multiclassPrereq: { all?: Ability[]; any?: Ability[] };
}

export interface Background {
  id: string;
  name: Label;
  source: SourceCode;
  skills: SkillId[];
  tools: string[];
  toolChoices?: { count: number; from: string[] };
  languages: number;
  feature: Label & { summary: string };
  equipment: { id: string; qty?: number; label?: string }[];
  gold: number;
  effects?: ChoiceEffect[];
  lore?: CampaignLore;
  settingBonus?: string;
}

export interface FeatPrereq {
  ability?: { abilities: Ability[]; min: number };
  spellcasting?: boolean;
  armor?: 'light' | 'medium' | 'heavy';
  races?: string[];
  /** Proficiency with martial weapons (Fighting Initiate). */
  martialWeapons?: boolean;
}

export interface Feat {
  id: string;
  name: Label;
  source: SourceCode;
  prereq?: FeatPrereq;
  summary: string;
  effects: ChoiceEffect[];
  halfFeat?: boolean;
}

export type SpellSchool = 'abj' | 'con' | 'div' | 'enc' | 'evo' | 'ill' | 'nec' | 'trs';
export type CastingTime = 'A' | 'BA' | 'R' | 'min' | 'hr';

export interface Spell {
  id: string;
  name: Label;
  level: number;
  school: SpellSchool;
  castingTime: CastingTime;
  range: string;
  components: string;
  duration: string;
  concentration: boolean;
  ritual: boolean;
  classes: string[];
  source: SourceCode;
  summary: string;
  recommended: boolean;
  recommendation: Label;
  dunamancy?: boolean;
}

export type WeaponCategory = 'simple' | 'martial';
export type ArmorCategory = 'light' | 'medium' | 'heavy' | 'shield';

export interface Item {
  id: string;
  name: Label;
  /** Campaign 1398 shop alias when one exists. */
  alias1398?: string;
  kind: 'weapon' | 'armor' | 'gear' | 'tool' | 'pack' | 'focus' | 'firearm' | 'ammo';
  cost: { amount: number; unit: 'cp' | 'sp' | 'gp' };
  weight: number;
  source: SourceCode;
  weapon?: {
    category: WeaponCategory;
    ranged: boolean;
    damage: string;
    damageType: 'slashing' | 'piercing' | 'bludgeoning';
    properties: string[];
    versatile?: string;
    range?: string;
  };
  armor?: {
    category: ArmorCategory;
    base: number;
    dexCap?: number;
    strMin?: number;
    stealthDisadvantage?: boolean;
  };
  contents?: string;
}

export type DeityRole = 'God' | 'Creature' | 'Person' | 'Christian' | 'None';

export interface Deity {
  slug: string;
  name: string;
  role: DeityRole;
  major: boolean;
  epithet: Label;
  summary: Label;
  altNames: string;
  keywords: string[];
  accent: string;
  motif: string;
  url?: string;
}

// ---------------------------------------------------------------------------
// Character state
// ---------------------------------------------------------------------------

export type AbilityMethod = 'pointBuy' | 'standardArray' | 'roll' | 'manual';
export type Alignment = 'LG' | 'NG' | 'CG' | 'LN' | 'N' | 'CN' | 'LE' | 'NE' | 'CE';

export interface SpellSelection {
  cantrips: string[];
  known: string[];
  spellbook: string[];
  prepared: string[];
}

export interface InventoryEntry {
  uid: string;
  itemId?: string;
  name?: string;
  qty: number;
  equipped: boolean;
  attuned?: boolean;
  /** Versatile weapons wielded with two hands. */
  twoHanded?: boolean;
  notes?: string;
}

export interface CustomBackground {
  title: string;
  skills: SkillId[];
  tools: string[];
  languages: number;
  featureFrom: string;
}

export interface Story {
  hooks: string[];
  age: string;
  appearance: string;
  personality: string;
  wants: string;
  fears: string;
  secrets: string;
}

/** Table-play trackers saved with the character (HP, slots, resources…). Missing = fully rested. */
export interface PlayState {
  /** Current HP; undefined = at maximum. */
  hp?: number;
  temp?: number;
  usedHd?: number;
  deathSucc?: number;
  deathFail?: number;
  inspired?: boolean;
  /** Used uses per resource id. */
  spentRes?: Record<string, number>;
  /** Used spell slots per slot level. */
  spentSlots?: Record<string, number>;
  spentPact?: number;
}

export interface Character {
  schemaVersion: 1;
  id: string;
  name: string;
  nameCulture: string;
  homeland: string;
  village: string;
  raceId: string;
  subraceId: string;
  raceRuleset: 'legacy' | 'mpmm';
  asiMode: 'standard' | 'tasha';
  /** Keyed by choice id; values are ability or proficiency ids. */
  choices: Record<string, string[]>;
  classId: string;
  /** Subclass per class id so switching classes never loses a choice. */
  subclassByClass: Record<string, string>;
  level: number;
  backgroundId: string;
  customBackground: CustomBackground;
  /** PHB p.125 replacements: key = `${kind}:${duplicateId}` → replacement id. */
  replacements: Record<string, string>;
  languages: string[];
  deitySlug: string;
  abilityMethod: AbilityMethod;
  baseScores: Record<Ability, number>;
  rolledPool: number[];
  feats: { slotId: string; featId: string }[];
  /** ASI slots taken as +2/+1+1 instead of a feat. */
  asiPicks: Record<string, Ability[]>;
  alignment: Alignment | '';
  spellsByClass: Record<string, SpellSelection>;
  equipmentMode: 'bundle' | 'wealth';
  equipmentChoices: Record<string, number>;
  coins: { cp: number; sp: number; gp: number };
  inventory: InventoryEntry[];
  hpMode: 'average' | 'rolled';
  hpRolls: number[];
  story: Story;
  portrait: string;
  /** Live table-play state (HP, spent slots/resources). */
  play?: PlayState;
  /** Extra spells copied into a wizard's spellbook beyond the level-up allowance (scrolls, found books). */
  extraSpellbook?: string[];
  createdAt: string;
  updatedAt: string;
}
