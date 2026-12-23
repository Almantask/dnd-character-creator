/**
 * Spell recommendations for every spell in the catalog (levels 0–5).
 * A spell is recommended when it is mechanically strong OR unlocks meaningful
 * player agency, creative problem-solving, and roleplay freedom at the table.
 */
import type { Label } from '../types';

export interface SpellGuide {
  recommended: boolean;
  reason: Label;
}

export const SPELL_GUIDES: Record<string, SpellGuide> = {
  // -------------------------------------------------------------------------
  // Cantrips (0 level)
  // -------------------------------------------------------------------------
  acidSplash: {
    recommended: false,
    reason: {
      lt: 'Silpnesnė žala nei Ugnies strėlės ar Šalčio spindulio ir reikalauja dviejų greta stovinčių priešų; verta tik jei dažnai kovoji su tankiais būriais.',
      en: 'Lower damage than Fire Bolt or Ray of Frost and needs two adjacent foes; only worth considering if you constantly face clustered enemies.',
    },
  },
  bladeWard: {
    recommended: false,
    reason: {
      lt: 'Sunaudoja visą veiksmą tik vieno raundo gynybai — beveik visada naudingiau pasirinkti Išsisukimo (Dodge) veiksmą arba pulti.',
      en: 'Spends your whole action for one round of defense — taking the Dodge action or attacking is almost always stronger.',
    },
  },
  chillTouch: {
    recommended: true,
    reason: {
      lt: 'Stiprus 120 pėd. puolamasis burtelis: sustabdo priešo gydymąsi ir susilpnina numirėlius, kas kovoje dažnai pakeičia baigtį.',
      en: 'Strong 120 ft. attack cantrip that shuts down enemy healing and debuffs undead — a clutch tool in tough fights.',
    },
  },
  dancingLights: {
    recommended: false,
    reason: {
      lt: 'Reikalauja susikaupimo ir skleidžia tik blankią šviesą; daugumai veikėjų praktiškesnė paprasta Šviesa (Light), nebent nori judančių masalų.',
      en: 'Requires concentration and only casts dim light; regular Light is usually more practical unless you want moving decoys.',
    },
  },
  druidcraft: {
    recommended: true,
    reason: {
      lt: 'Atrakina daug kūrybiško roleplay: orų numatymas kelionėje, signalai garsais ar kvapais, užgesinti deglai ir gyvi gamtos ženklai.',
      en: 'Unlocks rich nature roleplay and utility: weather forecasting on the road, sensory signals, snuffing torches, and blooming omens.',
    },
  },
  eldritchBlast: {
    recommended: true,
    reason: {
      lt: 'Stipriausias puolamasis burtelis žaidime: retai atremiama jėgos žala, didelis nuotolis ir keli atskiri spinduliai kylant lygiui.',
      en: 'The strongest damage cantrip in 5e: rarely resisted force damage, huge range, and multiple separate beams as you level up.',
    },
  },
  fireBolt: {
    recommended: true,
    reason: {
      lt: 'Patikimas pagrindinis puolamasis burtelis su 120 pėd. nuotoliu, didele 1d10 ugnies žala ir galimybe uždegti daiktus aplinkoje.',
      en: 'Dependable bread-and-butter attack cantrip with 120 ft. range, high 1d10 fire damage, and the ability to ignite objects.',
    },
  },
  friends: {
    recommended: false,
    reason: {
      lt: 'Po minutės taikinys supranta buvęs apkerėtas ir tampa priešiškas — rizikingas derybose, nebent iškart pasišalini arba keiti išvaizdą.',
      en: 'After a minute the target knows you used magic and turns hostile — risky in diplomacy unless paired with disguises and a quick exit.',
    },
  },
  guidance: {
    recommended: true,
    reason: {
      lt: 'Vienas naudingiausių burtelių visame žaidime: +1d4 beveik kiekvienam patikrinimui už kovos ribų — spynoms, žvalgybai, deryboms ir žinioms.',
      en: 'One of the best cantrips in the game: +1d4 to nearly every out-of-combat ability check — locks, scouting, diplomacy, and lore.',
    },
  },
  light: {
    recommended: true,
    reason: {
      lt: 'Nepakeičiamas tyrinėjant tamsius požemius be tamsoregės: palieka laisvas rankas kovai ir nereikalauja susikaupimo.',
      en: 'Essential for dungeon delving without darkvision: keeps hands free for weapons or shields and takes no concentration.',
    },
  },
  mageHand: {
    recommended: true,
    reason: {
      lt: 'Atrakina didžiulę kūrybinę laisvę: saugiai tikrini spąstus, atidarai duris per atstumą, nuneši raktą ar atlieki gudrius triukus be rizikos.',
      en: 'Unlocks huge creative freedom: test traps from safety, open doors, pass keys, and pull off clever tricks without putting yourself at risk.',
    },
  },
  mending: {
    recommended: true,
    reason: {
      lt: 'Atrakina išradingą problemų sprendimą ir roleplay: sutaisai nutrūkusią virvę, sulūžusį raktą, nuplėštą antspaudą ar sugadintą įrangą.',
      en: 'Opens up clever problem-solving and roleplay: repair cut ropes, snapped keys, broken seals, torn cloaks, or damaged gear.',
    },
  },
  message: {
    recommended: true,
    reason: {
      lt: 'Suteikia taktinę ir roleplay laisvę: tyliai derini veiksmus su žvalgu, perspėji draugą derybose ar perduodi slaptus žodžius pro kliūtis.',
      en: 'Unlocks tactical and roleplay freedom: coordinate quietly with a scout, warn allies mid-negotiation, or whisper past obstacles.',
    },
  },
  minorIllusion: {
    recommended: true,
    reason: {
      lt: 'Vienas kūrybiškiausių burtelių žaidime: sukuri priedangą, atitrauki sargybinį garsu, parodai žemėlapį ar surengi apgaulę be burtų krūvių.',
      en: 'One of the most creative cantrips in 5e: conjure cover, distract guards with sound, project maps, or stage tricks at zero slot cost.',
    },
  },
  poisonSpray: {
    recommended: false,
    reason: {
      lt: 'Labai trumpas 10 pėd. nuotolis, stiprus priešų IŠT gelbėjimasis ir nuodų žala, kuriai atspari daugybė pabaisų.',
      en: 'Very short 10 ft. range, targets a strong CON save, and deals poison damage — the most commonly resisted type.',
    },
  },
  prestidigitation: {
    recommended: true,
    reason: {
      lt: 'Tobulas roleplay ir laisvės burtelis: nuvalai kraują, pašildai maistą, palieki slaptus ženklus, užgesini deglus ir kuri magiškus įspūdžius.',
      en: 'The ultimate roleplay and agency cantrip: clean off blood, warm food, leave secret marks, snuff torches, and stage magical flourishes.',
    },
  },
  produceFlame: {
    recommended: true,
    reason: {
      lt: 'Praktiškas du viename: patogi šviesa delne tamsoje ir solidi ugnies ataka žyniui, neužimant dviejų burtelių vietų.',
      en: 'Handy two-in-one for druids: reliable handheld light in the dark plus a solid ranged fire attack in a single cantrip pick.',
    },
  },
  rayOfFrost: {
    recommended: true,
    reason: {
      lt: 'Stiprus kovinis burtelis: solidi šalčio žala ir −10 pėd. priešo greičio padeda išlaikyti saugų atstumą bei valdyti mūšį.',
      en: 'Strong combat cantrip: solid cold damage plus a 10 ft. speed reduction helps kite enemies and control positioning.',
    },
  },
  resistance: {
    recommended: false,
    reason: {
      lt: 'Reikalauja veiksmo ir susikaupimo dar prieš pavojų, todėl kovoje beveik niekada neatsiperka; praverčia tik prieš aiškiai žinomus spąstus.',
      en: 'Costs an action and concentration ahead of time, so it rarely pays off in combat; mostly useful right before a known trap.',
    },
  },
  sacredFlame: {
    recommended: true,
    reason: {
      lt: 'Patikimas vaidilos kovos pagrindas: ignoruoja priedangą, o spinduliavimo žala veiksminga prieš daugumą priešų ir numirėlius.',
      en: 'Reliable cleric staple: ignores cover and deals radiant damage, which very few foes resist and undead dread.',
    },
  },
  shillelagh: {
    recommended: true,
    reason: {
      lt: 'Leidžia kovoti artimoje kovoje naudojant Išmintį vietoj Jėgos — atrakina tvirtą kovos stilių žyniams ir vaidiloms be aukštos Jėgos.',
      en: 'Lets you fight in melee using Wisdom instead of Strength — unlocking a sturdy melee playstyle without investing in STR.',
    },
  },
  shockingGrasp: {
    recommended: true,
    reason: {
      lt: 'Puikus pabėgimo ir artimos kovos burtelis: atima priešo reakciją saugiam atsitraukimui ir suteikia pranašumą prieš metalinius šarvus.',
      en: 'Great emergency melee cantrip: strips the foe’s reaction so you can disengage freely, with advantage against metal armor.',
    },
  },
  spareTheDying: {
    recommended: false,
    reason: {
      lt: 'Stabilizuoja mirštantį be metimo, bet reikalauja prisilietimo ir viso veiksmo; Gydantis žodis ar vaistinėlė dažnai atlieka tai geriau.',
      en: 'Stabilizes without a roll, but costs a full action at touch range; Healing Word or a healer’s kit usually solves it better.',
    },
  },
  thaumaturgy: {
    recommended: true,
    reason: {
      lt: 'Puikus roleplay ir įspūdžio burtelis: griaudintis balsas, atsilapojančios durys ir liepsnos akimirksniu padeda įbauginti ar sukurti dramą.',
      en: 'Fantastic roleplay tool: booming voice, slamming doors, and flaring flames make intimidation, speeches, and dramatic entrances shine.',
    },
  },
  thornWhip: {
    recommended: true,
    reason: {
      lt: 'Atrakina taktinį pritraukimą be burtų krūvių: atitrauki priešą nuo trapaus draugo, įtrauki į dyglius, ugnį ar žemyn nuo šlaito.',
      en: 'Unlocks at-will forced movement: pull enemies off squishy allies, drag them into Spike Growth or hazards, or yank them off ledges.',
    },
  },
  trueStrike: {
    recommended: false,
    reason: {
      lt: 'Vienas silpniausių burtelių 5e: prarandi visą ėjimą ir susikaupimą dėl pranašumo kitą ėjimą, kai tiesiog pulti du kartus beveik visada geriau.',
      en: 'Widely considered a trap pick: spending a full action and concentration for advantage next turn is almost always worse than attacking twice.',
    },
  },
  viciousMockery: {
    recommended: true,
    reason: {
      lt: 'Ikoniškas dainiaus burtelis: derina stiprią gynybą (nepalankumas priešo atakai) su smagiu roleplay kiekviename ėjime.',
      en: 'Signature bard cantrip combining solid defense (disadvantage on the foe’s next attack) with unforgettable table roleplay.',
    },
  },
  tollTheDead: {
    recommended: true,
    reason: {
      lt: 'Vienas stipriausių puolamųjų burtelių (1d12 sužeistam taikiniui) su geru nuotoliu ir patikimu IŠM gelbėjimusi.',
      en: 'One of the hardest-hitting cantrips in the game (1d12 against damaged foes) with solid range and a reliable WIS save.',
    },
  },
  wordOfRadiance: {
    recommended: false,
    reason: {
      lt: 'Reikalauja stovėti priešų apsuptyje ir remiasi IŠT gelbėjimusi; pavieniams taikiniams Mirties varpas ir Šventoji ugnis patikimesni.',
      en: 'Requires standing surrounded by foes and targets CON saves; Toll the Dead and Sacred Flame are far more reliable.',
    },
  },
  frostbite: {
    recommended: true,
    reason: {
      lt: 'Tvirtas gynybinis burtelis: suteikia nepalankumą priešo ginklo atakai, taip saugodamas priekinės linijos sąjungininkus.',
      en: 'Solid defensive cantrip that imposes disadvantage on the target’s next weapon attack, protecting front-line allies.',
    },
  },
  magicStone: {
    recommended: false,
    reason: {
      lt: 'Naudingas tik žemiausiuose lygiuose (arba dalinant akmenukus sąjungininkams), nes žala neauga 5, 11 ir 17 lygyje.',
      en: 'Decent at levels 1–4 (or handed to allies), but it does not scale at higher tiers and taxes your bonus action.',
    },
  },
  thunderclap: {
    recommended: false,
    reason: {
      lt: 'Nedidelė 1d6 žala reikalauja stovėti pačiame pavojuje, o 100 pėd. girdimas trenksmas lengvai sukviečia pastiprinimą.',
      en: 'Low 1d6 damage at point-blank range, and the 100 ft. boom easily alerts every guard or monster nearby.',
    },
  },
  createBonfire: {
    recommended: false,
    reason: {
      lt: 'Reikalauja susikaupimo, todėl trukdo stipresniems burtams; vertas tik jei komanda dažnai stumdo priešus į tą patį langelį.',
      en: 'Uses your concentration, competing with much stronger spells; mainly shines if your party pushes foes into the fire.',
    },
  },
  infestation: {
    recommended: false,
    reason: {
      lt: 'Nuodų žala dažnai atremiama, IŠT gelbėjimasis stiprus, o atsitiktinė 5 pėd. pasislinkimo kryptis retai duoda patikimą naudą.',
      en: 'Targets CON for commonly resisted poison damage, and random 5 ft. movement rarely produces reliable tactical value.',
    },
  },

  // -------------------------------------------------------------------------
  // Level 1
  // -------------------------------------------------------------------------
  alarm: {
    recommended: true,
    reason: {
      lt: 'Puikus ritualas: saugo stovyklą nakčiai be burtų krūvio ir leidžia grupei ramiai ilsėtis pavojingose giriose.',
      en: 'Great ritual spell: wards your camp overnight at zero slot cost and lets the party rest safely in hostile territory.',
    },
  },
  animalFriendship: {
    recommended: false,
    reason: {
      lt: 'Veikia tik paprastus žvėris (INT ≤ 3) ir vieną taikinį; Kalba su žvėrimis paprastai suteikia daug daugiau roleplay laisvės.',
      en: 'Only affects low-INT beasts one at a time; Speak with Animals usually offers far broader roleplay and problem-solving.',
    },
  },
  armorOfAgathys: {
    recommended: true,
    reason: {
      lt: 'Labai stiprus raganiaus burtas be susikaupimo: 1 val. laikinų gyvybių ir automatinė šalčio atpildo žala, puikiai stiprėjanti su aukštesniu krūviu.',
      en: 'Standout non-concentration warlock spell: hour-long temp HP plus automatic cold retaliation that scales brilliantly with upcasting.',
    },
  },
  armsOfHadar: {
    recommended: false,
    reason: {
      lt: 'Reikalauja stovėti priešų apsuptyje, o žala vidutinė; raganiui dažniausiai geriau pasitraukti ar rinktis universalesnį burtą.',
      en: 'Forces a squishy caster into melee range for modest damage; warlocks usually get more value from control or escape tools.',
    },
  },
  bane: {
    recommended: true,
    reason: {
      lt: 'Stiprus grupės susilpninimas: −1d4 iki trims priešams ne tik mažina jų pataikymus, bet ir palengvina sąjungininkų burtus.',
      en: 'Strong group debuff: subtracting 1d4 from up to three foes lowers incoming hits and makes allies’ save spells land far more often.',
    },
  },
  bless: {
    recommended: true,
    reason: {
      lt: 'Vienas geriausių 1 lygio burtų visame žaidime: +1d4 trims sąjungininkams drastiškai padidina pataikymus ir gelbėjimosi metimus visuose lygiuose.',
      en: 'One of the best 1st-level spells in 5e: +1d4 to attacks and saves for three allies stays impactful from level 1 to 20.',
    },
  },
  burningHands: {
    recommended: false,
    reason: {
      lt: 'Solidi pradinė plotinė žala 1–2 lygyje, bet 15 pėd. kūgis verčia eiti arti priešų ir greitai praranda galią aukštesniuose lygiuose.',
      en: 'Decent early AoE at levels 1–2, but the short 15 ft. cone puts you in harm’s way and falls off quickly.',
    },
  },
  charmPerson: {
    recommended: true,
    reason: {
      lt: 'Atrakina daug socialinio roleplay ir taikių sprendimų: pralaužia derybas, ištraukia informaciją ar nuramina įtarius sargybinius.',
      en: 'Unlocks social roleplay and non-violent solutions: smooths over guards, opens doors, and extracts clues (just leave before it ends!).',
    },
  },
  chromaticOrb: {
    recommended: false,
    reason: {
      lt: 'Gera 3d8 žala ir pasirinkta stichija, bet reikia 50 auks. deimanto ir lengva prašauti; Magiškos strėlės patikimesnės.',
      en: 'Nice 3d8 damage and flexible element, but requires a 50 gp diamond and can miss; Magic Missile is far more dependable.',
    },
  },
  colorSpray: {
    recommended: false,
    reason: {
      lt: 'Apakinimas trunka tik vieną raundą ir greitai silpsta augant priešų gyvybėms — Miegas (Sleep) paprastai daug stipresnis.',
      en: 'Blinding lasts only one round and falls off fast as enemy HP scales — Sleep usually shuts down early fights much harder.',
    },
  },
  command: {
    recommended: true,
    reason: {
      lt: 'Stiprus ir nepaprastai kūrybiškas burtas be susikaupimo: priversti priešą kristi, bėgti ar mesti ginklą veikia ir kovoje, ir roleplay scenose.',
      en: 'Powerful, creative, and concentration-free: forcing a foe to drop a weapon, grovel, or flee shines in both combat and roleplay.',
    },
  },
  compelledDuel: {
    recommended: false,
    reason: {
      lt: 'Burtas nutraukiamas, jei bet kuris sąjungininkas užpuola tavo taikinį, todėl komandinėje kovoje sunku išnaudoti.',
      en: 'Ends immediately if any ally attacks or harms the target, making it surprisingly awkward in party combat.',
    },
  },
  comprehendLanguages: {
    recommended: true,
    reason: {
      lt: 'Puikus ritualas, atrakinantis istoriją ir tyrinėjimą: perskaitai senus raštus, įrašus, laiškus ir supranti bet kurį svetimšalį be krūvio.',
      en: 'Awesome ritual that unlocks exploration and lore: decipher ancient scripts, intercept letters, and understand any traveler slot-free.',
    },
  },
  createOrDestroyWater: {
    recommended: false,
    reason: {
      lt: 'Labai situacinis: naudingas tik dykumos žygiuose, gesinant gaisrus ar naikinant rūką; retai verta laikyti paruoštą kasdien.',
      en: 'Very situational: handy in survival treks, dousing fires, or clearing fog, but rarely worth keeping prepared every day.',
    },
  },
  cureWounds: {
    recommended: true,
    reason: {
      lt: 'Patikimas gydymo pagrindas tarp kovų ir kritinėse akimirkose, ypač Gyvybės vaidilai ar paladinui prie sužeisto draugo.',
      en: 'Dependable staple healing between fights and in clutch melee rescues, especially for Life clerics and front-liners.',
    },
  },
  detectEvilAndGood: {
    recommended: false,
    reason: {
      lt: 'Siauras pritaikymas ir kainuoja krūvį bei susikaupimą; verta ruošti tik tada, kai tikiesi velnių, laumių ar numirėlių pasalų.',
      en: 'Narrow scope that costs a slot and concentration; best prepared only when you expect fiends, fey, or undead.',
    },
  },
  detectMagic: {
    recommended: true,
    reason: {
      lt: 'Esminis tyrinėjimo ritualas: aptinka paslėptus magiškus daiktus, iliuzijas, spąstus ir prakeiksmus be burtų krūvio.',
      en: 'Essential exploration ritual: reveals hidden magic items, illusions, traps, and curses without spending a spell slot.',
    },
  },
  detectPoisonAndDisease: {
    recommended: false,
    reason: {
      lt: 'Nors tai ritualas, prireikia retai; patogu paruošti tik ruošiantis į nuodingas pelkes ar įtariant užnuodytą puotą.',
      en: 'Nice as a ritual, yet rarely comes up; best prepared only when heading into toxic swamps or suspecting poisoned banquets.',
    },
  },
  disguiseSelf: {
    recommended: true,
    reason: {
      lt: 'Vienas geriausių roleplay ir šnipinėjimo burtų: be susikaupimo valandai tampi bet kuo ir atveri visiškai naujus kelius spręsti scenas.',
      en: 'One of the best roleplay and infiltration spells in 5e: an hour of concentration-free disguise opens entirely new ways to approach any scene.',
    },
  },
  dissonantWhispers: {
    recommended: true,
    reason: {
      lt: 'Labai stiprus dainiaus burtas: 3d6 psichinė žala ir priverstinis bėgimas, kuris išprovokuoja sąjungininkų progos atakas.',
      en: 'Top-tier bard spell: 3d6 psychic damage plus forced fleeing that provokes opportunity attacks from your melee allies.',
    },
  },
  divineFavor: {
    recommended: false,
    reason: {
      lt: 'Reikalauja susikaupimo dėl nedidelio +1d4 priedo — Palaima (Bless) paprastai duoda daug didesnę naudą visai komandai.',
      en: 'Uses concentration for a modest +1d4 per hit — Bless almost always gives far more value to you and your allies.',
    },
  },
  ensnaringStrike: {
    recommended: false,
    reason: {
      lt: 'Gali sukaustyti priešą, bet Dideli padarai gelbėjasi su pranašumu ir burtas varžosi dėl susikaupimo su Medžiotojo žyme.',
      en: 'Can restrain a foe, but Large+ monsters save with advantage and it competes for concentration with Hunter’s Mark.',
    },
  },
  entangle: {
    recommended: true,
    reason: {
      lt: 'Vienas stipriausių 1 lygio kontrolės burtų: sukausto visą priešų grupę, suteikdamas komandai pranašumą atakoms ir sustabdydamas puolimą.',
      en: 'One of the strongest 1st-level control spells: restrains whole groups of enemies, granting your party advantage and locking down advances.',
    },
  },
  expeditiousRetreat: {
    recommended: false,
    reason: {
      lt: 'Užima susikaupimą vien tik spurtui papildomu veiksmu; Rūko žingsnis ar sklandus pozicionavimas vėliau jį lengvai pakeičia.',
      en: 'Burns concentration just to Dash as a bonus action; positioning or Misty Step later usually handles mobility much better.',
    },
  },
  faerieFire: {
    recommended: true,
    reason: {
      lt: 'Stiprus komandinis burtas: pažymi grupę priešų (net nematomus!), suteikdamas visai komandai pranašumą atakoms visai minutei.',
      en: 'Outstanding team buff: outlines groups of enemies (even invisible ones!), giving your whole party advantage on attacks.',
    },
  },
  falseLife: {
    recommended: false,
    reason: {
      lt: '5–8 laikinos gyvybės greitai ištirpsta ir kainuoja 1 lygio krūvį; Skydas ar Mago šarvai paprastai išsaugo daug daugiau gyvybių.',
      en: '5–8 temp HP burns away fast for a 1st-level slot; Shield or Mage Armor usually prevents far more damage over a day.',
    },
  },
  featherFall: {
    recommended: true,
    reason: {
      lt: 'Gyvybes gelbėjanti reakcija ir drąsių manevrų raktas: ne tik apsaugo nuo mirtino kritimo, bet ir leidžia drąsiai šokti nuo pilių ar skardžių.',
      en: 'Life-saving reaction that also enables bold plays: survives lethal drops and lets the party leap off towers or cliffs on purpose.',
    },
  },
  findFamiliar: {
    recommended: true,
    reason: {
      lt: 'Vienas geriausių burtų visame D&D: ritualu gauni ištikimą gyvūną žvalgybai, pagalbai kovoje (Help) ir begalėms roleplay akimirkoms.',
      en: 'One of the best spells in D&D: a ritual companion for scouting, Help actions in combat, remote touch spells, and endless roleplay.',
    },
  },
  fogCloud: {
    recommended: true,
    reason: {
      lt: 'Labai universalus kontrolės ir pabėgimo burtas be gelbėjimosi metimo: akimirksniu uždengia šaulius, nutraukia regos burtus ir padeda pasprukti.',
      en: 'Super versatile no-save control: shuts down archers and sight-based spells, covers retreats, and enables sneaky ambushes.',
    },
  },
  goodberry: {
    recommended: true,
    reason: {
      lt: 'Itin patikimas gydymas ir išgyvenimas: 10 garantuotų gyvybių, pakelia kritusius draugus ir pamaitina visą grupę kelionėje.',
      en: 'Hyper-efficient healing and survival: 10 guaranteed HP you can split up to revive downed allies and feed the whole party.',
    },
  },
  grease: {
    recommended: true,
    reason: {
      lt: 'Puiki kontrolė BE susikaupimo: paverčia praėjimą spąstais, pargriauna priešus ir leidžia rengti linksmas, kūrybiškas scenas.',
      en: 'Great non-concentration control: turns choke points into pratfalls, knocks foes prone for melee allies, and invites creative hijinks.',
    },
  },
  guidingBolt: {
    recommended: true,
    reason: {
      lt: 'Stipriausia 1 lygio spinduliavimo ataka (4d6), kuri dar ir dovanoja pranašumą kito sąjungininko smūgiui.',
      en: 'Hard-hitting 4d6 radiant blast at level 1 that also sets up the next ally’s attack with advantage.',
    },
  },
  hailOfThorns: {
    recommended: false,
    reason: {
      lt: 'Sunaudoja susikaupimą dėl nedidelės 5 pėd. sprogimo zonos — Medžiotojo žymė per kelis raundus padaro daugiau žalos.',
      en: 'Costs concentration for a tiny 5 ft. burst — Hunter’s Mark usually delivers much higher total damage over a fight.',
    },
  },
  healingWord: {
    recommended: true,
    reason: {
      lt: 'Privalomas gydymo burtas: papildomu veiksmu per 60 pėd. pakelia kritusį sąjungininką, palikdamas tavo pagrindinį veiksmą laisvą.',
      en: 'Must-have emergency heal: revives a downed ally from 60 ft. as a bonus action while leaving your main action free.',
    },
  },
  hellishRebuke: {
    recommended: true,
    reason: {
      lt: 'Stipri ir įspūdinga reakcija (2d10 ugnies žalos), kuri baudžia užpuoliką nenaudodama tavo ėjimo veiksmo.',
      en: 'Punchy, dramatic 2d10 fire reaction that punishes attackers without touching your main turn economy.',
    },
  },
  heroism: {
    recommended: false,
    reason: {
      lt: 'Puikus prieš baimę skleidžiančius priešus, bet paprastose kovose Palaima (Bless) yra stipresnis susikaupimo pasirinkimas.',
      en: 'Nice against fear-heavy foes, but in typical fights Bless is a much stronger use of your concentration.',
    },
  },
  hex: {
    recommended: true,
    reason: {
      lt: 'Klasikinis raganiaus burtas: +1d6 prie kiekvieno Mistinio spindulio pataikymo, o nepalankumas savybei padeda net socialinėse ar grumtynių scenose.',
      en: 'Classic warlock staple: adds 1d6 to every Eldritch Blast hit and lets you sabotage a foe’s grapples or social/perception checks.',
    },
  },
  huntersMark: {
    recommended: true,
    reason: {
      lt: 'Patikimas šaulio žalos ir sekimo pagrindas: +1d6 prie kiekvieno pataikymo ir pranašumas sekant pabėgusį grobį per girias.',
      en: 'Reliable ranger damage and tracking staple: +1d6 per weapon hit plus advantage to track fleeing quarry across the wilds.',
    },
  },
  identify: {
    recommended: true,
    reason: {
      lt: 'Naudingas tyrinėjimo ritualas: greitai atskleidžia rastų relikvijų, magiškų ginklų ir ant daiktų uždėtų burtų paslaptis be krūvio.',
      en: 'Handy exploration ritual: uncovers properties of magic relics and active enchantments without burning a spell slot.',
    },
  },
  illusoryScript: {
    recommended: false,
    reason: {
      lt: 'Kūrybiškas šnipų žinutėms ir klastotėms, bet kainuoja 10 auks. rašalo ir praverčia tik labai specifinėse intrigų scenose.',
      en: 'Clever for spy notes and forged passes, but costs 10 gp per cast and only shines in heavy intrigue campaigns.',
    },
  },
  inflictWounds: {
    recommended: true,
    reason: {
      lt: 'Milžiniška 3d10 žala 1 lygyje — vienas galingiausių ankstyvųjų smūgių kovoje, ypač kai turi pranašumą atakai.',
      en: 'Massive 3d10 burst damage at 1st level — one of the heaviest early nukes in the game, especially with advantage.',
    },
  },
  jump: {
    recommended: false,
    reason: {
      lt: 'Retai verta išleisti visą 1 lygio krūvį vien šuoliui, kai virvė, laipiojimas ar Rūko žingsnis išsprendžia kliūtį patikimiau.',
      en: 'Rarely worth a 1st-level slot just to jump further when rope, climbing, or Misty Step solves obstacles more reliably.',
    },
  },
  longstrider: {
    recommended: false,
    reason: {
      lt: 'Malonus +10 pėd. greitis be susikaupimo, bet ankstyvuose lygiuose 1 lygio krūviai per brangūs tokiam saikingam priedui.',
      en: 'Nice concentration-free +10 ft. speed, though at low levels 1st-level slots are usually better spent on higher-impact spells.',
    },
  },
  mageArmor: {
    recommended: true,
    reason: {
      lt: 'Gyvybiškai svarbi apsauga bešarviams burtininkams ir kerėtojams: 8 val. tvirta ŠK be susikaupimo.',
      en: 'Vital defense for unarmored wizards and sorcerers: 8 hours of solid Armor Class with no concentration needed.',
    },
  },
  magicMissile: {
    recommended: true,
    reason: {
      lt: 'Garantuota jėgos žala be atakos metimo: nepakeičiama pribaigiant priešus, laužant burtininkų susikaupimą ir mušant aukštos ŠK taikinius.',
      en: 'Guaranteed force damage with no attack roll: unbeatable for finishing low-HP foes, breaking enemy concentration, and bypassing high AC.',
    },
  },
  protectionFromEvilAndGood: {
    recommended: true,
    reason: {
      lt: 'Itin stipri gynyba prieš velnius, numirėlius ir laumes: nepalankumas jų atakoms ir apsauga nuo apžavų, baimės bei apsėdimo.',
      en: 'Phenomenal defense against fiends, undead, and fey: forces disadvantage on attacks and blocks charm, fear, and possession.',
    },
  },
  purifyFoodAndDrink: {
    recommended: false,
    reason: {
      lt: 'Labai siauras ritualas: praverčia tik įtariant nuodus puotoje ar keliaujant per užterštas pelkes, todėl kasdien retai naudojamas.',
      en: 'Niche ritual: great when you suspect poisoned wine or foul water, yet rarely needed on an average adventuring day.',
    },
  },
  rayOfSickness: {
    recommended: false,
    reason: {
      lt: 'Reikia ir pataikyti ataka, ir įveikti stiprų IŠT gelbėjimąsi, o nuodų žala dažnai atremiama; kiti 1 lygio burtai patikimesni.',
      en: 'Requires both an attack roll and a failed CON save for commonly resisted poison damage; other 1st-level spells are more reliable.',
    },
  },
  sanctuary: {
    recommended: true,
    reason: {
      lt: 'Stipri apsauga papildomu veiksmu BE susikaupimo: leidžia apsaugoti sužeistą draugą, belaisvį ar gydantį vaidilą.',
      en: 'Strong bonus-action defense with NO concentration: shields an injured ally, VIP, or support caster who focuses on healing.',
    },
  },
  searingSmite: {
    recommended: false,
    reason: {
      lt: 'Palyginti maža 1d6 žala už susikaupimą ir papildomą veiksmą; Rūstybės ar Griaustinio smūgis (ar paprastas Dieviškasis smūgis) stipresni.',
      en: 'Modest 1d6 fire damage for your concentration; Wrathful Smite, Thunderous Smite, or a plain Divine Smite usually outperform it.',
    },
  },
  shield: {
    recommended: true,
    reason: {
      lt: 'Vienas stipriausių gynybinių burtų visame žaidime: reakcija +5 ŠK akimirksniu paverčia priešo pataikymus prašovimais visuose lygiuose.',
      en: 'One of the strongest defensive spells in 5e: a +5 AC reaction turns hits into misses all the way from level 1 to 20.',
    },
  },
  shieldOfFaith: {
    recommended: true,
    reason: {
      lt: 'Paprastas ir patikimas +2 ŠK priedas papildomu veiksmu, leidžiantis paversti save ar priekinės linijos draugą sunkiai pramušamu.',
      en: 'Clean, reliable +2 AC bonus action that turns you or a front-line ally into a much tougher wall.',
    },
  },
  silentImage: {
    recommended: true,
    reason: {
      lt: 'Atveria milžinišką kūrybinę ir roleplay laisvę: 15 pėd. judanti iliuzija leidžia slėptis, klaidinti patrulius, blokuoti matymą ar kurti masalus.',
      en: 'Unlocks massive creative freedom: a moving 15 ft. illusion lets you hide the party, fool patrols, block sightlines, or stage decoys.',
    },
  },
  sleep: {
    recommended: true,
    reason: {
      lt: 'Galingiausias 1–3 lygio burtas: be jokio gelbėjimosi metimo išjungia kelis priešus iškart arba taikiai užmigdo sargybinius.',
      en: 'Dominant at levels 1–3: shuts down multiple foes with no saving throw and lets you bypass guards without bloodshed (swap out later).',
    },
  },
  speakWithAnimals: {
    recommended: true,
    reason: {
      lt: 'Atrakina nuostabų roleplay ir laisvę pasaulyje: ritualu apklausi girios paukščius, kaimo šunis ar žirgus — kiekvienas žvėris tampa žvalgu.',
      en: 'Unlocks wonderful roleplay and world interaction: question forest birds, village dogs, or horses as a ritual — every beast becomes an informant.',
    },
  },
  tashasHideousLaughter: {
    recommended: true,
    reason: {
      lt: 'Stiprus vieno taikinio išjungimas už 1 lygio krūvį: parkritęs ir bejėgis priešas praranda ėjimus, o artimi smūgiai jam turi pranašumą.',
      en: 'Strong single-target lockdown for a 1st-level slot: knocks a dangerous foe prone and incapacitated, setting up melee advantage.',
    },
  },
  tensersFloatingDisk: {
    recommended: false,
    reason: {
      lt: 'Smagus ritualas sunkiam grobiui ar sužeistam draugui gabenti, bet kovoje nenaudingas ir dažnai užtenka paprasto vežimo ar arklio.',
      en: 'Fun utility ritual for hauling heavy loot or an unconscious ally, though useless in combat and situational overall.',
    },
  },
  thunderousSmite: {
    recommended: true,
    reason: {
      lt: 'Stiprus paladino smūgis: +2d6 griaustinio žala, nustūmimas ir parvertimas suteikia sąjungininkams pranašumą (tik garsas toli girdimas!).',
      en: 'Punchy paladin smite: +2d6 thunder damage, knockback, and prone to set up melee advantage (just mind the loud boom!).',
    },
  },
  thunderwave: {
    recommended: true,
    reason: {
      lt: 'Stiprus plotinis smūgis ir išsigelbėjimas apsuptam veikėjui: nubloškia priešus 10 pėd., atverdamas kelią bėgti ar nustumiant į pavojų.',
      en: 'Great early AoE and escape tool: blasts enemies back 10 ft. to clear space around you or knock foes off ledges.',
    },
  },
  unseenServant: {
    recommended: true,
    reason: {
      lt: 'Puikus ritualas kūrybiškiems veiksmams: saugiai atidaro įtartinas skrynias, užgesina lempas, paduoda eliksyrus ir pagyvina roleplay stovykloje.',
      en: 'Great creative ritual: safely opens suspicious chests, triggers pressure plates, pours potions, and adds fun camp roleplay.',
    },
  },
  witchBolt: {
    recommended: false,
    reason: {
      lt: 'Lengvai nutraukiamas priešui atsitraukus už 30 pėd. ar pasislėpus už priedangos, o pradinis prašovimas visiškai sudegina krūvį.',
      en: 'Easily broken if the enemy steps past 30 ft. or behind cover, and missing the initial attack wastes the whole slot.',
    },
  },
  wrathfulSmite: {
    recommended: true,
    reason: {
      lt: 'Stipriausias 1 lygio paladino smūgis: išgąsdintas priešas sunkiai išsilaisvina (reikia IŠM patikrinimo, kuriam išgąstis duoda nepalankumą!).',
      en: 'Best 1st-level smite spell: frightened foes struggle to break free because breaking it requires a WIS check (rolled at disadvantage!).',
    },
  },
  absorbElements: {
    recommended: true,
    reason: {
      lt: 'Gyvybiškai svarbi reakcija aukštesniuose lygiuose: perpus sumažina ugnies, žaibo ar šalčio smūgį ir prideda stichijos galią kitam kirčiui.',
      en: 'Vital defensive reaction as fights heat up: halves incoming elemental blasts and charges your next melee strike with that element.',
    },
  },
  catapult: {
    recommended: true,
    reason: {
      lt: 'Smagus ir kūrybiškas burtas: 3d8 žala be žodžių (tik gestas!) ir laisvė sviesti alchemiko ugnį, rūgštį, raktus ar net iš priešo rankų pavogtą daiktą.',
      en: 'Fun, creative spell: 3d8 damage with somatic-only casting and the freedom to hurl alchemist’s fire, acid, or stolen objects.',
    },
  },
  iceKnife: {
    recommended: false,
    reason: {
      lt: 'Solidus ankstyvas burtas dviem gretimiems priešams, bet du atskiri metimai daro žalą nepastovią ir aukštesniuose lygiuose greitai atsilieka.',
      en: 'Solid early damage against clustered foes, but split rolls make it swingy and it scales poorly past low levels.',
    },
  },
  chaosBolt: {
    recommended: false,
    reason: {
      lt: 'Smagus ir nenuspėjamas kerėtojo burtas, bet vidutinė žala ir reta šuolio tikimybė (12,5 %) nusileidžia patikimesniems 1 lygio burtams.',
      en: 'Flavorful and chaotic for sorcerers, yet average damage and a rare 12.5% bounce chance lag behind more dependable picks.',
    },
  },

  // -------------------------------------------------------------------------
  // Level 2
  // -------------------------------------------------------------------------
  aid: {
    recommended: true,
    reason: {
      lt: 'Itin stiprus burtas BE susikaupimo: 8 val. padidina trijų draugų maksimalias gyvybes ir gali kovoje akimirksniu pakelti iki trijų kritusių sąjungininkų.',
      en: 'Top-tier non-concentration buff: boosts three allies’ max HP for 8 hours and can even pop up to three downed allies back up at once.',
    },
  },
  alterSelf: {
    recommended: true,
    reason: {
      lt: 'Atrakina didelę veiksmų ir roleplay laisvę: fizinis persikūnijimas (atlaiko prisilietimą!), kvėpavimas po vandeniu arba magiški nagai.',
      en: 'Unlocks major agency and roleplay: a physical disguise that holds up to touch, underwater breathing, or magical natural weapons.',
    },
  },
  animalMessenger: {
    recommended: false,
    reason: {
      lt: 'Mielas ritualas žiniai nusiųsti keliasdešimt mylių, bet lėtas ir ribotas — aukštesniuose lygiuose jį visiškai pakeičia Žinios siuntimas.',
      en: 'Charming ritual for sending notes across regions, yet slow and situational — largely eclipsed once Sending becomes available.',
    },
  },
  arcaneLock: {
    recommended: false,
    reason: {
      lt: 'Kainuoja 25 auks. aukso dulkių kiekvieną kartą ir praverčia tik saugant bazę, skrynią ar lėtinant persekiotojus pro duris.',
      en: 'Costs 25 gp in gold dust each cast and mainly shines for securing a hideout or barring a door during a chase.',
    },
  },
  augury: {
    recommended: true,
    reason: {
      lt: 'Puikus roleplay ir sprendimų ritualas: leidžia be krūvio pasiklausti dievų ženklo prieš priimant rizikingą sprendimą ar žengiant į spąstus.',
      en: 'Great roleplay and decision-making ritual: consult the gods for an omen before taking a risky path, without spending a slot.',
    },
  },
  barkskin: {
    recommended: false,
    reason: {
      lt: 'Reikalauja susikaupimo vien dėl ŠK 16 — dauguma veikėjų tokią ar geresnę ŠK pasiekia šarvais, o žynio susikaupimas per brangus.',
      en: 'Eats your concentration just for AC 16 — most heroes already match that with armor, and druid concentration is too valuable.',
    },
  },
  blindnessDeafness: {
    recommended: true,
    reason: {
      lt: 'Stiprus susilpninimas BE susikaupimo: apakęs priešas atakuoja su nepalankumu, o visa komanda jį puola su pranašumu (tik saugokis aukšto IŠT).',
      en: 'Strong concentration-free debuff: blinding a foe gives them disadvantage and your whole party advantage (best on low-CON casters).',
    },
  },
  blur: {
    recommended: false,
    reason: {
      lt: 'Gera gynyba, bet kainuoja susikaupimą ir visą veiksmą — Veidrodiniai atvaizdai (be susikaupimo!) dažniausiai daug praktiškesni.',
      en: 'Solid defense, yet costs both an action and concentration — Mirror Image gives strong protection without taking concentration.',
    },
  },
  brandingSmite: {
    recommended: false,
    reason: {
      lt: 'Naudingas tik prieš nematomus priešus; įprastai kovoje 2 lygio Dieviškasis smūgis (3d8) daro daugiau žalos ir nereikalauja susikaupimo.',
      en: 'Handy mainly against invisible foes; otherwise a 2nd-level Divine Smite (3d8) hits harder without eating concentration.',
    },
  },
  calmEmotions: {
    recommended: true,
    reason: {
      lt: 'Atrakina taikius sprendimus ir gelbsti grupę: sustabdo muštynes smuklėje, atveria derybas su įsiutusiais priešais ir nutraukia baimę ar apžavus.',
      en: 'Unlocks peaceful resolutions and saves allies: diffuses brawls, opens parley with hostile crowds, and suppresses charm or fear.',
    },
  },
  cloudOfDaggers: {
    recommended: false,
    reason: {
      lt: 'Automatinė 4d4 žala be gelbėjimosi puiki siauruose koridoriuose ar su stumdymu, bet 5 pėd. plotas labai mažas atviroje kovoje.',
      en: 'Guaranteed 4d4 damage shines in tight choke points or with forced movement, yet the tiny 5 ft. cube is easy to walk around.',
    },
  },
  crownOfMadness: {
    recommended: false,
    reason: {
      lt: 'Priešas turi pulti tik šalia stovintį taikinį ir tu privalai kas ėjimą aukoti savo veiksmą — Sustingdyti žmogų ar Įteigimas daug geresni.',
      en: 'Target only attacks adjacent creatures and you must spend your action every turn to sustain it — Hold Person or Suggestion outclass it.',
    },
  },
  darkness: {
    recommended: true,
    reason: {
      lt: 'Stiprus kontrolės ir taktikos burtas: visiškai uždengia šaulius ir burtininkus, padeda pasprukti, o su Velnio rega (raganiui) tampa galingu deriniu.',
      en: 'Strong tactical control: shuts down sight-reliant foes, covers escapes, and pairs devastatingly with a warlock’s Devil’s Sight.',
    },
  },
  darkvision: {
    recommended: false,
    reason: {
      lt: '8 val. be susikaupimo patogu žmogui žvalgui naktinėje pasaloje, bet paprastai deglas ar Šviesos burtelis taupo brangų 2 lygio krūvį.',
      en: 'Handy concentration-free buff for a human scout on night missions, but torches or Light usually save a precious 2nd-level slot.',
    },
  },
  detectThoughts: {
    recommended: true,
    reason: {
      lt: 'Nuostabus intrigų, tardymų ir roleplay burtas: skaitai paviršines mintis, atskleidi melą, paslaptis ir net aptinki pasislėpusius priešus už sienos.',
      en: 'Premier intrigue and roleplay spell: read surface thoughts in negotiations, uncover lies, and even sense hidden creatures behind walls.',
    },
  },
  enhanceAbility: {
    recommended: true,
    reason: {
      lt: 'Atrakina milžinišką lankstumą už kovos ribų: valandai duoda pranašumą bet kurios pasirinktos savybės patikrinimams — deryboms, sėlinimui, žvalgybai ar jėgos darbams.',
      en: 'Unlocks huge out-of-combat versatility: an hour of advantage on any ability’s checks — diplomacy, stealth, investigation, or feats of strength.',
    },
  },
  enlargeReduce: {
    recommended: true,
    reason: {
      lt: 'Kūrybiškumo perlas: sustiprini grumtynių karį, susimažini kad pralįstum pro grotas, arba sumažini užrakintas duris, kad jos tiesiog iškristų iš vyrių.',
      en: 'A playground for creative players: buff a grappler, shrink to slip through bars, or shrink a locked door right off its hinges.',
    },
  },
  enthrall: {
    recommended: false,
    reason: {
      lt: 'Gali atitraukti minios dėmesį per vagystę, bet taikiniai žino apie burtą tikėtinai greitai ir 2 lygio krūvis per brangus tokiai siaurai naudai.',
      en: 'Can distract a crowd during a heist, yet fails easily on a single save and rarely justifies a 2nd-level slot.',
    },
  },
  findSteed: {
    recommended: true,
    reason: {
      lt: 'Ikoniškas ir galingas paladino burtas: nuolatinis protingas žirgas su telepatija ir burtų dalijimusi atrakina greitį, kovą raitam ir puikų roleplay.',
      en: 'Signature paladin powerhouse: a permanent intelligent steed with telepathy and shared spells for mobility, mounted combat, and roleplay.',
    },
  },
  findTraps: {
    recommended: false,
    reason: {
      lt: 'Pasako tik tiek, kad kažkur yra spąstai — neparodo nei kur jie, nei kaip juos nukenksminti; Pastabumas ar Tyrinėjimas daug naudingesni.',
      en: 'Only tells you a trap exists somewhere in sight — not where it is or how to disarm it; Perception and Investigation work far better.',
    },
  },
  flameBlade: {
    recommended: false,
    reason: {
      lt: 'Reikalauja susikaupimo ir viso veiksmo už 3d6 žalą (nesuderinama su Papildoma ataka) — Liepsnojanti sfera ar Mėnesienos spindulys žymiai stipresni.',
      en: 'Takes concentration and a full action for 3d6 (no Extra Attack) — Flaming Sphere and Moonbeam deal better, safer damage.',
    },
  },
  flamingSphere: {
    recommended: true,
    reason: {
      lt: 'Stiprus ilgalaikis žalos ir zonos kontrolės burtas: papildomu veiksmu kas ėjimą stumi ugnies rutulį ir versti priešus judėti iš patogių pozicijų.',
      en: 'Strong sustained damage and battlefield control: ram foes every turn with a bonus action and force enemies to abandon good ground.',
    },
  },
  gentleRepose: {
    recommended: false,
    reason: {
      lt: 'Ritualas, prailginantis laiką Atgaivinimui — labai naudingas turint kritusį draugą, bet prireikia tik itin retomis progomis.',
      en: 'Handy ritual to extend the Revivify window on a fallen ally, though too situational for everyday preparation.',
    },
  },
  gustOfWind: {
    recommended: false,
    reason: {
      lt: 'Smagus nustumiant priešus nuo tiltų ar sklaidant dujas, bet kainuoja susikaupimą ir Voratinklis ar Dygliai dažniausiai kontroliuoja kovą geriau.',
      en: 'Fun for shoving foes off bridges or clearing gas clouds, yet Web and Spike Growth usually lock down fights much better.',
    },
  },
  heatMetal: {
    recommended: true,
    reason: {
      lt: 'Triuškinantis burtas prieš šarvuotus riterius ir ginkluotus priešus: automatinė 2d8 ugnies žala ir nepalankumas be jokio pradinio gelbėjimosi!',
      en: 'Devastating against armored knights and weapon-wielders: automatic 2d8 fire damage and disadvantage with no initial saving throw.',
    },
  },
  holdPerson: {
    recommended: true,
    reason: {
      lt: 'Mirtinas kontrolės burtas prieš humanoidus: paralyžiuotas priešas praleidžia ėjimus, o visi artimos kovos smūgiai jam tampa automatiniais kritiniais!',
      en: 'Lethal control against humanoids: a paralyzed foe loses turns and every melee hit within 5 ft. is an automatic critical hit.',
    },
  },
  invisibility: {
    recommended: true,
    reason: {
      lt: 'Klasikinis laisvės, žvalgybos ir pabėgimo burtas: valandai atveria saugų šnipinėjimą, pasalas, įsilaužimus ir dramatiškus pabėgimus.',
      en: 'Classic agency, scouting, and escape tool: an hour of invisibility unlocks infiltration, ambushes, and clean getaways.',
    },
  },
  knock: {
    recommended: true,
    reason: {
      lt: 'Atrakina bet kokią spyną ar skląstį, kai grupėje nėra vagies arba raktas prarastas — atveria uždarytas duris (tik pasiruošk garsiam beldimui!).',
      en: 'Opens any stubborn lock or barred door when the party lacks a rogue or key — just be ready for the loud knock!',
    },
  },
  lesserRestoration: {
    recommended: true,
    reason: {
      lt: 'Būtinas komandos saugiklis: vienu veiksmu panaikina paralyžių, apakimą, apnuodijimą ar ligą, kurie kitaip gali pražudyti draugą.',
      en: 'Crucial party safety net: cures paralysis, blindness, poison, or disease in one action before they derail a fight or quest.',
    },
  },
  levitate: {
    recommended: true,
    reason: {
      lt: 'Universalus ir kūrybiškas: pakelia tave ar draugą per sienas ir prarajas, arba pakabina artimos kovos priešą ore bejėgiškai mosuoti kojomis.',
      en: 'Versatile and creative: float allies up cliffs and over traps, or hoist a melee brute helplessly into midair.',
    },
  },
  locateAnimalsOrPlants: {
    recommended: false,
    reason: {
      lt: 'Nors tai ritualas, retai prireikia ieškoti konkrečios augalo ar žvėries rūšies — praverčia tik specifinėse medžioklės ar žolininkystės užduotyse.',
      en: 'Nice flavor as a ritual, yet rarely needed outside specific hunting, foraging, or herbalism quests.',
    },
  },
  locateObject: {
    recommended: true,
    reason: {
      lt: 'Atrakina puikius tyrinėjimo ir sekimo sprendimus: randi pavogtą relikviją, slaptas duris, raktą ar pažymėtą priešą už 1 000 pėdų.',
      en: 'Unlocks awesome investigation and tracking plays: pinpoint stolen relics, keys, secret doors, or a marked target up to 1,000 ft. away.',
    },
  },
  magicMouth: {
    recommended: false,
    reason: {
      lt: 'Itin kūrybiškas burtininkų spąstams, signalams ir pokštams, bet kainuoja 10 auks. ir reikalauja pasiruošimo bei vedėjo kūrybiškumo.',
      en: 'Super creative for alarms, traps, and pranks, yet costs 10 gp and takes prep time to shine.',
    },
  },
  magicWeapon: {
    recommended: false,
    reason: {
      lt: 'Praverčia tik kovojant su pabaisomis, atspariomis nemagiškiems ginklams, kai neturi magiško ginklo — kitaip susikaupimas per brangus už +1.',
      en: 'Mostly useful before the party has magic weapons against resistant monsters; otherwise concentration is steep for +1.',
    },
  },
  melfsAcidArrow: {
    recommended: false,
    reason: {
      lt: 'Žala mažesnė nei Svilinančių spindulių ar Suskaldymo, o antra dalis suveikia vėluojant; vertas tik laužant burtininkų susikaupimą.',
      en: 'Deals less total damage than Scorching Ray or Shatter and delays part of it; mostly useful for forcing extra concentration checks.',
    },
  },
  mirrorImage: {
    recommended: true,
    reason: {
      lt: 'Puiki gynyba BE susikaupimo: trys antrininkai sugeria pavojingus smūgius ir padeda trapiems burtininkams išgyventi artimoje kovoje.',
      en: 'Excellent concentration-free defense: three duplicates soak dangerous hits and keep squishy casters alive.',
    },
  },
  mistyStep: {
    recommended: true,
    reason: {
      lt: 'Vienas geriausių 2 lygio burtų visame žaidime: papildomu veiksmu ištrūksti iš gniaužtų, persikeli pro grotas, ant stogų ar iš apsupties.',
      en: 'One of the best 2nd-level spells in 5e: a bonus-action teleport breaks grapples, crosses chasms, slips past bars, and escapes ambushes.',
    },
  },
  moonbeam: {
    recommended: true,
    reason: {
      lt: 'Stiprus ilgalaikis žynio žalos burtas su spinduliavimo žala, kurį gali perkelti kas ėjimą — o prieš vilkolakius ir pavidalų keitėjus tiesiog nepakeičiamas.',
      en: 'Strong sustained radiant damage you can reposition each turn — and an absolute nightmare for werewolves and shapeshifters.',
    },
  },
  passWithoutTrace: {
    recommended: true,
    reason: {
      lt: 'Vienas galingiausių burtų visame D&D: +10 Sėlinimui visai grupei leidžia net sunkiai šarvuotiems riteriams prasmukti nepastebėtiems ir rengti pasalas.',
      en: 'One of the strongest spells in D&D: +10 Stealth for the whole party lets even heavy-armor knights sneak past guards and win surprise.',
    },
  },
  phantasmalForce: {
    recommended: true,
    reason: {
      lt: 'Kūrybiškiausias kovos iliuzijos burtas: taiko silpną INT gelbėjimąsi ir leidžia įkalinti priešą jo paties galvoje (pvz., liepsnojančiame narve ar tilte).',
      en: 'Super creative combat illusion: targets a weak INT save and lets you trap a foe in their own mind (a burning cage, phantom bridge, or monster).',
    },
  },
  prayerOfHealing: {
    recommended: false,
    reason: {
      lt: 'Gydo visą grupę tarp kovų, bet trunka 10 min., tad kovoje nenaudingas; dažnai trumpas poilsis su gyvybės kauliukais taupo krūvį.',
      en: 'Efficient out-of-combat group heal, but the 10-minute cast makes it unusable in battle and short rests often cover the same gap.',
    },
  },
  protectionFromPoison: {
    recommended: false,
    reason: {
      lt: 'Puikus žinant, kad laukia nuodingi priešai (gyvatės, vorai, pelkės), bet bendrai per siauras laikyti nuolat.',
      en: 'Great when you know poison-heavy foes are ahead, yet too specialized for general daily slots.',
    },
  },
  rayOfEnfeeblement: {
    recommended: false,
    reason: {
      lt: 'Reikia ir pataikyti ataka, ir veikia tik JĖG ginklus, o priešas kas ėjimą gali išsigelbėti IŠT metimu — per daug sąlygų už susikaupimą.',
      en: 'Requires an attack roll, only affects STR weapons, and lets the foe repeat a CON save each turn — too many hoops for concentration.',
    },
  },
  ropeTrick: {
    recommended: true,
    reason: {
      lt: 'Atrakina saugų trumpą poilsį pačiame pavojaus viduryje, slaptas pasalas iš viršaus ir stilingą pasislėpimą nuo persekiotojų.',
      en: 'Unlocks safe short rests right inside hostile dungeons, clever ceiling ambushes, and clean escapes from pursuers.',
    },
  },
  scorchingRay: {
    recommended: true,
    reason: {
      lt: 'Stipri 6d6 ugnies žala trims taikiniams arba vienam bosui, puikiai derinasi su Užkeikimu (Hex) ir didėja su aukštesniais krūviais.',
      en: 'Strong 6d6 fire burst that splits across targets or focuses a boss, scaling nicely and pairing brilliantly with Hex.',
    },
  },
  seeInvisibility: {
    recommended: false,
    reason: {
      lt: 'Nepakeičiamas susidūrus su nematomais žudikais ar vaiduokliais, bet daugelyje nuotykių lieka nepanaudotas — Laumių ugnis universalesnė.',
      en: 'Clutch against invisible assassins or ethereal ghosts, but sits unused in many sessions — Faerie Fire is far more versatile.',
    },
  },
  shatter: {
    recommended: true,
    reason: {
      lt: 'Patikimas 2 lygio plotinis smūgis (3d8 griaustinio), kuris dar ir skaldo konstrukcijas, duris bei akmenines būtybes.',
      en: 'Reliable 2nd-level AoE blast (3d8 thunder) that also shatters doors, objects, and inorganic constructs.',
    },
  },
  silence: {
    recommended: true,
    reason: {
      lt: 'Stiprus ritualas su dviguba galia: visiškai išjungia priešo burtininkus (žodinių burtų zona!) ir leidžia tyliai išlaužti duris ar nukauti sargybinius.',
      en: 'Awesome ritual with dual power: shuts down enemy spellcasters in combat and lets the party smash doors or ambush guards in total silence.',
    },
  },
  spiderClimb: {
    recommended: true,
    reason: {
      lt: 'Atrakina naują matmenį tyrinėjimui ir kovai: lipi pilies sienomis, apeini spąstus lubomis ir šaudai iš nepasiekiamų aukštumų.',
      en: 'Unlocks vertical exploration and combat: scale fortress walls, bypass floor traps along the ceiling, and snipe from out of reach.',
    },
  },
  spikeGrowth: {
    recommended: true,
    reason: {
      lt: 'Triuškinanti zonos kontrolė: be gelbėjimosi metimo kapoja bėgančius priešus, o kartu su pritraukimu ar stūmimu (pvz., Erškėčių botagu) daro milžinišką žalą.',
      en: 'Brutal area control: shreds advancing enemies with no save, and becomes monstrous when paired with pushing or pulling abilities.',
    },
  },
  spiritualWeapon: {
    recommended: true,
    reason: {
      lt: 'Klasikinis vaidilos smūgis BE susikaupimo: papildomu veiksmu kas ėjimą daro patikimą jėgos žalą, kol tu dar gali burti ar gydyti.',
      en: 'Signature concentration-free cleric damage: swings every turn as a bonus action while leaving your main action and concentration free.',
    },
  },
  suggestion: {
    recommended: true,
    reason: {
      lt: 'Vienas stipriausių roleplay ir problemų sprendimo burtų žaidime: 8 val. trukmės įtikinamas pasiūlymas gali išspręsti kovą be kraujo ar atverti bet kurias duris.',
      en: 'One of the strongest roleplay and control spells in 5e: an 8-hour reasonable command can end fights peacefully or open impossible doors.',
    },
  },
  wardingBond: {
    recommended: true,
    reason: {
      lt: 'Stipri apsauga BE susikaupimo: valandai suteikia draugui +1 ŠK, +1 gelbėjimuisi ir atsparumą visai žalai — idealu saugant trapų bendražygį.',
      en: 'Great concentration-free ward: an hour of +1 AC, +1 saves, and resistance to all damage for an ally — ideal for shielding key teammates.',
    },
  },
  web: {
    recommended: true,
    reason: {
      lt: 'Vienas geriausių 2 lygio kontrolės burtų: sukausto visą priešų grupę, blokuoja koridorius ir suteikia visai komandai pranašumą atakoms.',
      en: 'One of the best 2nd-level control spells in 5e: restrains groups of foes, seals choke points, and hands your whole team advantage.',
    },
  },
  zoneOfTruth: {
    recommended: true,
    reason: {
      lt: 'Ikoniškas tardymų, teismų ir derybų burtas: žinai, kas išsigelbėjo, todėl lengvai demaskuoji šnipus, išdavikus ir melagius roleplay scenose.',
      en: 'Iconic interrogation and diplomacy spell: you know who passed the save, making it unmatched for exposing spies, traitors, and lies.',
    },
  },
  dragonsBreath: {
    recommended: true,
    reason: {
      lt: 'Stiprus ir labai smagus burtas: papildomu veiksmu padovanoji 3d6 stichijos kūgį sau, draugui arba net savo dvasiai palydovei (pelėdai ar varnui!).',
      en: 'Strong and ridiculously fun: grant a repeatable 3d6 elemental cone to yourself, an ally, or even your familiar!',
    },
  },
  mindSpike: {
    recommended: false,
    reason: {
      lt: 'Naudingas sekant besislepiančius ar bėgančius priešus, bet kainuoja susikaupimą ir daro vidutinę vieno taikinio žalą.',
      en: 'Handy for tracking fleeing or invisible targets, yet uses concentration for modest single-target damage.',
    },
  },

  // -------------------------------------------------------------------------
  // Level 3
  // -------------------------------------------------------------------------
  animateDead: {
    recommended: true,
    reason: {
      lt: 'Galingas ir išskirtinį roleplay kuriantis burtas BE susikaupimo: skeletai ar zombiai padeda kovoje, saugo stovyklą ir atlieka pavojingus darbus (tik atsargiai su kaimiečiais!).',
      en: 'Powerful, concentration-free minion creation with dramatic roleplay: skeletons or zombies fight, keep watch, and test traps (mind the locals!).',
    },
  },
  auraOfVitality: {
    recommended: true,
    reason: {
      lt: 'Vienas efektyviausių gydymo burtų visame žaidime: per minutę atkuria iki 20d6 (vid. 70!) gyvybių, pakeldamas komandą tiek kovoje, tiek po jos.',
      en: 'One of the most efficient heals in 5e: up to 20d6 (avg. 70!) HP over a minute, topping off the party or reviving allies mid-fight.',
    },
  },
  beaconOfHope: {
    recommended: false,
    reason: {
      lt: 'Geras sunkiose kovose su daug gydymo ir baimės, bet užima susikaupimą, kurį vaidilai dažniau verta skirti Dvasios sargams ar Palaimai.',
      en: 'Solid in heavy-healing or fear-heavy fights, yet competes for concentration with Spirit Guardians and Bless.',
    },
  },
  bestowCurse: {
    recommended: false,
    reason: {
      lt: 'Įdomus roleplay ir boso silpninimui, bet reikalauja prisilietimo ir susikaupimo — lankstus, bet 3 lygyje retai prilygsta Stipriausiams kontrolės burtams.',
      en: 'Flavorful and flexible against bosses, yet touch range and concentration make it harder to pull off than top 3rd-level control.',
    },
  },
  blindingSmite: {
    recommended: false,
    reason: {
      lt: 'Apakinimas stiprus, bet IŠT gelbėjimasis dažnai pavyksta, o susikaupimas brangus — 3 lygio Dieviškasis smūgis ar aura dažnai patikimesni.',
      en: 'Blinding is strong, yet foes often pass the CON save and concentration is costly compared to a regular smite or aura.',
    },
  },
  blink: {
    recommended: true,
    reason: {
      lt: 'Puiki gynyba BE susikaupimo: 50 % tikimybė pradingti tarp ėjimų apsaugo nuo atakų, o eterinėje plotmėje gali žvalgytis pro sienas ir persikelti.',
      en: 'Great concentration-free defense: vanishing half the time dodges huge damage while letting you peek through walls and reposition.',
    },
  },
  callLightning: {
    recommended: true,
    reason: {
      lt: 'Labai ekonomiškas žynio ir Audros vaidilos burtas: vienas 3 lygio krūvis leidžia 10 min. kas ėjimą smogti 3d10 Perkūno žaibu (audroje — 4d10!).',
      en: 'Super slot-efficient blaster for druids and Tempest clerics: one slot calls 3d10 lightning turn after turn for 10 minutes (4d10 in a storm!).',
    },
  },
  clairvoyance: {
    recommended: true,
    reason: {
      lt: 'Atrakina puikią žvalgybą ir intrigų laisvę: per mylią saugiai stebi ar klausaisi už uždarų durų, pilyje ar priešo stovykloje.',
      en: 'Unlocks safe scouting and intrigue: see or eavesdrop behind locked fortress doors or enemy camps from up to a mile away.',
    },
  },
  conjureAnimals: {
    recommended: true,
    reason: {
      lt: 'Vienas stipriausių 3 lygio burtų visame žaidime: iškviesti vilkai, elniai ar pelėdos užpildo mūšio lauką, sugeria smūgius ir atveria žvalgybos ar jojimo galimybes.',
      en: 'One of the strongest 3rd-level spells in 5e: summoned beasts flood the battlefield, soak hits, deal heavy damage, or carry the party.',
    },
  },
  conjureBarrage: {
    recommended: false,
    reason: {
      lt: 'Didelis 60 pėd. kūgis atrodo įspūdingai, bet 3d8 žala už 3 lygio krūvį yra per maža lyginant su kitais šio lygio burtais.',
      en: 'Huge 60 ft. cone looks dramatic, yet 3d8 damage is quite underwhelming for a 3rd-level spell slot.',
    },
  },
  counterspell: {
    recommended: true,
    reason: {
      lt: 'Gyvybiškai svarbi reakcija prieš priešo burtininkus: vienu pirštų spragtelėjimu sustabdo Ugnies kamuolį, Paralyžių ar pražūtingą prakeiksmą.',
      en: 'Essential reaction against enemy casters: shuts down Fireballs, Hold Person, or lethal curses before they ever happen.',
    },
  },
  createFoodAndWater: {
    recommended: false,
    reason: {
      lt: 'Praverčia tik badaujančioje pilyje ar ilgame žygyje be atsargų; paprastose kelionėse Gydančios uogos ar įprastas maistas pigesni.',
      en: 'Great in sieges or barren expeditions, yet Goodberry or ordinary rations cover most journeys without a 3rd-level slot.',
    },
  },
  crusadersMantle: {
    recommended: false,
    reason: {
      lt: 'Švyti tik didelėje grupėje su daug atakų (pvz., iškviestais žvėrimis ar skeletais); mažoje komandoje Palaima dažnai efektyvesnė.',
      en: 'Shines only with lots of attackers (like summoned beasts or minions); in a small party Bless usually adds more.',
    },
  },
  daylight: {
    recommended: false,
    reason: {
      lt: 'Priešingai nei pavadinimas, tai NĖRA tikra saulės šviesa vampyrams — ji tik išsklaido magišką tamsą, todėl retai verta 3 lygio krūvio.',
      en: 'Despite the name, it does NOT count as true sunlight against vampires — mostly only useful to dispel magical Darkness.',
    },
  },
  dispelMagic: {
    recommended: true,
    reason: {
      lt: 'Būtinas universalus įrankis: nuima priešo sustiprinimus, nutraukia spąstų runas, prakeiktas sienas ir gelbsti užkerėtus sąjungininkus.',
      en: 'Indispensable toolkit spell: strips enemy buffs, disables magical traps and barriers, and frees enchanted allies.',
    },
  },
  elementalWeapon: {
    recommended: false,
    reason: {
      lt: 'Reikalauja susikaupimo ir 3 lygio krūvio už +1 ir +1d4 — dauguma paladinų ar išradėjų gaus daugiau naudos iš kitų burtų.',
      en: 'Costs concentration and a 3rd-level slot for +1/+1d4 — paladins and artificers usually have stronger uses for both.',
    },
  },
  fear: {
    recommended: true,
    reason: {
      lt: 'Triuškinantis kontrolės burtas: paveikti priešai išmeta ginklus ir privalo bėgti, o pakartotinai gelbėtis gali tik pasislėpę iš tavo akių.',
      en: 'Devastating crowd control: affected enemies drop their weapons and flee, unable to save again until they break line of sight.',
    },
  },
  feignDeath: {
    recommended: false,
    reason: {
      lt: 'Įdomus nišinis ritualas surežisuotai mirčiai ar nuodams sustabdyti, bet pasitaiko itin retai ir palieka taikinį bejėgį.',
      en: 'Clever niche ritual for faking a death or pausing poison, yet rarely comes up and leaves the target incapacitated.',
    },
  },
  fireball: {
    recommended: true,
    reason: {
      lt: 'Legendinis 3 lygio puolamasis burtas: milžiniška 8d6 žala 20 pėd. spinduliu akimirksniu nušluoja priešų būrius ir pakeičia kovos eigą.',
      en: 'Iconic 3rd-level powerhouse: massive 8d6 damage in a 20 ft. radius obliterates enemy groups and flips encounters instantly.',
    },
  },
  fly: {
    recommended: true,
    reason: {
      lt: 'Atrakina visišką judėjimo laisvę kovoje ir už jos ribų: įveikia pilies sienas, bedugnes, skraidančius priešus ir leidžia saugiai burti iš oro.',
      en: 'Unlocks total vertical freedom in and out of combat: bypass walls and chasms, engage flying foes, and rain spells from safety.',
    },
  },
  gaseousForm: {
    recommended: true,
    reason: {
      lt: 'Kūrybiškas įsilaužimo ir pabėgimo burtas: prateki pro rakto skylutę, grotas ar plyšius sienoje ir atlaikai smūgius pakeliui.',
      en: 'Creative infiltration and escape tool: drift through keyholes, prison bars, and tiny cracks while resisting physical hits.',
    },
  },
  glyphOfWarding: {
    recommended: false,
    reason: {
      lt: 'Labai kūrybiškas bazės gynybai ar spąstams, bet trunka valandą ir kainuoja 200 auks. deimanto dulkių, todėl tinka tik ruošiantis iš anksto.',
      en: 'Creative for base defense and prepared ambushes, but the 1-hour cast and 200 gp diamond dust make it strictly situational.',
    },
  },
  haste: {
    recommended: true,
    reason: {
      lt: 'Galingas sąjungininko sustiprinimas: dvigubas greitis, +2 ŠK ir papildoma ataka paverčia tavo karį ar plėšiką žaibu (tik saugok susikaupimą!).',
      en: 'Supercharges a martial ally with double speed, +2 AC, and an extra attack — turning fighters and rogues into blurs (guard your concentration!).',
    },
  },
  hungerOfHadar: {
    recommended: true,
    reason: {
      lt: 'Stipriausia raganiaus zonos kontrolė: apakina, lėtina ir daro automatinę šalčio bei rūgšties žalą — puikiai derinasi su stūmimu atgal į vidų.',
      en: 'Signature warlock area control: blinds, slows, and deals automatic cold plus acid damage — deadly with Repelling Blast.',
    },
  },
  hypnoticPattern: {
    recommended: true,
    reason: {
      lt: 'Vienas galingiausių kontrolės burtų visame D&D: vienu gelbėjimosi metimu išjungia visą būrį priešų visai minutei be pakartotinių metimų.',
      en: 'One of the strongest control spells in 5e: shuts down an entire room on a single WIS save with no automatic repeat saves.',
    },
  },
  leomundsTinyHut: {
    recommended: true,
    reason: {
      lt: 'Nepakeičiamas kelionių ritualas: be burtų krūvio sukuria nepramušamą kupolą saugiam ilgam poilsiui bet kurioje girioje ar požemyje.',
      en: 'Unbeatable travel ritual: creates an impenetrable shelter for safe long rests anywhere in the wilds or dungeons at zero slot cost.',
    },
  },
  lightningBolt: {
    recommended: true,
    reason: {
      lt: 'Galinga 8d6 žaibo žala 100 pėd. linijoje: puikiai veikia koridoriuose ir mažiau gresia sudeginti draugus ar medinį kaimą nei Ugnies kamuolys.',
      en: 'Heavy 8d6 lightning line that tears through corridors and avoids collateral fire damage to allies or wooden buildings.',
    },
  },
  magicCircle: {
    recommended: false,
    reason: {
      lt: 'Kainuoja 100 auks. ir minutę burimo, todėl naudingas tik planuojant konkretų ritualą prieš velnius, laumes ar numirėlius.',
      en: 'Costs 100 gp and a 1-minute cast, making it useful mainly for planned wards or bindings against extraplanar foes.',
    },
  },
  majorImage: {
    recommended: true,
    reason: {
      lt: 'Atrakina milžinišką kūrybinę ir roleplay laisvę: 20 pėd. iliuzija su garsu, kvapu ir šiluma leidžia suvaidinti drakoną, kariuomenę ar gaisrą.',
      en: 'Unlocks limitless creative freedom: a 20 ft. illusion with sound, smell, and heat can fake a monster, troop column, or raging fire.',
    },
  },
  massHealingWord: {
    recommended: true,
    reason: {
      lt: 'Gyvybes gelbėjantis papildomas veiksmas: vienu šūksniu pakelia kelis kritusius sąjungininkus iš karto, palikdamas tau pagrindinį veiksmą.',
      en: 'Encounter-saving bonus action: pops multiple downed allies back into the fight at once while leaving your action free.',
    },
  },
  meldIntoStone: {
    recommended: false,
    reason: {
      lt: 'Įdomus slėpimosi ritualas uolose ar pilies sienose, bet viduje nieko nematai ir situacijos jam pasitaiko retai.',
      en: 'Neat ritual hideout inside rock or castle walls, yet you cannot see out and the niche comes up infrequently.',
    },
  },
  nondetection: {
    recommended: false,
    reason: {
      lt: 'Kainuoja 25 auks. deimanto dulkių ir praverčia tik tada, kai tave aktyviai seka galingi būrėjai ar šnipai.',
      en: 'Costs 25 gp of diamond dust and only matters when powerful enemy scryers or diviners are actively hunting you.',
    },
  },
  phantomSteed: {
    recommended: true,
    reason: {
      lt: 'Nuostabus ritualas: be krūvio suteikia 100 pėd. greičio žirgą greitoms kelionėms, žvalgybai ir žaibiškam manevravimui kovoje.',
      en: 'Fantastic ritual: summons a blazing-fast 100 ft. steed slot-free for overland travel, scouting, and kiting in combat.',
    },
  },
  plantGrowth: {
    recommended: true,
    reason: {
      lt: 'Stiprus BE susikaupimo ir kupinas roleplay: kovoje 4× sulėtina priešus be gelbėjimosi, o taikoje 8 val. ritualas atneša derlių visam kaimui.',
      en: 'Awesome concentration-free control (quartering enemy speed with no save) plus rich roleplay by blessing an entire village’s harvest.',
    },
  },
  protectionFromEnergy: {
    recommended: false,
    reason: {
      lt: 'Kainuoja susikaupimą ir 3 lygio krūvį tik vienam žmogui; Stichijų sugėrimas (1 lyg. reakcija) dažnai apsaugo efektyviau.',
      en: 'Costs concentration and a 3rd-level slot for one target; Absorb Elements often handles elemental spikes much cheaper.',
    },
  },
  removeCurse: {
    recommended: true,
    reason: {
      lt: 'Nepakeičiamas kai prireikia: vienu prisilietimu išlaisvina iš prakeiktų ginklų, raganų kerų ar baisių istorinių prakeiksmų.',
      en: 'Lifesaver when curses strike: breaks cursed items, hexes, and story-critical afflictions with a single touch.',
    },
  },
  revivify: {
    recommended: true,
    reason: {
      lt: 'Privalomas gyvybės draudimas grupei: per minutę prikelia ką tik žuvusį bendražygį ir išsaugo veikėją nuo nuolatinės mirties.',
      en: 'Essential party life insurance: brings a newly fallen companion back from death within a minute.',
    },
  },
  sending: {
    recommended: true,
    reason: {
      lt: 'Atrakina milžinišką strateginę ir roleplay laisvę: 25 žodžių ryšys su bet kuo, bet kur pasaulyje — prašai pagalbos, derini planus, renki žinias.',
      en: 'Unlocks huge strategic and roleplay agency: instant 25-word communication across any distance to coordinate allies and gather intel.',
    },
  },
  sleetStorm: {
    recommended: true,
    reason: {
      lt: 'Milžiniška 40 pėd. spindulio kontrolės audra: uždengia matymą, pargriauna priešus ir efektyviai laužo priešo burtininkų susikaupimą.',
      en: 'Massive 40 ft. radius denial zone: blinds archers, knocks foes prone, and relentlessly shatters enemy casters’ concentration.',
    },
  },
  slow: {
    recommended: true,
    reason: {
      lt: 'Vienas geriausių kovos burtų: pasirenki iki 6 priešų (nesužalodamas draugų!), atimi jų reakcijas, daugines atakas, greitį ir −2 ŠK.',
      en: 'Top-tier combat debuff: safely hits up to 6 chosen foes, stripping multiattack, reactions, speed, and −2 AC.',
    },
  },
  speakWithDead: {
    recommended: true,
    reason: {
      lt: 'Atrakina nepamirštamą detektyvinį roleplay: 5 klausimai žuvusiam liudininkui, priešui ar senovės kariui atskleidžia paslaptis, kurių kitaip nesužinotum.',
      en: 'Unlocks unforgettable investigative roleplay: five questions to a slain witness, foe, or ancient warrior uncover secrets nothing else can.',
    },
  },
  speakWithPlants: {
    recommended: true,
    reason: {
      lt: 'Atrakina kūrybišką gamtos roleplay: medžiai papasakoja, kas praėjo giria, o brūzgynai prasiskiria prieš tave ir sustabdo persekiotojus.',
      en: 'Unlocks vivid wilderness roleplay: trees report who passed through the forest, while thickets part for you and slow pursuers.',
    },
  },
  spiritGuardians: {
    recommended: true,
    reason: {
      lt: 'Stipriausias vaidilos kovos burtas: 10 min. aplink tave siaučiančios dvasios daro 3d8 žalą ir perpus lėtina visus priešus, saugodamos sąjungininkus.',
      en: 'The cleric’s premier combat spell: 10 minutes of 3d8 aura damage and halved enemy speed that shreds front lines while sparing allies.',
    },
  },
  stinkingCloud: {
    recommended: false,
    reason: {
      lt: 'Gali atimti priešų veiksmus, bet daugybė pabaisų atsparios nuodams, o Hipnotizuojantis raštas ar Baimė veikia patikimiau.',
      en: 'Can steal enemy actions, yet many monsters are immune to poison, making Hypnotic Pattern or Fear far more reliable.',
    },
  },
  tongues: {
    recommended: true,
    reason: {
      lt: 'Atrakina bet kokias derybas ir roleplay BE susikaupimo: valandai laisvai kalbiesi su svetimšaliais, dvasiomis ar pabaisomis bet kuria kalba.',
      en: 'Unlocks diplomacy and roleplay with NO concentration: speak and be understood by foreigners, spirits, or monsters for an hour.',
    },
  },
  vampiricTouch: {
    recommended: false,
    reason: {
      lt: 'Verčia trapius burtininkus stovėti artimoje kovoje ir eikvoja susikaupimą už vidutinę 3d6 žalą; geriau rinktis saugesnius 3 lygio burtus.',
      en: 'Forces squishy casters into melee and consumes concentration for modest 3d6 damage; safer 3rd-level spells do much more.',
    },
  },
  waterBreathing: {
    recommended: true,
    reason: {
      lt: '24 val. ritualas 10 padarų be krūvio: atveria povandeninius tyrinėjimus, nuskendusius lobius, slaptas brastas ir drąsius pabėgimus per upes.',
      en: '24-hour ritual for 10 creatures at no slot cost: unlocks underwater ruins, river escapes, and aquatic exploration.',
    },
  },
  waterWalk: {
    recommended: true,
    reason: {
      lt: 'Puikus ritualas 10 padarų: leidžia visai grupei bėgti per ežerus, pelkes ir kūlgrindas be laivų — ideali kelionių laisvė Žemaitijoje.',
      en: 'Awesome ritual for 10 creatures: lets the entire party sprint across rivers, lakes, and treacherous bogs without boats.',
    },
  },
  windWall: {
    recommended: false,
    reason: {
      lt: 'Stiprus prieš gausybę lankininkų ar dujų debesis, bet kainuoja susikaupimą ir paprastose kovose retai pranoksta kitus 3 lygio burtus.',
      en: 'Nice against heavy archer volleys or gas clouds, yet too situational to beat top 3rd-level concentration spells.',
    },
  },

  // -------------------------------------------------------------------------
  // Level 4
  // -------------------------------------------------------------------------
  arcaneEye: {
    recommended: true,
    reason: {
      lt: 'Geriausias žvalgybos burtas žaidime: valandai išžvalgai visą pilį ar požemį pro rakto skylutes be jokios rizikos grupei.',
      en: 'The ultimate scouting spell: map an entire fortress or dungeon through keyholes for an hour with zero danger to the party.',
    },
  },
  auraOfPurity: {
    recommended: false,
    reason: {
      lt: 'Nuostabi apsauga prieš nuodus ir būsenas skleidžiančius bosus, bet per siaura kasdieniam naudojimui lyginant su universalesniais 4 lygio burtais.',
      en: 'Wonderful against status-heavy bosses, yet too situational for everyday use compared to broader 4th-level picks.',
    },
  },
  banishment: {
    recommended: true,
    reason: {
      lt: 'Vienas stipriausių 4 lygio kontrolės burtų: taiko dažnai silpną CHA gelbėjimąsi, akimirksniu išima pavojingiausią priešą, o demonus ar dvasias išsiunčia visam laikui.',
      en: 'Top-tier 4th-level control: targets a weak CHA save to remove the biggest threat instantly — and permanently banishes extraplanar foes.',
    },
  },
  blight: {
    recommended: false,
    reason: {
      lt: '8d8 vienam taikiniui su IŠT gelbėjimusi atrodo daug, bet 4 lygio Ugnies kamuolys (9d6) daro beveik tiek pat VISAI grupei; stiprus tik prieš augalus.',
      en: '8d8 single-target on a CON save is underwhelming when an upcast Fireball hits a whole group for 9d6; only shines vs. plants.',
    },
  },
  confusion: {
    recommended: false,
    reason: {
      lt: 'Atsitiktinis efektas mažame 10 pėd. spindulyje ir pakartotiniai IŠM metimai — Hipnotizuojantis raštas (3 lyg.) dažniausiai veikia daug patikimiau.',
      en: 'Random results in a small 10 ft. radius with repeat saves — 3rd-level Hypnotic Pattern usually locks down fights far better.',
    },
  },
  controlWater: {
    recommended: true,
    reason: {
      lt: 'Atrakina epinius veiksmus prie upių, ežerų ir jūros: perskiri marias, paskandini kryžiuočių laivus sūkuryje ar užtvindai slėnį.',
      en: 'Unlocks epic plays near rivers, lakes, or coasts: part waters, sink enemy ships in a whirlpool, or flood a battlefield.',
    },
  },
  deathWard: {
    recommended: true,
    reason: {
      lt: '8 val. gyvybės apsauga BE susikaupimo: garantuotai sustabdo mirtiną smūgį ar staigios mirties efektą, palikdama tave ar draugą kovoje.',
      en: '8 hours of concentration-free death insurance: negates a lethal hit or instant-death effect to keep a hero standing.',
    },
  },
  dimensionDoor: {
    recommended: true,
    reason: {
      lt: 'Stipriausias taktinis pabėgimas ir įsiveržimas: tik vienas žodis, nereikia matyti tikslo, 500 pėd. nuotolis ir gali pasiimti sąjungininką kartu!',
      en: 'Premier escape and infiltration teleport: verbal-only, needs no line of sight, reaches 500 ft., and brings an ally along.',
    },
  },
  divination: {
    recommended: true,
    reason: {
      lt: 'Puikus vaidilos ritualas, atrakinantis istoriją ir planavimą: tiesus dievų atsakymas apie artimiausios savaitės tikslą ar pavojų.',
      en: 'Great cleric ritual for planning and story roleplay: receive a direct divine omen about a goal or peril within the next week.',
    },
  },
  dominateBeast: {
    recommended: false,
    reason: {
      lt: 'Veikia tik žvėris, o kovojant jie gelbėjasi su pranašumu; Pavertimas (Polymorph) suteikia daug daugiau jėgos ir lankstumo.',
      en: 'Limited to beasts and grants advantage in combat; Polymorph gives far more versatility and raw power.',
    },
  },
  evardsBlackTentacles: {
    recommended: true,
    reason: {
      lt: 'Stipri zonos kontrolė: 20 pėd. kvadratas sukausto priešus, daro 3d6 žalą kas ėjimą ir reikalauja viso veiksmo išsilaisvinti.',
      en: 'Strong area lockdown: restrains foes in a 20 ft. square, deals 3d6 each turn, and forces enemies to burn actions to escape.',
    },
  },
  fireShield: {
    recommended: false,
    reason: {
      lt: 'Nebloga gynyba be susikaupimo, jei dažnai kovoji artimoje kovoje prieš ugnį ar šaltį, bet 4 lygio krūvis dažniausiai vertingesnis kontrolei.',
      en: 'Solid concentration-free protection for melee casters facing fire or cold, though a 4th-level slot usually shines more on control.',
    },
  },
  freedomOfMovement: {
    recommended: true,
    reason: {
      lt: 'Valandos trukmės laisvė BE susikaupimo: paverčia sąjungininką nesustabdomu — ignoruoja paralyžių, voratinklius, gniaužtus ir kovą po vandeniu.',
      en: 'Hour-long concentration-free immunity to paralysis, restraints, grapples, difficult terrain, and underwater penalties.',
    },
  },
  graspingVine: {
    recommended: false,
    reason: {
      lt: 'Kainuoja susikaupimą ir 4 lygio krūvį vien tik pritraukimui be žalos — 0 lygio Erškėčių botagas atlieka panašų darbą beveik nemokamai.',
      en: 'Spends concentration and a 4th-level slot just to pull without damage — the Thorn Whip cantrip does a similar job for free.',
    },
  },
  greaterInvisibility: {
    recommended: true,
    reason: {
      lt: 'Itin stiprus kovinis burtas: taikinys lieka nematomas net atakuodamas ir burdamas — nuolatinis pranašumas atakoms ir nepalankumas priešams!',
      en: 'Combat powerhouse: stays invisible while attacking and casting, granting constant advantage and imposing disadvantage on foes.',
    },
  },
  guardianOfFaith: {
    recommended: false,
    reason: {
      lt: 'Smagus be susikaupimo saugoti siaurą praėjimą ar stovyklą, bet sargas nejuda, tad atviroje kovoje priešai jį lengvai apeina.',
      en: 'Nice concentration-free guardian for narrow choke points or camp defense, but it cannot move and foes can simply walk around it.',
    },
  },
  iceStorm: {
    recommended: false,
    reason: {
      lt: 'Plati zona ir vieno raundo sunki vietovė, bet vidutinė žala (23) mažesnė net už 3 lygio Ugnies kamuolį (28).',
      en: 'Wide area and one round of difficult terrain, yet its average damage (23) actually trails a 3rd-level Fireball (28).',
    },
  },
  locateCreature: {
    recommended: false,
    reason: {
      lt: 'Naudingas gaudant bėglį mieste ar girioje, bet jį lengvai blokuoja tekantis vanduo — labiau situacinis sekimo įrankis.',
      en: 'Helpful when hunting a fugitive nearby, yet blocked by running water and fairly situational for a 4th-level slot.',
    },
  },
  polymorph: {
    recommended: true,
    reason: {
      lt: 'Vienas galingiausių ir universaliausių burtų visame D&D: išgelbsti sužeistą draugą paversdamas jį milžinišku žvėrimi, neutralizuoja bosą (į varlę!) arba atrakina žvalgybą.',
      en: 'One of the strongest, most versatile spells in 5e: turn a battered ally into a huge beast, turn a boss into a frog, or scout in any animal form.',
    },
  },
  stoneShape: {
    recommended: true,
    reason: {
      lt: 'Atrakina milžinišką kūrybinę laisvę požemiuose ir pilyse: išpjauni duris per storą sieną, užmūriji persekiotojus, išsilaisvini iš kalėjimo ar sukuri tiltą.',
      en: 'Unlocks huge dungeon creativity: carve a doorway through castle walls, seal off pursuers, break out of cells, or shape stone bridges.',
    },
  },
  stoneskin: {
    recommended: false,
    reason: {
      lt: 'Kainuoja susikaupimą ir 100 auks. deimanto dulkių, o apsaugo tik nuo nemagiškos fizinės žalos — 4 lygyje kiti burtai suteikia daug daugiau.',
      en: 'Costs concentration and 100 gp diamond dust yet only resists nonmagical physical hits — outclassed by stronger 4th-level options.',
    },
  },
  wallOfFire: {
    recommended: true,
    reason: {
      lt: 'Stiprus kovos lauko padalijimas ir 5d8 ugnies žala: atskiria priešus, uždengia šaulius ir baudžia kiekvieną, priverstą priartėti.',
      en: 'Strong battlefield divider with 5d8 fire damage: splits enemy forces, blocks line of sight, and punishes anyone pushed near it.',
    },
  },

  // -------------------------------------------------------------------------
  // Level 5
  // -------------------------------------------------------------------------
  antilifeShell: {
    recommended: false,
    reason: {
      lt: 'Stiprus gynybinis barjeras nuo gyvų artimos kovos priešų, bet sustabdo ir tavo judėjimą arčiau bei neapsaugo nuo strėlių, burtų ar numirėlių.',
      en: 'Cool barrier against living melee monsters, yet doesn’t stop arrows, spells, or undead and limits how you move.',
    },
  },
  banishingSmite: {
    recommended: true,
    reason: {
      lt: 'Galingiausias paladino smūgis: +5d10 jėgos žala ir automatinis ištrėmimas be gelbėjimosi, jei priešui lieka 50 ar mažiau gyvybių.',
      en: 'Paladin’s hardest-hitting smite: +5d10 force damage plus a no-save banishment if the target drops to 50 HP or fewer.',
    },
  },
  cloudkill: {
    recommended: false,
    reason: {
      lt: 'Atrodo grėsmingai, bet debesis pats tolsta nuo tavęs, o nuodų žalai aukštuose lygiuose atspari didelė dalis priešų.',
      en: 'Dramatic on paper, yet it drifts away from you automatically and poison immunity is rampant at higher levels.',
    },
  },
  commune: {
    recommended: true,
    reason: {
      lt: 'Puikus ritualas istorijai ir strategijai: trys tiesūs taip/ne atsakymai iš paties dievo be burtų krūvio išsprendžia didžiausias mįsles.',
      en: 'Top-tier story and strategy ritual: three direct yes/no answers from your deity at no slot cost crack open major mysteries.',
    },
  },
  coneOfCold: {
    recommended: true,
    reason: {
      lt: 'Galingas 60 pėd. šalčio kūgis (8d8), nušluojantis didelius priešų būrius ir paliekantis juos sušalusius ledo statulomis.',
      en: 'Massive 60 ft. cone dealing 8d8 cold damage across huge groups, leaving fallen foes frozen solid.',
    },
  },
  conjureElemental: {
    recommended: true,
    reason: {
      lt: 'Iškviečia galingą CR 5 stichiją (žemės, oro, ugnies ar vandens), kuri ne tik dominuoja kovoje, bet ir padeda pralaužti sienas ar žvalgyti.',
      en: 'Summons a mighty CR 5 elemental that dominates combat and brings unique utility like earth-gliding through walls (guard concentration!).',
    },
  },
  destructiveWave: {
    recommended: true,
    reason: {
      lt: 'Nuostabus 5 lygio paladino ir Audros burtas: 10d6 žala 30 pėd. spinduliu TIK pasirinktiems priešams (draugai saugūs!) ir dar parverčia juos ant žemės.',
      en: 'Awesome 5th-level blast: 10d6 damage in a 30 ft. radius hitting ONLY chosen enemies (allies stay safe!) and knocking them prone.',
    },
  },
  dominatePerson: {
    recommended: true,
    reason: {
      lt: 'Galingas ir dramatiškas kontrolės bei roleplay burtas: paverčia svarbiausią priešo vadą ar riterį savo marionete kovoje arba dvare.',
      en: 'Dramatic control and roleplay powerhouse: turns a key enemy commander or noble into your puppet in combat or at court.',
    },
  },
  dream: {
    recommended: true,
    reason: {
      lt: 'Vienas unikaliausių roleplay ir intrigų burtų žaidime: bendrauji su tolimu sąjungininku sapne, perduodi slaptus planus arba kankini priešą košmarais.',
      en: 'One of the richest roleplay and intrigue spells in 5e: hold long-distance meetings in dreams or haunt a rival with sleepless nightmares.',
    },
  },
  flameStrike: {
    recommended: false,
    reason: {
      lt: 'Įspūdingas dievų ugnies stulpas, bet 8d6 mažame 10 pėd. spindulyje yra silpnesnis nei 3 lygio Ugnies kamuolys; 5 lygio krūvis vertesnis daugiau.',
      en: 'Looks glorious, yet 8d6 in a small 10 ft. radius hits for less than a 3rd-level Fireball — steep for a 5th-level slot.',
    },
  },
  hallow: {
    recommended: false,
    reason: {
      lt: 'Galingas 24 val. ir 1 000 auks. ritualas šventyklai ar tvirtovei pašventinti — epinis kampanijos momentui, bet nenaudingas kasdieniuose žygiuose.',
      en: 'Epic 24-hour, 1,000 gp sanctification for a temple or stronghold — memorable in story arcs, not an everyday adventuring pick.',
    },
  },
  holdMonster: {
    recommended: true,
    reason: {
      lt: 'Stiprus bet kurios pabaisos paralyžius: išjungia slibiną, milžiną ar demoną ir paverčia visus artimos kovos smūgius automatiniais kritiniais.',
      en: 'Devastating paralysis against any monster type: freezes dragons, giants, or fiends and turns melee hits into automatic criticals.',
    },
  },
  insectPlague: {
    recommended: false,
    reason: {
      lt: 'Vidutinė 4d10 žala už susikaupimą ir 5 lygio krūvį — Sienos ar kiti 5 lygio kontrolės burtai daro didesnę įtaką mūšiui.',
      en: 'Modest 4d10 damage for concentration and a 5th-level slot — Walls and top control spells shape fights much harder.',
    },
  },
  legendLore: {
    recommended: true,
    reason: {
      lt: 'Atrakina giliausias kampanijos paslaptis ir roleplay: atskleidžia užmirštas sakmes apie legendinius ginklus, pilis, dievus ar priešų silpnybes.',
      en: 'Unlocks deep campaign lore and roleplay: reveals forgotten legends about artifacts, fortresses, deities, and enemy weaknesses.',
    },
  },
  massCureWounds: {
    recommended: true,
    reason: {
      lt: 'Stiprus masinis gydymas be susikaupimo: vienu veiksmu atkuria 3d8 + mod. iki šešiems draugams, išgelbėdamas komandą po stipraus plotinio smūgio.',
      en: 'Clutch concentration-free group heal: restores 3d8 + mod to up to six allies in one action after heavy AoE hits.',
    },
  },
  modifyMemory: {
    recommended: true,
    reason: {
      lt: 'Atrakina neįtikėtiną intrigų ir roleplay laisvę: ištrini liudininko atmintį apie įsilaužimą, pasodini klaidingą užuominą arba užglaistai fatališką klaidą.',
      en: 'Unlocks wild intrigue and roleplay plays: erase a witness’s memory of a heist, plant false clues, or undo a disastrous social slip.',
    },
  },
  passwall: {
    recommended: true,
    reason: {
      lt: 'Kūrybiško įsiveržimo ir pabėgimo klasika BE susikaupimo: atveria 20 pėd. tunelį per pilies sieną, apeinant vartus, sargybas ir spąstus.',
      en: 'Classic concentration-free heist and escape tool: opens a 20 ft. tunnel straight through castle walls, bypassing gates and traps.',
    },
  },
  raiseDead: {
    recommended: true,
    reason: {
      lt: 'Būtinas vėlesnių lygių gyvybės gelbėjimas: prikelia net prieš kelias dienas žuvusį draugą ar svarbų istorijos veikėją.',
      en: 'Essential mid-to-high-level lifeline: brings back a companion or key NPC up to 10 days after death.',
    },
  },
  scrying: {
    recommended: true,
    reason: {
      lt: 'Atrakina nuotolinę žvalgybą ir strateginį planavimą: stebi priešų vadus, dingusius sąjungininkus ar tolimas pilis iš saugios vietos.',
      en: 'Unlocks long-range espionage and planning: spy on enemy leaders, missing allies, or distant fortresses from complete safety.',
    },
  },
  seeming: {
    recommended: true,
    reason: {
      lt: 'Atrakina visos komandos įsilaužimą ir roleplay BE susikaupimo: 8 val. užmaskuoja visą grupę kaip riterius, vienuolius ar pirklius.',
      en: 'Unlocks full-party infiltration and roleplay with NO concentration: disguise the entire group for 8 hours as knights, monks, or merchants.',
    },
  },
  telekinesis: {
    recommended: true,
    reason: {
      lt: 'Stiprus ir be galo kūrybiškas: 10 min. mintimi kilnoji 1 000 svarų daiktus, atimi ginklus iš priešų rankų arba pakabini pabaisas ore (veikia net prieš legendinius atsparumus!).',
      en: 'Strong and endlessly creative: hoist 1,000 lb objects, rip weapons from foes, or restrain monsters using ability checks (bypassing Legendary Resistance!).',
    },
  },
  treeStride: {
    recommended: true,
    reason: {
      lt: 'Suteikia žyniui ir šauliui stulbinamą judėjimo laisvę giriose: kas ėjimą šokinėji po 500 pėd. iš ąžuolo į beržą — idealu Žemaitijos miškuose.',
      en: 'Grants breathtaking forest mobility: leap 500 ft. from tree to tree every turn — a dream spell in Samogitia’s vast woods.',
    },
  },
  wallOfForce: {
    recommended: true,
    reason: {
      lt: 'Vienas galingiausių burtų visame D&D: be jokio gelbėjimosi metimo padalija kovą perpus arba įkalina bosą nesunaikinamame kupole.',
      en: 'One of the strongest spells in 5e: splits any encounter in half or traps a boss inside an indestructible dome with no saving throw.',
    },
  },
  wallOfStone: {
    recommended: true,
    reason: {
      lt: 'Galinga kontrolė ir ilgalaikė kūrybos laisvė: kovoje uždaro priešus ar pastato tiltą, o išlaikius 10 min. akmens siena lieka stovėti amžinai!',
      en: 'Great combat control plus lasting world-shaping freedom: box in foes, bridge chasms, or build permanent stone fortifications if held 10 minutes.',
    },
  },
};
