/**
 * Curated 20 quirks ("Dvi keistenybės") and 20 strengths ("Dvi stiprybės") for Žemaitija 1398.
 * Stored as clean `; `-separated entries in `character.story.hooks[5]` and `hooks[6]`, so the
 * anketa formatter, PDF export/import, and older saved characters stay 100% compatible.
 */
import type { Label } from './types';
import { getLang, tl, type Lang } from '../i18n';

export type TraitKind = 'quirk' | 'strength';

export interface TraitCategoryDef {
  id: string;
  label: Label;
}

export interface StoryTraitOption {
  id: string;
  category: string;
  /** Short punchy title displayed on picker cards and sheet badges. */
  title: Label;
  /** Full sentence written into the character's story hook / anketa. */
  text: Label;
}

export const TRAIT_LIMIT = 2;
export const QUIRK_HOOK_INDEX = 5;
export const STRENGTH_HOOK_INDEX = 6;

export const QUIRK_CATEGORIES: TraitCategoryDef[] = [
  { id: 'ritual', label: { lt: 'Prietarai', en: 'Superstitions' } },
  { id: 'habit', label: { lt: 'Įpročiai', en: 'Habits' } },
  { id: 'keepsake', label: { lt: 'Daiktai', en: 'Keepsakes' } },
  { id: 'fear', label: { lt: 'Baimės', en: 'Aversions' } },
];

export const STRENGTH_CATEGORIES: TraitCategoryDef[] = [
  { id: 'social', label: { lt: 'Žmonės', en: 'People' } },
  { id: 'wilderness', label: { lt: 'Giria ir kelias', en: 'Wilds & road' } },
  { id: 'lore', label: { lt: 'Atmintis ir amatas', en: 'Lore & craft' } },
  { id: 'spirit', label: { lt: 'Dvasia', en: 'Spirit' } },
];

export const QUIRK_OPTIONS: StoryTraitOption[] = [
  // Prietarai ir apeigos (5)
  {
    id: 'q-zaltys',
    category: 'ritual',
    title: { lt: 'Žaltys po slenksčiu', en: 'Threshold grass snake' },
    text: {
      lt: 'Kalbasi su žalčiu po slenksčiu ir palieka jam šlakelį pieno',
      en: 'Talks to the grass snake under the threshold and leaves it a drop of milk',
    },
  },
  {
    id: 'q-saulelydis',
    category: 'ritual',
    title: { lt: 'Pasninkas iki sutemų', en: 'Fasting until dusk' },
    text: {
      lt: 'Niekada nevalgo prieš saulėlydį — net sunkiausiame žygyje',
      en: 'Never eats before sunset — even on the hardest march',
    },
  },
  {
    id: 'q-zemyna',
    category: 'ritual',
    title: { lt: 'Dalis Žemynai', en: 'A share for Žemyna' },
    text: {
      lt: 'Prieš valgydamas pirmą kąsnį ar gurkšnį visada nulieja žemei',
      en: 'Always spills the first sip or crumb onto the earth before eating',
    },
  },
  {
    id: 'q-pelenai',
    category: 'ritual',
    title: { lt: 'Židinio pelenai', en: 'Hearth ashes' },
    text: {
      lt: 'Prieš miegą visada išbarsto žiupsnelį pelenų prie savo guolio',
      en: 'Always scatters a pinch of ash beside their bedroll before sleep',
    },
  },
  {
    id: 'q-slenkstis',
    category: 'ritual',
    title: { lt: 'Niekada kaire koja', en: 'Never the left foot' },
    text: {
      lt: 'Niekada neperžengia slenksčio kairiąja koja ir nepaduoda rankos per jį',
      en: 'Never crosses a threshold left foot first or shakes hands across one',
    },
  },

  // Įpročiai ir elgsena (5)
  {
    id: 'q-ginklas',
    category: 'habit',
    title: { lt: 'Šnabžda ginklui', en: 'Whispers to their blade' },
    text: {
      lt: 'Prieš pavojų tyliai kalbasi su savo ginklu ar įrankiu, lyg gyvu',
      en: 'Quietly talks to their weapon or tool before danger, as if it were alive',
    },
  },
  {
    id: 'q-zingsniai',
    category: 'habit',
    title: { lt: 'Žingsnių skaičiuotojas', en: 'Counts every step' },
    text: {
      lt: 'Skaičiuoja žingsnius, laiptus ir akmenis — net įtemptame pokalbyje',
      en: 'Counts footsteps, stairs, and stones — even during a tense talk',
    },
  },
  {
    id: 'q-gintaras',
    category: 'habit',
    title: { lt: 'Gintaro riedėjimas', en: 'Rolling amber' },
    text: {
      lt: 'Mąstydamas visada pirštais suka neapdirbtą gintaro gabalėlį',
      en: 'Always rolls a rough piece of amber between their fingers when thinking',
    },
  },
  {
    id: 'q-niuniuoja',
    category: 'habit',
    title: { lt: 'Tyli daina pavojuje', en: 'Humming in danger' },
    text: {
      lt: 'Sunkiausią akimirką pradeda tyliai niūniuoti seną kaimo dainą',
      en: 'Starts softly humming an old village song in the tensest moments',
    },
  },
  {
    id: 'q-miegas',
    category: 'habit',
    title: { lt: 'Sargybinio miegas', en: 'Guard’s sleep' },
    text: {
      lt: 'Miega tik nugara į sieną ar medį, ranką laikydamas ant rankenos',
      en: 'Sleeps only with their back to a wall or tree, one hand on a hilt',
    },
  },

  // Brangūs daiktai (5)
  {
    id: 'q-kirvukas',
    category: 'keepsake',
    title: { lt: 'Senelio kirvukas', en: 'Grandfather’s axe' },
    text: {
      lt: 'Visur nešiojasi senelio kirvuką ir neleidžia niekam kitam jo liesti',
      en: 'Carries grandfather’s small axe everywhere and lets no one else touch it',
    },
  },
  {
    id: 'q-gile',
    category: 'keepsake',
    title: { lt: 'Švento ąžuolo gilė', en: 'Sacred oak acorn' },
    text: {
      lt: 'Ant kaklo nešiojasi gilę iš sudegintos ar iškirstos šventosios giraitės',
      en: 'Wears an acorn from a burned or felled sacred grove around their neck',
    },
  },
  {
    id: 'q-moneta',
    category: 'keepsake',
    title: { lt: 'Prakąsta moneta', en: 'Bitten coin' },
    text: {
      lt: 'Prieš kiekvieną svarbų sprendimą meta seną, dantimis įspaustą monetą',
      en: 'Flips an old, tooth-marked coin before every big decision',
    },
  },
  {
    id: 'q-tosis',
    category: 'keepsake',
    title: { lt: 'Beržo tošies įraižos', en: 'Birch-bark tallies' },
    text: {
      lt: 'Ant beržo tošies skiaučių raižo ženklus apie kiekvieną sutiktą žmogų',
      en: 'Carves marks onto scraps of birch bark for every person they meet',
    },
  },
  {
    id: 'q-pelynas',
    category: 'keepsake',
    title: { lt: 'Pelyno ryšulėlis', en: 'Sprig of wormwood' },
    text: {
      lt: 'Po drabužiais visada laiko pelyno ir kadagio šakelę nuo piktos akies',
      en: 'Always keeps a sprig of wormwood and juniper under their clothes against the evil eye',
    },
  },

  // Baimės ir jautrumai (5)
  {
    id: 'q-varnos',
    category: 'fear',
    title: { lt: 'Varnų baimė', en: 'Afraid of crows' },
    text: {
      lt: 'Bijo varnų ir kranklių — išgirdęs jų kranksėjimą sustingsta arba spjauna per petį',
      en: 'Is afraid of crows and ravens — freezes or spits over a shoulder when they caw',
    },
  },
  {
    id: 'q-varpai',
    category: 'fear',
    title: { lt: 'Varpų aidas', en: 'Uneasy near bells' },
    text: {
      lt: 'Negali pakęsti bažnyčios varpų skambesio — nuo jų pradeda skaudėti galvą',
      en: 'Cannot stand the ringing of church bells — it gives them a splitting headache',
    },
  },
  {
    id: 'q-vanduo',
    category: 'fear',
    title: { lt: 'Tamsus vanduo', en: 'Dark water' },
    text: {
      lt: 'Vengia žiūrėti į savo atspindį ežere ar šulinyje, kad nepažadintų laumės',
      en: 'Avoids looking at their reflection in lakes or wells, lest a laumė wake',
    },
  },
  {
    id: 'q-vardas',
    category: 'fear',
    title: { lt: 'Vardo paslaptis', en: 'Guarded name' },
    text: {
      lt: 'Svetimiems niekada nesako tikrojo vardo, prisistato tik pravarde',
      en: 'Never tells strangers their true name, introducing themselves only by a nickname',
    },
  },
  {
    id: 'q-druska',
    category: 'fear',
    title: { lt: 'Išberta druska', en: 'Spilled salt' },
    text: {
      lt: 'Pamatęs išbertą druską ar persikryžiavusius peilius tuoj pat sustoja ir sukalba apsauginį žodį',
      en: 'Stops immediately at spilled salt or crossed knives to murmur a protective ward',
    },
  },
];

export const STRENGTH_OPTIONS: StoryTraitOption[] = [
  // Žmonės ir žodis (5)
  {
    id: 's-susitaria',
    category: 'social',
    title: { lt: 'Susitaria su bet kuo', en: 'Strikes a deal with anyone' },
    text: {
      lt: 'Moka susitarti su bet kuo — nuo kaimo seniūno iki Ordino sargybinio',
      en: 'Can strike a deal with anyone — from a village elder to an Order guard',
    },
  },
  {
    id: 's-melas',
    category: 'social',
    title: { lt: 'Mato melą', en: 'Spots a lie' },
    text: {
      lt: 'Iš balso virptelėjimo ir akių iš karto atpažįsta, kai žmogus slepia tiesą',
      en: 'Tells from a tremor in the voice or eyes whenever someone hides the truth',
    },
  },
  {
    id: 's-zverys',
    category: 'social',
    title: { lt: 'Žvėrių ramintojas', en: 'Calms beasts' },
    text: {
      lt: 'Piktas šuo, baidomas žirgas ar sužeistas vilkas šalia jo greitai nurimsta',
      en: 'An angry hound, spooked horse, or wounded wolf calms quickly around them',
    },
  },
  {
    id: 's-taikdarys',
    category: 'social',
    title: { lt: 'Taikdarys', en: 'Peacemaker' },
    text: {
      lt: 'Moka numalšinti įsiplieskusį ginčą karčemoje ar taryboje dar neišsitraukus ginklų',
      en: 'Knows how to cool a heated quarrel in a tavern or council before steel is drawn',
    },
  },
  {
    id: 's-paprasti-zmones',
    category: 'social',
    title: { lt: 'Paprastų žmonių pasitikėjimas', en: 'Trusted by common folk' },
    text: {
      lt: 'Vaikai, elgetos ir senoliai jam greitai atsiveria ir pasakoja krašto naujienas',
      en: 'Children, beggars, and elders open up quickly and share local news',
    },
  },

  // Giria ir kelias (5)
  {
    id: 's-giria',
    category: 'wilderness',
    title: { lt: 'Niekada nepaklysta girioje', en: 'Never lost in the forest' },
    text: {
      lt: 'Niekada nepaklysta girioje — net rūke ar naktį randa kelią pagal samanas ir vėją',
      en: 'Never gets lost in the forest — finds the way by moss and wind even in fog or dark',
    },
  },
  {
    id: 's-kulgrinda',
    category: 'wilderness',
    title: { lt: 'Pelkių akis', en: 'Eye for bogs' },
    text: {
      lt: 'Iš žolės spalvos ir burbulų atskiria tvirtą gruntą nuo akivaro ar paslėptos kūlgrindos',
      en: 'Reads firm ground from bog holes and hidden stone causeways by grass and bubbles',
    },
  },
  {
    id: 's-orai',
    category: 'wilderness',
    title: { lt: 'Orai iš dangaus', en: 'Reads the weather' },
    text: {
      lt: 'Prieš pusdienį pajunta artėjančią audrą, šalną ar rūką pagal vėją ir paukščius',
      en: 'Senses an approaching storm, frost, or fog half a day early from wind and birds',
    },
  },
  {
    id: 's-pedsekys',
    category: 'wilderness',
    title: { lt: 'Pėdsekio žvilgsnis', en: 'Tracker’s eye' },
    text: {
      lt: 'Iš nulaužtos šakelės ir pėdsako pasako, kiek žmonių praėjo ir ką jie nešėsi',
      en: 'Tells from a snapped twig and footprint how many passed and what they carried',
    },
  },
  {
    id: 's-istverme',
    category: 'wilderness',
    title: { lt: 'Geležinė ištvermė', en: 'Iron endurance' },
    text: {
      lt: 'Gali žygiuoti visą parą be poilsio, šaltyje ar lietuje, nė karto nesiskųsdamas',
      en: 'Can march day and night through cold or rain without a single complaint',
    },
  },

  // Atmintis ir amatas (5)
  {
    id: 's-dainos',
    category: 'lore',
    title: { lt: 'Prisimena kiekvieną dainą', en: 'Remembers every song' },
    text: {
      lt: 'Prisimena kiekvieną girdėtą dainą, padavimą ir giminės sąrašą žodis į žodį',
      en: 'Remembers every song, legend, and lineage ever heard word for word',
    },
  },
  {
    id: 's-rankos',
    category: 'lore',
    title: { lt: 'Auksinės rankos', en: 'Skilled hands' },
    text: {
      lt: 'Sugeba pataisyti sulūžusį ratą, užlopyti šarvus ar suręsti pastogę iš to, ką randa',
      en: 'Can mend a broken wheel, patch armor, or build shelter from whatever is at hand',
    },
  },
  {
    id: 's-zoles',
    category: 'lore',
    title: { lt: 'Žolelių pažinimas', en: 'Knows herbs & remedies' },
    text: {
      lt: 'Pažįsta girios žoles — žino, kuo sustabdyti kraują, numušti karštį ir atpažinti nuodus',
      en: 'Knows forest herbs — how to stanch blood, break a fever, and spot poison',
    },
  },
  {
    id: 's-pirklio-akis',
    category: 'lore',
    title: { lt: 'Pirklio akis', en: 'Merchant’s eye' },
    text: {
      lt: 'Iš vieno žvilgsnio pasako tikrąją gintaro, geležies, žirgo ar monetos vertę',
      en: 'Judges the true worth of amber, iron, a horse, or a coin at a single glance',
    },
  },
  {
    id: 's-veidai',
    category: 'lore',
    title: { lt: 'Nepamiršta veidų', en: 'Never forgets a face' },
    text: {
      lt: 'Kartą pamatytą veidą, herbą ar balsą atpažįsta net po daugelio metų',
      en: 'Recognizes any face, crest, or voice years after seeing it once',
    },
  },

  // Dvasia ir drąsa (5)
  {
    id: 's-mirusieji',
    category: 'spirit',
    title: { lt: 'Nebijo mirusiųjų', en: 'Unafraid of the dead' },
    text: {
      lt: 'Nebijo mirusiųjų, vėlių nei kapinynų — ramiai stovi ten, kur kiti bėga',
      en: 'Isn’t afraid of the dead, spirits, or burial mounds — stands steady where others flee',
    },
  },
  {
    id: 's-saltas-protas',
    category: 'spirit',
    title: { lt: 'Šaltas protas pavojuje', en: 'Cool head in crisis' },
    text: {
      lt: 'Kai aplink kyla panika, gaisras ar pasala, galvoja aiškiai ir greitai',
      en: 'Thinks clearly and swiftly when panic, fire, or an ambush erupts around them',
    },
  },
  {
    id: 's-zodis',
    category: 'spirit',
    title: { lt: 'Nepajudinamas žodis', en: 'Unbreakable word' },
    text: {
      lt: 'Jei davė pažadą ar priesaiką, jos nesulaužys joks grasinimas nei auksas',
      en: 'Once a promise or oath is given, neither threat nor gold can break it',
    },
  },
  {
    id: 's-klausa',
    category: 'spirit',
    title: { lt: 'Budri nakties klausa', en: 'Sharp night hearing' },
    text: {
      lt: 'Pirmasis išgirsta tylų žingsnį tamsoje, šnabždesį už sienos ar tolimą kanopų bildesį',
      en: 'First to hear a quiet step in the dark, a whisper behind a wall, or distant hooves',
    },
  },
  {
    id: 's-dvasia',
    category: 'spirit',
    title: { lt: 'Uždega kitus', en: 'Lifts others’ spirits' },
    text: {
      lt: 'Net juodžiausią naktį randa žodį ar juoką, kuris grąžina bendražygiams drąsą',
      en: 'Even on the darkest night finds a word or jest that restores companions’ courage',
    },
  },
];

export interface ParsedStoryTrait {
  kind: 'preset' | 'custom';
  option?: StoryTraitOption;
  raw: string;
}

const norm = (s: string) => s.trim().toLowerCase().replace(/\s+/g, ' ');

/** Options and categories for hook index 5 (quirks) or 6 (strengths); undefined for hooks 0–4. */
export function traitConfigForHook(hookIndex: number): {
  kind: TraitKind;
  options: StoryTraitOption[];
  categories: TraitCategoryDef[];
} | undefined {
  if (hookIndex === QUIRK_HOOK_INDEX) {
    return { kind: 'quirk', options: QUIRK_OPTIONS, categories: QUIRK_CATEGORIES };
  }
  if (hookIndex === STRENGTH_HOOK_INDEX) {
    return { kind: 'strength', options: STRENGTH_OPTIONS, categories: STRENGTH_CATEGORIES };
  }
  return undefined;
}

/**
 * Parse a `; `- or newline-separated hook string into preset matches + custom entries.
 * Matches both Lithuanian and English preset texts so switching the UI language keeps selections intact.
 */
export function parseStoryTraits(hookText: string | undefined, options: StoryTraitOption[]): ParsedStoryTrait[] {
  if (!hookText || !hookText.trim()) return [];
  const parts = hookText
    .split(/\s*;\s*|\r?\n+/)
    .map((s) => s.trim())
    .filter(Boolean);

  return parts.map((raw) => {
    const key = norm(raw);
    const match = options.find((o) => norm(o.text.lt) === key || norm(o.text.en) === key);
    return match ? { kind: 'preset', option: match, raw } : { kind: 'custom', raw };
  });
}

/** Serialize parsed traits back to a clean `; `-separated hook string in the chosen language. */
export function serializeStoryTraits(entries: ParsedStoryTrait[], lang: Lang = getLang()): string {
  return entries
    .map((e) => (e.kind === 'preset' && e.option ? tl(e.option.text, lang) : e.raw.trim()))
    .filter(Boolean)
    .join('; ');
}

/** Display a hook string with any matched preset traits localized to the active language. */
export function localizeTraitHook(hookIndex: number, hookText: string | undefined, lang: Lang = getLang()): string {
  const cfg = traitConfigForHook(hookIndex);
  if (!cfg || !hookText?.trim()) return hookText ?? '';
  return serializeStoryTraits(parseStoryTraits(hookText, cfg.options), lang);
}

/** Pick `count` distinct random options, preferring a different pair than `excludeIds` when possible. */
export function pickRandomTraits(options: StoryTraitOption[], count = TRAIT_LIMIT, excludeIds: string[] = []): StoryTraitOption[] {
  const fresh = options.filter((o) => !excludeIds.includes(o.id));
  const pool = fresh.length >= count ? [...fresh] : [...options];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, count);
}
