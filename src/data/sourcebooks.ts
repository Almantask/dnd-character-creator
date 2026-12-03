import type { SourceCode } from './types';

export const SOURCEBOOKS: { code: SourceCode; name: string; kind: 'core' | 'setting' }[] = [
  { code: 'PHB', name: "Player's Handbook", kind: 'core' },
  { code: 'DMG', name: "Dungeon Master's Guide", kind: 'core' },
  { code: 'XGtE', name: "Xanathar's Guide to Everything", kind: 'core' },
  { code: 'TCoE', name: "Tasha's Cauldron of Everything", kind: 'core' },
  { code: 'VGM', name: "Volo's Guide to Monsters", kind: 'core' },
  { code: 'MTF', name: "Mordenkainen's Tome of Foes", kind: 'core' },
  { code: 'MPMM', name: 'Mordenkainen Presents: Monsters of the Multiverse', kind: 'core' },
  { code: 'FTD', name: "Fizban's Treasury of Dragons", kind: 'core' },
  { code: 'BGG', name: "Bigby Presents: Glory of the Giants", kind: 'core' },
  { code: 'BMT', name: 'The Book of Many Things', kind: 'core' },
  { code: 'EEPC', name: "Elemental Evil Player's Companion", kind: 'core' },
  { code: 'SCAG', name: "Sword Coast Adventurer's Guide", kind: 'setting' },
  { code: 'DSotDQ', name: 'Dragonlance: Shadow of the Dragon Queen', kind: 'setting' },
  { code: 'ERLW', name: 'Eberron: Rising from the Last War', kind: 'setting' },
  { code: 'VRGR', name: "Van Richten's Guide to Ravenloft", kind: 'setting' },
  { code: 'CoS', name: 'Curse of Strahd', kind: 'setting' },
  { code: 'EGW', name: "Explorer's Guide to Wildemount", kind: 'setting' },
  { code: 'GGR', name: "Guildmasters' Guide to Ravnica", kind: 'setting' },
  { code: 'MOT', name: 'Mythic Odysseys of Theros', kind: 'setting' },
  { code: 'SCC', name: 'Strixhaven: A Curriculum of Chaos', kind: 'setting' },
  { code: 'AAG', name: "Spelljammer: Astral Adventurer's Guide", kind: 'setting' },
  { code: 'SatO', name: 'Planescape: Adventures in the Multiverse', kind: 'setting' },
  { code: 'WBtW', name: 'The Wild Beyond the Witchlight', kind: 'setting' },
  { code: 'AI', name: 'Acquisitions Incorporated', kind: 'setting' },
  { code: 'GoS', name: 'Ghosts of Saltmarsh', kind: 'setting' },
  { code: 'ToA', name: 'Tomb of Annihilation', kind: 'setting' },
  { code: 'BGDiA', name: "Baldur's Gate: Descent into Avernus", kind: 'setting' },
  { code: 'IDRotF', name: 'Icewind Dale: Rime of the Frostmaiden', kind: 'setting' },
];

export const PRESETS: Record<'recommended' | 'all', SourceCode[]> = {
  recommended: ['PHB', 'DMG', 'XGtE', 'TCoE', 'SCAG', 'CoS', 'MPMM', 'FTD', 'VGM'],
  all: SOURCEBOOKS.map((s) => s.code),
};

export interface RulesOptions {
  sources: SourceCode[];
  customizingOrigin: boolean;
  optionalClassFeatures: boolean;
  earlyFirearms: boolean;
  fantasyLanguages: boolean;
}

export const DEFAULT_RULES: RulesOptions = {
  sources: PRESETS.recommended,
  customizingOrigin: true,
  optionalClassFeatures: true,
  earlyFirearms: true,
  fantasyLanguages: false,
};
