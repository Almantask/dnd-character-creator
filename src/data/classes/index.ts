import type { Class } from '../types';
import { CAMPAIGN } from '../zemaiciai-1398';
import { artificer, bard, cleric, druid, sorcerer, warlock, wizard } from './casters';
import { barbarian, fighter, monk, paladin, ranger, rogue } from './martial';
import { localizeDeep } from '../localize';

export const CLASSES: Class[] = [barbarian, bard, cleric, druid, fighter, monk, paladin, ranger, rogue, sorcerer, warlock, wizard, artificer];

// Attach the Žemaitija 1398 role lore synced from dnd-zemaiciai-2.
for (const row of CAMPAIGN.classes as { class5e: string; balticEquivalent: string }[]) {
  const cls = CLASSES.find((c) => c.name.en === row.class5e);
  if (cls) cls.lore = { archetype: row.balticEquivalent };
}

localizeDeep(CLASSES);

export const CLASS_BY_ID: Record<string, Class> = Object.fromEntries(CLASSES.map((c) => [c.id, c]));
