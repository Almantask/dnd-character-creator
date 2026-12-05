/**
 * Žemaitija 1398 campaign layer. Canonical strings (hooks, anketa template, mappings,
 * timeline, currency, shop aliases) come from `zemaiciai-1398.generated.json`, produced by
 * `npm run sync` from ../dnd-zemaiciai-2. Everything authored here is creator-specific.
 */
import generated from './zemaiciai-1398.generated.json';
import { localizeDeep } from './localize';
import type { Alignment } from './types';

/** Displayed campaign text follows the active language (shop aliases stay Lithuanian: they are 1398 names). */
/** English asides in the synced LT text ("Kilmė (background)") — dropped so LT stays Lithuanian-only. */
const LT_ASIDES = / \((background|quirks)\)/g;
(function stripAsides(o: unknown) {
  if (!o || typeof o !== 'object') return;
  const rec = o as Record<string, unknown>;
  for (const k of Object.keys(rec)) {
    const v = rec[k];
    if (typeof v === 'string') { const clean = v.replace(LT_ASIDES, ''); if (clean !== v) rec[k] = clean; }
    else stripAsides(v);
  }
})(generated);

export const CAMPAIGN = localizeDeep(generated);

export const SECRET_WARNING = 'Veikėjo paslapčių čia nerašykite – jas papasakokite man atskirai.';

export const HOMELANDS: { group: string; items: string[] }[] = [
  {
    group: 'Žemaitija',
    items: ['Medininkai', 'Karšuva', 'Raseiniai', 'Kražiai', 'Ariogala', 'Palanga', 'Viduklė'],
  },
  {
    group: 'Kaimyninės žemės',
    items: [
      'Aukštaitija / Vilnius / Trakai',
      'Vokiečių Ordino Prūsija / Karaliaučius / Klaipėda',
      'Livonija / Kuršas',
      'Lenkija',
      'Rusėnų žemės / Smolenskas',
      'Aukso Orda / Totoriai',
      'Hanzos miestai / Gotlandas',
    ],
  },
];

export const SETTING_BRIEF =
  '1398 m. ruduo. Spalio 12 d. Salyno sutartimi Vytautas atidavė Žemaitiją iki Nevėžio Vokiečių ordinui — žemaičiams niekas nepranešė. Nemunu plaukia Ordino laivai su kalkėmis ir kirtėjais, prie Dubysos kyla Dubysenburgas ir Friedeburgas, bajorų vaikai imami įkaitais, o kapelionai kerta šventąsias giraites. Po 1387 m. Vilniaus krikšto sakoma, kad visos šventos baltų dvasios perbėgo į Žemaitiją — paskutinę pagonišką Europos žemę.';

export const NATIVE_LANGUAGE = { lt: 'Žemaičių / Lietuvių', en: 'Samogitian / Lithuanian' };

export interface LanguageOption {
  id: string;
  name: string;
  /** English name; the LT/EN toggle shows one or the other. */
  en: string;
  note?: string;
  fantasy?: boolean;
}

const CAMPAIGN_LANGUAGE_EN: Record<string, string> = {
  'Vokiečių': 'German', 'Lotynų': 'Latin', 'Rusėnų': 'Ruthenian', 'Lenkų': 'Polish', 'Prūsų': 'Old Prussian',
};

export const LANGUAGE_POOL: LanguageOption[] = localizeDeep([
  ...CAMPAIGN.languages.map((l: { name: string; note?: string }) => ({ id: l.name.toLowerCase(), name: l.name, en: CAMPAIGN_LANGUAGE_EN[l.name] ?? l.name, note: l.note })),
  { id: 'kursiu', name: 'Kuršių / Latgalių', en: 'Curonian / Latgalian' },
  { id: 'totoriu', name: 'Totorių', en: 'Tatar', note: 'Tochtamyšo raiteliai, Trakų totoriai' },
  { id: 'karaimu', name: 'Karaimų', en: 'Karaim', note: 'Trakuose apgyvendinti 1397 m.' },
  { id: 'graiku', name: 'Graikų', en: 'Greek', note: 'Bizantijos piligrimai ir pirkliai' },
  { id: 'gnomish', name: 'Gnomų', en: 'Gnomish', fantasy: true },
  { id: 'dwarvish', name: 'Nykštukų', en: 'Dwarvish', fantasy: true },
  { id: 'elvish', name: 'Laumių', en: 'Elvish', fantasy: true },
  { id: 'giant', name: 'Milžinų', en: 'Giant', fantasy: true },
  { id: 'halfling', name: 'Barzdukų', en: 'Halfling', fantasy: true },
  { id: 'orc', name: 'Vilkatų', en: 'Orc', fantasy: true },
  { id: 'sylvan', name: 'Girių', en: 'Sylvan', fantasy: true },
  { id: 'infernal', name: 'Pragaro', en: 'Infernal', fantasy: true },
  { id: 'celestial', name: 'Dangaus', en: 'Celestial', fantasy: true },
  { id: 'draconic', name: 'Slibinų', en: 'Draconic', fantasy: true },
  { id: 'primordial', name: 'Pirmapradė', en: 'Primordial', fantasy: true },
  { id: 'abyssal', name: 'Bedugnės', en: 'Abyssal', fantasy: true },
  { id: 'deepSpeech', name: 'Gelmių', en: 'Deep Speech', fantasy: true },
  { id: 'undercommon', name: 'Požemių', en: 'Undercommon', fantasy: true },
]);

/** Class secret tongues, re-flavoured for 1398. */
export const SECRET_LANGUAGES: Record<string, { lt: string; en: string }> = {
  druid: { lt: 'Žynių ženklai', en: 'Druidic' },
  rogue: { lt: 'Kontrabandininkų šnekta', en: "Thieves' Cant" },
};

const SECRET_BY_LANG_ID: Record<string, { lt: string; en: string }> = { druidic: SECRET_LANGUAGES.druid, thievesCant: SECRET_LANGUAGES.rogue };

/** Language name by id in the requested language (secret tongues included). */
export function languageName(id: string, lang: 'lt' | 'en'): string {
  const secret = SECRET_BY_LANG_ID[id];
  if (secret) return secret[lang];
  const l = LANGUAGE_POOL.find((x) => x.id === id);
  return l ? (lang === 'en' ? l.en : l.name) : id;
}

/** Map 5e race names in the campaign table to our race ids. */
export const RACE_LORE_KEYS: Record<string, string[]> = {
  'Žmogus': ['human'],
  'Goliath / Firbolg': ['goliath', 'firbolg'],
  'Elf / Half-elf': ['elf', 'halfElf'],
  'Halfling / Gnome': ['halfling', 'gnome'],
  Dwarf: ['dwarf'],
  Tiefling: ['tiefling'],
  'Half-orc': ['halfOrc'],
};

export const CURRENCY = {
  cp: { lt: 'Denaras', plural: 'Denarai', short: 'den.', en: 'CP' },
  sp: { lt: 'Grašis', plural: 'Grašiai', short: 'gr.', en: 'SP' },
  gp: { lt: 'Auksinas', plural: 'Auksinai', short: 'auks.', en: 'GP' },
} as const;

/** Key years for the age helper. */
export const AGE_MILESTONES = localizeDeep([
  { year: 1382, label: 'Kęstučio mirtis Krėvoje' },
  { year: 1387, label: 'Aukštaitijos ir Vilniaus krikštas' },
  { year: 1389, label: 'Medininkų pergalė' },
  { year: 1392, label: 'Astravos sutartis' },
  { year: 1398, label: 'Salyno sutartis' },
]);

export interface QuizScenario {
  id: string;
  title: { lt: string; en: string };
  text: { lt: string; en: string };
  choices: { text: { lt: string; en: string }; law: number; good: number }[];
}

export const ALIGNMENT_QUIZ: QuizScenario[] = [
  {
    id: 'kirtejai',
    title: { lt: 'Ordino kirtėjai prie šventosios giraitės', en: 'Order woodcutters at the sacred grove' },
    text: {
      lt: 'Auštant prie kaimo giraitės sustoja Ordino kirtėjai su kapelionu. Jie turi Vytauto antspauduotą raštą. Senasis žynys prašo tavęs padėti.',
      en: 'At dawn, the Order’s woodcutters and their chaplain stop at the village grove. They carry a writ sealed by Vytautas. The old priest asks for your help.',
    },
    choices: [
      { text: { lt: 'Stoju tarp kirvio ir ąžuolo — giraitė šventa, ir aš ją ginsiu, kad ir kas parašyta rašte.', en: 'I stand between the axe and the oak — the grove is sacred and I will defend it, whatever the writ says.' }, law: -1, good: 1 },
      { text: { lt: 'Derėsiuosi su kapelionu: raštas yra raštas, bet gal jie sutiks kirsti kitur.', en: 'I bargain with the chaplain: a writ is a writ, but perhaps they will agree to cut elsewhere.' }, law: 1, good: 0 },
      { text: { lt: 'Pasiūlysiu kirtėjams parodyti kelią — už sidabrą. Ąžuolų girioje dar daug.', en: 'I offer to show the woodcutters the way — for silver. There are plenty more oaks in the forest.' }, law: 0, good: -1 },
    ],
  },
  {
    id: 'pasiuntinys',
    title: { lt: 'Salyno sutarties slaptas pasiuntinys', en: 'The secret envoy of the Treaty of Salynas' },
    text: {
      lt: 'Užeigoje pastebi Vytauto pasiuntinį, nešantį Ordinui laišką apie žemaičių pilis. Jis girtas ir vienas.',
      en: 'At an inn you spot Vytautas’s envoy carrying a letter to the Order about the Samogitian castles. He is drunk and alone.',
    },
    choices: [
      { text: { lt: 'Pavogsiu laišką ir nunešiu jį krašto tarybai — tegul visi žino tiesą.', en: 'I steal the letter and take it to the land council — let everyone know the truth.' }, law: -1, good: 1 },
      { text: { lt: 'Nesikišiu: jis — kunigaikščio žmogus, o kunigaikščio valia yra įstatymas.', en: 'I stay out of it: he is the duke’s man, and the duke’s will is law.' }, law: 1, good: 0 },
      { text: { lt: 'Parduosiu žinią tam, kas daugiau sumokės — Ordinui ar bajorams.', en: 'I sell the news to whoever pays more — the Order or the nobles.' }, law: -1, good: -1 },
    ],
  },
  {
    id: 'ikaitai',
    title: { lt: 'Bajorų vaikai įkaitais', en: 'Noble children as hostages' },
    text: {
      lt: 'Ordino vežimas veža bajorų vaikus įkaitais į Prūsijos pilis. Sargybinių tik trys, bet sutartis sako, kad vaikai garantuoja taiką.',
      en: 'An Order wagon carries noble children as hostages to the castles of Prussia. There are only three guards, but the treaty says the children guarantee the peace.',
    },
    choices: [
      { text: { lt: 'Išlaisvinsiu vaikus — jokia sutartis neverta vaikų ašarų.', en: 'I free the children — no treaty is worth a child’s tears.' }, law: -1, good: 1 },
      { text: { lt: 'Lydėsiu vežimą ir prižiūrėsiu, kad su vaikais elgtųsi garbingai, kaip sutarta.', en: 'I escort the wagon and make sure the children are treated honourably, as agreed.' }, law: 1, good: 1 },
      { text: { lt: 'Tai ne mano reikalas — tegul bajorai patys gina savo vaikus.', en: 'Not my business — let the nobles protect their own children.' }, law: 0, good: -1 },
    ],
  },
  {
    id: 'gintaras',
    title: { lt: 'Gintaro kontrabanda per Nemuną', en: 'Amber smuggling across the Nemunas' },
    text: {
      lt: 'Senas draugas plukdo gintarą pro Ordino muitinę Nemune. Jam reikia, kad tą naktį nukreiptum sargybą.',
      en: 'An old friend is floating amber past the Order’s toll post on the Nemunas. He needs you to distract the guards that night.',
    },
    choices: [
      { text: { lt: 'Padėsiu — Ordino muitas yra vagystė, o draugas yra draugas.', en: 'I help — the Order’s toll is theft, and a friend is a friend.' }, law: -1, good: 0 },
      { text: { lt: 'Atsisakysiu ir įspėsiu draugą — taisyklės saugo visus, net jei jos nepatinka.', en: 'I refuse and warn my friend — rules protect everyone, even when we dislike them.' }, law: 1, good: 0 },
      { text: { lt: 'Padėsiu, bet pasiimsiu trečdalį gintaro — ir pranešiu apie kitą kontrabandininką.', en: 'I help, but take a third of the amber — and inform on another smuggler.' }, law: 0, good: -1 },
    ],
  },
];

export function alignmentFromScores(law: number, good: number): Alignment {
  const l = law >= 2 ? 'L' : law <= -2 ? 'C' : 'N';
  const g = good >= 2 ? 'G' : good <= -2 ? 'E' : 'N';
  if (l === 'N' && g === 'N') return 'N';
  return `${l}${g}` as Alignment;
}

export const NAME_CULTURES: { id: string; label: string; en: string; male: string[]; female: string[] }[] = [
  {
    id: 'zemaiciu',
    label: 'Žemaičių / Lietuvių',
    en: 'Samogitian / Lithuanian',
    male: ['Vykintas', 'Rakutis', 'Kęsgaila', 'Skirgaila', 'Daumantas', 'Butautas', 'Vaidotas', 'Mingaila', 'Gedgaudas', 'Survila', 'Tautvilas', 'Žadvydas', 'Visvilas', 'Eitvydas', 'Kintautas', 'Sudimantas', 'Vilikaila', 'Girdenis'],
    female: ['Birutė', 'Danutė', 'Aldona', 'Ona', 'Rimgailė', 'Žadvilė', 'Gailė', 'Vaidilutė', 'Jūratė', 'Mingailė', 'Daumantė', 'Kotryna', 'Eigilė', 'Skaistė', 'Vilmantė', 'Ramunė'],
  },
  {
    id: 'prusu',
    label: 'Prūsų',
    en: 'Old Prussian',
    male: ['Herkus', 'Glapas', 'Diwanus', 'Nalubas', 'Auktumas', 'Skurdas', 'Sabinas', 'Pomenas'],
    female: ['Rasa', 'Kerdė', 'Jundė', 'Tulė', 'Siga', 'Mila'],
  },
  {
    id: 'rusenu',
    label: 'Rusėnų',
    en: 'Ruthenian',
    male: ['Andrejus', 'Fiodoras', 'Ivanas', 'Jurijus', 'Michailas', 'Semionas', 'Dmitrijus', 'Vasilijus'],
    female: ['Julijona', 'Marija', 'Olga', 'Anastasija', 'Fedora', 'Jevdokija'],
  },
  {
    id: 'vokieciu',
    label: 'Vokiečių / Ordino',
    en: 'German / Order',
    male: ['Konradas', 'Ulrichas', 'Heinrichas', 'Wernheris', 'Dietrichas', 'Ottonas', 'Gotfridas', 'Kunas'],
    female: ['Gertrūda', 'Adelheida', 'Mechtilda', 'Elžbieta', 'Kunigunda', 'Hedvyga'],
  },
  {
    id: 'lenku',
    label: 'Lenkų',
    en: 'Polish',
    male: ['Zbignevas', 'Jaroslavas', 'Mikolajus', 'Spytekas', 'Dobeslavas', 'Kazimieras', 'Ščepanas'],
    female: ['Jadvyga', 'Dobroslava', 'Ščepana', 'Elžbieta', 'Ana', 'Malgožata'],
  },
  {
    id: 'totoriu',
    label: 'Totorių',
    en: 'Tatar',
    male: ['Tochtamyšas', 'Džalaladinas', 'Kerimas', 'Bekas', 'Mustafa', 'Aslanas', 'Timuras'],
    female: ['Ajša', 'Džanika', 'Fatima', 'Gulnara', 'Ziba', 'Sauda'],
  },
];
