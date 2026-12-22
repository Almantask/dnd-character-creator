import glossary from '../../data/glossary-lt.json';
import type { Ability, SkillId } from '../../data/types';
import { abilityShortFor, t, tl } from '../../i18n';

/** "Akrobatika (VIK)" / "Acrobatics (DEX)" in the active language. */
const skillTitle = (id: SkillId) => {
  const sk = (glossary.skills as Record<string, { lt: string; en: string; ability: string }>)[id];
  const a = sk.ability as Ability;
  return `${tl(sk)} (${abilityShortFor(a, glossary.abilities[a].short)})`;
};

export interface StatHelpEntry {
  title: string;
  body: string;
  detail?: string;
}

export const ABILITY_HELP: Record<Ability, { title: string; body: string }> = {
  str: {
    get title() { return t('Jėga (JĖG)', 'Strength (STR)'); },
    get body() { return t('Fizinė galia ir raumenų jėga. Lemia artimosios kovos atakas (išskyrus vikriais ginklais), Atletikos patikrinimus, kiek gali panešti ir ar pavyks ištrūkti iš sugriebimo.', 'Physical power and muscle. Drives melee attacks (except finesse weapons), Athletics checks, how much you can carry and whether you can break free of a grapple.'); },
  },
  dex: {
    get title() { return t('Vikrumas (VIK)', 'Dexterity (DEX)'); },
    get body() { return t('Judrumas, reakcija ir rankų tikslumas. Pridedamas prie iniciatyvos, Šarvų klasės (jei nevilki sunkiųjų šarvų), nuotolinių ir vikrių ginklų atakų bei Sėlinimo, Akrobatikos ir Rankų miklumo patikrinimų.', 'Agility, reflexes and hand precision. Added to initiative, Armor Class (unless wearing heavy armor), ranged and finesse weapon attacks, and Stealth, Acrobatics and Sleight of Hand checks.'); },
  },
  con: {
    get title() { return t('Ištvermė (IŠT)', 'Constitution (CON)'); },
    get body() { return t('Sveikata, atsparumas ir gyvybingumas. Didina maksimalias gyvybes kiekviename lygyje, padeda atsispirti nuodams bei šalčiui ir, gavus žalos, išlaikyti susikaupimą palaikant burtą.', 'Health, stamina and vitality. Raises maximum hit points every level, helps resist poison and cold, and keeps concentration on a spell after taking damage.'); },
  },
  int: {
    get title() { return t('Intelektas (INT)', 'Intelligence (INT)'); },
    get body() { return t('Atmintis, logika ir žinios. Svarbus Tyrinėjimui, Mistikai, Istorijai, Gamtai ir Religijai; iš jo burtus kuria burtininkai ir išradėjai.', 'Memory, logic and knowledge. Key to Investigation, Arcana, History, Nature and Religion; wizards and artificers cast spells with it.'); },
  },
  wis: {
    get title() { return t('Išmintis (IŠM)', 'Wisdom (WIS)'); },
    get body() { return t('Pastabumas, intuicija ir valios tvirtumas. Lemiamas Pastabumui, Įžvalgumui, Gydymui ir Išgyvenimui; iš jos burtus kuria vaidilos, žyniai ir šauliai.', 'Awareness, intuition and strength of will. Key to Perception, Insight, Medicine and Survival; clerics, druids and rangers cast spells with it.'); },
  },
  cha: {
    get title() { return t('Charizma (CHA)', 'Charisma (CHA)'); },
    get body() { return t('Asmenybės jėga, įtaiga ir lyderystė. Naudojama Įtikinėjimui, Apgaulei, Bauginimui ir Pasirodymui; iš jos burtus kuria dainiai, kerėtojai, raganiai ir paladinai.', 'Force of personality, persuasiveness and leadership. Used for Persuasion, Deception, Intimidation and Performance; bards, sorcerers, warlocks and paladins cast spells with it.'); },
  },
};

export const SAVE_HELP: Record<Ability, { title: string; body: string }> = {
  str: {
    get title() { return t('Jėgos gelbėjimosi metimas', 'Strength saving throw'); },
    get body() { return t('Metamas (d20 + premija), kai bandoma tave pargriauti, nustumti, sugriebti arba išlaikyti prieš fizinę jėgą.', 'Rolled (d20 + bonus) when something tries to knock you prone, shove you, grapple you or hold you against physical force.'); },
  },
  dex: {
    get title() { return t('Vikrumo gelbėjimosi metimas', 'Dexterity saving throw'); },
    get body() { return t('Metamas (d20 + premija) bandant išvengti spąstų, ugnies kamuolių, žaibų ir kitų staigių plotinių pavojų.', 'Rolled (d20 + bonus) to dodge traps, fireballs, lightning and other sudden area dangers.'); },
  },
  con: {
    get title() { return t('Ištvermės gelbėjimosi metimas', 'Constitution saving throw'); },
    get body() { return t('Metamas (d20 + premija) prieš nuodus, ligas, apsvaiginimą bei norint išlaikyti burto susikaupimą gavus žalos.', 'Rolled (d20 + bonus) against poison, disease and exhaustion, and to keep concentration on a spell after taking damage.'); },
  },
  int: {
    get title() { return t('Intelekto gelbėjimosi metimas', 'Intelligence saving throw'); },
    get body() { return t('Metamas (d20 + premija) prieš psichines atakas, iliuzijas ir protą trikdančius burtus.', 'Rolled (d20 + bonus) against psychic attacks, illusions and mind-affecting spells.'); },
  },
  wis: {
    get title() { return t('Išminties gelbėjimosi metimas', 'Wisdom saving throw'); },
    get body() { return t('Metamas (d20 + premija) siekiant atsispirti apžavėjimui, baimei, paralyžiui ir valios užvaldymui.', 'Rolled (d20 + bonus) to resist charm, fear, paralysis and possession of the will.'); },
  },
  cha: {
    get title() { return t('Charizmos gelbėjimosi metimas', 'Charisma saving throw'); },
    get body() { return t('Metamas (d20 + premija) prieš ištrėmimą į kitas plotmes, apsėdimą ir asmenybę griaunančią magiją.', 'Rolled (d20 + bonus) against banishment to other planes, possession and personality-shattering magic.'); },
  },
};

export const SKILL_HELP: Record<SkillId, { title: string; body: string }> = {
  acrobatics: {
    get title() { return skillTitle('acrobatics'); },
    get body() { return t('Pusiausvyra ant slidžių ar siaurų paviršių, kūlvirsčiai, kritimo sušvelninimas ir išsisukimas iš sugriebimo.', 'Keeping your balance on slippery or narrow surfaces, tumbling, breaking a fall and slipping out of a grapple.'); },
  },
  animalHandling: {
    get title() { return skillTitle('animalHandling'); },
    get body() { return t('Žirgo suvaldymas, laukinių ar naminių gyvūnų nuraminimas ir jų ketinimų supratimas.', 'Controlling a horse, calming wild or domestic animals and reading their intentions.'); },
  },
  arcana: {
    get title() { return skillTitle('arcana'); },
    get body() { return t('Žinios apie burtus, magiškus daiktus, runas, pagoniškas dvasias ir kitas būties plotmes.', 'Knowledge of spells, magic items, runes, pagan spirits and other planes of existence.'); },
  },
  athletics: {
    get title() { return skillTitle('athletics'); },
    get body() { return t('Kopimas, plaukimas, šuoliai, sunkių kliūčių įveikimas, pargriovimas ir sugriebimas kovoje.', 'Climbing, swimming, jumping, overcoming tough obstacles, shoving and grappling in combat.'); },
  },
  deception: {
    get title() { return skillTitle('deception'); },
    get body() { return t('Melavimas, faktų slėpimas, persirengimas ir gebėjimas įtikinamai suklaidinti pašnekovą.', 'Lying, hiding facts, disguise and convincingly misleading someone.'); },
  },
  history: {
    get title() { return skillTitle('history'); },
    get body() { return t('Žinios apie praeities karus, kunigaikščius, sutartis, senuosius kraštus ir legendas.', 'Knowledge of past wars, dukes, treaties, the old lands and legends.'); },
  },
  insight: {
    get title() { return skillTitle('insight'); },
    get body() { return t('Tikrųjų pašnekovo ketinimų perpratimas, melo pajautimas ir kūno kalbos skaitymas.', 'Reading a person\'s true intentions, sensing lies and reading body language.'); },
  },
  intimidation: {
    get title() { return skillTitle('intimidation'); },
    get body() { return t('Priešininkų ar pašnekovų įbauginimas grasinimais, griežta laikysena ar jėgos demonstravimu.', 'Intimidating foes or others with threats, a stern bearing or a show of force.'); },
  },
  investigation: {
    get title() { return skillTitle('investigation'); },
    get body() { return t('Įkalčių paieška, paslėptų mechanizmų ar spąstų atskleidimas, loginių išvadų darymas.', 'Searching for clues, uncovering hidden mechanisms or traps, and drawing logical conclusions.'); },
  },
  medicine: {
    get title() { return skillTitle('medicine'); },
    get body() { return t('Mirštančio bendražygio stabilizavimas (SK 10), žaizdų tvarstymas ir ligų ar nuodų atpažinimas.', 'Stabilizing a dying companion (DC 10), binding wounds and recognizing diseases or poisons.'); },
  },
  nature: {
    get title() { return skillTitle('nature'); },
    get body() { return t('Žinios apie miškų augalus, žvėris, orus, žoleles ir gamtos dėsnius.', 'Knowledge of forest plants, beasts, weather, herbs and the laws of nature.'); },
  },
  perception: {
    get title() { return skillTitle('perception'); },
    get body() { return t('Paslėptų priešų, garsų, kvapų, pasalų ir smulkių aplinkos detalių pastebėjimas.', 'Noticing hidden enemies, sounds, smells, ambushes and small details of your surroundings.'); },
  },
  performance: {
    get title() { return skillTitle('performance'); },
    get body() { return t('Publikos pritraukimas muzika, daina, pasakojimu, šokiu ar vaidyba.', 'Captivating an audience with music, song, storytelling, dance or acting.'); },
  },
  persuasion: {
    get title() { return skillTitle('persuasion'); },
    get body() { return t('Derybos, diplomatija, prašymai ir nuoširdus kitų įtikinimas be grasinimų ar apgaulės.', 'Negotiation, diplomacy, requests and sincerely convincing others without threats or deceit.'); },
  },
  religion: {
    get title() { return skillTitle('religion'); },
    get body() { return t('Žinios apie baltų dievus, apeigas, šventąsias giraites, krikščionybę ir šventuosius simbolius.', 'Knowledge of the Baltic gods, rites, sacred groves, Christianity and holy symbols.'); },
  },
  sleightOfHand: {
    get title() { return skillTitle('sleightOfHand'); },
    get body() { return t('Kišenvagystė, smulkių daiktų paslėpimas delne, vikrus spynų ar mechanizmų krapštymas.', 'Picking pockets, palming small objects and deftly working locks or mechanisms.'); },
  },
  stealth: {
    get title() { return skillTitle('stealth'); },
    get body() { return t('Tylus ir nepastebimas judėjimas šešėliuose, slėpimasis nuo sargybinių ar žvėrių.', 'Moving quietly and unseen through shadows, hiding from guards or beasts.'); },
  },
  survival: {
    get title() { return skillTitle('survival'); },
    get body() { return t('Pėdsakų sekimas, orientavimasis girioje, maisto medžioklė ir pavojingų orų numatymas.', 'Following tracks, finding your way in the forest, hunting for food and predicting dangerous weather.'); },
  },
};

export const CORE_HELP = {
  characterName: {
    get title() { return t('Veikėjo vardas', 'Character name'); },
    get body() { return t('Tavo herojaus vardas pasaulyje — taip į jį kreipsis bendražygiai ir Žaidimo Meistras.', 'Your hero\'s name in the world — how companions and the Game Master will address them.'); },
  },
  classLevel: {
    get title() { return t('Klasė ir lygis', 'Class and level'); },
    get body() { return t('Klasė apibrėžia veikėjo pašaukimą, kovos stilių, gyvybės kauliuką ir gebėjimus. Lygis (1–20) rodo, kiek veikėjas patyręs ir kokias galias jau įgijo.', 'Class defines the character\'s calling, fighting style, hit die and abilities. Level (1–20) shows how experienced the character is and which powers they have gained.'); },
  },
  background: {
    get title() { return t('Kilmė', 'Background'); },
    get body() { return t('Veikėjo praeitis prieš tampant nuotykių ieškotoju — suteikia papildomų įgūdžių, kalbų, įrangos ir ypatingą kilmės savybę.', 'The character\'s past before becoming an adventurer — grants extra skills, languages, equipment and a special background feature.'); },
  },
  homeland: {
    get title() { return t('Kraštas ir kaimas', 'Land and village'); },
    get body() { return t('Geografinė kilmės vieta 1398 m. Žemaitijoje ar kaimyninėse žemėse — svarbi pasakojimui ir vietiniams ryšiams.', 'Place of origin in 1398 Samogitia or neighboring lands — matters for the story and local ties.'); },
  },
  race: {
    get title() { return t('Rasė', 'Race'); },
    get body() { return t('Veikėjo prigimtis ir paveldas: lemia greitį, dydį, jutimus (pvz., tamsoregę) bei įgimtas savybes.', 'The character\'s nature and heritage: sets speed, size, senses (e.g. darkvision) and innate traits.'); },
  },
  alignment: {
    get title() { return t('Pasaulėžiūra', 'Alignment'); },
    get body() { return t('Moralinis kompasas dviejose ašyse: Tvarka–Chaosas (požiūris į taisykles ir tvarką) ir Gėris–Blogis (požiūris į kitus).', 'A moral compass on two axes: Lawful–Chaotic (attitude to order) and Good–Evil (attitude to others).'); },
  },
  deity: {
    get title() { return t('Tikėjimas', 'Faith'); },
    get body() { return t('Garbinamas baltų dievas, dvasia ar tikėjimas. Svarbus veikėjo pasaulėžiūrai, o vaidiloms, paladinams ar raganiams — ir kaip magijos šaltinis.', 'The Baltic god, spirit or faith the character worships. Shapes their worldview, and for clerics, paladins or warlocks it is also a source of magic.'); },
  },
  inspiration: {
    get title() { return t('Įkvėpimas', 'Inspiration'); },
    get body() { return t('Žaidimo Meistro apdovanojimas už gerą vaidmenų žaidimą. Panaudojęs įkvėpimą, gali mesti vieną atakos, įgūdžio ar gelbėjimosi metimą su pranašumu (2d20, imamas didesnis).', 'A Game Master reward for good roleplaying. Spend inspiration to make one attack roll, ability check or saving throw with advantage (2d20, take the higher).'); },
  },
  proficiencyBonus: {
    get title() { return t('Įgudimo premija (ĮP)', 'Proficiency Bonus (PB)'); },
    get body() { return t('Pagal lygį auganti premija (+2…+6), kurią pridedi prie visų atakų, įgūdžių, įrankių ir gelbėjimosi metimų, kuriuose esi įgudęs, taip pat prie burtų SK.', 'A bonus that grows with level (+2…+6), added to every attack, skill, tool and saving throw you are proficient in, and to your spell save DC.'); },
  },
  savingThrows: {
    get title() { return t('Gelbėjimosi metimai', 'Saving Throws'); },
    get body() { return t('Gynybiniai metimai (d20 + premija), kai reikia išvengti ar atsispirti pavojui. Užpildytas taškas (●) reiškia, kad pridedama ir įgudimo premija.', 'Defensive rolls (d20 + bonus) to avoid or resist danger. A filled dot (●) means your proficiency bonus is added too.'); },
  },
  skills: {
    get title() { return t('Įgūdžiai', 'Skills'); },
    get body() { return t('Meti d20 + nurodytą premiją, kai bandai atlikti konkrečią užduotį. ○ — neįgudęs, ● — įgudęs (+ĮP), ◆ — meistriškumas (+2×ĮP). Spustelėk eilutę — pamatysi pavyzdžių.', 'Roll d20 + the listed bonus when you attempt a specific task. ○ — not proficient, ● — proficient (+PB), ◆ — expertise (+2×PB). Click a row to see examples.'); },
  },
  passivePerception: {
    get title() { return t('Pasyvus pastabumas', 'Passive Perception'); },
    get body() { return t('Automatinis pastabumo rezultatas (10 + Pastabumo premija), kurį Žaidimo Meistras naudoja be metimo — pvz., ar pastebi pasalą ar paslėptas duris.', 'Your automatic perception score (10 + Perception bonus) that the Game Master uses without a roll — e.g. whether you spot an ambush or a hidden door.'); },
  },
  passiveInvestigation: {
    get title() { return t('Pasyvus tyrinėjimas', 'Passive Investigation'); },
    get body() { return t('Automatinis tyrinėjimo lygis (10 + Tyrinėjimo premija) smulkioms detalėms, užuominoms ar iliuzijoms pastebėti be aktyvios paieškos.', 'Your automatic investigation score (10 + Investigation bonus) for noticing small details, clues or illusions without actively searching.'); },
  },
  passiveInsight: {
    get title() { return t('Pasyvus įžvalgumas', 'Passive Insight'); },
    get body() { return t('Automatinis intuicijos lygis (10 + Įžvalgumo premija) pajusti, kai kas nors akivaizdžiai meluoja ar slepia jausmus.', 'Your automatic intuition score (10 + Insight bonus) for sensing when someone is plainly lying or hiding their feelings.'); },
  },
  darkvision: {
    get title() { return t('Tamsoregė', 'Darkvision'); },
    get body() { return t('Leidžia nurodytu nuotoliu prieblandoje matyti kaip šviesoje, o visiškoje tamsoje — kaip prieblandoje (nespalvotai).', 'Within the listed range you see in dim light as if it were bright, and in darkness as if it were dim (in shades of gray).'); },
  },
  proficiencies: {
    get title() { return t('Kiti įgudimai ir kalbos', 'Other proficiencies and languages'); },
    get body() { return t('Kalbos, kurias veikėjas moka, bei šarvai, ginklai ir įrankiai, kuriais geba naudotis be baudų (vilkint šarvus, kurių nemoki dėvėti, metimai daromi su nepalankumu ir negalima burti).', 'Languages the character knows, and the armor, weapons and tools they can use without penalty (in armor you are not proficient with, rolls have disadvantage and you cannot cast spells).'); },
  },
  ac: {
    get title() { return t('Šarvų klasė (ŠK)', 'Armor Class (AC)'); },
    get body() { return t('Kaip sunku pataikyti į veikėją kovoje. Priešo atakos metimas (d20 + premija) turi būti lygus tavo ŠK arba didesnis, kad pataikytų.', 'How hard the character is to hit in combat. An enemy\'s attack roll (d20 + bonus) must equal or beat your AC to hit.'); },
  },
  initiative: {
    get title() { return t('Iniciatyva', 'Initiative'); },
    get body() { return t('Kovos pradžioje visi meta d20 + Iniciatyvos premiją. Didesnis rezultatas lemia, kas veikia pirmas.', 'At the start of combat everyone rolls d20 + Initiative bonus. The higher result acts first.'); },
  },
  speed: {
    get title() { return t('Greitis', 'Speed'); },
    get body() { return t('Kiek pėdų veikėjas gali nueiti per vieną kovos ėjimą (5 pėdos = 1 kovos langelis ≈ 1,5 m).', 'How many feet the character can move in one combat turn (5 feet = 1 combat square ≈ 1.5 m).'); },
  },
  hpMax: {
    get title() { return t('Maksimalios gyvybės', 'Max HP'); },
    get body() { return t('Didžiausias gyvybių taškų kiekis, kurį veikėjas gali turėti visiškai pailsėjęs. Skaičiuojamas pagal klasės gyvybės kauliuką, lygį ir Ištvermę.', 'The most hit points the character can have when fully rested. Based on the class hit die, level and Constitution.'); },
  },
  hpCurrent: {
    get title() { return t('Dabartinės gyvybės', 'Current HP'); },
    get body() { return t('Likusi veikėjo gyvybė kovoje. Nukritus iki 0, veikėjas praranda sąmonę ir pradeda mirties gelbėjimosi metimus.', 'The character\'s remaining health in combat. At 0 the character falls unconscious and starts making death saving throws.'); },
  },
  hpTemp: {
    get title() { return t('Laikinos gyvybės', 'Temporary HP'); },
    get body() { return t('Papildomos gyvybės iš burtų ar gebėjimų, kurios pirmiausia sugeria gautą žalą. Jos nesumuojamos — paliekamas didesnis kiekis.', 'Extra hit points from spells or abilities that absorb damage first. They do not stack — keep the larger amount.'); },
  },
  hitDice: {
    get title() { return t('Gyvybės kauliukai', 'Hit Dice'); },
    get body() { return t('Per trumpą poilsį (1 val.) gali panaudoti vieną ar kelis šiuos kauliukus: meti kauliuką + IŠT modifikatorių ir tiek gyvybių atgauni. Po ilgo poilsio atgauni bent pusę.', 'During a short rest (1 hour) you can spend one or more of these dice: roll the die + CON modifier and regain that many hit points. A long rest restores at least half.'); },
  },
  deathSaves: {
    get title() { return t('Mirties gelbėjimosi metimai', 'Death saving throws'); },
    get body() { return t('Kiekvieno ėjimo pradžioje turint 0 gyvybių meti d20: 10+ — sėkmė (3 sėkmės stabilizuoja), 9 ar mažiau — nesėkmė (3 nesėkmės — mirtis). Išmetus 20 atsigauni su 1 GT, o 1 laikomas dviem nesėkmėmis.', 'At the start of each turn at 0 hit points roll d20: 10+ is a success (3 successes stabilize), 9 or lower is a failure (3 failures mean death). A 20 brings you back with 1 HP, and a 1 counts as two failures.'); },
  },
  attacks: {
    get title() { return t('Atakos ir burtai', 'Attacks and spells'); },
    get body() { return t('Atakuodamas meti d20 + atakos premiją prieš taikinio ŠK. Pataikius meti nurodytus žalos kauliukus (išmetus natūralų 20 — kritinis smūgis, žalos kauliukai dvigubinami).', 'To attack, roll d20 + attack bonus against the target\'s AC. On a hit roll the listed damage dice (a natural 20 is a critical hit: damage dice are doubled).'); },
  },
  resources: {
    get title() { return t('Ištekliai', 'Resources'); },
    get body() { return t('Riboto panaudojimo klasės galios (pvz., Įniršis, Mistinis atsigavimas, Antrasis kvėpavimas). Panaudojęs pažymėk langelį — jie atsinaujina po nurodyto poilsio.', 'Limited-use class powers (e.g. Rage, Arcane Recovery, Second Wind). Tick a box when used — they recharge after the listed rest.'); },
  },
  coinsGp: {
    get title() { return t('Auksinai', 'Gold pieces (GP)'); },
    get body() { return t('Pagrindinė stambi valiuta: 1 auksinas = 10 grašių = 100 denarų.', 'The main high-value coin: 1 gold = 10 silver = 100 copper.'); },
  },
  coinsSp: {
    get title() { return t('Grašiai', 'Silver pieces (SP)'); },
    get body() { return t('Sidabrinė kasdienė moneta: 10 grašių = 1 auksinas, 1 grašis = 10 denarų.', 'The everyday silver coin: 10 silver = 1 gold, 1 silver = 10 copper.'); },
  },
  coinsCp: {
    get title() { return t('Denarai', 'Copper pieces (CP)'); },
    get body() { return t('Smulkiausia varinė moneta: 10 denarų = 1 grašis, 100 denarų = 1 auksinas.', 'The smallest copper coin: 10 copper = 1 silver, 100 copper = 1 gold.'); },
  },
  equipment: {
    get title() { return t('Įranga ir inventorius', 'Equipment and inventory'); },
    get body() { return t('Visi veikėjo turimi daiktai, ginklai ir šarvai. Ženklas ✓ rodo užsidėtą arba rankoje laikomą įrangą, kuri įskaičiuota į ŠK ir atakas.', 'Everything the character carries: items, weapons and armor. A ✓ marks gear that is worn or held, which counts toward AC and attacks.'); },
  },
  carryWeight: {
    get title() { return t('Nešamas svoris', 'Carried weight'); },
    get body() { return t('Bendras inventoriaus svoris svarais. Didžiausias nešimo pajėgumas lygus JĖG × 15 svarų; jį viršijus, veikėjas tampa perkrautas.', 'Total inventory weight in pounds. Carrying capacity equals STR × 15 lb; above it the character is encumbered.'); },
  },
  personality: {
    get title() { return t('Asmenybės bruožai', 'Personality traits'); },
    get body() { return t('Įpročiai, būdas ir elgesio ypatybės, kurios padeda atskleisti veikėją vaidmenų žaidime.', 'Habits, temperament and quirks that help bring the character to life in roleplay.'); },
  },
  ideals: {
    get title() { return t('Idealai', 'Ideals'); },
    get body() { return t('Pagrindinės vertybės ir tikslai, kurių veikėjas siekia ir kurie veda jį į priekį.', 'Core values and goals the character pursues and that drive them forward.'); },
  },
  bonds: {
    get title() { return t('Ryšiai', 'Bonds'); },
    get body() { return t('Svarbiausi žmonės, vietos ar įvykiai, siejantys veikėją su pasauliu ir kitais žaidėjais.', 'The most important people, places or events tying the character to the world and the other players.'); },
  },
  flaws: {
    get title() { return t('Trūkumai ir baimės', 'Flaws'); },
    get body() { return t('Silpnybės, baimės ar ydos, kurios kuria dramatiškas situacijas ir už kurias galima gauti įkvėpimą.', 'Weaknesses, fears or vices that create dramatic situations and can earn inspiration.'); },
  },
  features: {
    get title() { return t('Ypatybės ir bruožai', 'Features and traits'); },
    get body() { return t('Ypatingos klasės, subklasės, rasės, kilmės ir talentų galios. Spustelėk bet kurią eilutę, kad pamatytum tikslius šio veikėjo metimus ir poveikį.', 'Special powers from class, subclass, race, background and feats. Click any row to see this character\'s exact rolls and effects.'); },
  },
  age: {
    get title() { return t('Amžius (1398 m.)', 'Age (1398)'); },
    get body() { return t('Veikėjo amžius kampanijos pradžioje — 1398 m. rudenį, iškart po Salyno sutarties.', 'The character\'s age at the start of the campaign — autumn 1398, right after the Treaty of Salynas.'); },
  },
  size: {
    get title() { return t('Dydžio kategorija', 'Size category'); },
    get body() { return t('Nusako, kokią erdvę veikėjas užima kovoje (Vidutinis ir Mažas — 5×5 pėdų langelis) bei kokius sunkiuosius ginklus gali naudoti.', 'How much space the character takes up in combat (Medium and Small — a 5×5 ft square) and which heavy weapons they can use.'); },
  },
  spellClass: {
    get title() { return t('Burtų klasė ir modelis', 'Spellcasting class and model'); },
    get body() { return t('Klasė, iš kurios gauni burtus, ir kaip jie tvarkomi: Žinomi (fiksuotas sąrašas), Paruošiami (keičiami po ilgo poilsio), Burtų knyga (Burtininkas) arba sandėrio magija (krūviai atsinaujina po trumpo poilsio).', 'The class you get spells from and how they are handled: Known (a fixed list), Prepared (changed after a long rest), Spellbook (Wizard) or pact magic (slots recharge after a short rest).'); },
  },
  spellAbility: {
    get title() { return t('Burtų savybė', 'Spellcasting ability'); },
    get body() { return t('Pagrindinė savybė, kurios modifikatorius lemia tavo burtų gelbėjimosi SK ir burtų atakos premiją.', 'The ability whose modifier sets your spell save DC and spell attack bonus.'); },
  },
  spellDc: {
    get title() { return t('Burtų gelbėjimosi SK', 'Spell Save DC'); },
    get body() { return t('Sudėtingumo klasė (8 + ĮP + burtų savybės mod.), kurią taikinys turi pasiekti arba viršyti savo gelbėjimosi metimu, kad atsispirtų tavo burtui.', 'The difficulty class (8 + PB + spellcasting ability mod.) a target must meet or beat with its saving throw to resist your spell.'); },
  },
  spellAttack: {
    get title() { return t('Burtų atakos premija', 'Spell attack bonus'); },
    get body() { return t('Pridedama prie d20 metimo (ĮP + burtų savybės mod.), kai burtas reikalauja pataikyti į priešo ŠK.', 'Added to the d20 roll (PB + spellcasting ability mod.) when a spell must hit an enemy\'s AC.'); },
  },
  cantrips: {
    get title() { return t('Burteliai (0 lygis)', 'Cantrips (level 0)'); },
    get body() { return t('Paprasčiausi burtai, kuriuos gali burti kiek nori — jiems nereikia burtų krūvių, o jų galia auga 5, 11 ir 17 veikėjo lygyje.', 'The simplest spells, which you can cast at will — they need no spell slots and grow stronger at character levels 5, 11 and 17.'); },
  },
  spellSlots: {
    get title() { return t('Burtų krūviai', 'Spell Slots'); },
    get body() { return t('Magiškos energijos atsargos. Kiekvienam 1 ar aukštesnio lygio burtui sunaudojamas to paties ar aukštesnio lygio krūvis. Po ilgo poilsio visi krūviai atsinaujina.', 'Your store of magical energy. Each spell of 1st level or higher uses a slot of the same or higher level. All slots recharge after a long rest.'); },
  },
  pactSlots: {
    get title() { return t('Sandėrio burtų krūviai', 'Pact Magic'); },
    get body() { return t('Raganius visus burtus buria aukščiausio turimo sandėrio krūvių lygiu, o panaudoti krūviai atsinaujina jau po trumpo poilsio (1 val.).', 'A warlock casts every spell at their highest pact slot level, and spent slots recharge after just a short rest (1 hour).'); },
  },
} as const;
