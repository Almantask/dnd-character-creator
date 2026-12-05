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
export const DEITIES: Deity[] = [...(synced.entries as Deity[]), ...localizeDeep(EXTRA)];
export const DEITY_BY_SLUG: Record<string, Deity> = Object.fromEntries(DEITIES.map((d) => [d.slug, d]));

export const ROLE_LABELS: Record<Deity['role'], { lt: string; en: string; hint: { lt: string; en: string } }> = {
  God: { lt: 'Dievas', en: 'Deity', hint: { lt: 'Garbinamas dievas — vaidiloms, paladinams, žyniams ir kasdieniam tikėjimui.', en: 'A worshipped god — for clerics, paladins, druids and everyday faith.' } },
  Creature: { lt: 'Būtybė', en: 'Spirit / Creature', hint: { lt: 'Mitinė būtybė — raganių sandėriams, kerėtojų kilmei ar namų dvasių pagarbai.', en: 'A mythic being — for warlock pacts, sorcerous origins or honouring household spirits.' } },
  Person: { lt: 'Asmuo', en: 'Legendary figure', hint: { lt: 'Legendinis ar istorinis asmuo — įkvėpimui, priesaikoms ar protėvių pagarbai.', en: 'A legendary or historical figure — for inspiration, oaths or ancestor veneration.' } },
  Christian: { lt: 'Krikščionybė', en: 'Christianity', hint: { lt: 'Katalikų ar stačiatikių tikėjimas.', en: 'Catholic or Orthodox faith.' } },
  None: { lt: 'Netikintis', en: 'Unbeliever', hint: { lt: 'Abejonė ar netikėjimas.', en: 'Doubt or unbelief.' } },
};
