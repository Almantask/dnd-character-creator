import type { Ability, ChoiceEffect, Feat, FeatPrereq } from '../types';
import { localizeDeep } from '../localize';
import { FIGHTING_STYLES } from '../classes/helpers';

const plus = (id: string, from: Ability[], grantsSave = false): ChoiceEffect => ({ type: 'statChoice', id, count: 1, value: 1, from, grantsSave });
const ft = (id: string, lt: string, en: string, summary: string, effects: ChoiceEffect[] = [], prereq?: FeatPrereq, source: Feat['source'] = 'PHB'): Feat => ({
  id, name: { lt, en }, source, summary, effects, prereq, halfFeat: effects.some((e) => e.type === 'statChoice' || e.type === 'statBonus'),
});

const ALL: Ability[] = ['str', 'dex', 'con', 'int', 'wis', 'cha'];

export const FEATS: Feat[] = [
  ft('actor', 'Aktorius', 'Actor', '+1 CHA; pranašumas apsimetant kitu; gali mėgdžioti balsus.', [{ type: 'statBonus', ability: 'cha', value: 1 }]),
  ft('alert', 'Budrus', 'Alert', '+5 iniciatyvai; negali būti užkluptas; paslėpti priešai negauna pranašumo.', [{ type: 'initiativeBonus', value: 5 }]),
  ft('athlete', 'Atletas', 'Athlete', '+1 JĖG arba VIK; greitai pakyla ir laipioja; įsibėgėjus šoka toliau.', [plus('athlete', ['str', 'dex'])]),
  ft('charger', 'Puolėjas', 'Charger', 'Po Dash papildomu veiksmu ataka (+5 žala) arba nustūmimas.'),
  ft('crossbowExpert', 'Arbaleto žinovas', 'Crossbow Expert', 'Ignoruoja Loading; šaudo iš arti be nepalankumo; papildomu veiksmu šauna iš rankinio arbaleto.'),
  ft('defensiveDuelist', 'Gynybinis dvikovininkas', 'Defensive Duelist', 'Reakcija: +ĮP prie ŠK, kai laikai vikrų ginklą.', [], { ability: { abilities: ['dex'], min: 13 } }),
  ft('dualWielder', 'Dviejų ginklų meistras', 'Dual Wielder', '+1 ŠK kovojant dviem ginklais; galima naudoti ir nelengvus ginklus.'),
  ft('dungeonDelver', 'Požemių tyrinėtojas', 'Dungeon Delver', 'Pranašumas aptikti slaptas duris ir spąstus; atsparumas spąstų žalai.'),
  ft('durable', 'Ištvermingas', 'Durable', '+1 IŠT; gyvybės kauliukas visada atkuria bent 2 × IŠT modifikatorius.', [{ type: 'statBonus', ability: 'con', value: 1 }]),
  ft('elementalAdept', 'Stichijų adeptas', 'Elemental Adept', 'Pasirinktos stichijos burtai nepaiso atsparumo; žalos kauliukuose išmesti 1 laikomi 2.', [], { spellcasting: true }),
  ft('grappler', 'Imtynininkas', 'Grappler', 'Pranašumas atakuojant sugriebtą priešą; gali jį sukaustyti.', [], { ability: { abilities: ['str'], min: 13 } }),
  ft('greatWeaponMaster', 'Dvirankio ginklo meistras', 'Great Weapon Master', '−5 atakai / +10 žalai su sunkiaisiais ginklais; po kritinio smūgio — papildomo veiksmo ataka.'),
  ft('healer', 'Gydytojas', 'Healer', 'Gydytojo krepšiu atkuria 1d6 + 4 + lygis gyvybių.'),
  ft('heavilyArmored', 'Sunkiai šarvuotas', 'Heavily Armored', '+1 JĖG; sunkieji šarvai.', [{ type: 'statBonus', ability: 'str', value: 1 }, { type: 'proficiencyGrant', kind: 'armor', ids: ['heavy'] }], { armor: 'medium' }),
  ft('heavyArmorMaster', 'Sunkiųjų šarvų meistras', 'Heavy Armor Master', '+1 JĖG; vilkint sunkiuosius šarvus, nemagiška fizinė žala sumažinama 3.', [{ type: 'statBonus', ability: 'str', value: 1 }], { armor: 'heavy' }),
  ft('inspiringLeader', 'Įkvepiantis vadas', 'Inspiring Leader', '10 min. kalba: 6 sąjungininkams laikinos gyvybės = lygis + CHA.', [], { ability: { abilities: ['cha'], min: 13 } }),
  ft('keenMind', 'Aštrus protas', 'Keen Mind', '+1 INT; visada žino, kur šiaurė ir kiek valandų, ir prisimena viską, kas nutiko per mėnesį.', [{ type: 'statBonus', ability: 'int', value: 1 }]),
  ft('lightlyArmored', 'Lengvai šarvuotas', 'Lightly Armored', '+1 JĖG arba VIK; lengvieji šarvai.', [plus('lightlyArmored', ['str', 'dex']), { type: 'proficiencyGrant', kind: 'armor', ids: ['light'] }]),
  ft('linguist', 'Kalbininkas', 'Linguist', '+1 INT; trys kalbos; kuria šifrus.', [{ type: 'statBonus', ability: 'int', value: 1 }, { type: 'languageSlots', count: 3 }]),
  ft('lucky', 'Laimės vaikas', 'Lucky', '3 sėkmės taškai per ilgą poilsį — permesti d20.', [{ type: 'resourcePool', id: 'luck', label: { lt: 'Sėkmės taškai', en: 'Luck Points' }, max: '3', resetsOn: 'long' }]),
  ft('mageSlayer', 'Magų žudikas', 'Mage Slayer', 'Reakcija atakuoja šalia burtą kuriantį priešą; trukdo jam išlaikyti susikaupimą; pranašumas gelbėjantis nuo šalia esančių priešų burtų.'),
  ft('magicInitiate', 'Magijos mokinys', 'Magic Initiate', 'Du triukai ir vienas 1 lygio burtas iš pasirinktos klasės.', [
    { type: 'featureChoice', id: 'magicInitiateClass', label: { lt: 'Klasė', en: 'Class' }, count: 1, options: ['bard', 'cleric', 'druid', 'sorcerer', 'warlock', 'wizard'].map((c) => ({ id: c, name: { lt: c, en: c }, summary: '' })) },
    { type: 'spellChoice', id: 'magicInitiateCantrips', count: 2, level: 0, fromClass: '$magicInitiateClass' },
    { type: 'spellChoice', id: 'magicInitiateSpell', count: 1, level: 1, fromClass: '$magicInitiateClass' },
  ]),
  ft('martialAdept', 'Karo meno adeptas', 'Martial Adept', 'Du mūšio meistro manevrai ir vienas manevrų kauliukas d6.', [{ type: 'resourcePool', id: 'martialAdept', label: { lt: 'Manevrų kauliukas', en: 'Superiority Die' }, max: '1', die: 'd6', resetsOn: 'short' }]),
  ft('mediumArmorMaster', 'Vidutinių šarvų meistras', 'Medium Armor Master', 'Vidutiniai šarvai netrukdo sėlinti; VIK iki +3.', [], { armor: 'medium' }),
  ft('mobile', 'Judrus', 'Mobile', '+10 pėdų greitis; bėgant sunkus reljefas nelėtina; atakuotas priešas negali atlikti progos atakos.', [{ type: 'speedModifier', value: 10 }]),
  ft('moderatelyArmored', 'Vidutiniškai šarvuotas', 'Moderately Armored', '+1 JĖG arba VIK; vidutiniai šarvai ir skydai.', [plus('moderatelyArmored', ['str', 'dex']), { type: 'proficiencyGrant', kind: 'armor', ids: ['medium', 'shield'] }], { armor: 'light' }),
  ft('mountedCombatant', 'Raitas kovotojas', 'Mounted Combatant', 'Raitas — pranašumas prieš mažesnius pėsčiuosius; gali apsaugoti žirgą.'),
  ft('observant', 'Pastabus', 'Observant', '+1 INT arba IŠM; skaito iš lūpų; +5 pasyviam pastabumui ir tyrinėjimui.', [plus('observant', ['int', 'wis']), { type: 'passiveBonus', skill: 'perception', value: 5 }, { type: 'passiveBonus', skill: 'investigation', value: 5 }]),
  ft('polearmMaster', 'Kotinių ginklų meistras', 'Polearm Master', 'Papildomu veiksmu smūgis koto galu (d4); progos ataka įžengiančiam į ginklo siekį.'),
  ft('resilient', 'Atsparus', 'Resilient', '+1 pasirinktai savybei ir jos gelbėjimosi metimo įgudimas.', [plus('resilient', ALL, true)]),
  ft('ritualCaster', 'Ritualų atlikėjas', 'Ritual Caster', 'Ritualų knyga su dviem 1 lygio ritualais iš pasirinktos klasės.', [
    { type: 'featureChoice', id: 'ritualCasterClass', label: { lt: 'Klasė', en: 'Class' }, count: 1, options: ['bard', 'cleric', 'druid', 'sorcerer', 'warlock', 'wizard'].map((c) => ({ id: c, name: { lt: c, en: c }, summary: '' })) },
  ], { ability: { abilities: ['int', 'wis'], min: 13 } }),
  ft('savageAttacker', 'Žiaurus puolėjas', 'Savage Attacker', 'Kartą per ėjimą permeta ginklo žalą.'),
  ft('sentinel', 'Sargybinis', 'Sentinel', 'Progos ataka sustabdo priešą; reakcija atakuoti puolantį sąjungininką.'),
  ft('sharpshooter', 'Taiklus šaulys', 'Sharpshooter', 'Šaudo dideliu nuotoliu be nepalankumo; nepaiso dalinės priedangos; −5 atakai / +10 žalai.'),
  ft('shieldMaster', 'Skydo meistras', 'Shield Master', 'Papildomu veiksmu stumia skydu; +2 VIK gelbėjimuisi; išsigelbėjus — jokios žalos.'),
  ft('skilled', 'Įgudęs', 'Skilled', 'Trys įgūdžiai ar įrankiai.', [{ type: 'proficiencyChoice', id: 'skilled', kind: 'skill', count: 3 }]),
  ft('skulker', 'Slapukas', 'Skulker', 'Gali slėptis prieblandoje; prašovęs neišsiduoda; prieblanda netrukdo matyti.', [], { ability: { abilities: ['dex'], min: 13 } }),
  ft('spellSniper', 'Burtų snaiperis', 'Spell Sniper', 'Dvigubas atakos burtų nuotolis; ignoruoja priedangą; vienas atakos triukas.', [], { spellcasting: true }),
  ft('tavernBrawler', 'Karčiamos mušeika', 'Tavern Brawler', '+1 JĖG arba IŠT; d4 smūgiai be ginklo; įgudęs su improvizuotais ginklais; sugriebia papildomu veiksmu.', [plus('tavernBrawler', ['str', 'con'])]),
  ft('tough', 'Tvirtas', 'Tough', '+2 gyvybės kiekvienam lygiui.', [{ type: 'hpPerLevelBonus', value: 2 }]),
  ft('warCaster', 'Kovinis burtininkas', 'War Caster', 'Pranašumas išlaikant susikaupimą; gali burti su ginklu rankose; vietoj progos atakos gali burti.', [], { spellcasting: true }),
  ft('weaponMaster', 'Ginklų meistras', 'Weapon Master', '+1 JĖG arba VIK; keturi ginklai.', [plus('weaponMaster', ['str', 'dex']), { type: 'proficiencyChoice', id: 'weaponMaster', kind: 'weapon', count: 4 }]),
  // Tasha's / Xanathar's highlights
  ft('feyTouched', 'Laumės paliestas', 'Fey Touched', '+1 INT, IŠM ar CHA; Misty Step ir vienas 1 lygio būrimo ar kerėjimo burtas.', [
    plus('feyTouched', ['int', 'wis', 'cha']), { type: 'spellGrant', spells: ['mistyStep'], mode: 'innate' },
    { type: 'spellChoice', id: 'feyTouchedSpell', count: 1, level: 1, schools: ['div', 'enc'] },
  ], undefined, 'TCoE'),
  ft('shadowTouched', 'Šešėlio paliestas', 'Shadow Touched', '+1 INT, IŠM ar CHA; Invisibility ir vienas 1 lygio iliuzijos ar nekromantijos burtas.', [
    plus('shadowTouched', ['int', 'wis', 'cha']), { type: 'spellGrant', spells: ['invisibility'], mode: 'innate' },
    { type: 'spellChoice', id: 'shadowTouchedSpell', count: 1, level: 1, schools: ['ill', 'nec'] },
  ], undefined, 'TCoE'),
  ft('skillExpert', 'Įgūdžių žinovas', 'Skill Expert', '+1 bet kuriai savybei; įgūdis ir meistriškumas.', [plus('skillExpert', ALL), { type: 'proficiencyChoice', id: 'skillExpertSkill', kind: 'skill', count: 1 }, { type: 'expertiseChoice', id: 'skillExpertExpertise', count: 1 }], undefined, 'TCoE'),
  ft('prodigy', 'Gabuolis', 'Prodigy', 'Įgūdis, įrankis, kalba ir meistriškumas (žmonėms, puselfiams, pusorkiams).', [
    { type: 'proficiencyChoice', id: 'prodigySkill', kind: 'skill', count: 1 }, { type: 'proficiencyChoice', id: 'prodigyTool', kind: 'tool', count: 1 },
    { type: 'languageSlots', count: 1 }, { type: 'expertiseChoice', id: 'prodigyExpertise', count: 1 },
  ], { races: ['human', 'halfElf', 'halfOrc'] }, 'XGtE'),
  ft('crusher', 'Triuškintojas', 'Crusher', '+1 JĖG ar IŠT; kartą per ėjimą pataikęs gniuždomąja žala pastumi taikinį 5 pėd.; kritinis smūgis suteikia pranašumą visiems prieš taikinį.', [plus('crusher', ['str', 'con'])], undefined, 'TCoE'),
  ft('piercer', 'Duriantysis', 'Piercer', '+1 JĖG ar VIK; kartą per ėjimą permeti vieną duriamosios žalos kauliuką; kritinis smūgis — papildomas žalos kauliukas.', [plus('piercer', ['str', 'dex'])], undefined, 'TCoE'),
  ft('slasher', 'Kapotojas', 'Slasher', '+1 JĖG ar VIK; pataikęs kertamąja žala sulėtini taikinį 10 pėd.; kritinis smūgis — nepalankumas jo atakoms.', [plus('slasher', ['str', 'dex'])], undefined, 'TCoE'),
  ft('telekinetic', 'Telekinetikas', 'Telekinetic', '+1 INT, IŠM ar CHA; nematoma Mago ranka; papildomu veiksmu pastumi padarą 5 pėd. (JĖG gelbėjimasis).', [
    plus('telekinetic', ['int', 'wis', 'cha']), { type: 'spellGrant', spells: ['mageHand'], mode: 'innate' },
  ], undefined, 'TCoE'),
  ft('telepathic', 'Telepatas', 'Telepathic', '+1 INT, IŠM ar CHA; telepatinė kalba 60 pėd.; Minčių skaitymas kartą per ilgą poilsį.', [
    plus('telepathic', ['int', 'wis', 'cha']), { type: 'spellGrant', spells: ['detectThoughts'], mode: 'innate' },
  ], undefined, 'TCoE'),
  ft('fightingInitiate', 'Kovos naujokas', 'Fighting Initiate', 'Vienas kovos stilius (reikia kariškųjų ginklų įgūdžio).', [
    { type: 'featureChoice', id: 'fightingInitiate', label: { lt: 'Kovos stilius', en: 'Fighting Style' }, count: 1, options: Object.values(FIGHTING_STYLES).filter((o) => o.id !== 'blessedWarrior') },
  ], { martialWeapons: true }, 'TCoE'),
];

localizeDeep(FEATS);

export const FEAT_BY_ID: Record<string, Feat> = Object.fromEntries(FEATS.map((f) => [f.id, f]));
