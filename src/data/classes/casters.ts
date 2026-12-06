import type { ChoiceEffect, Class, Subclass } from '../types';
import { ALL_SKILLS } from './martial';
import { asi, choice, f, opt, steps } from './helpers';

const lvls = [1, 3, 5, 7, 9];
const domainSpells = (lists: string[][]) => lists.map((spells, i) => ({ level: lvls[i], spells }));
const channel = (label: string) =>
  f(2, 'Dieviškasis kanalas', 'Channel Divinity', label, [
    { type: 'resourcePool', id: 'channelDivinity', label: { lt: 'Dieviškasis kanalas', en: 'Channel Divinity' }, max: 'table:0,1,1,1,1,2,2,2,2,2,2,2,2,2,2,2,2,3,3,3', resetsOn: 'short' },
  ]);
const heavy: ChoiceEffect = { type: 'proficiencyGrant', kind: 'armor', ids: ['heavy'] };
const martial: ChoiceEffect = { type: 'proficiencyGrant', kind: 'weapon', ids: ['martial'] };

export const bard: Class = {
  id: 'bard',
  name: { lt: 'Dainius', en: 'Bard' },
  source: 'PHB',
  hitDie: 8,
  primary: ['cha'],
  saves: ['dex', 'cha'],
  armor: ['light'],
  weapons: ['simple', 'crossbowHand', 'longsword', 'rapier', 'shortsword'],
  tools: [],
  skillChoices: { count: 3, from: [...ALL_SKILLS] },
  subclassLevel: 3,
  subclassLabel: { lt: 'Dainių kolegija', en: 'Bard College' },
  multiclassPrereq: { all: ['cha'] },
  spellcasting: { ability: 'cha', model: 'known', progression: 'full', list: 'bard', ritualCasting: true, cantrips: steps([1, 2], [4, 3], [10, 4]), spellsKnown: [4, 5, 6, 7, 8, 9, 10, 11, 12, 14, 15, 15, 16, 18, 19, 19, 20, 22, 22, 22] },
  features: [
    f(1, 'Instrumentai', 'Musical Instruments', 'Trys muzikos instrumentai (kanklės, birbynė, skudučiai…).', [{ type: 'proficiencyChoice', id: 'bardInstruments', kind: 'tool', count: 3, from: ['kankles', 'birbyne', 'skuduciai', 'drum', 'horn', 'musicalInstrument'] }]),
    f(1, 'Burtai', 'Spellcasting'),
    f(1, 'Dainiaus įkvėpimas', 'Bardic Inspiration', 'CHA kartų; d6 (didėja). Nuo 5 lyg. atsinaujina po trumpo poilsio.', [
      { type: 'resourcePool', id: 'bardicInspiration', label: { lt: 'Dainiaus įkvėpimas', en: 'Bardic Inspiration' }, max: 'mod:cha|1', die: 'd6', resetsOn: 'long' },
    ]),
    f(2, 'Devynių amatų meistras', 'Jack of All Trades', 'Pusė įgudimo premijos neįgudusiems patikrinimams (ir iniciatyvai).', [{ type: 'jackOfAllTrades' }]),
    f(2, 'Atokvėpio daina', 'Song of Rest'),
    f(3, 'Meistriškumas', 'Expertise', undefined, [{ type: 'expertiseChoice', id: 'bardExpertise3', count: 2 }]),
    asi(4), f(5, 'Įkvėpimo šaltinis', 'Font of Inspiration', 'Įkvėpimas atsinaujina po trumpo poilsio.'),
    f(6, 'Kerų atrėmimas', 'Countercharm'), asi(8),
    f(10, 'Meistriškumas', 'Expertise', undefined, [{ type: 'expertiseChoice', id: 'bardExpertise10', count: 2 }]),
    f(10, 'Magiškos paslaptys', 'Magical Secrets', 'Du burtai iš bet kurios klasės sąrašo.'), asi(12), f(14, 'Magiškos paslaptys', 'Magical Secrets'),
    asi(16), f(18, 'Magiškos paslaptys', 'Magical Secrets'), asi(19), f(20, 'Neprilygstamas įkvėpimas', 'Superior Inspiration'),
  ],
  subclasses: [
    { id: 'lore', name: { lt: 'Žinių kolegija', en: 'College of Lore' }, source: 'PHB', summary: 'Žinios, kandžios replikos ir papildomos magiškos paslaptys.', lore: 'Raudotojas, žinantis dainą apie Durbę.', features: [f(3, 'Papildomi įgudimai', 'Bonus Proficiencies', 'Trys įgūdžiai.', [{ type: 'proficiencyChoice', id: 'loreSkills', kind: 'skill', count: 3 }]), f(3, 'Kandžios replikos', 'Cutting Words'), f(6, 'Papildomos magiškos paslaptys', 'Additional Magical Secrets'), f(14, 'Neprilygstamas įgūdis', 'Peerless Skill')] },
    { id: 'valor', name: { lt: 'Narsos kolegija', en: 'College of Valor' }, source: 'PHB', summary: 'Kariaujantis dainius: šarvai, skydas, kariškieji ginklai.', lore: 'Vaidila, dainuojantis kariaunos priekyje.', features: [f(3, 'Papildomi įgudimai', 'Bonus Proficiencies', 'Vidutiniai šarvai, skydai, kariškieji ginklai.', [{ type: 'proficiencyGrant', kind: 'armor', ids: ['medium', 'shield'] }, martial]), f(3, 'Kovinis įkvėpimas', 'Combat Inspiration'), f(6, 'Papildoma ataka', 'Extra Attack'), f(14, 'Mūšio magija', 'Battle Magic')] },
  ],
  startingEquipment: {
    choices: [
      [{ label: 'Estokas', items: [{ id: 'rapier' }] }, { label: 'Ilgasis kalavijas', items: [{ id: 'longsword' }] }, { label: 'Bet kuris paprastasis ginklas', items: [{ id: 'any:simple' }] }],
      [{ label: 'Diplomato rinkinys', items: [{ id: 'diplomatsPack' }] }, { label: 'Linksmintojo rinkinys', items: [{ id: 'entertainersPack' }] }],
      [{ label: 'Kanklės', items: [{ id: 'instrument' }] }, { label: 'Kitas muzikos instrumentas', items: [{ id: 'instrument' }] }],
    ],
    fixed: [{ id: 'leather' }, { id: 'dagger' }],
  },
  startingWealth: { dice: '5d4', multiplier: 10 },
};

const domain = (s: Omit<Subclass, 'source' | 'features'> & { source?: Subclass['source']; f1: ReturnType<typeof f>[] }): Subclass => ({
  id: s.id, name: s.name, source: s.source ?? 'PHB', summary: s.summary, lore: s.lore, deitySynergy: s.deitySynergy, bonusSpells: s.bonusSpells,
  features: [...s.f1, f(2, 'Dieviškasis kanalas: srities galia', 'Channel Divinity (Domain)'), f(6, 'Srities savybė', 'Domain Feature'), f(8, 'Dieviškasis smūgis / Galingas burtas', 'Divine Strike / Potent Spellcasting'), f(17, 'Srities viršūnė', 'Domain Capstone')],
});

export const cleric: Class = {
  id: 'cleric',
  name: { lt: 'Vaidila (kunigas)', en: 'Cleric' },
  source: 'PHB',
  hitDie: 8,
  primary: ['wis'],
  saves: ['wis', 'cha'],
  armor: ['light', 'medium', 'shield'],
  weapons: ['simple'],
  tools: [],
  skillChoices: { count: 2, from: ['history', 'insight', 'medicine', 'persuasion', 'religion'] },
  subclassLevel: 1,
  subclassLabel: { lt: 'Dieviškoji sritis', en: 'Divine Domain' },
  multiclassPrereq: { all: ['wis'] },
  spellcasting: { ability: 'wis', model: 'prepared', progression: 'full', list: 'cleric', ritualCasting: true, cantrips: steps([1, 3], [4, 4], [10, 5]) },
  features: [
    f(1, 'Burtai', 'Spellcasting', 'Paruošti burtai = lygis + IŠM (min. 1); keičiami po ilgo poilsio.'),
    channel('Atstumti numirėlius ir srities galia.'), f(2, 'Atstumti numirėlius', 'Turn Undead'),
    asi(4), f(5, 'Sunaikinti numirėlius', 'Destroy Undead'), asi(8), f(10, 'Dieviškas įsikišimas', 'Divine Intervention'),
    asi(12), asi(16), asi(19),
  ],
  subclasses: [
    domain({ id: 'knowledge', name: { lt: 'Žinių sritis', en: 'Knowledge Domain' }, summary: 'Žinios, kalbos ir minčių skaitymas.', lore: 'Raštingas vaidila, saugantis senąsias giesmes.', deitySynergy: ['dievas', 'laima', 'ausrine'],
      bonusSpells: domainSpells([['command', 'identify'], ['augury', 'suggestion'], ['nondetection', 'speakWithDead'], ['arcaneEye', 'confusion'], ['legendLore', 'scrying']]),
      f1: [f(1, 'Žinių palaima', 'Blessings of Knowledge', 'Dvi kalbos ir du įgūdžiai su meistriškumu.', [{ type: 'languageSlots', count: 2 }, { type: 'proficiencyChoice', id: 'knowledgeSkills', kind: 'skill', count: 2, from: ['arcana', 'history', 'nature', 'religion'] }, { type: 'note', text: { lt: 'Pasirinktiems įgūdžiams — meistriškumas.', en: 'Chosen skills gain expertise.' } }])] }),
    domain({ id: 'life', name: { lt: 'Gyvybės sritis', en: 'Life Domain' }, summary: 'Gydymas ir apsauga; sunkieji šarvai.', lore: 'Žemynos žynė, gydanti žolėmis ir malda.', deitySynergy: ['zemyna', 'medine', 'laima', 'austeja'],
      bonusSpells: domainSpells([['bless', 'cureWounds'], ['lesserRestoration', 'spiritualWeapon'], ['beaconOfHope', 'revivify'], ['deathWard', 'guardianOfFaith'], ['massCureWounds', 'raiseDead']]),
      f1: [f(1, 'Papildomos kompetencijos', 'Bonus Proficiency', 'Sunkieji šarvai.', [heavy]), f(1, 'Gyvybės mokinys', 'Disciple of Life', 'Gydomieji burtai papildomai atkuria 2 + burto lygis gyvybių.', [{ type: 'perk', id: 'discipleOfLife' }])] }),
    domain({ id: 'light', name: { lt: 'Šviesos sritis', en: 'Light Domain' }, summary: 'Ugnis ir šviesa prieš tamsą.', lore: 'Amžinosios ugnies saugotojas (Gabija, Saulė).', deitySynergy: ['gabija', 'saule', 'ausrine', 'usins'],
      bonusSpells: domainSpells([['burningHands', 'faerieFire'], ['flamingSphere', 'scorchingRay'], ['daylight', 'fireball'], ['guardianOfFaith', 'wallOfFire'], ['flameStrike', 'scrying']]),
      f1: [f(1, 'Papildomas triukas', 'Bonus Cantrip', 'Light triukas.', [{ type: 'spellGrant', spells: ['light'], mode: 'known' }]), f(1, 'Apsauginis blyksnis', 'Warding Flare')] }),
    domain({ id: 'nature', name: { lt: 'Gamtos sritis', en: 'Nature Domain' }, summary: 'Žvėrys, augalai ir stichijos.', lore: 'Girių vaidila, Medeinės tarnas.', deitySynergy: ['medine', 'zemyna', 'jumis', 'zaltys'],
      bonusSpells: domainSpells([['animalFriendship', 'speakWithAnimals'], ['barkskin', 'spikeGrowth'], ['plantGrowth', 'windWall'], ['dominateBeast', 'graspingVine'], ['insectPlague', 'treeStride']]),
      f1: [f(1, 'Gamtos akolitas', 'Acolyte of Nature', 'Žynio triukas ir vienas įgūdis (Gyvūnų valdymas, Gamta ar Išgyvenimas).', [{ type: 'spellChoice', id: 'natureCantrip', count: 1, level: 0, fromClass: 'druid', ability: 'wis' }, { type: 'proficiencyChoice', id: 'natureSkill', kind: 'skill', count: 1, from: ['animalHandling', 'nature', 'survival'] }]), f(1, 'Papildomos kompetencijos', 'Bonus Proficiency', 'Sunkieji šarvai.', [heavy])] }),
    domain({ id: 'tempest', name: { lt: 'Audros sritis', en: 'Tempest Domain' }, summary: 'Griaustinis, žaibas ir jūra.', lore: 'Perkūno vaidila — žaibas jo rankoje.', deitySynergy: ['perkunas', 'bangputys', 'vejopatis'],
      bonusSpells: domainSpells([['fogCloud', 'thunderwave'], ['gustOfWind', 'shatter'], ['callLightning', 'sleetStorm'], ['controlWater', 'iceStorm'], ['destructiveWave', 'insectPlague']]),
      f1: [f(1, 'Papildomos kompetencijos', 'Bonus Proficiencies', 'Kariškieji ginklai ir sunkieji šarvai.', [martial, heavy]), f(1, 'Audros rūstybė', 'Wrath of the Storm', 'Reakcija: 2d8 žaibo ar griaustinio žala.', [{ type: 'resourcePool', id: 'wrathOfStorm', label: { lt: 'Audros rūstybė', en: 'Wrath of the Storm' }, max: 'mod:wis|1', resetsOn: 'long' }])] }),
    domain({ id: 'trickery', name: { lt: 'Apgaulės sritis', en: 'Trickery Domain' }, summary: 'Iliuzijos, apgaulė ir išdaigos.', lore: 'Velnio (Pinčiuko) gudrybių tarnas.', deitySynergy: ['velnias', 'aitvaras'],
      bonusSpells: domainSpells([['charmPerson', 'disguiseSelf'], ['mirrorImage', 'passWithoutTrace'], ['blink', 'dispelMagic'], ['dimensionDoor', 'polymorph'], ['dominatePerson', 'modifyMemory']]),
      f1: [f(1, 'Apgaviko palaima', 'Blessing of the Trickster')] }),
    domain({ id: 'war', name: { lt: 'Karo sritis', en: 'War Domain' }, summary: 'Karas ir dieviškai palaiminti smūgiai.', lore: 'Kariaunos vaidila prieš Ordiną.', deitySynergy: ['perkunas', 'kovas'],
      bonusSpells: domainSpells([['divineFavor', 'shieldOfFaith'], ['magicWeapon', 'spiritualWeapon'], ['crusadersMantle', 'spiritGuardians'], ['freedomOfMovement', 'stoneskin'], ['flameStrike', 'holdMonster']]),
      f1: [f(1, 'Papildomos kompetencijos', 'Bonus Proficiencies', 'Kariškieji ginklai ir sunkieji šarvai.', [martial, heavy]), f(1, 'Karo žynys', 'War Priest', 'Papildomu veiksmu ginklo ataka.', [{ type: 'resourcePool', id: 'warPriest', label: { lt: 'Karo žynys', en: 'War Priest' }, max: 'mod:wis|1', resetsOn: 'long' }])] }),
    domain({ id: 'grave', source: 'XGtE', name: { lt: 'Kapo sritis', en: 'Grave Domain' }, summary: 'Sargas tarp gyvybės ir mirties.', lore: 'Giltinės tarnas, palydintis vėles.', deitySynergy: ['giltine', 'velnias', 'mara'],
      bonusSpells: domainSpells([['bane', 'falseLife'], ['gentleRepose', 'rayOfEnfeeblement'], ['revivify', 'vampiricTouch'], ['blight', 'deathWard'], ['antilifeShell', 'raiseDead']]),
      f1: [f(1, 'Mirtingumo ratas', 'Circle of Mortality', 'Spare the Dying triukas; maksimalus gydymas 0 gyvybių turintiems.', [{ type: 'spellGrant', spells: ['spareTheDying'], mode: 'known' }]), f(1, 'Kapo akys', 'Eyes of the Grave')] }),
    domain({ id: 'death', source: 'DMG', name: { lt: 'Mirties sritis', en: 'Death Domain' }, summary: 'Nekromantija ir mirtis (DMG).', lore: 'Tamsus Giltinės kultas.', deitySynergy: ['giltine', 'velnias'],
      bonusSpells: domainSpells([['falseLife', 'rayOfSickness'], ['blindnessDeafness', 'rayOfEnfeeblement'], ['animateDead', 'vampiricTouch'], ['blight', 'deathWard'], ['antilifeShell', 'cloudkill']]),
      f1: [f(1, 'Papildomos kompetencijos', 'Bonus Proficiency', 'Kariškieji ginklai.', [martial]), f(1, 'Dalgininkas', 'Reaper')] }),
  ],
  startingEquipment: {
    choices: [
      [{ label: 'Buožė', items: [{ id: 'mace' }] }, { label: 'Karo plaktukas (jei įgudęs)', items: [{ id: 'warhammer' }] }],
      [{ label: 'Žvyniniai šarvai', items: [{ id: 'scaleMail' }] }, { label: 'Odiniai šarvai', items: [{ id: 'leather' }] }, { label: 'Grandininiai šarvai (jei įgudęs)', items: [{ id: 'chainMail' }] }],
      [{ label: 'Lengvasis arbaletas ir 20 strėlyčių', items: [{ id: 'crossbowLight' }, { id: 'bolts' }] }, { label: 'Bet kuris paprastasis ginklas', items: [{ id: 'any:simple' }] }],
      [{ label: 'Vaidilos rinkinys', items: [{ id: 'priestsPack' }] }, { label: 'Keliautojo rinkinys', items: [{ id: 'explorersPack' }] }],
    ],
    fixed: [{ id: 'shield' }, { id: 'holySymbol' }],
  },
  startingWealth: { dice: '5d4', multiplier: 10 },
};

const landSpells = (lists: string[][]): ChoiceEffect[] =>
  lists.flatMap((spells, i) => [{ type: 'spellGrant', spells, mode: 'alwaysPrepared', minLevel: [3, 5, 7, 9][i] } as ChoiceEffect]);

export const druid: Class = {
  id: 'druid',
  name: { lt: 'Žynys', en: 'Druid' },
  source: 'PHB',
  hitDie: 8,
  primary: ['wis'],
  saves: ['int', 'wis'],
  armor: ['light', 'medium', 'shield'],
  weapons: ['club', 'dagger', 'dart', 'javelin', 'mace', 'quarterstaff', 'scimitar', 'sickle', 'sling', 'spear'],
  tools: ['herbalismKit'],
  skillChoices: { count: 2, from: ['arcana', 'animalHandling', 'insight', 'medicine', 'nature', 'perception', 'religion', 'survival'] },
  subclassLevel: 2,
  subclassLabel: { lt: 'Žynių ratas', en: 'Druid Circle' },
  multiclassPrereq: { all: ['wis'] },
  spellcasting: { ability: 'wis', model: 'prepared', progression: 'full', list: 'druid', ritualCasting: true, cantrips: steps([1, 2], [4, 3], [10, 4]) },
  features: [
    f(1, 'Žynių ženklai', 'Druidic', 'Slapta žynių kalba.', [{ type: 'proficiencyGrant', kind: 'language', ids: ['druidic'] }]),
    f(1, 'Burtai', 'Spellcasting'),
    f(2, 'Laukinis pavidalas', 'Wild Shape', 'Virsta žvėrimi dukart per trumpą poilsį.', [{ type: 'resourcePool', id: 'wildShape', label: { lt: 'Laukinis pavidalas', en: 'Wild Shape' }, max: 'table:0,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,99', resetsOn: 'short' }]),
    asi(4), asi(8), asi(12), asi(16), f(18, 'Amžinasis kūnas', 'Timeless Body'), f(18, 'Žvėries burtai', 'Beast Spells'), asi(19), f(20, 'Archidruidas', 'Archdruid'),
  ],
  subclasses: [
    {
      id: 'land', name: { lt: 'Žemės ratas', en: 'Circle of the Land' }, source: 'PHB', summary: 'Papildomas triukas, atgaunami lizdai, rato burtai pagal kraštovaizdį.', lore: 'Šventosios giraitės žynys.', deitySynergy: ['zemyna', 'medine', 'zemepatis'],
      features: [
        f(2, 'Papildomas triukas', 'Bonus Cantrip', undefined, [{ type: 'spellChoice', id: 'landCantrip', count: 1, level: 0, fromClass: 'druid', ability: 'wis' }]),
        f(2, 'Natūralus atsigavimas', 'Natural Recovery'),
        f(3, 'Rato burtai', 'Circle Spells', undefined, [choice('landTerrain', { lt: 'Rato kraštovaizdis', en: 'Circle Terrain' }, 1, [
          opt('forest', 'Giria', 'Forest', 'Ąžuolynai ir šventosios giraitės.', landSpells([['barkskin', 'spiderClimb'], ['callLightning', 'plantGrowth'], ['divination', 'freedomOfMovement'], ['commune', 'treeStride']])),
          opt('swamp', 'Pelkės', 'Swamp', 'Kūlgrindos ir raistai.', landSpells([['darkness', 'melfsAcidArrow'], ['waterWalk', 'stinkingCloud'], ['freedomOfMovement', 'locateCreature'], ['insectPlague', 'scrying']])),
          opt('coast', 'Pajūris', 'Coast', 'Baltijos pakrantė.', landSpells([['mirrorImage', 'mistyStep'], ['waterBreathing', 'waterWalk'], ['controlWater', 'freedomOfMovement'], ['conjureElemental', 'scrying']])),
          opt('grassland', 'Lygumos', 'Grassland', 'Laukai ir pievos.', landSpells([['invisibility', 'passWithoutTrace'], ['daylight', 'haste'], ['divination', 'freedomOfMovement'], ['dream', 'insectPlague']])),
          opt('mountain', 'Kalnai', 'Mountain', 'Aukštumos ir piliakalniai.', landSpells([['spiderClimb', 'spikeGrowth'], ['lightningBolt', 'meldIntoStone'], ['stoneShape', 'stoneskin'], ['passwall', 'wallOfStone']])),
          opt('arctic', 'Šiaurė', 'Arctic', 'Žiemos girios.', landSpells([['holdPerson', 'spikeGrowth'], ['sleetStorm', 'slow'], ['freedomOfMovement', 'iceStorm'], ['commune', 'coneOfCold']])),
        ])]),
        f(6, 'Žemės žingsnis', "Land's Stride"), f(10, 'Gamtos sergėjimas', "Nature's Ward"), f(14, 'Gamtos šventovė', "Nature's Sanctuary"),
      ],
    },
    { id: 'moon', name: { lt: 'Mėnulio ratas', en: 'Circle of the Moon' }, source: 'PHB', summary: 'Galingesni laukiniai pavidalai.', lore: 'Vilkų ir lokių pavidalus įgaunantis žynys.', deitySynergy: ['menulis', 'vakarine'], features: [f(2, 'Kovinis laukinis pavidalas', 'Combat Wild Shape'), f(2, 'Rato pavidalai', 'Circle Forms'), f(6, 'Pirmapradis smūgis', 'Primal Strike'), f(10, 'Stichijos pavidalas', 'Elemental Wild Shape'), f(14, 'Tūkstantis pavidalų', 'Thousand Forms')] },
  ],
  startingEquipment: {
    choices: [
      [{ label: 'Medinis skydas', items: [{ id: 'shield' }] }, { label: 'Bet kuris paprastasis ginklas', items: [{ id: 'any:simple' }] }],
      [{ label: 'Kardas', items: [{ id: 'scimitar' }] }, { label: 'Paprastasis artimos kovos ginklas', items: [{ id: 'any:simpleMelee' }] }],
    ],
    fixed: [{ id: 'leather' }, { id: 'explorersPack' }, { id: 'druidicFocus' }],
  },
  startingWealth: { dice: '2d4', multiplier: 10 },
};

export const sorcerer: Class = {
  id: 'sorcerer',
  name: { lt: 'Kerėtojas', en: 'Sorcerer' },
  source: 'PHB',
  hitDie: 6,
  primary: ['cha'],
  saves: ['con', 'cha'],
  armor: [],
  weapons: ['dagger', 'dart', 'sling', 'quarterstaff', 'crossbowLight'],
  tools: [],
  skillChoices: { count: 2, from: ['arcana', 'deception', 'insight', 'intimidation', 'persuasion', 'religion'] },
  subclassLevel: 1,
  subclassLabel: { lt: 'Kerėtojo kilmė', en: 'Sorcerous Origin' },
  multiclassPrereq: { all: ['cha'] },
  spellcasting: { ability: 'cha', model: 'known', progression: 'full', list: 'sorcerer', cantrips: steps([1, 4], [4, 5], [10, 6]), spellsKnown: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 12, 13, 13, 14, 14, 15, 15, 15, 15] },
  features: [
    f(1, 'Burtai', 'Spellcasting'),
    f(2, 'Magijos šaltinis', 'Font of Magic', 'Kerėjimo taškai = lygis.', [{ type: 'resourcePool', id: 'sorceryPoints', label: { lt: 'Kerėjimo taškai', en: 'Sorcery Points' }, max: 'level', resetsOn: 'long' }]),
    f(3, 'Metamagija', 'Metamagic', undefined, [choice('metamagic', { lt: 'Metamagija', en: 'Metamagic' }, 2, [
      opt('careful', 'Atsargus burtas', 'Careful Spell', 'Sąjungininkai automatiškai išsigelbsti.'),
      opt('distant', 'Tolimas burtas', 'Distant Spell', 'Dvigubas nuotolis.'),
      opt('empowered', 'Sustiprintas burtas', 'Empowered Spell', 'Permeta žalos kauliukus.'),
      opt('extended', 'Pratęstas burtas', 'Extended Spell', 'Dviguba trukmė.'),
      opt('heightened', 'Paaukštintas burtas', 'Heightened Spell', 'Nepalankumas gelbėjimuisi.'),
      opt('quickened', 'Paskubintas burtas', 'Quickened Spell', 'Burtas papildomu veiksmu.'),
      opt('subtle', 'Nepastebimas burtas', 'Subtle Spell', 'Be žodžių ir gestų.'),
      opt('twinned', 'Dvynys burtas', 'Twinned Spell', 'Antras taikinys.'),
    ])]),
    asi(4), asi(8), asi(12), asi(16), asi(19), f(20, 'Kerėjimo atstatymas', 'Sorcerous Restoration'),
  ],
  subclasses: [
    { id: 'draconic', name: { lt: 'Slibino kraujas', en: 'Draconic Bloodline' }, source: 'PHB', summary: 'Slibino protėvis: +1 gyvybė kiekvienam lygiui, be šarvų ŠK = 13 + VIK.', lore: 'Slibino (aitvaro) kraujo palikuonis.', deitySynergy: ['aitvaras', 'zaltys'],
      features: [f(1, 'Slibino protėvis', 'Dragon Ancestor', 'Slibinų kalba.', [{ type: 'proficiencyGrant', kind: 'language', ids: ['draconic'] }]), f(1, 'Slibino atsparumas', 'Draconic Resilience', '+1 gyvybė kiekvienam lygiui; be šarvų ŠK = 13 + VIK.', [{ type: 'hpPerLevelBonus', value: 1 }, { type: 'acFormula', id: 'draconicResilience', label: 'Slibino atsparumas', base: 13, abilities: ['dex'], allowShield: true, requiresNoArmor: true }]), f(6, 'Stichijos artumas', 'Elemental Affinity'), f(14, 'Slibino sparnai', 'Dragon Wings'), f(18, 'Slibino didybė', 'Draconic Presence')] },
    { id: 'wildMagic', name: { lt: 'Laukinė magija', en: 'Wild Magic' }, source: 'PHB', summary: 'Nevaldomi magijos antplūdžiai ir chaoso bangos.', lore: 'Žaibo trenktas — nuo to laiko magija veržiasi pati.', deitySynergy: ['perkunas', 'laumes'], features: [f(1, 'Laukinės magijos antplūdis', 'Wild Magic Surge'), f(1, 'Chaoso bangos', 'Tides of Chaos'), f(6, 'Sėkmės palenkimas', 'Bend Luck'), f(14, 'Valdomas chaosas', 'Controlled Chaos'), f(18, 'Burtų kruša', 'Spell Bombardment')] },
  ],
  startingEquipment: {
    choices: [
      [{ label: 'Lengvasis arbaletas ir 20 strėlyčių', items: [{ id: 'crossbowLight' }, { id: 'bolts' }] }, { label: 'Bet kuris paprastasis ginklas', items: [{ id: 'any:simple' }] }],
      [{ label: 'Komponentų maišelis', items: [{ id: 'component' }] }, { label: 'Mistinis židinys', items: [{ id: 'arcaneFocus' }] }],
      [{ label: 'Urvų tyrinėtojo rinkinys', items: [{ id: 'dungeoneersPack' }] }, { label: 'Keliautojo rinkinys', items: [{ id: 'explorersPack' }] }],
    ],
    fixed: [{ id: 'dagger', qty: 2 }],
  },
  startingWealth: { dice: '3d4', multiplier: 10 },
};

export const warlock: Class = {
  id: 'warlock',
  name: { lt: 'Raganius', en: 'Warlock' },
  source: 'PHB',
  hitDie: 8,
  primary: ['cha'],
  saves: ['wis', 'cha'],
  armor: ['light'],
  weapons: ['simple'],
  tools: [],
  skillChoices: { count: 2, from: ['arcana', 'deception', 'history', 'intimidation', 'investigation', 'nature', 'religion'] },
  subclassLevel: 1,
  subclassLabel: { lt: 'Anapusinis globėjas', en: 'Otherworldly Patron' },
  multiclassPrereq: { all: ['cha'] },
  spellcasting: { ability: 'cha', model: 'pact', progression: 'pact', list: 'warlock', cantrips: steps([1, 2], [4, 3], [10, 4]), spellsKnown: [2, 3, 4, 5, 6, 7, 8, 9, 10, 10, 11, 11, 12, 12, 13, 13, 14, 14, 15, 15] },
  features: [
    f(1, 'Sandėrio magija', 'Pact Magic', 'Lizdai atsinaujina po trumpo poilsio.'),
    f(2, 'Mistiniai kvietimai', 'Eldritch Invocations', 'Pasirinkite 2 kvietimus; jų daugėja: 3 nuo 5 lygio, 4 nuo 7, 5 nuo 9.', [choice('invocations', { lt: 'Mistiniai kvietimai', en: 'Eldritch Invocations' }, 2, [
      opt('agonizingBlast', 'Kankinantis spindulys', 'Agonizing Blast', '+CHA kiekvieno Mistinio spindulio žalai.', [{ type: 'perk', id: 'agonizingBlast' }]),
      opt('armorOfShadows', 'Šešėlių šarvai', 'Armor of Shadows', 'Mago šarvai bet kada, be lizdo.', [{ type: 'spellGrant', spells: ['mageArmor'], mode: 'innate', ability: 'cha' }]),
      opt('beastSpeech', 'Žvėrių kalba', 'Beast Speech', 'Kalba su žvėrimis bet kada, be lizdo.', [{ type: 'spellGrant', spells: ['speakWithAnimals'], mode: 'innate', ability: 'cha' }]),
      opt('beguilingInfluence', 'Viliojanti įtaka', 'Beguiling Influence', 'Apgaulė ir Įtikinėjimas.', [{ type: 'proficiencyGrant', kind: 'skill', ids: ['deception', 'persuasion'] }]),
      opt('devilsSight', 'Velnio regėjimas', "Devil's Sight", 'Mato magiškoje tamsoje 120 pėdų.', [{ type: 'note', text: { lt: 'Velnio regėjimas: matai įprastoje ir magiškoje tamsoje iki 120 pėd.', en: "Devil's Sight: you see normally in darkness, magical or not, up to 120 ft." } }]),
      opt('eldritchSight', 'Mistinis regėjimas', 'Eldritch Sight', 'Aptikti magiją bet kada, be lizdo.', [{ type: 'spellGrant', spells: ['detectMagic'], mode: 'innate', ability: 'cha' }]),
      opt('eldritchSpear', 'Mistinė ietis', 'Eldritch Spear', 'Mistinio spindulio nuotolis 300 pėdų.'),
      opt('eyesOfRuneKeeper', 'Runų saugotojo akys', 'Eyes of the Rune Keeper', 'Skaito visus raštus.'),
      opt('fiendishVigor', 'Velniška jėga', 'Fiendish Vigor', 'Netikra gyvybė bet kada, be lizdo.', [{ type: 'spellGrant', spells: ['falseLife'], mode: 'innate', ability: 'cha' }]),
      opt('maskOfManyFaces', 'Daugelio veidų kaukė', 'Mask of Many Faces', 'Persikūnijimas bet kada, be lizdo.', [{ type: 'spellGrant', spells: ['disguiseSelf'], mode: 'innate', ability: 'cha' }]),
      opt('mistyVisions', 'Rūko vizijos', 'Misty Visions', 'Tylus vaizdas bet kada, be lizdo.', [{ type: 'spellGrant', spells: ['silentImage'], mode: 'innate', ability: 'cha' }]),
      opt('repellingBlast', 'Atstumiantis spindulys', 'Repelling Blast', 'Mistinis spindulys nustumia 10 pėdų.'),
      opt('thiefOfFiveFates', 'Penkių likimų vagis', 'Thief of Five Fates', 'Pražūtis kartą per ilgą poilsį, naudojant lizdą.', [{ type: 'spellGrant', spells: ['bane'], mode: 'innate', ability: 'cha' }]),
    ])]),
    f(3, 'Sandėrio dovana', 'Pact Boon', undefined, [choice('pactBoon', { lt: 'Sandėrio dovana', en: 'Pact Boon' }, 1, [
      opt('chain', 'Grandinės sandėris', 'Pact of the Chain', 'Ypatinga dvasia palydovė (aitvaras, varnas, žaltys).'),
      opt('blade', 'Ašmenų sandėris', 'Pact of the Blade', 'Iššaukiamas sandėrio ginklas.'),
      opt('tome', 'Knygos sandėris', 'Pact of the Tome', 'Šešėlių knyga su trimis triukais iš bet kurios klasės.', [{ type: 'spellChoice', id: 'bookOfShadows', count: 3, level: 0, ability: 'cha' }]),
    ])]),
    asi(4), asi(8), f(11, 'Mistinė paslaptis', 'Mystic Arcanum'), asi(12), asi(16), asi(19), f(20, 'Mistinis meistras', 'Eldritch Master'),
  ],
  subclasses: [
    { id: 'archfey', name: { lt: 'Laumė', en: 'The Archfey' }, source: 'PHB', summary: 'Sandėris su laume ar fėjų valdove.', lore: 'Sandėris su laume ar Eglės dukterimi.', deitySynergy: ['laumes', 'egle', 'ragana'], bonusSpells: domainSpells([['faerieFire', 'sleep'], ['calmEmotions', 'phantasmalForce'], ['blink', 'plantGrowth'], ['dominateBeast', 'greaterInvisibility'], ['dominatePerson', 'seeming']]), features: [f(1, 'Laumių didybė', 'Fey Presence'), f(6, 'Pabėgimas rūke', 'Misty Escape'), f(10, 'Apsauga nuo apžavų', 'Beguiling Defenses'), f(14, 'Tamsus kliedesys', 'Dark Delirium')] },
    { id: 'fiend', name: { lt: 'Velnias', en: 'The Fiend' }, source: 'PHB', summary: 'Sandėris su Velniu ar Pinčiuku.', lore: 'Sandėris su Velniu — pasirašytas krauju po malūnu.', deitySynergy: ['velnias', 'giltine'], bonusSpells: domainSpells([['burningHands', 'command'], ['blindnessDeafness', 'scorchingRay'], ['fireball', 'stinkingCloud'], ['fireShield', 'wallOfFire'], ['flameStrike', 'hallow']]), features: [f(1, 'Tamsiojo palaima', "Dark One's Blessing"), f(6, 'Tamsiojo sėkmė', "Dark One's Own Luck"), f(10, 'Velniškas atsparumas', 'Fiendish Resilience'), f(14, 'Pragaro kelionė', 'Hurl Through Hell')] },
    { id: 'greatOldOne', name: { lt: 'Senasis Didysis', en: 'The Great Old One' }, source: 'PHB', summary: 'Sandėris su nesuvokiama pirmaprade esybe.', lore: 'Sandėris su tuo, kas miega Baltijos gelmėse.', deitySynergy: ['bangputys', 'autrimpas'], bonusSpells: domainSpells([['dissonantWhispers', 'tashasHideousLaughter'], ['detectThoughts', 'phantasmalForce'], ['clairvoyance', 'sending'], ['dominateBeast', 'evardsBlackTentacles'], ['dominatePerson', 'telekinesis']]), features: [f(1, 'Pabudęs protas', 'Awakened Mind'), f(6, 'Entropinė apsauga', 'Entropic Ward'), f(10, 'Minčių skydas', 'Thought Shield'), f(14, 'Proto pavergimas', 'Create Thrall')] },
  ],
  startingEquipment: {
    choices: [
      [{ label: 'Lengvasis arbaletas ir 20 strėlyčių', items: [{ id: 'crossbowLight' }, { id: 'bolts' }] }, { label: 'Bet kuris paprastasis ginklas', items: [{ id: 'any:simple' }] }],
      [{ label: 'Komponentų maišelis', items: [{ id: 'component' }] }, { label: 'Mistinis židinys', items: [{ id: 'arcaneFocus' }] }],
      [{ label: 'Mokslininko rinkinys', items: [{ id: 'scholarsPack' }] }, { label: 'Urvų tyrinėtojo rinkinys', items: [{ id: 'dungeoneersPack' }] }],
    ],
    fixed: [{ id: 'leather' }, { id: 'any:simple' }, { id: 'dagger', qty: 2 }],
  },
  startingWealth: { dice: '4d4', multiplier: 10 },
};

type F = [number, string, string, string];
/** A wizard tradition with its real features: [level, LT name, EN name, LT summary]. */
const school = (id: string, lt: string, en: string, summary: string, lore: string, feats: F[], source: Subclass['source'] = 'PHB'): Subclass => ({
  id, name: { lt, en }, source, summary, lore,
  features: feats.map(([level, flt, fen, sum]) => f(level, flt, fen, sum)),
});

export const wizard: Class = {
  id: 'wizard',
  name: { lt: 'Burtininkas', en: 'Wizard' },
  source: 'PHB',
  hitDie: 6,
  primary: ['int'],
  saves: ['int', 'wis'],
  armor: [],
  weapons: ['dagger', 'dart', 'sling', 'quarterstaff', 'crossbowLight'],
  tools: [],
  skillChoices: { count: 2, from: ['arcana', 'history', 'insight', 'investigation', 'medicine', 'religion'] },
  subclassLevel: 2,
  subclassLabel: { lt: 'Mistinė tradicija', en: 'Arcane Tradition' },
  multiclassPrereq: { all: ['int'] },
  spellcasting: { ability: 'int', model: 'spellbook', progression: 'full', list: 'wizard', ritualCasting: true, cantrips: steps([1, 3], [4, 4], [10, 5]) },
  features: [
    f(1, 'Burtai', 'Spellcasting', 'Burtų knyga: 6 burtai 1 lygyje, +2 kiekvienam lygiui. Paruošti = lygis + INT.'),
    f(1, 'Mistinis atsigavimas', 'Arcane Recovery', 'Per trumpą poilsį atgauna lizdus (⌈lygis/2⌉).', [{ type: 'resourcePool', id: 'arcaneRecovery', label: { lt: 'Mistinis atsigavimas', en: 'Arcane Recovery' }, max: '1', resetsOn: 'long' }]),
    asi(4), asi(8), asi(12), asi(16), f(18, 'Burtų meistriškumas', 'Spell Mastery'), asi(19), f(20, 'Būdingiausi burtai', 'Signature Spells'),
  ],
  subclasses: [
    school('abjuration', 'Apsaugos mokykla', 'School of Abjuration', 'Mistinė apsauga ir burtų atrėmimas.', 'Šventvietės saugotojas.', [[2, 'Apsaugos žinovas', 'Abjuration Savant', 'Apsaugos burtų perrašymas į knygą kainuoja perpus mažiau.'], [2, 'Mistinė apsauga', 'Arcane Ward', 'Metant apsaugos burtą susidaro skydas, sugeriantis žalą (2 × lygis + INT).'], [6, 'Projektuojama apsauga', 'Projected Ward', 'Reakcija: tavo apsauga sugeria žalą sąjungininkui iki 30 pėd.'], [10, 'Patobulintas atrėmimas', 'Improved Abjuration', 'Prie Kontraburto ir Magijos išsklaidymo patikrinimų pridedi ĮP.'], [14, 'Atsparumas burtams', 'Spell Resistance', 'Pranašumas gelbėjantis nuo burtų ir atsparumas burtų žalai.']]),
    school('conjuration', 'Iššaukimo mokykla', 'School of Conjuration', 'Daiktų ir padarų iššaukimas, teleportacija.', 'Dvasių šauklys.', [[2, 'Iššaukimo žinovas', 'Conjuration Savant', 'Iššaukimo burtų perrašymas į knygą kainuoja perpus mažiau.'], [2, 'Mažasis iššaukimas', 'Minor Conjuration', 'Veiksmu sukuri nedidelį nemagišką daiktą, kuris išnyksta po valandos.'], [6, 'Geranoriškas perkėlimas', 'Benign Transposition', 'Teleportuojiesi iki 30 pėd. arba apsikeiti vietomis su sąjungininku.'], [10, 'Sutelktas iššaukimas', 'Focused Conjuration', 'Žala nenutraukia susikaupimo ant iššaukimo burtų.'], [14, 'Ištvermingi iššaukimai', 'Durable Summons', 'Tavo iššaukti padarai gauna 30 laikinų GT.']]),
    school('divination', 'Būrimo mokykla', 'School of Divination', 'Pranašystės kauliukai (Portent).', 'Būrėjas, matantis Laimos siūlus.', [[2, 'Būrimo žinovas', 'Divination Savant', 'Būrimo burtų perrašymas į knygą kainuoja perpus mažiau.'], [2, 'Pranašystė', 'Portent', 'Po ilgo poilsio meti 2 d20 ir gali jais pakeisti bet kurį matomą metimą.'], [6, 'Būrimo meistras', 'Expert Divination', 'Metant 2+ lygio būrimo burtą atgauni žemesnio lygio lizdą.'], [10, 'Trečioji akis', 'The Third Eye', 'Veiksmu gauni tamsoregę, eterio regėjimą, kalbų supratimą ar nematomų matymą.'], [14, 'Didžioji pranašystė', 'Greater Portent', 'Pranašystei meti 3 d20.']]),
    school('enchantment', 'Kerėjimo mokykla', 'School of Enchantment', 'Hipnotizuojantis žvilgsnis, apžavai.', 'Kerėtojas, užkalbantis žodžiu.', [[2, 'Kerėjimo žinovas', 'Enchantment Savant', 'Kerėjimo burtų perrašymas į knygą kainuoja perpus mažiau.'], [2, 'Hipnotizuojantis žvilgsnis', 'Hypnotic Gaze', 'Veiksmu apkeri padarą šalia (IŠM gelbėjimasis) — jis apsvaigsta.'], [6, 'Instinktyvus apžavas', 'Instinctive Charm', 'Reakcija: nukreipi tave puolančio priešo ataką į kitą taikinį.'], [10, 'Padalytas kerėjimas', 'Split Enchantment', 'Vieno taikinio kerėjimo burtas paveikia du padarus.'], [14, 'Pakeisti prisiminimai', 'Alter Memories', 'Apkerėtas padaras nepastebi apžavo ir pamiršta dalį laiko.']]),
    school('evocation', 'Evokacijos mokykla', 'School of Evocation', 'Galingi stichijų burtai, saugantys sąjungininkus.', 'Ordino „bombardierių“ mokinys.', [[2, 'Evokacijos žinovas', 'Evocation Savant', 'Evokacijos burtų perrašymas į knygą kainuoja perpus mažiau.'], [2, 'Burtų formavimas', 'Sculpt Spells', 'Pasirenki sąjungininkus, kurių tavo evokacijos burtai nepaveikia.'], [6, 'Galingas triukas', 'Potent Cantrip', 'Priešai, išsigelbėję nuo tavo triuko, vis tiek gauna pusę žalos.'], [10, 'Sustiprinta evokacija', 'Empowered Evocation', 'Prie evokacijos burtų žalos pridedi INT modifikatorių.'], [14, 'Perkrova', 'Overchannel', 'Iki 5 lygio burto žala tampa didžiausia; kartojant — žala tau.']]),
    school('illusion', 'Iliuzijos mokykla', 'School of Illusion', 'Patobulintos iliuzijos.', 'Apgaulingų miražų pynėjas.', [[2, 'Iliuzijos žinovas', 'Illusion Savant', 'Iliuzijos burtų perrašymas į knygą kainuoja perpus mažiau.'], [2, 'Patobulinta mažoji iliuzija', 'Improved Minor Illusion', 'Mažoji iliuzija sukuria ir garsą, ir vaizdą.'], [6, 'Kintantys miražai', 'Malleable Illusions', 'Veiksmu keiti savo ilgalaikės iliuzijos pavidalą.'], [10, 'Iliuzinis antrininkas', 'Illusory Self', 'Reakcija: iliuzija priverčia ataką prašauti.'], [14, 'Iliuzinė tikrovė', 'Illusory Reality', 'Vieną iliuzijos daiktą 1 minutei paverti tikru.']]),
    school('necromancy', 'Nekromantijos mokykla', 'School of Necromancy', 'Gyvybės siurbimas ir numirėliai.', 'Kapų žinovas, Giltinės paslapčių vagis.', [[2, 'Nekromantijos žinovas', 'Necromancy Savant', 'Nekromantijos burtų perrašymas į knygą kainuoja perpus mažiau.'], [2, 'Niūrus derlius', 'Grim Harvest', 'Burtu nužudęs padarą atgauni GT (2 × burto lygis, nekromantijos — 3 ×).'], [6, 'Numirėlių vergai', 'Undead Thralls', 'Prikelti mirusius sukuria papildomą numirėlį, ir jie stipresni.'], [10, 'Pripratęs prie mirties', 'Inured to Undeath', 'Atsparumas nekrozinei žalai; maks. GT nemažėja.'], [14, 'Numirėlių valdymas', 'Command Undead', 'Veiksmu pajungi numirėlį savo valiai.']]),
    school('transmutation', 'Pavertimo mokykla', 'School of Transmutation', 'Alchemija ir pavertimo akmuo.', 'Alchemikas iš Prahos.', [[2, 'Pavertimo žinovas', 'Transmutation Savant', 'Pavertimo burtų perrašymas į knygą kainuoja perpus mažiau.'], [2, 'Mažoji alchemija', 'Minor Alchemy', 'Laikinai paverti medžiagą kita (medį į akmenį, geležį į varį ir pan.).'], [6, 'Pavertimo akmuo', 'Transmuter\'s Stone', 'Sukuri akmenį, suteikiantį tamsoregę, greitį, gelbėjimosi įgūdį ar atsparumą.'], [10, 'Persikeitėlis', 'Shapechanger', 'Pavertimą sau buri be lizdo kartą per trumpą poilsį.'], [14, 'Pavertimo meistras', 'Master Transmuter', 'Suardydamas akmenį atlieki didįjį pavertimą (išgydymas, jaunystė ir kt.).']]),
    school('bladesinging', 'Ašmenų giesmė', 'Bladesinging', 'Kardas ir burtai: lengvi šarvai, šokis mūšyje.', 'Kalavijo šokėjas iš bajorų dvaro.', [[2, 'Mokymas kare ir dainoje', 'Training in War and Song', 'Lengvi šarvai, vienas vienarankis artimos kovos ginklas ir Atlikimas.'], [2, 'Ašmenų giesmė', 'Bladesong', 'Papildomu veiksmu 1 min: +INT prie ŠK, +10 pėd. greitis, pranašumas Akrobatikai.'], [6, 'Papildoma ataka', 'Extra Attack', 'Atakuoji du kartus; vieną ataką gali pakeisti triukas.'], [10, 'Gynybos giesmė', 'Song of Defense', 'Reakcija: išleidi burtų lizdą ir sumažini žalą 5 × lizdo lygis.'], [14, 'Pergalės giesmė', 'Song of Victory', 'Prie artimos kovos žalos pridedi INT, kol skamba giesmė.']], 'TCoE'),
    school('scribes', 'Raštininkų ordinas', 'Order of Scribes', 'Gyva burtų knyga ir plunksna.', 'Vienuolyno perrašinėtojas, kurio knyga kalba.', [[2, 'Burtininko plunksna', 'Wizardly Quill', 'Magiška plunksna: perrašai burtus greičiau ir pigiau.'], [2, 'Prabudusi burtų knyga', 'Awakened Spellbook', 'Knyga leidžia pakeisti burto žalos tipą ir ritualus burti greičiau.'], [6, 'Įsikūnijęs protas', 'Manifest Mind', 'Knygos dvasia stebi aplinką, ir per ją gali burti.'], [10, 'Raštų meistras', 'Master Scrivener', 'Po ilgo poilsio sukuri sustiprintą burtų ritinį.'], [14, 'Viena su žodžiu', 'One with the Word', 'Knyga sugeria žalą vietoj tavęs, aukodama burtus.']], 'TCoE'),
    school('warMagic', 'Karo magija', 'War Magic', 'Apsauga ir kontrataka mūšyje.', 'Pilies gynėjų burtininkas.', [[2, 'Mistinis atmušimas', 'Arcane Deflection', 'Reakcija: +2 ŠK ar +4 gelbėjimuisi; tą ėjimą — tik triukai.'], [2, 'Taktinis sumanumas', 'Tactical Wit', 'Prie iniciatyvos pridedi INT modifikatorių.'], [6, 'Galios šuolis', 'Power Surge', 'Kaupi galios krūvius ir pridedi žalos (pusė lygio).'], [10, 'Ištverminga magija', 'Durable Magic', 'Kol palaikai burtą: +2 ŠK ir visiems gelbėjimams.'], [14, 'Atmušimo skraistė', 'Deflecting Shroud', 'Mistinis atmušimas paleidžia žaibus į aplinkinius priešus.']], 'XGtE'),
  ],
  startingEquipment: {
    choices: [
      [{ label: 'Kelioninė lazda', items: [{ id: 'quarterstaff' }] }, { label: 'Durklas', items: [{ id: 'dagger' }] }],
      [{ label: 'Komponentų maišelis', items: [{ id: 'component' }] }, { label: 'Mistinis židinys', items: [{ id: 'arcaneFocus' }] }],
      [{ label: 'Mokslininko rinkinys', items: [{ id: 'scholarsPack' }] }, { label: 'Keliautojo rinkinys', items: [{ id: 'explorersPack' }] }],
    ],
    fixed: [{ id: 'spellbook' }],
  },
  startingWealth: { dice: '4d4', multiplier: 10 },
};

const specialist = (id: string, lt: string, en: string, summary: string, lore: string, spells: string[][], extra: ReturnType<typeof f>[]): Subclass => ({
  id, name: { lt, en }, source: 'TCoE', summary, lore,
  bonusSpells: spells.map((s, i) => ({ level: [3, 5, 9, 13, 17][i], spells: s })),
  features: [...extra, f(5, 'Specialisto savybė', 'Specialist Feature'), f(9, 'Specialisto savybė', 'Specialist Feature'), f(15, 'Specialisto viršūnė', 'Specialist Capstone')],
});

export const artificer: Class = {
  id: 'artificer',
  name: { lt: 'Išradėjas', en: 'Artificer' },
  source: 'TCoE',
  hitDie: 8,
  primary: ['int'],
  saves: ['con', 'int'],
  armor: ['light', 'medium', 'shield'],
  weapons: ['simple', 'firearms'],
  tools: ['thievesTools', 'tinkersTools'],
  skillChoices: { count: 2, from: ['arcana', 'history', 'investigation', 'medicine', 'nature', 'perception', 'sleightOfHand'] },
  subclassLevel: 3,
  subclassLabel: { lt: 'Išradėjo specializacija', en: 'Artificer Specialist' },
  multiclassPrereq: { all: ['int'] },
  spellcasting: { ability: 'int', model: 'prepared', progression: 'artificer', list: 'artificer', ritualCasting: true, cantrips: steps([1, 2], [10, 3], [14, 4]) },
  features: [
    f(1, 'Amatininko įrankiai', "Artisan's Tools", 'Vieni amatininko įrankiai.', [{ type: 'proficiencyChoice', id: 'artificerTool', kind: 'tool', count: 1, from: ['smithsTools', 'alchemistsSupplies', 'carpentersTools', 'jewelersTools', 'woodcarversTools', 'glassblowersTools', 'masonsTools', 'leatherworkersTools'] }]),
    f(1, 'Magiškas meistravimas', 'Magical Tinkering'), f(1, 'Burtai', 'Spellcasting', 'Paruošti = ⌈lygis/2⌉ + INT.'),
    f(2, 'Išradimų įdiegimas', 'Infuse Item', undefined, [choice('infusions', { lt: 'Įdiegimai', en: 'Infusions Known' }, 4, [
      opt('enhancedArcaneFocus', 'Sustiprintas židinys', 'Enhanced Arcane Focus', '+1 burtų atakai.'),
      opt('enhancedDefense', 'Sustiprinta gynyba', 'Enhanced Defense', '+1 ŠK šarvams ar skydui.'),
      opt('enhancedWeapon', 'Sustiprintas ginklas', 'Enhanced Weapon', '+1 ginklui.'),
      opt('homunculusServant', 'Homunkulas', 'Homunculus Servant', 'Mechaninis tarnas.'),
      opt('repeatingShot', 'Kartotinis šūvis', 'Repeating Shot', '+1 nuotoliniam ginklui, be Loading.'),
      opt('replicateMagicItem', 'Magiško daikto kopija', 'Replicate Magic Item', 'Bendras magiškas daiktas.'),
      opt('returningWeapon', 'Grįžtantis ginklas', 'Returning Weapon', '+1 svaidomam ginklui, grįžta.'),
      opt('bagOfHolding', 'Bedugnis krepšys', 'Replicate: Bag of Holding', 'Kopija.'),
    ])]),
    f(3, 'Tinkamas įrankis', 'The Right Tool for the Job'), asi(4), f(6, 'Įrankių meistriškumas', 'Tool Expertise'), f(7, 'Genialumo blyksnis', 'Flash of Genius'),
    asi(8), f(10, 'Magiškų daiktų adeptas', 'Magic Item Adept'), f(11, 'Burtų saugykla', 'Spell-Storing Item'), asi(12),
    f(14, 'Magiškų daiktų žinovas', 'Magic Item Savant'), asi(16), f(18, 'Magiškų daiktų meistras', 'Magic Item Master'), asi(19), f(20, 'Išradimo siela', 'Soul of Artifice'),
  ],
  subclasses: [
    specialist('alchemist', 'Alchemikas', 'Alchemist', 'Eliksyrai ir gydantys mišiniai.', 'Parako ir druskų maišytojas iš Karaliaučiaus.',
      [['healingWord', 'rayOfSickness'], ['flamingSphere', 'melfsAcidArrow'], ['gaseousForm', 'massHealingWord'], ['blight', 'deathWard'], ['cloudkill', 'raiseDead']],
      [f(3, 'Įrankių įgudimas', 'Tool Proficiency', 'Alchemiko reikmenys.', [{ type: 'proficiencyGrant', kind: 'tool', ids: ['alchemistsSupplies'] }]), f(3, 'Eksperimentinis eliksyras', 'Experimental Elixir')]),
    specialist('armorer', 'Šarvadirbys', 'Armorer', 'Magiški šarvai kaip ginklas.', 'Kalvis, nusikalęs šarvus iš Ordino laužo.',
      [['magicMissile', 'thunderwave'], ['mirrorImage', 'shatter'], ['hypnoticPattern', 'lightningBolt'], ['fireShield', 'greaterInvisibility'], ['passwall', 'wallOfForce']],
      [f(3, 'Įrankių įgudimas', 'Tools of the Trade', 'Sunkieji šarvai ir kalvio įrankiai.', [heavy, { type: 'proficiencyGrant', kind: 'tool', ids: ['smithsTools'] }]), f(3, 'Mistiniai šarvai', 'Arcane Armor')]),
    specialist('artillerist', 'Artileristas', 'Artillerist', 'Mistinės patrankos ir sprogstamieji burtai.', 'Broliai Bombardieriai — patrankų meistras!',
      [['shield', 'thunderwave'], ['scorchingRay', 'shatter'], ['fireball', 'windWall'], ['iceStorm', 'wallOfFire'], ['coneOfCold', 'wallOfForce']],
      [f(3, 'Įrankių įgudimas', 'Tool Proficiency', 'Drožėjo įrankiai.', [{ type: 'proficiencyGrant', kind: 'tool', ids: ['woodcarversTools'] }]), f(3, 'Mistinė patranka', 'Eldritch Cannon')]),
    specialist('battleSmith', 'Mūšio kalvis', 'Battle Smith', 'Plieninis gynėjas ir INT atakos.', 'Kalvis su mechaniniu šunimi.',
      [['heroism', 'shield'], ['brandingSmite', 'wardingBond'], ['auraOfVitality', 'conjureBarrage'], ['auraOfPurity', 'fireShield'], ['banishingSmite', 'massCureWounds']],
      [f(3, 'Įrankių įgudimas', 'Tool Proficiency', 'Kalvio įrankiai ir kariškieji ginklai.', [{ type: 'proficiencyGrant', kind: 'tool', ids: ['smithsTools'] }, martial]), f(3, 'Pasiruošęs mūšiui', 'Battle Ready', 'INT atakoms magiškais ginklais.'), f(3, 'Plieninis gynėjas', 'Steel Defender')]),
  ],
  startingEquipment: {
    choices: [
      [{ label: 'Du paprastieji ginklai', items: [{ id: 'any:simple' }, { id: 'any:simple' }] }],
      [{ label: 'Kniedyta brigantina', items: [{ id: 'studdedLeather' }] }, { label: 'Žvyniniai šarvai', items: [{ id: 'scaleMail' }] }],
    ],
    fixed: [{ id: 'crossbowLight' }, { id: 'bolts' }, { id: 'thievesTools' }, { id: 'dungeoneersPack' }],
  },
  startingWealth: { dice: '5d4', multiplier: 10 },
};
