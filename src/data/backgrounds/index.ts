import type { Background, SkillId } from '../types';
import { CAMPAIGN } from '../zemaiciai-1398';
import { localizeDeep } from '../localize';

const INSTRUMENTS = ['kankles', 'birbyne', 'skuduciai', 'drum', 'horn', 'musicalInstrument'];
const GAMING = ['diceSet', 'cardSet', 'gamingSet'];
const ARTISAN = [
  'alchemistsSupplies', 'brewersSupplies', 'calligraphersSupplies', 'carpentersTools', 'cartographersTools', 'cobblersTools',
  'cooksUtensils', 'glassblowersTools', 'jewelersTools', 'leatherworkersTools', 'masonsTools', 'paintersSupplies',
  'pottersTools', 'smithsTools', 'tinkersTools', 'weaversTools', 'woodcarversTools',
];

const bg = (
  id: string, lt: string, en: string, source: Background['source'], skills: SkillId[], tools: string[], languages: number,
  feature: [string, string, string], equipment: Background['equipment'], gold: number, extra: Partial<Background> = {},
): Background => ({
  id, name: { lt, en }, source, skills, tools, languages, feature: { lt: feature[0], en: feature[1], summary: feature[2] }, equipment, gold, ...extra,
});

export const BACKGROUNDS: Background[] = [
  bg('acolyte', 'Akolitas', 'Acolyte', 'PHB', ['insight', 'religion'], [], 2,
    ['Tikinčiųjų prieglobstis', 'Shelter of the Faithful', 'Tavo tikėjimo bendruomenė suteikia pastogę ir pagalbą.'],
    [{ id: 'holySymbol' }, { id: 'prayerBook' }, { id: 'incense' }, { id: 'vestments' }, { id: 'clothesCommon' }, { id: 'pouch' }], 15),
  bg('charlatan', 'Apgavikas', 'Charlatan', 'PHB', ['deception', 'sleightOfHand'], ['disguiseKit', 'forgeryKit'], 0,
    ['Netikra tapatybė', 'False Identity', 'Turi antrą tapatybę su dokumentais ir pažįstamais.'],
    [{ id: 'clothesFine' }, { id: 'disguiseKit' }, { id: 'pouch' }], 15),
  bg('criminal', 'Nusikaltėlis', 'Criminal', 'PHB', ['deception', 'stealth'], ['thievesTools'], 0,
    ['Ryšiai nusikaltėlių pasaulyje', 'Criminal Contact', 'Turi patikimą ryšininką nusikaltėlių pasaulyje.'],
    [{ id: 'crowbar' }, { id: 'clothesCommon' }, { id: 'pouch' }], 15, { toolChoices: { count: 1, from: GAMING } }),
  bg('entertainer', 'Linksmintojas', 'Entertainer', 'PHB', ['acrobatics', 'performance'], ['disguiseKit'], 0,
    ['Visų mylimas', 'By Popular Demand', 'Visada randi, kur pasirodyti mainais už nakvynę ir maistą.'],
    [{ id: 'instrument' }, { id: 'clothesCostume' }, { id: 'pouch' }], 15, { toolChoices: { count: 1, from: INSTRUMENTS } }),
  bg('folkHero', 'Liaudies didvyris', 'Folk Hero', 'PHB', ['animalHandling', 'survival'], ['vehiclesLand'], 0,
    ['Kaimo svetingumas', 'Rustic Hospitality', 'Paprasti žmonės tave slepia ir maitina.'],
    [{ id: 'artisansTools' }, { id: 'shovel' }, { id: 'ironPot' }, { id: 'clothesCommon' }, { id: 'pouch' }], 10, { toolChoices: { count: 1, from: ARTISAN } }),
  bg('guildArtisan', 'Gildijos amatininkas', 'Guild Artisan', 'PHB', ['insight', 'persuasion'], [], 1,
    ['Gildijos narystė', 'Guild Membership', 'Gildija suteikia pastogę, teisinę pagalbą ir ryšių (Hanzos miestuose).'],
    [{ id: 'artisansTools' }, { id: 'letterOfIntroduction' }, { id: 'clothesTraveler' }, { id: 'pouch' }], 15, { toolChoices: { count: 1, from: ARTISAN } }),
  bg('hermit', 'Atsiskyrėlis', 'Hermit', 'PHB', ['medicine', 'religion'], ['herbalismKit'], 1,
    ['Atradimas', 'Discovery', 'Vienatvėje sužinojai unikalią, galingą paslaptį.'],
    [{ id: 'mapCase' }, { id: 'blanket' }, { id: 'clothesCommon' }, { id: 'herbalismKit' }], 5),
  bg('noble', 'Bajoras', 'Noble', 'PHB', ['history', 'persuasion'], [], 1,
    ['Privilegijuota padėtis', 'Position of Privilege', 'Tave priima aukštuomenė; paprasti žmonės stengiasi įtikti.'],
    [{ id: 'clothesFine' }, { id: 'signetRing' }, { id: 'scrollOfPedigree' }, { id: 'pouch' }], 25, { toolChoices: { count: 1, from: GAMING } }),
  bg('knight', 'Riteris', 'Knight (Noble variant)', 'PHB', ['history', 'persuasion'], [], 1,
    ['Palyda', 'Retainers', 'Trys ištikimi tarnai — ginklanešys ir du palydovai.'],
    [{ id: 'clothesFine' }, { id: 'signetRing' }, { id: 'scrollOfPedigree' }, { id: 'pouch' }], 25, { toolChoices: { count: 1, from: GAMING } }),
  bg('outlander', 'Girių žmogus', 'Outlander', 'PHB', ['athletics', 'survival'], [], 1,
    ['Klajūnas', 'Wanderer', 'Puikiai prisimeni žemėlapius ir randi maisto bei vandens sau ir kitiems.'],
    [{ id: 'staffWalking' }, { id: 'huntingTrap' }, { id: 'clothesTraveler' }, { id: 'pouch' }], 10, { toolChoices: { count: 1, from: INSTRUMENTS } }),
  bg('sage', 'Raštininkas', 'Sage', 'PHB', ['arcana', 'history'], [], 2,
    ['Tyrinėtojas', 'Researcher', 'Jei ko nors nežinai, paprastai žinai, kur ar iš ko tai sužinoti.'],
    [{ id: 'ink' }, { id: 'inkPen' }, { id: 'letterOfIntroduction', label: 'Laiškas nuo mirusio kolegos' }, { id: 'clothesCommon' }, { id: 'pouch' }], 10),
  bg('sailor', 'Sielininkas / jūreivis', 'Sailor', 'PHB', ['athletics', 'perception'], ['navigatorsTools', 'vehiclesWater'], 0,
    ['Plaukimas laivu', "Ship's Passage", 'Gali nemokamai plaukti laivu sau ir draugams.'],
    [{ id: 'belayingPin' }, { id: 'silkRope' }, { id: 'clothesCommon' }, { id: 'pouch' }], 10),
  bg('pirate', 'Viktualijų brolis', 'Pirate (Sailor variant)', 'PHB', ['athletics', 'perception'], ['navigatorsTools', 'vehiclesWater'], 0,
    ['Grėsminga reputacija', 'Bad Reputation', 'Žmonės bijo tavęs — gali išsisukti nuo smulkių nusižengimų.'],
    [{ id: 'belayingPin' }, { id: 'silkRope' }, { id: 'clothesCommon' }, { id: 'pouch' }], 10),
  bg('soldier', 'Karys', 'Soldier', 'PHB', ['athletics', 'intimidation'], ['vehiclesLand'], 0,
    ['Karinis laipsnis', 'Military Rank', 'Buvę bendražygiai pripažįsta tavo laipsnį.'],
    [{ id: 'insigniaOfRank' }, { id: 'gamingSet' }, { id: 'clothesCommon' }, { id: 'pouch' }], 10, { toolChoices: { count: 1, from: GAMING } }),
  bg('mercenaryVeteran', 'Samdinys veteranas', 'Mercenary Veteran', 'SCAG', ['athletics', 'persuasion'], ['vehiclesLand'], 0,
    ['Samdinio gyvenimas', 'Mercenary Life', 'Pažįsti samdinių būrius ir randi darbo kaip samdinys.'],
    [{ id: 'insigniaOfRank' }, { id: 'gamingSet' }, { id: 'clothesTraveler' }, { id: 'pouch' }], 10, { toolChoices: { count: 1, from: GAMING } }),
  bg('factionAgent', 'Frakcijos agentas', 'Faction Agent', 'SCAG', ['insight'], [], 2,
    ['Saugus prieglobstis', 'Safe Haven', 'Slapti frakcijos rėmėjai suteikia pastogę ir žinias.'],
    [{ id: 'book' }, { id: 'clothesCommon' }, { id: 'pouch' }], 15,
    { effects: [{ type: 'proficiencyChoice', id: 'factionAgentSkill', kind: 'skill', count: 1, from: ['animalHandling', 'insight', 'medicine', 'perception', 'survival', 'arcana', 'history', 'investigation', 'nature', 'religion', 'deception', 'intimidation', 'performance', 'persuasion'] }] }),
  bg('farTraveler', 'Atvykėlis iš toli', 'Far Traveler', 'SCAG', ['insight', 'perception'], [], 1,
    ['Visų žvilgsniai', 'All Eyes on You', 'Tavo svetimumas traukia smalsuolius ir globėjus.'],
    [{ id: 'clothesTraveler' }, { id: 'pouch' }], 5, { toolChoices: { count: 1, from: [...INSTRUMENTS, ...GAMING] } }),
  bg('inheritor', 'Paveldėtojas', 'Inheritor', 'SCAG', ['survival'], [], 1,
    ['Palikimas', 'Inheritance', 'Paveldėjai ypatingą daiktą ar žinią, kurios kiti trokšta.'],
    [{ id: 'mysteryBox', label: 'Palikimas' }, { id: 'clothesTraveler' }, { id: 'pouch' }], 15,
    { toolChoices: { count: 1, from: [...INSTRUMENTS, ...GAMING] }, effects: [{ type: 'proficiencyChoice', id: 'inheritorSkill', kind: 'skill', count: 1, from: ['arcana', 'history', 'religion'] }] }),
  bg('hauntedOne', 'Šmėklų persekiojamas', 'Haunted One', 'CoS', [], [], 2,
    ['Tamsos širdis', 'Heart of Darkness', 'Paprasti žmonės jaučia tavo naštą ir padeda kovoti su tamsa.'],
    [{ id: 'monsterHunterPack' }, { id: 'trinket', label: 'Gotikinė smulkmena' }, { id: 'clothesCommon' }], 0.1,
    { effects: [{ type: 'proficiencyChoice', id: 'hauntedSkills', kind: 'skill', count: 2, from: ['arcana', 'investigation', 'religion', 'survival'] }] }),
  bg('urchin', 'Gatvės vaikas', 'Urchin', 'PHB', ['sleightOfHand', 'stealth'], ['disguiseKit', 'thievesTools'], 0,
    ['Miesto paslaptys', 'City Secrets', 'Mieste slaptais takais judi dvigubai greičiau.'],
    [{ id: 'dagger', label: 'Mažas peiliukas' }, { id: 'clothesCommon' }, { id: 'pouch' }], 10),
];

/** `Sava kilmė` — the PHB custom background. */
export const CUSTOM_BACKGROUND_ID = 'custom';

// Attach the Žemaitija 1398 localisation and story hooks from the synced table.
for (const row of CAMPAIGN.backgrounds as { background5e: string; inSamogitia: string; storyHook: string }[]) {
  const key = row.background5e.replace(/\s*\(.*\)\s*$/, '').trim();
  const b = BACKGROUNDS.find((x) => x.name.en.replace(/\s*\(.*\)\s*$/, '') === key);
  if (b) b.lore = { archetype: row.inSamogitia, hook: row.storyHook };
}

localizeDeep(BACKGROUNDS);

export const BACKGROUND_BY_ID: Record<string, Background> = Object.fromEntries(BACKGROUNDS.map((b) => [b.id, b]));
export const ARTISAN_TOOLS = ARTISAN;
export const INSTRUMENT_TOOLS = INSTRUMENTS;
export const GAMING_TOOLS = GAMING;
