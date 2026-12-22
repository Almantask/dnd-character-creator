import type { Item, SourceCode } from '../types';
import { CAMPAIGN } from '../zemaiciai-1398';
import { localizeDeep } from '../localize';
import { getLang } from '../../i18n';

type Cost = Item['cost'];
const gp = (amount: number): Cost => ({ amount, unit: 'gp' });
const sp = (amount: number): Cost => ({ amount, unit: 'sp' });
const cp = (amount: number): Cost => ({ amount, unit: 'cp' });

function weapon(
  id: string, lt: string, en: string, category: 'simple' | 'martial', ranged: boolean,
  cost: Cost, damage: string, damageType: 'slashing' | 'piercing' | 'bludgeoning', weight: number,
  properties: string[] = [], extra: { versatile?: string; range?: string } = {},
): Item {
  return { id, name: { lt, en }, kind: 'weapon', cost, weight, source: 'PHB', weapon: { category, ranged, damage, damageType, properties, ...extra } };
}

function armor(
  id: string, lt: string, en: string, category: 'light' | 'medium' | 'heavy' | 'shield', cost: Cost,
  base: number, weight: number, opts: { dexCap?: number; strMin?: number; stealth?: boolean } = {},
): Item {
  return {
    id, name: { lt, en }, kind: 'armor', cost, weight, source: 'PHB',
    armor: { category, base, dexCap: opts.dexCap, strMin: opts.strMin, stealthDisadvantage: opts.stealth },
  };
}

function gear(id: string, lt: string, en: string, cost: Cost, weight: number, kind: Item['kind'] = 'gear', contents?: string, source: SourceCode = 'PHB'): Item {
  return { id, name: { lt, en }, kind, cost, weight, source, contents };
}

const W: Item[] = [
  // Simple melee
  weapon('club', 'Vėzdas', 'Club', 'simple', false, sp(1), '1d4', 'bludgeoning', 2, ['light']),
  weapon('dagger', 'Durklas', 'Dagger', 'simple', false, gp(2), '1d4', 'piercing', 1, ['finesse', 'light', 'thrown'], { range: '20/60' }),
  weapon('greatclub', 'Kuoka', 'Greatclub', 'simple', false, sp(2), '1d8', 'bludgeoning', 10, ['two-handed']),
  weapon('handaxe', 'Kirvelis', 'Handaxe', 'simple', false, gp(5), '1d6', 'slashing', 2, ['light', 'thrown'], { range: '20/60' }),
  weapon('javelin', 'Sulica', 'Javelin', 'simple', false, sp(5), '1d6', 'piercing', 2, ['thrown'], { range: '30/120' }),
  weapon('lightHammer', 'Lengvasis plaktukas', 'Light hammer', 'simple', false, gp(2), '1d4', 'bludgeoning', 2, ['light', 'thrown'], { range: '20/60' }),
  weapon('mace', 'Buožė', 'Mace', 'simple', false, gp(5), '1d6', 'bludgeoning', 4),
  weapon('quarterstaff', 'Kelioninė lazda', 'Quarterstaff', 'simple', false, sp(2), '1d6', 'bludgeoning', 4, ['versatile'], { versatile: '1d8' }),
  weapon('sickle', 'Pjautuvas', 'Sickle', 'simple', false, gp(1), '1d4', 'slashing', 2, ['light']),
  weapon('spear', 'Ietis', 'Spear', 'simple', false, gp(1), '1d6', 'piercing', 3, ['thrown', 'versatile'], { range: '20/60', versatile: '1d8' }),
  // Simple ranged
  weapon('crossbowLight', 'Lengvasis arbaletas', 'Crossbow, light', 'simple', true, gp(25), '1d8', 'piercing', 5, ['ammunition', 'loading', 'two-handed'], { range: '80/320' }),
  weapon('dart', 'Smiginys', 'Dart', 'simple', true, cp(5), '1d4', 'piercing', 0.25, ['finesse', 'thrown'], { range: '20/60' }),
  weapon('shortbow', 'Trumpasis lankas', 'Shortbow', 'simple', true, gp(25), '1d6', 'piercing', 2, ['ammunition', 'two-handed'], { range: '80/320' }),
  weapon('sling', 'Svaidyklė', 'Sling', 'simple', true, sp(1), '1d4', 'bludgeoning', 0, ['ammunition'], { range: '30/120' }),
  // Martial melee
  weapon('battleaxe', 'Karo kirvis', 'Battleaxe', 'martial', false, gp(10), '1d8', 'slashing', 4, ['versatile'], { versatile: '1d10' }),
  weapon('flail', 'Kovos spragilas', 'Flail', 'martial', false, gp(10), '1d8', 'bludgeoning', 2),
  weapon('glaive', 'Sovnia', 'Glaive', 'martial', false, gp(20), '1d10', 'slashing', 6, ['heavy', 'reach', 'two-handed']),
  weapon('greataxe', 'Bardišius', 'Greataxe', 'martial', false, gp(30), '1d12', 'slashing', 7, ['heavy', 'two-handed']),
  weapon('greatsword', 'Dvirankis kalavijas', 'Greatsword', 'martial', false, gp(50), '2d6', 'slashing', 6, ['heavy', 'two-handed']),
  weapon('halberd', 'Alebarda', 'Halberd', 'martial', false, gp(20), '1d10', 'slashing', 6, ['heavy', 'reach', 'two-handed']),
  weapon('lance', 'Raitelio ietis', 'Lance', 'martial', false, gp(10), '1d12', 'piercing', 6, ['reach', 'special']),
  weapon('longsword', 'Ilgasis kalavijas', 'Longsword', 'martial', false, gp(15), '1d8', 'slashing', 3, ['versatile'], { versatile: '1d10' }),
  weapon('maul', 'Karo kūjis', 'Maul', 'martial', false, gp(10), '2d6', 'bludgeoning', 10, ['heavy', 'two-handed']),
  weapon('morningstar', 'Morgenšternas', 'Morningstar', 'martial', false, gp(15), '1d8', 'piercing', 4),
  weapon('pike', 'Pika', 'Pike', 'martial', false, gp(5), '1d10', 'piercing', 18, ['heavy', 'reach', 'two-handed']),
  weapon('rapier', 'Estokas', 'Rapier', 'martial', false, gp(25), '1d8', 'piercing', 2, ['finesse']),
  weapon('scimitar', 'Kardas', 'Scimitar', 'martial', false, gp(25), '1d6', 'slashing', 3, ['finesse', 'light']),
  weapon('shortsword', 'Trumpasis kalavijas', 'Shortsword', 'martial', false, gp(10), '1d6', 'piercing', 2, ['finesse', 'light']),
  weapon('trident', 'Žeberklas', 'Trident', 'martial', false, gp(5), '1d6', 'piercing', 4, ['thrown', 'versatile'], { range: '20/60', versatile: '1d8' }),
  weapon('warPick', 'Klevcas', 'War pick', 'martial', false, gp(5), '1d8', 'piercing', 2),
  weapon('warhammer', 'Karo plaktukas', 'Warhammer', 'martial', false, gp(15), '1d8', 'bludgeoning', 2, ['versatile'], { versatile: '1d10' }),
  weapon('whip', 'Rimbas', 'Whip', 'martial', false, gp(2), '1d4', 'slashing', 3, ['finesse', 'reach']),
  // Martial ranged
  weapon('blowgun', 'Pučiamasis vamzdelis', 'Blowgun', 'martial', true, gp(10), '1', 'piercing', 1, ['ammunition', 'loading'], { range: '25/100' }),
  weapon('crossbowHand', 'Vienarankis arbaletas', 'Crossbow, hand', 'martial', true, gp(75), '1d6', 'piercing', 3, ['ammunition', 'light', 'loading'], { range: '30/120' }),
  weapon('crossbowHeavy', 'Sunkusis arbaletas', 'Crossbow, heavy', 'martial', true, gp(50), '1d10', 'piercing', 18, ['ammunition', 'heavy', 'loading', 'two-handed'], { range: '100/400' }),
  weapon('longbow', 'Ilgasis lankas', 'Longbow', 'martial', true, gp(50), '1d8', 'piercing', 2, ['ammunition', 'heavy', 'two-handed'], { range: '150/600' }),
  weapon('net', 'Tinklas', 'Net', 'martial', true, gp(1), '0', 'bludgeoning', 3, ['special', 'thrown'], { range: '5/15' }),
];

/** DMG p.267 Renaissance firearms — optional "Early Firearms" rule (Broliai Bombardieriai). */
const FIREARMS: Item[] = [
  { id: 'pistol', name: { lt: 'Rankinė bombardelė', en: 'Pistol' }, kind: 'firearm', cost: gp(250), weight: 3, source: 'DMG', weapon: { category: 'martial', ranged: true, damage: '1d10', damageType: 'piercing', properties: ['ammunition', 'loading'], range: '30/90' } },
  { id: 'musket', name: { lt: 'Hakabuzė (arkebuza)', en: 'Musket' }, kind: 'firearm', cost: gp(500), weight: 10, source: 'DMG', weapon: { category: 'martial', ranged: true, damage: '1d12', damageType: 'piercing', properties: ['ammunition', 'loading', 'two-handed'], range: '40/120' } },
  gear('bullets', 'Švino kulkos (10)', 'Bullets (10)', gp(3), 2, 'ammo', undefined, 'DMG'),
  gear('gunpowderKeg', 'Parako statinaitė', 'Keg of Gunpowder', gp(250), 20, 'gear', undefined, 'DMG'),
];

const A: Item[] = [
  armor('padded', 'Pakulinis pošarvis', 'Padded', 'light', gp(5), 11, 8, { stealth: true }),
  armor('leather', 'Odiniai šarvai', 'Leather', 'light', gp(10), 11, 10),
  armor('studdedLeather', 'Kniedyta brigantina', 'Studded Leather', 'light', gp(45), 12, 13),
  armor('hide', 'Kailio šarvai', 'Hide', 'medium', gp(10), 12, 12, { dexCap: 2 }),
  armor('chainShirt', 'Kolčuga', 'Chain Shirt', 'medium', gp(50), 13, 20, { dexCap: 2 }),
  armor('scaleMail', 'Žvyniniai šarvai', 'Scale Mail', 'medium', gp(50), 14, 45, { dexCap: 2, stealth: true }),
  armor('breastplate', 'Kirasa', 'Breastplate', 'medium', gp(400), 14, 20, { dexCap: 2 }),
  armor('halfPlate', 'Pusiniai plokštiniai šarvai', 'Half Plate', 'medium', gp(750), 15, 40, { dexCap: 2, stealth: true }),
  armor('ringMail', 'Žiediniai šarvai', 'Ring Mail', 'heavy', gp(30), 14, 40, { dexCap: 0, stealth: true }),
  armor('chainMail', 'Grandininiai šarvai', 'Chain Mail', 'heavy', gp(75), 16, 55, { dexCap: 0, strMin: 13, stealth: true }),
  armor('splint', 'Juostiniai šarvai', 'Splint', 'heavy', gp(200), 17, 60, { dexCap: 0, strMin: 15, stealth: true }),
  armor('plate', 'Plokštiniai šarvai', 'Plate', 'heavy', gp(1500), 18, 65, { dexCap: 0, strMin: 15, stealth: true }),
  armor('shield', 'Pavėza (skydas)', 'Shield', 'shield', gp(10), 2, 6),
];

const G: Item[] = [
  gear('arrows', 'Strėlės (20)', 'Arrows (20)', gp(1), 1, 'ammo'),
  gear('bolts', 'Arbaleto strėlės (20)', 'Crossbow bolts (20)', gp(1), 1.5, 'ammo'),
  gear('blowgunNeedles', 'Adatos (50)', 'Blowgun needles (50)', gp(1), 1, 'ammo'),
  gear('slingBullets', 'Svaidyklės akmenys (20)', 'Sling bullets (20)', cp(4), 1.5, 'ammo'),
  gear('quiver', 'Strėlinė', 'Quiver', gp(1), 1),
  gear('backpack', 'Krepšys', 'Backpack', gp(2), 5),
  gear('bedroll', 'Guolis', 'Bedroll', gp(1), 7),
  gear('tinderbox', 'Skiltuvė', 'Tinderbox', sp(5), 1),
  gear('torch', 'Deglas', 'Torch', cp(1), 1),
  gear('rations', 'Kelionės davinys (1 d.)', 'Rations (1 day)', sp(5), 2),
  gear('waterskin', 'Gertuvė', 'Waterskin', sp(2), 5),
  gear('rope', 'Kanapinė virvė (50 pėdų)', 'Rope, hempen (50 ft)', gp(1), 10),
  gear('crowbar', 'Laužtuvas', 'Crowbar', gp(2), 5),
  gear('hammer', 'Plaktukas', 'Hammer', gp(1), 3),
  gear('piton', 'Pleištas', 'Piton', cp(5), 0.25),
  gear('book', 'Knyga', 'Book', gp(25), 5),
  gear('ink', 'Rašalas', 'Ink (1 ounce bottle)', gp(10), 0),
  gear('inkPen', 'Plunksna', 'Ink pen', cp(2), 0),
  gear('parchment', 'Pergamentas', 'Parchment (1 sheet)', sp(1), 0),
  gear('component', 'Komponentų maišelis', 'Component pouch', gp(25), 2, 'focus'),
  gear('arcaneFocus', 'Mistinis židinys (lazdelė / kristalas)', 'Arcane focus', gp(10), 1, 'focus'),
  gear('druidicFocus', 'Žynio židinys (ąžuolo šakelė / amalas)', 'Druidic focus', gp(1), 0, 'focus'),
  gear('holySymbol', 'Šventas simbolis (Perkūno kirvukas, kryžius…)', 'Holy symbol', gp(5), 1, 'focus'),
  gear('spellbook', 'Burtų knyga', 'Spellbook', gp(50), 3),
  gear('thievesTools', 'Vagies įrankiai', "Thieves' tools", gp(25), 1, 'tool'),
  gear('tinkersTools', 'Meistro įrankiai', "Tinker's tools", gp(50), 10, 'tool'),
  gear('herbalismKit', 'Žolininko rinkinys', 'Herbalism kit', gp(5), 3, 'tool'),
  gear('disguiseKit', 'Persirengimo rinkinys', 'Disguise kit', gp(25), 3, 'tool'),
  gear('forgeryKit', 'Klastotojo rinkinys', 'Forgery kit', gp(15), 5, 'tool'),
  gear('navigatorsTools', 'Navigatoriaus įrankiai', "Navigator's tools", gp(25), 2, 'tool'),
  gear('artisansTools', 'Amatininko įrankiai', "Artisan's tools", gp(10), 5, 'tool'),
  gear('instrument', 'Kanklės (muzikos instrumentas)', 'Musical instrument (lute)', gp(35), 2, 'tool'),
  gear('gamingSet', 'Kauliukai ar kortos', 'Gaming set', sp(1), 0, 'tool'),
  gear('clothesCommon', 'Paprasti drabužiai', 'Clothes, common', sp(5), 3),
  gear('clothesTraveler', 'Kelioniniai drabužiai', "Clothes, traveler's", gp(2), 4),
  gear('clothesFine', 'Puošnūs drabužiai', 'Clothes, fine', gp(15), 6),
  gear('clothesCostume', 'Kostiumas', 'Clothes, costume', gp(5), 4),
  gear('robes', 'Vaidilos rūbas', 'Robes', gp(1), 4),
  gear('vestments', 'Apeiginiai rūbai', 'Vestments', gp(1), 4),
  gear('pouch', 'Piniginė', 'Pouch', sp(5), 1),
  gear('incense', 'Smilkalai (5 lazdelės)', 'Incense (5 sticks)', cp(5), 0),
  gear('prayerBook', 'Maldų knyga / giesmių ritinys', 'Prayer book', gp(25), 5),
  gear('trinket', 'Smulkmena', 'Trinket', cp(0), 0),
  gear('signetRing', 'Antspaudinis žiedas', 'Signet ring', gp(5), 0),
  gear('scrollOfPedigree', 'Kilmės raštas', 'Scroll of pedigree', gp(0), 0),
  gear('shovel', 'Kastuvas', 'Shovel', gp(2), 5),
  gear('ironPot', 'Geležinis katilas', 'Pot, iron', gp(2), 10),
  gear('huntingTrap', 'Spąstai', 'Hunting trap', gp(5), 25),
  gear('staffWalking', 'Lazda', 'Staff', gp(5), 4),
  gear('mapCase', 'Žemėlapių dėklas', 'Map or scroll case', gp(1), 1),
  gear('blanket', 'Gūnia', 'Blanket', sp(5), 3),
  gear('belayingPin', 'Virvės kaištis (vėzdas)', 'Belaying pin (club)', sp(1), 2),
  gear('silkRope', 'Šilkinė virvė (50 pėdų)', 'Rope, silk (50 ft)', gp(10), 5),
  gear('letterOfIntroduction', 'Rekomendacinis laiškas', 'Letter of introduction', gp(0), 0),
  gear('insigniaOfRank', 'Laipsnio ženklas', 'Insignia of rank', gp(0), 0),
  gear('mysteryBox', 'Paslaptinga skrynelė', 'Small knife / keepsake', gp(0), 0),
  gear('monsterHunterPack', 'Pabaisų medžiotojo rinkinys', "Monster hunter's pack", gp(33), 29, 'pack', 'Skrynia, laužtuvas, plaktukas, 3 drebulės kuolai, šventas simbolis, šventinto vandens buteliukas, pančiai, sidabrinis veidrodėlis, kastuvas, skiltuvė, 1 deglas.', 'CoS'),
  gear('burglarsPack', 'Įsilaužėlio rinkinys', "Burglar's pack", gp(16), 44.5, 'pack', 'Krepšys, 1000 šratų, 3 m virvutė, varpelis, 5 žvakės, laužtuvas, plaktukas, 10 pleištų, uždengiamas žibintas, 2 aliejaus indeliai, 5 d. davinys, skiltuvė, gertuvė, 15 m virvė.'),
  gear('diplomatsPack', 'Diplomato rinkinys', "Diplomat's pack", gp(39), 36, 'pack', 'Skrynia, 2 dėklai žemėlapiams, puošnūs drabužiai, rašalas, plunksna, lempa, 2 aliejaus indeliai, 5 pergamento lapai, kvepalai, antspaudų vaškas, muilas.'),
  gear('dungeoneersPack', 'Urvų tyrinėtojo rinkinys', "Dungeoneer's pack", gp(12), 61.5, 'pack', 'Krepšys, laužtuvas, plaktukas, 10 pleištų, 10 deglų, skiltuvė, 10 d. davinys, gertuvė, 15 m virvė.'),
  gear('entertainersPack', 'Linksmintojo rinkinys', "Entertainer's pack", gp(40), 38, 'pack', 'Krepšys, guolis, 2 kostiumai, 5 žvakės, 5 d. davinys, gertuvė, persirengimo rinkinys.'),
  gear('explorersPack', 'Keliautojo rinkinys', "Explorer's pack", gp(10), 59, 'pack', 'Krepšys, guolis, valgymo rinkinys, skiltuvė, 10 deglų, 10 d. davinys, gertuvė, 15 m virvė.'),
  gear('priestsPack', 'Vaidilos rinkinys', "Priest's pack", gp(19), 24, 'pack', 'Krepšys, antklodė, 10 žvakių, skiltuvė, aukų dėžutė, 2 smilkalų lazdelės, smilkytuvas, apeiginiai rūbai, 2 d. davinys, gertuvė.'),
  gear('scholarsPack', 'Mokslininko rinkinys', "Scholar's pack", gp(40), 10, 'pack', 'Krepšys, mokslo knyga, rašalas, plunksna, 10 pergamento lapų, smėlio maišelis, peiliukas.'),
];

export const ITEMS: Item[] = [...W, ...FIREARMS, ...A, ...G];

// ---- 1398 shop aliases (synced from dnd-zemaiciai-2) ----------------------
const norm = (s: string) =>
  s.toLowerCase().replace(/\(.*?\)/g, '').replace(/[^a-z ]/g, ' ').split(/\s+/).filter(Boolean).sort().join(' ');

const aliasByTerm = new Map<string, string>();
for (const a of CAMPAIGN.shopAliases as { id: string; dndTerm: string; name: string }[]) {
  // Magic items ("Scimitar +1 (Moonlit Wave)") must never rename the mundane weapon.
  if (a.id.startsWith('magic-') || /\+\d/.test(a.dndTerm)) continue;
  const key = norm(a.dndTerm);
  if (!aliasByTerm.has(key)) aliasByTerm.set(key, a.name);
}
for (const item of ITEMS) {
  const alias = aliasByTerm.get(norm(item.name.en));
  if (alias) item.alias1398 = alias;
}

localizeDeep(ITEMS);

/**
 * The one name an item goes by everywhere (sheet, wizard, PDF): the 1398 shop name in
 * Lithuanian when there is one, otherwise the item's own name in the active language.
 */
export const itemLabel = (item: Item): string => (getLang() === 'lt' ? item.alias1398 ?? item.name.lt : item.name.en);

export const ITEM_BY_ID: Record<string, Item> = Object.fromEntries(ITEMS.map((i) => [i.id, i]));

export const SIMPLE_WEAPONS = W.filter((w) => w.weapon!.category === 'simple').map((w) => w.id);
export const MARTIAL_WEAPONS = W.filter((w) => w.weapon!.category === 'martial').map((w) => w.id);
export const SIMPLE_MELEE = W.filter((w) => w.weapon!.category === 'simple' && !w.weapon!.ranged).map((w) => w.id);
export const MARTIAL_MELEE = W.filter((w) => w.weapon!.category === 'martial' && !w.weapon!.ranged).map((w) => w.id);

export function costInCp(cost: Item['cost']): number {
  return cost.amount * (cost.unit === 'gp' ? 100 : cost.unit === 'sp' ? 10 : 1);
}
