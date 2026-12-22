import type { Ability, ChoiceEffect, Race, Trait } from '../types';
import { CAMPAIGN, RACE_LORE_KEYS } from '../zemaiciai-1398';
import { localizeDeep } from '../localize';

const t = (lt: string, en: string, summary: string): Trait => ({ name: { lt, en }, summary });
const bonus = (ability: Ability, value: number): ChoiceEffect => ({ type: 'statBonus', ability, value });
const lang = (...ids: string[]): ChoiceEffect => ({ type: 'proficiencyGrant', kind: 'language', ids });
const prof = (kind: 'skill' | 'tool' | 'armor' | 'weapon', ...ids: string[]): ChoiceEffect => ({ type: 'proficiencyGrant', kind, ids });
const dv = (range = 60): ChoiceEffect => ({ type: 'darkvision', range });

export const RACES: Race[] = [
  {
    id: 'human',
    name: { lt: 'Žmogus', en: 'Human' },
    source: 'PHB',
    size: 'Medium',
    speed: 30,
    age: { adult: 18, suggested: 24, max: 85 },
    isDefault: true,
    effects: [{ type: 'languageSlots', count: 1 }],
    traits: [t('Kalbos', 'Languages', 'Gimtoji kalba ir viena papildoma.')],
    subraces: [
      {
        id: 'standard', name: { lt: 'Įprastas', en: 'Standard' }, source: 'PHB',
        effects: [bonus('str', 1), bonus('dex', 1), bonus('con', 1), bonus('int', 1), bonus('wis', 1), bonus('cha', 1)],
        traits: [t('Savybių padidinimas', 'Ability Score Increase', 'Visos savybės +1.')],
      },
      {
        id: 'variant',
        name: { lt: 'Pasirinktinis', en: 'Variant Human' },
        source: 'PHB',
        effects: [
          { type: 'statChoice', id: 'variantHuman', count: 2, value: 1 },
          { type: 'proficiencyChoice', id: 'variantHumanSkill', kind: 'skill', count: 1 },
          { type: 'featSlot', id: 'race' },
        ],
        traits: [t('Savybių padidinimas', 'Ability Score Increase', 'Dvi pasirinktos savybės +1 (ne visos).'), t('Įgūdis', 'Skill', 'Vienas pasirinktas įgūdis.'), t('Talentas', 'Feat', 'Vienas talentas jau 1 lygyje.')],
      },
    ],
  },
  {
    id: 'customLineage',
    name: { lt: 'Savita giminė', en: 'Custom Lineage' },
    source: 'TCoE',
    size: 'Small/Medium',
    speed: 30,
    age: { adult: 18, suggested: 25, max: 90 },
    effects: [
      { type: 'statChoice', id: 'customLineage', count: 1, value: 2 },
      { type: 'featSlot', id: 'race' },
      { type: 'languageSlots', count: 1 },
      { type: 'featureChoice', id: 'customLineageTrait', label: { lt: 'Tamsoregė ar įgūdis', en: 'Darkvision or Skill' }, count: 1, options: [
        { id: 'darkvision', name: { lt: 'Tamsoregė', en: 'Darkvision' }, summary: '60 pėdų tamsoregė.', effects: [dv()] },
        { id: 'skill', name: { lt: 'Įgūdis', en: 'Skill proficiency' }, summary: 'Vienas pasirinktas įgūdis.', effects: [{ type: 'proficiencyChoice', id: 'customLineageSkill', kind: 'skill', count: 1 }] },
      ] },
    ],
    traits: [t('Kintamas bruožas', 'Variable Trait', '+2 vienai savybei, talentas, tamsoregė arba įgūdis.')],
  },
  {
    id: 'dwarf',
    name: { lt: 'Nykštukas', en: 'Dwarf' },
    source: 'PHB',
    size: 'Medium',
    speed: 25,
    age: { adult: 50, suggested: 65, max: 350 },
    effects: [bonus('con', 2), dv(), lang('dwarvish'), prof('weapon', 'battleaxe', 'handaxe', 'lightHammer', 'warhammer'),
      { type: 'proficiencyChoice', id: 'dwarfTool', kind: 'tool', count: 1, from: ['smithsTools', 'brewersSupplies', 'masonsTools'] }],
    traits: [
      t('Tamsoregė', 'Darkvision', '60 pėdų.'),
      t('Nykštukų atsparumas', 'Dwarven Resilience', 'Pranašumas prieš nuodus, atsparumas nuodų žalai.'),
      t('Akmens pažinimas', 'Stonecunning', 'Dviguba įgudimo premija Istorijos patikrinimams apie akmens darbus.'),
      t('Nesulėtinamas', 'Speed', 'Sunkūs šarvai nemažina greičio.'),
    ],
    swappable: ['battleaxe', 'handaxe', 'lightHammer', 'warhammer'],
    subraces: [
      { id: 'hill', name: { lt: 'Kalvų nykštukas', en: 'Hill Dwarf' }, source: 'PHB', effects: [bonus('wis', 1), { type: 'hpPerLevelBonus', value: 1 }], traits: [t('Nykštukų tvirtumas', 'Dwarven Toughness', '+1 gyvybė kiekvienam lygiui.')] },
      { id: 'mountain', name: { lt: 'Kalnų nykštukas', en: 'Mountain Dwarf' }, source: 'PHB', effects: [bonus('str', 2), prof('armor', 'light', 'medium')], traits: [t('Nykštukų šarvų įgudimas', 'Dwarven Armor Training', 'Lengvieji ir vidutiniai šarvai.')] },
    ],
  },
  {
    id: 'elf',
    name: { lt: 'Elfas', en: 'Elf' },
    source: 'PHB',
    size: 'Medium',
    speed: 30,
    age: { adult: 100, suggested: 125, max: 750 },
    effects: [bonus('dex', 2), dv(), prof('skill', 'perception'), lang('elvish')],
    traits: [
      t('Tamsoregė', 'Darkvision', '60 pėdų.'),
      t('Aštrūs pojūčiai', 'Keen Senses', 'Įgūdis: Pastabumas.'),
      t('Laumių protėviai', 'Fey Ancestry', 'Pranašumas gelbėjantis nuo apžavų; magija negali užmigdyti.'),
      t('Transas', 'Trance', '4 valandų meditacija vietoje miego.'),
    ],
    subraces: [
      { id: 'high', name: { lt: 'Aukštasis elfas', en: 'High Elf' }, source: 'PHB', effects: [bonus('int', 1), prof('weapon', 'longsword', 'shortsword', 'shortbow', 'longbow'), { type: 'spellChoice', id: 'highElfCantrip', count: 1, level: 0, fromClass: 'wizard', ability: 'int' }, { type: 'languageSlots', count: 1 }], traits: [t('Elfų ginklai', 'Elf Weapon Training', 'Ilgasis ir trumpasis kalavijai, trumpasis ir ilgasis lankai.'), t('Burtelis', 'Cantrip', 'Vienas burtininko burtelis (INT).'), t('Papildoma kalba', 'Extra Language', 'Viena papildoma kalba.')] },
      { id: 'wood', name: { lt: 'Girių elfas', en: 'Wood Elf' }, source: 'PHB', effects: [bonus('wis', 1), prof('weapon', 'longsword', 'shortsword', 'shortbow', 'longbow'), { type: 'speedBase', value: 35 }], traits: [t('Elfų ginklai', 'Elf Weapon Training', 'Ilgasis ir trumpasis kalavijai, trumpasis ir ilgasis lankai.'), t('Greitakojis', 'Fleet of Foot', 'Greitis 35 pėdos.'), t('Girių priedanga', 'Mask of the Wild', 'Gali slėptis net esant menkai gamtos priedangai.')] },
      { id: 'drow', name: { lt: 'Tamsos elfas', en: 'Dark Elf (Drow)' }, source: 'PHB', effects: [bonus('cha', 1), dv(120), prof('weapon', 'rapier', 'shortsword', 'crossbowHand'), { type: 'spellGrant', spells: ['dancingLights'], ability: 'cha', mode: 'innate' }, { type: 'spellGrant', spells: ['faerieFire'], ability: 'cha', mode: 'innate', minLevel: 3 }, { type: 'spellGrant', spells: ['darkness'], ability: 'cha', mode: 'innate', minLevel: 5 }], traits: [t('Saulės jautrumas', 'Sunlight Sensitivity', 'Nepalankumas saulės šviesoje.')] },
    ],
  },
  {
    id: 'halfling',
    name: { lt: 'Pusžmogis', en: 'Halfling' },
    source: 'PHB',
    size: 'Small',
    speed: 25,
    age: { adult: 20, suggested: 28, max: 150 },
    effects: [bonus('dex', 2), lang('halfling')],
    traits: [t('Laimingas', 'Lucky', 'Kai d20 kauliuku iškrenta 1, gali permesti.'), t('Drąsus', 'Brave', 'Pranašumas prieš išgąstį.'), t('Miklus', 'Halfling Nimbleness', 'Gali praeiti per didesnio padaro užimamą vietą.')],
    subraces: [
      { id: 'lightfoot', name: { lt: 'Lengvakojis', en: 'Lightfoot' }, source: 'PHB', effects: [bonus('cha', 1)], traits: [t('Prigimtinis slapstymasis', 'Naturally Stealthy', 'Gali slėptis už didesnio padaro.')] },
      { id: 'stout', name: { lt: 'Tvirtasis', en: 'Stout' }, source: 'PHB', effects: [bonus('con', 1)], traits: [t('Tvirtumas', 'Stout Resilience', 'Pranašumas prieš nuodus, atsparumas nuodams.')] },
    ],
  },
  {
    id: 'dragonborn',
    name: { lt: 'Slibinagimis', en: 'Dragonborn' },
    source: 'PHB',
    size: 'Medium',
    speed: 30,
    age: { adult: 15, suggested: 19, max: 80 },
    effects: [bonus('str', 2), bonus('cha', 1), lang('draconic'),
      { type: 'featureChoice', id: 'draconicAncestry', label: { lt: 'Slibino protėvis', en: 'Draconic Ancestry' }, count: 1, options: [
        ['black', 'Juodasis (rūgštis)', 'Black (acid)'], ['blue', 'Mėlynasis (žaibas)', 'Blue (lightning)'], ['brass', 'Žalvarinis (ugnis)', 'Brass (fire)'],
        ['bronze', 'Bronzinis (žaibas)', 'Bronze (lightning)'], ['copper', 'Varinis (rūgštis)', 'Copper (acid)'], ['gold', 'Auksinis (ugnis)', 'Gold (fire)'],
        ['green', 'Žaliasis (nuodai)', 'Green (poison)'], ['red', 'Raudonasis (ugnis)', 'Red (fire)'], ['silver', 'Sidabrinis (šaltis)', 'Silver (cold)'], ['white', 'Baltasis (šaltis)', 'White (cold)'],
      ].map(([id, lt, en]) => ({ id, name: { lt, en }, summary: 'Slibino alsavimas ir atsparumas šiai žalai.' })) }],
    traits: [t('Slibino alsavimas', 'Breath Weapon', '2d6 žala (didėja su lygiu), kartą per trumpą poilsį.'), t('Atsparumas', 'Damage Resistance', 'Protėvio žalos tipui.')],
  },
  {
    id: 'gnome',
    name: { lt: 'Gnomas', en: 'Gnome' },
    source: 'PHB',
    size: 'Small',
    speed: 25,
    age: { adult: 40, suggested: 55, max: 450 },
    effects: [bonus('int', 2), dv(), lang('gnomish')],
    traits: [t('Gnomų gudrumas', 'Gnome Cunning', 'Pranašumas INT, IŠM ir CHA gelbėjimuisi nuo magijos.')],
    subraces: [
      { id: 'forest', name: { lt: 'Girių gnomas', en: 'Forest Gnome' }, source: 'PHB', effects: [bonus('dex', 1), { type: 'spellGrant', spells: ['minorIllusion'], ability: 'int', mode: 'innate' }], traits: [t('Kalba su gyvūnėliais', 'Speak with Small Beasts', 'Paprastas bendravimas su mažais gyvūnais.')] },
      { id: 'rock', name: { lt: 'Uolų gnomas', en: 'Rock Gnome' }, source: 'PHB', effects: [bonus('con', 1), prof('tool', 'tinkersTools')], traits: [t('Meistro žinios', "Artificer's Lore", 'Dviguba įgudimo premija Istorijos patikrinimams apie prietaisus.'), t('Meistravimas', 'Tinker', 'Meistrauja smulkius prietaisus.')] },
    ],
  },
  {
    id: 'halfElf',
    name: { lt: 'Puselfis', en: 'Half-Elf' },
    source: 'PHB',
    size: 'Medium',
    speed: 30,
    age: { adult: 20, suggested: 28, max: 180 },
    effects: [bonus('cha', 2), { type: 'statChoice', id: 'halfElf', count: 2, value: 1, from: ['str', 'dex', 'con', 'int', 'wis'] }, dv(), lang('elvish'), { type: 'languageSlots', count: 1 }, { type: 'proficiencyChoice', id: 'halfElfSkills', kind: 'skill', count: 2 }],
    traits: [t('Laumių protėviai', 'Fey Ancestry', 'Pranašumas prieš apžavus.'), t('Įgūdžių universalumas', 'Skill Versatility', 'Du pasirinkti įgūdžiai.')],
  },
  {
    id: 'halfOrc',
    name: { lt: 'Pusorkis', en: 'Half-Orc' },
    source: 'PHB',
    size: 'Medium',
    speed: 30,
    age: { adult: 14, suggested: 20, max: 75 },
    effects: [bonus('str', 2), bonus('con', 1), dv(), prof('skill', 'intimidation'), lang('orc')],
    traits: [t('Nepalaužiama ištvermė', 'Relentless Endurance', 'Kartą per ilgą poilsį, užuot nukritęs iki 0 gyvybių, lieki su 1.'), t('Įnirtingi smūgiai', 'Savage Attacks', 'Kritiniam smūgiui pridedamas papildomas ginklo žalos kauliukas.')],
  },
  {
    id: 'tiefling',
    name: { lt: 'Velniūkštis', en: 'Tiefling' },
    source: 'PHB',
    size: 'Medium',
    speed: 30,
    age: { adult: 18, suggested: 24, max: 100 },
    effects: [bonus('cha', 2), bonus('int', 1), dv(), lang('infernal'),
      { type: 'spellGrant', spells: ['thaumaturgy'], ability: 'cha', mode: 'innate' },
      { type: 'spellGrant', spells: ['hellishRebuke'], ability: 'cha', mode: 'innate', minLevel: 3, castLevel: 2 },
      { type: 'spellGrant', spells: ['darkness'], ability: 'cha', mode: 'innate', minLevel: 5 }],
    traits: [t('Tamsoregė', 'Darkvision', '60 pėdų.'), t('Pragariškas atsparumas', 'Hellish Resistance', 'Atsparumas ugniai.'), t('Pragariškas paveldas', 'Infernal Legacy', 'Stebuklai; nuo 3 lygio Pragariškas atkirtis (2 lygio burtas); nuo 5 lygio Tamsa.')],
  },
  {
    id: 'goliath',
    name: { lt: 'Goliatas', en: 'Goliath' },
    source: 'VGM',
    size: 'Medium',
    speed: 30,
    age: { adult: 18, suggested: 23, max: 85 },
    effects: [bonus('str', 2), bonus('con', 1), prof('skill', 'athletics'), lang('giant')],
    traits: [t('Akmens ištvermė', "Stone's Endurance", 'Reakcija: sumažina žalą d12 + IŠT.'), t('Stambus sudėjimas', 'Powerful Build', 'Kelia ir neša kaip vienu dydžiu didesnis padaras.'), t('Kalnų vaikas', 'Mountain Born', 'Pripratęs prie šalčio ir aukščio.')],
    mpmm: {
      effects: [prof('skill', 'athletics')],
      traits: [t('Akmens ištvermė', "Stone's Endurance", 'Reakcija: sumažina žalą d12 + IŠT, ĮP kartų per ilgą poilsį.'), t('Stambus sudėjimas', 'Powerful Build', 'Kelia ir neša kaip vienu dydžiu didesnis padaras.'), t('Kalnų vaikas', 'Mountain Born', 'Atsparumas šalčiui.')],
    },
  },
  {
    id: 'firbolg',
    name: { lt: 'Firbolgas', en: 'Firbolg' },
    source: 'VGM',
    size: 'Medium',
    speed: 30,
    age: { adult: 30, suggested: 48, max: 500 },
    effects: [bonus('wis', 2), bonus('str', 1), lang('elvish', 'giant'),
      { type: 'spellGrant', spells: ['detectMagic', 'disguiseSelf'], ability: 'wis', mode: 'innate' }],
    traits: [t('Firbolgų magija', 'Firbolg Magic', 'Aptikti magiją ir Persikūnijimas kartą per trumpą poilsį.'), t('Nematomas žingsnis', 'Hidden Step', 'Papildomu veiksmu tampa nematomas.'), t('Kalba su žvėrimis ir augalais', 'Speech of Beast and Leaf', 'Riboti pokalbiai su gyvūnais ir augalais.')],
    mpmm: {
      effects: [{ type: 'spellGrant', spells: ['detectMagic', 'disguiseSelf'], mode: 'innate' }, { type: 'languageSlots', count: 1 }],
      traits: [t('Firbolgų magija', 'Firbolg Magic', 'Aptikti magiją ir Persikūnijimas kartą per ilgą poilsį.'), t('Nematomas žingsnis', 'Hidden Step', 'Papildomu veiksmu tampa nematomas, ĮP kartų per ilgą poilsį.')],
    },
  },
];

// Attach Žemaitija 1398 lore from the synced campaign table.
for (const row of CAMPAIGN.races as { race5e: string; inCampaign: string; note: string }[]) {
  for (const id of RACE_LORE_KEYS[row.race5e] ?? []) {
    const race = RACES.find((r) => r.id === id);
    if (race) race.lore = { archetype: row.inCampaign, note: row.note };
  }
}

localizeDeep(RACES);

export const RACE_BY_ID: Record<string, Race> = Object.fromEntries(RACES.map((r) => [r.id, r]));

/** Young, typical, and seasoned starting-age suggestions derived from a race's lifespan. */
export function raceAgePresets(raceId: string): { young: number; typical: number; seasoned: number } {
  const { adult, suggested, max } = (RACE_BY_ID[raceId] ?? RACE_BY_ID.human).age;
  const young = adult + Math.max(1, Math.round((suggested - adult) * 0.2));
  const seasoned = Math.round((adult + (max - adult) * 0.3) / 5) * 5;
  return { young, typical: suggested, seasoned };
}
