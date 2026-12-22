import type { Deity } from './types';
import synced from './baltic-gods.json';
import { localizeDeep } from './localize';

const EXTRA: Deity[] = [
  {
    slug: 'krikscioniu-dievas',
    name: 'Krikščionių Dievas',
    role: 'Christian',
    major: true,
    epithet: { lt: 'Katalikybė / Stačiatikybė', en: 'Catholic / Orthodox faith' },
    summary: {
      lt: 'Ordino kapelionų, Vilniaus katedros ir rusėnų cerkvių tikėjimas — po 1387 m. krikšto vis stipresnis LDK.',
      en: 'The faith of the Order’s chaplains, Vilnius cathedral and Ruthenian churches — ever stronger after 1387.',
    },
    altNames: 'Viešpats, Kristus',
    keywords: ['kryžius', 'bažnyčia', 'krikštas'],
    accent: '#8a7a4a',
    motif: 'sun',
  },
  {
    slug: 'netikintis',
    name: 'Netikintis / Abejojantis',
    role: 'None',
    major: true,
    epithet: { lt: 'Be dievų arba tarp jų', en: 'Unbeliever or doubter' },
    summary: {
      lt: '„Kodėl Perkūnas neapgynė Šventaragio?“ — veikėjas, kuris abejoja ar netiki niekuo.',
      en: 'A character who doubts the gods, or believes in none of them.',
    },
    altNames: '',
    keywords: ['abejonė'],
    accent: '#6b5d4f',
    motif: 'fate',
  },
];

export const DEITY_COUNTS = synced.counts as Record<string, number>;
/**
 * Lithuanian proofreading applied on top of the synced baltic-gods data (kept here so a re-sync
 * does not undo it): [slug, field, wrong text, right text].
 */
const LT_FIXES: [string, 'name' | 'summary' | 'epithet', string, string][] = [
  ['aitvaras', 'summary', 'naminis dvasinis būtis', 'naminė dvasinė būtybė'],
  ['aitvaras', 'summary', 'vogiant iš kaimynų', 'vogdamas iš kaimynų'],
  ['austeja', 'summary', 'Bičių deivė spiečiaus ir austų korių', 'Bičių spiečiaus ir austų korių deivė'],
  ['ausrine', 'summary', 'vyriškas Dieva sūnus', 'vyriškas Dievo sūnus'],
  ['bangu-mate', 'summary', 'Bangų motina yra latvių bangų motinos dvasia', 'Latvių bangų dvasia'],
  ['bubilas', 'summary', 'rūpinantis avilio stiprumu', 'besirūpinantis avilio stiprumu'],
  ['dalia', 'summary', 'Šalia Laimos platesnio gyvenimo kelio', 'Greta Laimos skirto gyvenimo kelio'],
  ['dausos', 'epithet', 'Šviesioji anapasaulis', 'Šviesusis anapasaulis'],
  ['duobkasis', 'summary', 'Žemynai ir Kapu māte globai', 'Žemynos ir Kapų motinos globai'],
  ['indraja', 'summary', 'šis tėlas', 'šis įvaizdis'],
  ['jumis', 'summary', 'kaip dvigalvė stiebas', 'kaip dvigalvis stiebas'],
  ['kurbads', 'epithet', 'Kumelės gimdytas herojaus ir monstrų nugalėtojas', 'Kumelės pagimdytas didvyris ir pabaisų nugalėtojas'],
  ['lacplesis', 'summary', 'Žmogaus ir meškos sūnus, jo antgamtinė jėga buvo ausyse', 'Žmogaus ir lokės sūnus; jo antgamtinė jėga glūdėjo ausyse'],
  ['lietus-mate', 'summary', 'Lietaus motina yra latvių lietaus motinos dvasia', 'Latvių lietaus dvasia'],
  ['mara', 'summary', 'palieka Dievs dangų', 'palieka Dievo dangų'],
  ['mara', 'epithet', 'Didžioji Motina materialaus pasaulio', 'Materialaus pasaulio Didžioji Motina'],
  ['maro-deive', 'epithet', 'Maro deivė — maro deivė', 'Maro ir ligų nešėja'],
  ['medine', 'name', 'Medinė', 'Medeina'],
  ['neringa', 'summary', 'apklodama prijuostę smėlio', 'pripylusi prijuostę smėlio'],
  ['patrimpas', 'epithet', 'Juokiasi jaunuolis', 'Besijuokiantis jaunuolis'],
  ['sovijus', 'summary', 'įkurdami baltų kremavimo papročius', 'įtvirtindami baltų deginimo papročius'],
  ['ugniazaltis', 'epithet', 'šventosios žarijų sargybinis', 'šventųjų žarijų sargybinis'],
  ['upes-mate', 'summary', 'Upių motina yra latvių upių motinos dvasia', 'Latvių upių dvasia'],
  ['vejopatis', 'summary', 'pirmą kartą Matas Pretorijus (~1690) aprašė iš dviveidės sparnuotos stovylos', 'pirmą kartą Mato Pretorijaus (~1690) aprašytas pagal dviveidę sparnuotą stovylą'],
  ['zaltys', 'summary', 'šventoji žalčio gyvatė', 'šventasis žaltys'],
  ['zvaigznes-mate', 'summary', 'Žvaigždžių motina yra latvių žvaigždžių motinos dvasia', 'Latvių žvaigždžių dvasia'],
];
const entries = structuredClone(synced.entries) as Deity[];
for (const [slug, field, from, to] of LT_FIXES) {
  const d = entries.find((e) => e.slug === slug);
  if (!d) continue;
  if (field === 'name') d.name = d.name.replace(from, to);
  else d[field] = { ...d[field], lt: d[field].lt.replace(from, to) };
}

export const DEITIES: Deity[] = [...entries, ...localizeDeep(EXTRA)];
export const DEITY_BY_SLUG: Record<string, Deity> = Object.fromEntries(DEITIES.map((d) => [d.slug, d]));

export const ROLE_LABELS: Record<Deity['role'], { lt: string; en: string; hint: { lt: string; en: string } }> = {
  God: { lt: 'Dievybė', en: 'Deity', hint: { lt: 'Garbinama dievybė — vaidiloms, paladinams, žyniams ir kasdieniam tikėjimui.', en: 'A worshipped god — for clerics, paladins, druids and everyday faith.' } },
  Creature: { lt: 'Būtybė', en: 'Spirit / Creature', hint: { lt: 'Mitinė būtybė — raganių sandėriams, kerėtojų kilmei ar namų dvasių pagarbai.', en: 'A mythic being — for warlock pacts, sorcerous origins or honouring household spirits.' } },
  Person: { lt: 'Asmuo', en: 'Legendary figure', hint: { lt: 'Legendinis ar istorinis asmuo — įkvėpimui, priesaikoms ar protėvių pagarbai.', en: 'A legendary or historical figure — for inspiration, oaths or ancestor veneration.' } },
  Christian: { lt: 'Krikščionybė', en: 'Christianity', hint: { lt: 'Katalikų ar stačiatikių tikėjimas.', en: 'Catholic or Orthodox faith.' } },
  None: { lt: 'Netikintis', en: 'Unbeliever', hint: { lt: 'Abejonė ar netikėjimas.', en: 'Doubt or unbelief.' } },
};
