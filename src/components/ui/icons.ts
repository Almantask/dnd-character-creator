/**
 * Woodcut-style icon registry: plain 24×24 single-stroke path data only, so the same glyphs can be drawn in the
 * DOM and in the PDF exporter (pdf-lib `drawSvgPath`). Keep every entry a single `d` string.
 */
export const ICONS = {
  // Abilities
  str: 'M5 19l8-8M10 7l4-4l7 7l-4 4zM3 21l2-2',
  dex: 'M4 20L20 4M14 4h6v6M4 16l4 4M7 13l4 4',
  con: 'M12 21v-6M12 15c-4 0-7-3-7-6.5a7 7 0 0 1 14 0c0 3.5-3 6.5-7 6.5zM9 21h6',
  int: 'M12 6c-2-1.5-5-2-8-1.5V19c3-.5 6 0 8 1.5M12 6c2-1.5 5-2 8-1.5V19c-3-.5-6 0-8 1.5M12 6v14.5',
  wis: 'M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z',
  cha: 'M3 18h18M4 18L3 8l5 4l4-7l4 7l5-4l-1 10',

  // Derived stats
  hp: 'M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20z',
  ac: 'M12 3l8 3v6c0 5-3.5 8-8 9c-4.5-1-8-4-8-9V6z',
  initiative: 'M13 2L4 14h7l-1 8l9-12h-7z',
  speed: 'M5 6l6 6l-6 6M13 6l6 6l-6 6',
  pb: 'M12 3l2.6 5.6l6 .7l-4.5 4.1l1.2 6L12 16.4l-5.3 3l1.2-6L3.4 9.3l6-.7z',
  perception: 'M2 12s4-7 10-7s10 7 10 7s-4 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6a3 3 0 1 0 0-6',

  // Classes
  barbarian: 'M12 3v18M12 6c-3-2-7-1-8 2c2 1 4 4 3 7c3-1 5-3 5-6M12 6c3-2 7-1 8 2c-2 1-4 4-3 7c-3-1-5-3-5-6',
  bard: 'M7 4c-2 4-2 10 1 15h8c3-5 3-11 1-15M7 4c2 1 3 3 3 5M17 4c-2 1-3 3-3 5M10 9v10M12 9v10M14 9v10M9 9h6',
  cleric: 'M12 2v4M12 18v4M2 12h4M18 12h4M4.9 4.9l2.8 2.8M16.3 16.3l2.8 2.8M4.9 19.1l2.8-2.8M16.3 7.7l2.8-2.8M12 8a4 4 0 1 0 0 8a4 4 0 1 0 0-8',
  druid: 'M5 19C5 9 11 4 20 4c0 9-5 15-15 15zM5 19l9-9M10 14h4M10 14v-4',
  fighter: 'M4 4l11 11M14 18l4-4M17 17l3 3M20 4L9 15M6 14l4 4M7 17l-3 3',
  monk: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M12 3a4.5 4.5 0 0 1 0 9a4.5 4.5 0 0 0 0 9',
  paladin: 'M12 3l8 3v6c0 5-3.5 8-8 9c-4.5-1-8-4-8-9V6zM12 7v10M8 11h8',
  ranger: 'M6 3c6 3 6 15 0 18M6 3v18M3 12h17M17 9l3 3l-3 3',
  rogue: 'M20 4l-9 9l3 3l9-9V4zM8 13l3 3M11 16l-6 6M9.5 14.5l-6 6',
  sorcerer: 'M12 22c-4 0-6-3-6-6c0-4 4-6 4-10c3 2 4 4 4 6c1-1 2-2 2-4c2 2 2 5 2 8c0 3-2 6-6 6z',
  warlock: 'M12 3l9 16H3zM12 10a2.5 2.5 0 1 0 0 5a2.5 2.5 0 1 0 0-5',
  wizard: 'M3 20h18M6 20l5-16l3 6l4 10M9 14h7',
  artificer: 'M12 8a4 4 0 1 0 0 8a4 4 0 1 0 0-8M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2',

  // Spell-school seals (spellbook tiles and bookmarks)
  abjuration: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M12 7l4 2.5v5L12 17l-4-2.5v-5z',
  conjuration: 'M12 4a8 8 0 1 0 8 8M12 8a4 4 0 1 0 4 4M20 4l-6 6M15 4h5v5',
  divination: 'M2 13s4-6 10-6s10 6 10 6s-4 6-10 6S2 13 2 13zM12 10.5a2.5 2.5 0 1 0 0 5a2.5 2.5 0 1 0 0-5M12 2v3M5 4l1.5 2.5M19 4l-1.5 2.5',
  enchantment: 'M12 12a1 1 0 0 1 1 1a2 2 0 0 1-2 2a3 3 0 0 1-3-3a4 4 0 0 1 4-4a5 5 0 0 1 5 5a6 6 0 0 1-6 6a7 7 0 0 1-7-7',
  evocation: 'M12 2l2 6l6-2l-4 5l5 4h-6l1 6l-4-4l-4 4l1-6H3l5-4l-4-5l6 2z',
  illusion: 'M4 6c5-2 11-2 16 0c0 7-3 13-8 13S4 13 4 6zM8 10.5h3M13 10.5h3M9 15c2 1 4 1 6 0',
  necromancy: 'M12 3a7 7 0 0 0-7 7c0 2.5 1 4 3 5v3h8v-3c2-1 3-2.5 3-5a7 7 0 0 0-7-7zM8.5 10h2v2h-2zM13.5 10h2v2h-2zM10 18v3M14 18v3',
  transmutation: 'M4 12a8 8 0 0 1 14-5.3M20 12a8 8 0 0 1-14 5.3M18 3v4h-4M6 21v-4h4M12 9l3 3l-3 3l-3-3z',
  book: 'M4 5c3-1.5 6-1.5 8 0c2-1.5 5-1.5 8 0v14c-3-1.5-6-1.5-8 0c-2-1.5-5-1.5-8 0zM12 5v14',

  // Interface
  quest: 'M6 4h11a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H7M6 4a2 2 0 0 0-2 2v1h4V6a2 2 0 0 0-2-2zM9 9h7M9 13h7M9 17h4',
  hero: 'M12 4a4 4 0 1 0 0 8a4 4 0 1 0 0-8M4 21c1-4 4-6 8-6s7 2 8 6',
  settings: 'M4 6h16M4 12h16M4 18h16M9 4v4M15 10v4M7 16v4',
  lang: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18',
  lock: 'M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0v3',
  check: 'M5 12l4 4L19 6',
  close: 'M6 6l12 12M18 6L6 18',
  left: 'M15 5l-7 7l7 7',
  right: 'M9 5l7 7l-7 7',
  up: 'M5 15l7-7l7 7',
  down: 'M5 9l7 7l7-7',
  forge: 'M4 20h16M7 20v-4h10v4M5 16c0-3 3-5 7-5s7 2 7 5M12 11V4M9 7l3-3l3 3',
  search: 'M11 4a7 7 0 1 0 0 14a7 7 0 1 0 0-14M16.2 16.2L20 20',
  grid: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
  carousel: 'M6 5h12v14H6zM2 8h2v8H2zM20 8h2v8h-2z',
  upload: 'M12 16V4M7 9l5-5l5 5M4 20h16',
  trash: 'M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3',
  copy: 'M9 9h11v11H9zM5 15H4V4h11v1',
} as const;

export type IconName = keyof typeof ICONS;

export const CLASS_ICON: Record<string, IconName> = {
  barbarian: 'barbarian', bard: 'bard', cleric: 'cleric', druid: 'druid', fighter: 'fighter', monk: 'monk',
  paladin: 'paladin', ranger: 'ranger', rogue: 'rogue', sorcerer: 'sorcerer', warlock: 'warlock', wizard: 'wizard', artificer: 'artificer',
};

export const SCHOOL_ICON: Record<string, IconName> = {
  abj: 'abjuration', con: 'conjuration', div: 'divination', enc: 'enchantment',
  evo: 'evocation', ill: 'illusion', nec: 'necromancy', trs: 'transmutation',
};
