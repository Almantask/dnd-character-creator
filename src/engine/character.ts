import { BACKGROUND_BY_ID, CUSTOM_BACKGROUND_ID } from '../data/backgrounds';
import { CLASS_BY_ID } from '../data/classes';
import { DEITY_BY_SLUG } from '../data/deities';
import { ITEM_BY_ID } from '../data/equipment';
import { RACE_BY_ID } from '../data/races';
import type { Character, InventoryEntry, Label } from '../data/types';
import { activeSubclass } from './effectsReducer';
import { t, tl } from '../i18n';

export const uid = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : `id-${Date.now()}-${Math.random().toString(36).slice(2)}`;

export function newCharacter(): Character {
  const now = new Date().toISOString();
  return {
    schemaVersion: 1,
    id: uid(),
    name: '',
    nameCulture: 'zemaiciu',
    homeland: '',
    village: '',
    raceId: 'human',
    subraceId: 'standard',
    raceRuleset: 'legacy',
    asiMode: 'standard',
    choices: {},
    classId: '',
    subclassByClass: {},
    level: 1,
    backgroundId: '',
    customBackground: { title: '', skills: [], tools: [], languages: 0, featureFrom: '' },
    replacements: {},
    languages: [],
    deitySlug: '',
    abilityMethod: 'standardArray',
    baseScores: { str: 8, dex: 8, con: 8, int: 8, wis: 8, cha: 8 },
    rolledPool: [],
    feats: [],
    asiPicks: {},
    alignment: '',
    spellsByClass: {},
    equipmentMode: 'bundle',
    equipmentChoices: {},
    coins: { cp: 0, sp: 0, gp: 0 },
    inventory: [],
    hpMode: 'average',
    hpRolls: [],
    story: { hooks: ['', '', '', '', '', '', ''], age: '', appearance: '', personality: '', wants: '', fears: '', secrets: '' },
    portrait: '',
    createdAt: now,
    updatedAt: now,
  };
}

/** Label in the active language only (LT or EN, no brackets). */
export const bracket = (l: Label | undefined) => tl(l);

export function raceLabel(c: Character): string {
  const race = RACE_BY_ID[c.raceId];
  if (!race) return '';
  const sub = race.subraces?.find((s) => s.id === c.subraceId);
  return sub && sub.id !== 'standard' ? `${bracket(race.name)} — ${bracket(sub.name)}` : bracket(race.name);
}

export function classLabel(c: Character): string {
  const cls = CLASS_BY_ID[c.classId];
  if (!cls) return '';
  const sub = activeSubclass(c, cls);
  return sub ? `${bracket(cls.name)}, ${bracket(sub.name)}` : bracket(cls.name);
}

export function backgroundLabel(c: Character): string {
  if (c.backgroundId === CUSTOM_BACKGROUND_ID) return `${t('Sava kilmė', 'Custom background')}${c.customBackground.title ? `: ${c.customBackground.title}` : ''}`;
  return bracket(BACKGROUND_BY_ID[c.backgroundId]?.name);
}

export function deityLabel(c: Character): string {
  return DEITY_BY_SLUG[c.deitySlug]?.name ?? '';
}

/** Kit items a character never needs twice. */
const ONE_IS_ENOUGH = new Set(['holySymbol']);

/** Resolve the class (a)/(b) bundle + background kit into inventory entries. */
export function buildStartingInventory(c: Character): InventoryEntry[] {
  const out: InventoryEntry[] = [];
  const push = (itemId: string, qty = 1, name?: string) => {
    let id = itemId;
    if (id.startsWith('any:')) return; // unresolved generic picks are stored via choices
    const existing = out.find((e) => e.itemId === id && !name);
    if (existing) {
      // Class and background kits both hand out a holy symbol; one is all a character uses.
      if (!ONE_IS_ENOUGH.has(id)) existing.qty += qty;
    } else out.push({ uid: uid(), itemId: id, qty, equipped: false, name });
  };
  const cls = CLASS_BY_ID[c.classId];
  if (cls && c.equipmentMode === 'bundle') {
    cls.startingEquipment.choices.forEach((group, gi) => {
      const option = group[c.equipmentChoices[`g${gi}`] ?? 0] ?? group[0];
      option.items.forEach((it, ii) => {
        if (it.id.startsWith('any:')) {
          const pick = c.choices[`equip:${gi}:${ii}`]?.[0];
          if (pick) push(pick, it.qty);
        } else push(it.id, it.qty);
      });
    });
    cls.startingEquipment.fixed.forEach((it, ii) => {
      if (it.id.startsWith('any:')) {
        const pick = c.choices[`equip:fixed:${ii}`]?.[0];
        if (pick) push(pick, it.qty);
      } else push(it.id, it.qty);
    });
  }
  if (c.equipmentMode === 'bundle') {
    const bg = BACKGROUND_BY_ID[c.backgroundId];
    bg?.equipment.forEach((it) => push(it.id, it.qty, it.label));
  }
  autoEquip(out);
  return out;
}

/** Equip the best body armor, a shield, and up to two weapons. */
export function autoEquip(inv: InventoryEntry[]) {
  const items = inv.map((e) => ({ e, item: e.itemId ? ITEM_BY_ID[e.itemId] : undefined }));
  const armors = items.filter((x) => x.item?.armor && x.item.armor.category !== 'shield');
  armors.sort((a, b) => b.item!.armor!.base - a.item!.armor!.base);
  if (armors[0]) armors[0].e.equipped = true;
  const shield = items.find((x) => x.item?.armor?.category === 'shield');
  const weapons = items.filter((x) => x.item?.weapon);
  const twoHanded = weapons.find((x) => x.item!.weapon!.properties.includes('two-handed') && !x.item!.weapon!.ranged);
  if (shield && !twoHanded) shield.e.equipped = true;
  weapons.slice(0, 2).forEach((x) => (x.e.equipped = true));
}

export function backgroundGold(c: Character): number {
  return BACKGROUND_BY_ID[c.backgroundId]?.gold ?? 0;
}
