import type { Class } from '../types';
import { asi, choice, f, FIGHTING_STYLES as FS, opt, steps } from './helpers';

const ALL_SKILLS = [
  'acrobatics', 'animalHandling', 'arcana', 'athletics', 'deception', 'history', 'insight', 'intimidation', 'investigation',
  'medicine', 'nature', 'perception', 'performance', 'persuasion', 'religion', 'sleightOfHand', 'stealth', 'survival',
] as const;

const extraAttack = (level: number) => f(level, 'Papildoma ataka', 'Extra Attack', 'Dvi atakos per Atakos veiksmą.');

export const barbarian: Class = {
  id: 'barbarian',
  name: { lt: 'Barbaras', en: 'Barbarian' },
  source: 'PHB',
  hitDie: 12,
  primary: ['str'],
  saves: ['str', 'con'],
  armor: ['light', 'medium', 'shield'],
  weapons: ['simple', 'martial'],
  tools: [],
  skillChoices: { count: 2, from: ['animalHandling', 'athletics', 'intimidation', 'nature', 'perception', 'survival'] },
  subclassLevel: 3,
  subclassLabel: { lt: 'Pirmapradis kelias', en: 'Primal Path' },
  multiclassPrereq: { all: ['str'] },
  features: [
    f(1, 'Įniršis', 'Rage', 'Papildomu veiksmu: pranašumas JĖG metimams, +žala, atsparumas fizinei žalai.', [
      { type: 'resourcePool', id: 'rage', label: { lt: 'Įniršis', en: 'Rage' }, max: 'table:2,2,3,3,3,4,4,4,4,4,4,5,5,5,5,5,6,6,6,99', resetsOn: 'long' },
    ]),
    f(1, 'Bešarvė gynyba', 'Unarmored Defense', 'Be šarvų ŠK = 10 + VIK + IŠT (skydas leidžiamas).', [
      { type: 'acFormula', id: 'barbarianUD', label: 'Bešarvė gynyba', base: 10, abilities: ['dex', 'con'], allowShield: true, requiresNoArmor: true },
    ]),
    f(2, 'Beatodairiška ataka', 'Reckless Attack', 'Tavo atakos su pranašumu, bet ir priešų atakos prieš tave — taip pat.'),
    f(2, 'Pavojaus nuojauta', 'Danger Sense', 'Pranašumas VIK gelbėjimuisi prieš matomus pavojus.'),
    asi(4), extraAttack(5),
    f(5, 'Greitas judėjimas', 'Fast Movement', '+10 pėdų greitis be sunkiųjų šarvų.', [{ type: 'speedModifier', value: 10, requiresNoHeavyArmor: true }]),
    f(7, 'Laukinis instinktas', 'Feral Instinct', 'Pranašumas iniciatyvai.'), asi(8),
    f(9, 'Žiaurus kritinis smūgis', 'Brutal Critical', '+1 ginklo kauliukas kritiniam smūgiui (13 lyg. +2, 17 lyg. +3).'),
    f(11, 'Nenumaldomas įniršis', 'Relentless Rage', 'IŠT gelbėjimasis, kad liktum su 1 gyvybe.'), asi(12),
    f(15, 'Nepaliaujamas įniršis', 'Persistent Rage', 'Įniršis baigiasi tik savo noru.'), asi(16),
    f(18, 'Nenugalima jėga', 'Indomitable Might', 'JĖG patikrinimas ne mažesnis nei JĖG reikšmė.'), asi(19),
    f(20, 'Pirmapradis čempionas', 'Primal Champion', 'JĖG ir IŠT +4 (iki 24).', [{ type: 'statBonus', ability: 'str', value: 4 }, { type: 'statBonus', ability: 'con', value: 4 }]),
  ],
  subclasses: [
    { id: 'berserker', name: { lt: 'Berserko kelias', en: 'Path of the Berserker' }, source: 'PHB', summary: 'Siautulys: papildoma ataka papildomu veiksmu įniršio metu.', features: [f(3, 'Siautulys', 'Frenzy'), f(6, 'Aklas įniršis', 'Mindless Rage'), f(10, 'Bauginanti laikysena', 'Intimidating Presence'), f(14, 'Atpildas', 'Retaliation')], lore: 'Vilkatių kraujo kariai, kuriuos apima žvėries siautulys.' },
    {
      id: 'totemWarrior', name: { lt: 'Totemo kario kelias', en: 'Path of the Totem Warrior' }, source: 'PHB', summary: 'Gyvūno dvasios vedamas karys: lokys, erelis ar vilkas.', lore: 'Girių karys, vedamas lokio, erelio ar vilko dvasios.',
      features: [
        f(3, 'Dvasios ieškotojas', 'Spirit Seeker', 'Ritualais: Žvėries pojūtis ir Kalba su žvėrimis.'),
        f(3, 'Totemo dvasia', 'Totem Spirit', undefined, [choice('totemSpirit', { lt: 'Totemo dvasia', en: 'Totem Spirit' }, 1, [
          opt('bear', 'Lokys', 'Bear', 'Įniršio metu atsparumas visai žalai, išskyrus psichinę.'),
          opt('eagle', 'Erelis', 'Eagle', 'Papildomu veiksmu spurtas; priešai turi nepalankumą progos atakoms.'),
          opt('wolf', 'Vilkas', 'Wolf', 'Sąjungininkai turi pranašumą atakuoti šalia tavęs esančius priešus.'),
        ])]),
        f(6, 'Žvėries aspektas', 'Aspect of the Beast'), f(10, 'Dvasių keliautojas', 'Spirit Walker'), f(14, 'Totemo sąsaja', 'Totemic Attunement'),
      ],
    },
  ],
  startingEquipment: {
    choices: [
      [{ label: 'Bardišius', items: [{ id: 'greataxe' }] }, { label: 'Bet kuris karo artimos kovos ginklas', items: [{ id: 'any:martialMelee' }] }],
      [{ label: 'Du kirveliai', items: [{ id: 'handaxe', qty: 2 }] }, { label: 'Bet kuris paprastasis ginklas', items: [{ id: 'any:simple' }] }],
    ],
    fixed: [{ id: 'explorersPack' }, { id: 'javelin', qty: 4 }],
  },
  startingWealth: { dice: '2d4', multiplier: 10 },
};

export const fighter: Class = {
  id: 'fighter',
  name: { lt: 'Karys', en: 'Fighter' },
  source: 'PHB',
  hitDie: 10,
  primary: ['str', 'dex'],
  saves: ['str', 'con'],
  armor: ['light', 'medium', 'heavy', 'shield'],
  weapons: ['simple', 'martial'],
  tools: [],
  skillChoices: { count: 2, from: ['acrobatics', 'animalHandling', 'athletics', 'history', 'insight', 'intimidation', 'perception', 'survival'] },
  subclassLevel: 3,
  subclassLabel: { lt: 'Karinis archetipas', en: 'Martial Archetype' },
  multiclassPrereq: { any: ['str', 'dex'] },
  features: [
    f(1, 'Kovos stilius', 'Fighting Style', undefined, [choice('fighterStyle', { lt: 'Kovos stilius', en: 'Fighting Style' }, 1, Object.values(FS).filter((o) => o.id !== 'blessedWarrior'))]),
    f(1, 'Antrasis kvėpavimas', 'Second Wind', 'Papildomu veiksmu atgauna 1d10 + lygis gyvybių.', [
      { type: 'resourcePool', id: 'secondWind', label: { lt: 'Antrasis kvėpavimas', en: 'Second Wind' }, max: '1', resetsOn: 'short' },
    ]),
    f(2, 'Jėgų antplūdis', 'Action Surge', 'Dar vienas veiksmas per ėjimą (nuo 17 lyg. — du kartus).', [
      { type: 'resourcePool', id: 'actionSurge', label: { lt: 'Jėgų antplūdis', en: 'Action Surge' }, max: 'table:0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,2,2,2,2', resetsOn: 'short' },
    ]),
    asi(4), extraAttack(5), asi(6), asi(8),
    f(9, 'Nepalaužiamas', 'Indomitable', 'Permeta nepavykusį gelbėjimąsi.'),
    f(11, 'Papildoma ataka (2)', 'Extra Attack (2)', 'Trys atakos.'), asi(12), asi(14), asi(16),
    asi(19), f(20, 'Papildoma ataka (3)', 'Extra Attack (3)', 'Keturios atakos.'),
  ],
  subclasses: [
    { id: 'champion', name: { lt: 'Čempionas', en: 'Champion' }, source: 'PHB', summary: 'Kritiniai smūgiai išmetus 19–20, fizinis tobulumas.', lore: 'Bajoras raitelis, išgarsėjęs turnyruose ir mūšiuose.', features: [f(3, 'Patobulintas kritinis smūgis', 'Improved Critical'), f(7, 'Puikus atletas', 'Remarkable Athlete'), f(10, 'Papildomas kovos stilius', 'Additional Fighting Style'), f(15, 'Tobulas kritinis smūgis', 'Superior Critical'), f(18, 'Išlikėjas', 'Survivor')] },
    {
      id: 'battleMaster', name: { lt: 'Mūšio meistras', en: 'Battle Master' }, source: 'PHB', summary: 'Manevrai ir manevrų kauliukai.', lore: 'Ordino perbėgėlis, išmokęs riterių taktikos.',
      features: [
        f(3, 'Kovinė persvara', 'Combat Superiority', '4 manevrų kauliukai (d8).', [
          { type: 'resourcePool', id: 'superiority', label: { lt: 'Manevrų kauliukai', en: 'Superiority Dice' }, max: 'table:0,0,4,4,4,4,5,5,5,5,5,5,5,5,6,6,6,6,6,6', die: 'd8', resetsOn: 'short' },
          choice('maneuvers', { lt: 'Manevrai', en: 'Maneuvers' }, 3, [
            opt('commandersStrike', 'Vado smūgis', "Commander's Strike", 'Sąjungininkas atakuoja tavo vietoje.'),
            opt('disarming', 'Nuginklavimas', 'Disarming Attack', 'Priešas išmeta daiktą.'),
            opt('distracting', 'Blaškymas', 'Distracting Strike', 'Kitas sąjungininkas gauna pranašumą.'),
            opt('evasiveFootwork', 'Išsisukinėjimas', 'Evasive Footwork', '+kauliukas prie ŠK judant.'),
            opt('feinting', 'Apgaulingas smūgis', 'Feinting Attack', 'Pranašumas atakai.'),
            opt('goading', 'Erzinimas', 'Goading Attack', 'Priešas gauna nepalankumą atakuoti kitus.'),
            opt('lunging', 'Išpuolis', 'Lunging Attack', 'Ataka siekia 5 pėdomis toliau.'),
            opt('maneuvering', 'Manevravimas', 'Maneuvering Attack', 'Sąjungininkas pasislenka saugiai.'),
            opt('menacing', 'Grasinimas', 'Menacing Attack', 'Priešas išsigąsta.'),
            opt('parry', 'Atrėmimas', 'Parry', 'Sumažina gautą žalą.'),
            opt('precision', 'Taiklumas', 'Precision Attack', '+kauliukas atakos metimui.'),
            opt('pushing', 'Pastūmimas', 'Pushing Attack', 'Nustumia 15 pėdų.'),
            opt('rally', 'Sutelkimas', 'Rally', 'Sąjungininkui laikinos gyvybės.'),
            opt('riposte', 'Kontrataka', 'Riposte', 'Reakcija atakuoti priešui prašovus.'),
            opt('sweeping', 'Platus kirtis', 'Sweeping Attack', 'Žala antram priešui.'),
            opt('trip', 'Parvertimas', 'Trip Attack', 'Priešas parkrenta.'),
          ]),
        ]),
        f(3, 'Karo meno mokinys', 'Student of War', 'Vieni amatininko įrankiai.', [{ type: 'proficiencyChoice', id: 'studentOfWar', kind: 'tool', count: 1 }]),
        f(7, 'Pažink priešą', 'Know Your Enemy'), f(10, 'Didesnė kovinė persvara', 'Improved Combat Superiority'), f(15, 'Nenumaldomas', 'Relentless'),
      ],
    },
    {
      id: 'eldritchKnight', name: { lt: 'Mistinis riteris', en: 'Eldritch Knight' }, source: 'PHB', summary: 'Karys, mokantis apsaugos ir stichijų burtų (INT).', lore: 'Vienuolyne mokęsis riteris, pavogęs burtų knygą.',
      spellcasting: { ability: 'int', model: 'known', progression: 'third', list: 'wizard', schools: ['abj', 'evo'], cantrips: steps([3, 2], [10, 3]), spellsKnown: [0, 0, 3, 4, 4, 4, 5, 6, 6, 7, 8, 8, 9, 10, 10, 11, 11, 11, 12, 13] },
      features: [f(3, 'Burtai', 'Spellcasting'), f(3, 'Ginklo ryšys', 'Weapon Bond'), f(7, 'Karo magija', 'War Magic'), f(10, 'Mistinis smūgis', 'Eldritch Strike'), f(15, 'Mistinis šuolis', 'Arcane Charge'), f(18, 'Patobulinta karo magija', 'Improved War Magic')],
    },
  ],
  startingEquipment: {
    choices: [
      [{ label: 'Grandininiai šarvai', items: [{ id: 'chainMail' }] }, { label: 'Odiniai šarvai, ilgasis lankas ir 20 strėlių', items: [{ id: 'leather' }, { id: 'longbow' }, { id: 'arrows' }] }],
      [{ label: 'Karo ginklas ir skydas', items: [{ id: 'any:martial' }, { id: 'shield' }] }, { label: 'Du karo ginklai', items: [{ id: 'any:martial' }, { id: 'any:martial' }] }],
      [{ label: 'Lengvasis arbaletas ir 20 arbaleto strėlių', items: [{ id: 'crossbowLight' }, { id: 'bolts' }] }, { label: 'Du kirveliai', items: [{ id: 'handaxe', qty: 2 }] }],
      [{ label: 'Urvų tyrinėtojo rinkinys', items: [{ id: 'dungeoneersPack' }] }, { label: 'Keliautojo rinkinys', items: [{ id: 'explorersPack' }] }],
    ],
    fixed: [],
  },
  startingWealth: { dice: '5d4', multiplier: 10 },
};

const monkMove = (level: number, bonus: number) =>
  f(level, 'Bešarvis judėjimas', 'Unarmored Movement', `+${bonus} pėdų greitis be šarvų ir skydo.`, [{ type: 'speedModifier', value: level === 2 ? 10 : 5, requiresNoArmor: true }]);

export const monk: Class = {
  id: 'monk',
  name: { lt: 'Vienuolis', en: 'Monk' },
  source: 'PHB',
  hitDie: 8,
  primary: ['dex', 'wis'],
  saves: ['str', 'dex'],
  armor: [],
  weapons: ['simple', 'shortsword'],
  tools: [],
  skillChoices: { count: 2, from: ['acrobatics', 'athletics', 'history', 'insight', 'religion', 'stealth'] },
  subclassLevel: 3,
  subclassLabel: { lt: 'Vienuolių tradicija', en: 'Monastic Tradition' },
  multiclassPrereq: { all: ['dex', 'wis'] },
  features: [
    f(1, 'Bešarvė gynyba', 'Unarmored Defense', 'Be šarvų ir skydo ŠK = 10 + VIK + IŠM.', [
      { type: 'acFormula', id: 'monkUD', label: 'Bešarvė gynyba', base: 10, abilities: ['dex', 'wis'], allowShield: false, requiresNoArmor: true },
    ]),
    f(1, 'Kovos menai', 'Martial Arts', 'VIK smūgiams vienuolio ginklais, d4 smūgio kauliukas (didėja).'),
    f(1, 'Amato įrankis', 'Tool Proficiency', 'Vieni amatininko įrankiai arba muzikos instrumentas.', [{ type: 'proficiencyChoice', id: 'monkTool', kind: 'tool', count: 1 }]),
    f(2, 'Ki', 'Ki', 'Ki taškai = vienuolio lygis.', [{ type: 'resourcePool', id: 'ki', label: { lt: 'Ki taškai', en: 'Ki Points' }, max: 'level', resetsOn: 'short' }]),
    monkMove(2, 10),
    f(3, 'Strėlių atrėmimas', 'Deflect Missiles'), asi(4), f(4, 'Lėtas kritimas', 'Slow Fall'),
    extraAttack(5), f(5, 'Apsvaiginantis smūgis', 'Stunning Strike'), monkMove(6, 15),
    f(6, 'Ki sustiprinti smūgiai', 'Ki-Empowered Strikes'), f(7, 'Išsisukinėjimas', 'Evasion'), f(7, 'Proto ramybė', 'Stillness of Mind'), asi(8),
    monkMove(10, 20), f(10, 'Kūno tyrumas', 'Purity of Body'), asi(12), f(13, 'Saulės ir mėnulio kalba', 'Tongue of the Sun and Moon'),
    monkMove(14, 25), f(14, 'Deimantinė siela', 'Diamond Soul'), f(15, 'Amžinasis kūnas', 'Timeless Body'), asi(16),
    monkMove(18, 30), f(18, 'Bekūnis pavidalas', 'Empty Body'), asi(19), f(20, 'Tobula savitvarda', 'Perfect Self'),
  ],
  subclasses: [
    { id: 'openHand', name: { lt: 'Atviro delno kelias', en: 'Way of the Open Hand' }, source: 'PHB', summary: 'Parvertimai, nustūmimai ir gydymas.', lore: 'Bizantijos piligrimų atneštas kovos be ginklo menas.', features: [f(3, 'Atviro delno technika', 'Open Hand Technique'), f(6, 'Kūno atkūrimas', 'Wholeness of Body'), f(11, 'Ramybė', 'Tranquility'), f(17, 'Virpantis delnas', 'Quivering Palm')] },
    { id: 'shadow', name: { lt: 'Šešėlio kelias', en: 'Way of Shadow' }, source: 'PHB', summary: 'Šešėlių magija ir teleportacija tamsoje.', lore: '„Kūlgrindų bėgikas“, nematomas naktį.', features: [f(3, 'Šešėlio menai', 'Shadow Arts'), f(6, 'Šešėlio žingsnis', 'Shadow Step'), f(11, 'Šešėlio apsiaustas', 'Cloak of Shadows'), f(17, 'Akimirkos meistras', 'Opportunist')] },
    { id: 'fourElements', name: { lt: 'Keturių stichijų kelias', en: 'Way of the Four Elements' }, source: 'PHB', summary: 'Ki paverčiamas stichijų magija.', lore: 'Ugnies, vandens, vėjo ir žemės kelias — senųjų žynių mokinys.', features: [f(3, 'Stichijų mokinys', 'Disciple of the Elements')] },
  ],
  startingEquipment: {
    choices: [
      [{ label: 'Trumpasis kalavijas', items: [{ id: 'shortsword' }] }, { label: 'Bet kuris paprastasis ginklas', items: [{ id: 'any:simple' }] }],
      [{ label: 'Urvų tyrinėtojo rinkinys', items: [{ id: 'dungeoneersPack' }] }, { label: 'Keliautojo rinkinys', items: [{ id: 'explorersPack' }] }],
    ],
    fixed: [{ id: 'dart', qty: 10 }],
  },
  startingWealth: { dice: '5d4', multiplier: 1 },
};

export const rogue: Class = {
  id: 'rogue',
  name: { lt: 'Šelmis', en: 'Rogue' },
  source: 'PHB',
  hitDie: 8,
  primary: ['dex'],
  saves: ['dex', 'int'],
  armor: ['light'],
  weapons: ['simple', 'crossbowHand', 'longsword', 'rapier', 'shortsword'],
  tools: ['thievesTools'],
  skillChoices: { count: 4, from: ['acrobatics', 'athletics', 'deception', 'insight', 'intimidation', 'investigation', 'perception', 'performance', 'persuasion', 'sleightOfHand', 'stealth'] },
  subclassLevel: 3,
  subclassLabel: { lt: 'Šelmio archetipas', en: 'Roguish Archetype' },
  multiclassPrereq: { all: ['dex'] },
  features: [
    f(1, 'Meistriškumas', 'Expertise', 'Dviguba įgudimo premija dviem įgūdžiams (arba vagies įrankiams).', [{ type: 'expertiseChoice', id: 'rogueExpertise1', count: 2, includeThievesTools: true }]),
    f(1, 'Klastingas smūgis', 'Sneak Attack', 'Papildoma žala ⌈lygis/2⌉d6.'),
    f(1, 'Kontrabandininkų šnekta', "Thieves' Cant", 'Slapta kalba.', [{ type: 'proficiencyGrant', kind: 'language', ids: ['thievesCant'] }]),
    f(2, 'Gudrus veiksmas', 'Cunning Action', 'Papildomu veiksmu — spurtas, atsitraukimas arba slėpimasis.'),
    asi(4), f(5, 'Nepaprastas išsisukimas', 'Uncanny Dodge'),
    f(6, 'Meistriškumas', 'Expertise', 'Dar du įgūdžiai.', [{ type: 'expertiseChoice', id: 'rogueExpertise6', count: 2, includeThievesTools: true }]),
    f(7, 'Išsisukinėjimas', 'Evasion'), asi(8), asi(10), f(11, 'Patikimas talentas', 'Reliable Talent'), asi(12),
    f(14, 'Aklasis pojūtis', 'Blindsense'), f(15, 'Nepavaldi sąmonė', 'Slippery Mind', 'IŠM gelbėjimasis.', [{ type: 'proficiencyGrant', kind: 'save', ids: ['wis'] }]),
    asi(16), f(18, 'Nepagaunamas', 'Elusive'), asi(19), f(20, 'Sėkmės smūgis', 'Stroke of Luck'),
  ],
  subclasses: [
    { id: 'thief', name: { lt: 'Vagis', en: 'Thief' }, source: 'PHB', summary: 'Greitos rankos, laipiojimas, stebuklingų daiktų naudojimas.', lore: 'Arklių vagis ar kontrabandininkas pelkių takais.', features: [f(3, 'Greitos rankos', 'Fast Hands'), f(3, 'Laipiotojas', 'Second-Story Work'), f(9, 'Tobulas sėlinimas', 'Supreme Sneak'), f(13, 'Stebuklingų daiktų naudojimas', 'Use Magic Device'), f(17, 'Vagies refleksai', "Thief's Reflexes")] },
    { id: 'assassin', name: { lt: 'Žudikas', en: 'Assassin' }, source: 'PHB', summary: 'Pasalos, nuodai ir svetimos tapatybės.', lore: 'Ordino ar bajorų tarybos samdomas peilis.', features: [f(3, 'Papildomi įgudimai', 'Bonus Proficiencies', 'Persirengimo ir nuodytojo rinkiniai.', [{ type: 'proficiencyGrant', kind: 'tool', ids: ['disguiseKit', 'poisonersKit'] }]), f(3, 'Žudymas', 'Assassinate'), f(9, 'Įsiskverbimas', 'Infiltration Expertise'), f(13, 'Apsimetėlis', 'Impostor'), f(17, 'Mirtinas smūgis', 'Death Strike')] },
    {
      id: 'arcaneTrickster', name: { lt: 'Mistinis apgavikas', en: 'Arcane Trickster' }, source: 'PHB', summary: 'Iliuzijos ir kerėjimai (INT) bei Mago rankos gudrybės.', lore: 'Klajojantis „žynys“, mokantis tikrų kerų.',
      spellcasting: { ability: 'int', model: 'known', progression: 'third', list: 'wizard', schools: ['ill', 'enc'], cantrips: steps([3, 3], [10, 4]), spellsKnown: [0, 0, 3, 4, 4, 4, 5, 6, 6, 7, 8, 8, 9, 10, 10, 11, 11, 11, 12, 13] },
      features: [f(3, 'Burtai', 'Spellcasting', 'Mago ranka ir dar du burteliai.', [{ type: 'spellGrant', spells: ['mageHand'], mode: 'known', ability: 'int' }]), f(3, 'Mago rankos gudrybės', 'Mage Hand Legerdemain'), f(9, 'Magiška pasala', 'Magical Ambush'), f(13, 'Universalus apgavikas', 'Versatile Trickster'), f(17, 'Burtų vagis', 'Spell Thief')],
    },
  ],
  startingEquipment: {
    choices: [
      [{ label: 'Estokas', items: [{ id: 'rapier' }] }, { label: 'Trumpasis kalavijas', items: [{ id: 'shortsword' }] }],
      [{ label: 'Trumpasis lankas ir 20 strėlių', items: [{ id: 'shortbow' }, { id: 'arrows' }, { id: 'quiver' }] }, { label: 'Trumpasis kalavijas', items: [{ id: 'shortsword' }] }],
      [{ label: 'Įsilaužėlio rinkinys', items: [{ id: 'burglarsPack' }] }, { label: 'Urvų tyrinėtojo rinkinys', items: [{ id: 'dungeoneersPack' }] }, { label: 'Keliautojo rinkinys', items: [{ id: 'explorersPack' }] }],
    ],
    fixed: [{ id: 'leather' }, { id: 'dagger', qty: 2 }, { id: 'thievesTools' }],
  },
  startingWealth: { dice: '4d4', multiplier: 10 },
};

export const ranger: Class = {
  id: 'ranger',
  name: { lt: 'Šaulys', en: 'Ranger' },
  source: 'PHB',
  hitDie: 10,
  primary: ['dex', 'wis'],
  saves: ['str', 'dex'],
  armor: ['light', 'medium', 'shield'],
  weapons: ['simple', 'martial'],
  tools: [],
  skillChoices: { count: 3, from: ['animalHandling', 'athletics', 'insight', 'investigation', 'nature', 'perception', 'stealth', 'survival'] },
  subclassLevel: 3,
  subclassLabel: { lt: 'Šaulio archetipas', en: 'Ranger Archetype' },
  multiclassPrereq: { all: ['dex', 'wis'] },
  spellcasting: { ability: 'wis', model: 'known', progression: 'half', list: 'ranger', spellsKnown: [0, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11] },
  features: [
    f(1, 'Prisiekęs priešas', 'Favored Enemy', 'Pranašumas sekant pasirinktus priešus; papildoma kalba. (Arba TCoE Pažymėtas priešas.)', [
      { type: 'languageSlots', count: 1 },
      choice('favoredEnemy', { lt: 'Prisiekęs priešas', en: 'Favored Enemy' }, 1, [
        opt('humanoidsOrder', 'Ordino riteriai ir kirtėjai', 'Humanoids (two races)', 'Du humanoidų tipai, pvz., žmonės ir…'),
        opt('beasts', 'Žvėrys', 'Beasts', 'Vilkai, lokiai, šernai.'),
        opt('fey', 'Laumės ir fėjos', 'Fey', 'Laumės, kaukai.'),
        opt('fiends', 'Velniai', 'Fiends', 'Velnias ir jo tarnai.'),
        opt('undead', 'Vėlės ir numirėliai', 'Undead', 'Vėlės, vaiduokliai.'),
        opt('monstrosities', 'Pabaisos', 'Monstrosities', 'Vilkatai, slibinai.'),
        opt('favoredFoe', 'Pažymėtas priešas (TCoE)', 'Favored Foe (TCoE)', 'Pažymėtas taikinys gauna papildomą žalą d4.'),
      ]),
    ]),
    f(1, 'Gamtos tyrinėtojas', 'Natural Explorer', 'Gimtasis kraštovaizdis (arba TCoE Miklus tyrinėtojas).', [
      choice('favoredTerrain', { lt: 'Gimtasis kraštovaizdis', en: 'Favored Terrain' }, 1, [
        opt('forest', 'Giria', 'Forest', 'Žemaičių girios.'), opt('swamp', 'Pelkės', 'Swamp', 'Kūlgrindos ir pelkės.'),
        opt('coast', 'Pajūris', 'Coast', 'Baltijos pakrantė ir Kuršių marios.'), opt('grassland', 'Lygumos', 'Grassland', 'Laukai ir pievos.'),
        opt('hill', 'Kalvos', 'Hill', 'Žemaičių aukštumos.'), opt('arctic', 'Šiaurė', 'Arctic', 'Žiemos keliai.'),
        opt('deftExplorer', 'Miklus tyrinėtojas (TCoE)', 'Deft Explorer (TCoE)', 'Meistriškumas vienam įgūdžiui ir dvi kalbos.', [{ type: 'expertiseChoice', id: 'deftExplorer', count: 1 }, { type: 'languageSlots', count: 2 }]),
      ]),
    ]),
    f(2, 'Kovos stilius', 'Fighting Style', undefined, [choice('rangerStyle', { lt: 'Kovos stilius', en: 'Fighting Style' }, 1, [FS.archery, FS.defense, FS.dueling, FS.twoWeapon, FS.blindFighting, FS.thrownWeapon])]),
    f(2, 'Burtai', 'Spellcasting'), f(3, 'Pirmapradė nuojauta', 'Primeval Awareness'), asi(4), extraAttack(5), asi(8),
    f(8, 'Žemės žingsnis', "Land's Stride"), f(10, 'Slėpimasis visų akyse', 'Hide in Plain Sight'), asi(12), f(14, 'Išnykimas', 'Vanish'),
    asi(16), f(18, 'Laukiniai pojūčiai', 'Feral Senses'), asi(19), f(20, 'Priešų naikintojas', 'Foe Slayer'),
  ],
  subclasses: [
    { id: 'hunter', name: { lt: 'Medžiotojas', en: 'Hunter' }, source: 'PHB', summary: 'Specializacija prieš milžinus, ordas ir kolosus.', lore: 'Drevių bitininkas ir vilkų medžiotojas.', features: [f(3, 'Medžiotojo grobis', "Hunter's Prey"), f(7, 'Gynybos taktika', 'Defensive Tactics'), f(11, 'Daugybinė ataka', 'Multiattack'), f(15, 'Aukščiausioji medžiotojo gynyba', "Superior Hunter's Defense")] },
    { id: 'beastMaster', name: { lt: 'Žvėrių valdovas', en: 'Beast Master' }, source: 'PHB', summary: 'Kovoja kartu su žvėrimi palydovu.', lore: 'Šaulys su vilku, lūšimi ar sakalu.', features: [f(3, 'Šaulio palydovas', "Ranger's Companion"), f(7, 'Išskirtinis dresavimas', 'Exceptional Training'), f(11, 'Žvėriškas įniršis', 'Bestial Fury'), f(15, 'Bendri burtai', 'Share Spells')] },
  ],
  startingEquipment: {
    choices: [
      [{ label: 'Žvyniniai šarvai', items: [{ id: 'scaleMail' }] }, { label: 'Odiniai šarvai', items: [{ id: 'leather' }] }],
      [{ label: 'Du trumpieji kalavijai', items: [{ id: 'shortsword', qty: 2 }] }, { label: 'Du paprastieji artimos kovos ginklai', items: [{ id: 'any:simpleMelee' }, { id: 'any:simpleMelee' }] }],
      [{ label: 'Urvų tyrinėtojo rinkinys', items: [{ id: 'dungeoneersPack' }] }, { label: 'Keliautojo rinkinys', items: [{ id: 'explorersPack' }] }],
    ],
    fixed: [{ id: 'longbow' }, { id: 'quiver' }, { id: 'arrows' }],
  },
  startingWealth: { dice: '5d4', multiplier: 10 },
};

const oath = (id: string, lt: string, en: string, summary: string, lore: string, spells: string[][], deities: string[]) => ({
  id, name: { lt, en }, source: 'PHB' as const, summary, lore, deitySynergy: deities,
  bonusSpells: spells.map((s, i) => ({ level: [3, 5, 9, 13, 17][i], spells: s })),
  features: [f(3, 'Priesaikos burtai', 'Oath Spells'), f(3, 'Dieviškoji galia', 'Channel Divinity', 'Kartą per trumpą ar ilgą poilsį.', [{ type: 'resourcePool', id: 'channelDivinity', label: { lt: 'Dieviškoji galia', en: 'Channel Divinity' }, max: '1', resetsOn: 'short' }]), f(7, 'Aura', 'Aura'), f(15, 'Priesaikos savybė', 'Oath Feature'), f(20, 'Galutinis pavidalas', 'Capstone')],
});

export const paladin: Class = {
  id: 'paladin',
  name: { lt: 'Paladinas', en: 'Paladin' },
  source: 'PHB',
  hitDie: 10,
  primary: ['str', 'cha'],
  saves: ['wis', 'cha'],
  armor: ['light', 'medium', 'heavy', 'shield'],
  weapons: ['simple', 'martial'],
  tools: [],
  skillChoices: { count: 2, from: ['athletics', 'insight', 'intimidation', 'medicine', 'persuasion', 'religion'] },
  subclassLevel: 3,
  subclassLabel: { lt: 'Šventoji priesaika', en: 'Sacred Oath' },
  multiclassPrereq: { all: ['str', 'cha'] },
  spellcasting: { ability: 'cha', model: 'prepared', progression: 'half', list: 'paladin' },
  features: [
    f(1, 'Dieviškasis pojūtis', 'Divine Sense', '1 + CHA kartų per ilgą poilsį.', [{ type: 'resourcePool', id: 'divineSense', label: { lt: 'Dieviškasis pojūtis', en: 'Divine Sense' }, max: '1+mod:cha', resetsOn: 'long' }]),
    f(1, 'Rankų uždėjimas', 'Lay on Hands', 'Gydymo atsarga = 5 × lygis.', [{ type: 'resourcePool', id: 'layOnHands', label: { lt: 'Rankų uždėjimas', en: 'Lay on Hands' }, max: 'level*5', resetsOn: 'long' }]),
    f(2, 'Kovos stilius', 'Fighting Style', undefined, [choice('paladinStyle', { lt: 'Kovos stilius', en: 'Fighting Style' }, 1, [FS.defense, FS.dueling, FS.greatWeapon, FS.protection, FS.blindFighting, FS.interception, FS.blessedWarrior])]),
    f(2, 'Burtai', 'Spellcasting'), f(2, 'Dieviškasis smūgis', 'Divine Smite'), f(3, 'Dieviška sveikata', 'Divine Health'),
    asi(4), extraAttack(5), f(6, 'Apsaugos aura', 'Aura of Protection', '+CHA gelbėjimuisi sąjungininkams.'), asi(8),
    f(10, 'Drąsos aura', 'Aura of Courage'), f(11, 'Patobulintas dieviškasis smūgis', 'Improved Divine Smite'), asi(12),
    f(14, 'Valantis prisilietimas', 'Cleansing Touch'), asi(16), asi(19),
  ],
  subclasses: [
    oath('devotion', 'Pasišventimo priesaika', 'Oath of Devotion', 'Garbė, teisingumas, gailestingumas.', 'Krikščionis riteris ar Perkūno teisingumo saugotojas.',
      [['protectionFromEvilAndGood', 'sanctuary'], ['lesserRestoration', 'zoneOfTruth'], ['beaconOfHope', 'dispelMagic'], ['freedomOfMovement', 'guardianOfFaith'], ['commune', 'flameStrike']], ['perkunas', 'dievas']),
    oath('ancients', 'Senolių priesaika', 'Oath of the Ancients', 'Šviesos, gyvybės ir gamtos saugotojas.', 'Priesaika šventajai giraitei ir Žemynai.',
      [['ensnaringStrike', 'speakWithAnimals'], ['mistyStep', 'moonbeam'], ['plantGrowth', 'protectionFromEnergy'], ['iceStorm', 'stoneskin'], ['commune', 'treeStride']], ['zemyna', 'medine', 'gabija', 'austeja']),
    oath('vengeance', 'Keršto priesaika', 'Oath of Vengeance', 'Bausmė didžiausiems nusikaltėliams.', 'Priesaika atkeršyti Ordinui už sudegintą kaimą.',
      [['bane', 'huntersMark'], ['holdPerson', 'mistyStep'], ['haste', 'protectionFromEnergy'], ['banishment', 'dimensionDoor'], ['holdMonster', 'scrying']], ['perkunas', 'giltine', 'velnias']),
  ],
  startingEquipment: {
    choices: [
      [{ label: 'Karo ginklas ir skydas', items: [{ id: 'any:martial' }, { id: 'shield' }] }, { label: 'Du karo ginklai', items: [{ id: 'any:martial' }, { id: 'any:martial' }] }],
      [{ label: 'Penkios sulicos', items: [{ id: 'javelin', qty: 5 }] }, { label: 'Paprastasis artimos kovos ginklas', items: [{ id: 'any:simpleMelee' }] }],
      [{ label: 'Vaidilos rinkinys', items: [{ id: 'priestsPack' }] }, { label: 'Keliautojo rinkinys', items: [{ id: 'explorersPack' }] }],
    ],
    fixed: [{ id: 'chainMail' }, { id: 'holySymbol' }],
  },
  startingWealth: { dice: '5d4', multiplier: 10 },
};

export { ALL_SKILLS };
