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
    body: 'Fizinė galia ir raumenų jėga. Lemia artimosios kovos atakas (išskyrus vikriais ginklais), Atletikos patikrinimus, kiek gali panešti ir ar pavyks ištrūkti iš sugriebimo.',
  },
  dex: {
    get title() { return t('Vikrumas (VIK)', 'Dexterity (DEX)'); },
    body: 'Judrumas, reakcija ir rankų tikslumas. Pridedamas prie iniciatyvos, Šarvų klasės (jei nevilki sunkiųjų šarvų), nuotolinių ir vikrių ginklų atakų bei Sėlinimo, Akrobatikos ir Miklių rankų patikrinimų.',
  },
  con: {
    get title() { return t('Ištvermė (IŠT)', 'Constitution (CON)'); },
    body: 'Sveikata, atsparumas ir gyvybingumas. Didina maksimalias gyvybes kiekviename lygyje, padeda atsispirti nuodams bei šalčiui ir, gavus žalos, išlaikyti susikaupimą ant burto.',
  },
  int: {
    get title() { return t('Intelektas (INT)', 'Intelligence (INT)'); },
    body: 'Atmintis, logika ir žinios. Svarbus Tyrinėjimui, Mistikai, Istorijai, Gamtai ir Religijai; iš jo burtus kuria burtininkai ir išradėjai.',
  },
  wis: {
    get title() { return t('Išmintis (IŠM)', 'Wisdom (WIS)'); },
    body: 'Pastabumas, intuicija ir valios tvirtumas. Lemiamas Pastabumui, Įžvalgumui, Gydymui ir Išgyvenimui; iš jos burtus kuria vaidilos, žyniai ir pėdsekiai.',
  },
  cha: {
    get title() { return t('Charizma (CHA)', 'Charisma (CHA)'); },
    body: 'Asmenybės jėga, įtaiga ir lyderystė. Naudojama Įtikinėjimui, Apgaulei, Bauginimui ir Atlikimui; iš jos burtus kuria dainiai, kerėtojai, raganiai ir paladinai.',
  },
};

export const SAVE_HELP: Record<Ability, { title: string; body: string }> = {
  str: {
    title: 'Jėgos gelbėjimosi metimas',
    body: 'Metamas (d20 + premija), kai bandoma tave pargriauti, nustumti, sugriebti arba išlaikyti prieš fizinę jėgą.',
  },
  dex: {
    title: 'Vikrumo gelbėjimosi metimas',
    body: 'Metamas (d20 + premija) bandant išvengti spąstų, ugnies kamuolių, žaibų ir kitų staigių plotinių pavojų.',
  },
  con: {
    title: 'Ištvermės gelbėjimosi metimas',
    body: 'Metamas (d20 + premija) prieš nuodus, ligas, apsvaiginimą bei norint išlaikyti burto susikaupimą gavus žalos.',
  },
  int: {
    title: 'Intelekto gelbėjimosi metimas',
    body: 'Metamas (d20 + premija) prieš psichines atakas, iliuzijas ir protą trikdančius burtus.',
  },
  wis: {
    title: 'Išminties gelbėjimosi metimas',
    body: 'Metamas (d20 + premija) siekiant atsispirti apžavėjimui, baimei, paralyžiui ir valios užvaldymui.',
  },
  cha: {
    title: 'Charizmos gelbėjimosi metimas',
    body: 'Metamas (d20 + premija) prieš ištrėmimą į kitas plotmes, apsėdimą ir asmenybę griaunančią magiją.',
  },
};

export const SKILL_HELP: Record<SkillId, { title: string; body: string }> = {
  acrobatics: {
    get title() { return skillTitle('acrobatics'); },
    body: 'Pusiausvyra ant slidžių ar siaurų paviršių, kūlvirsčiai, kritimo sušvelninimas ir išsisukimas iš sugriebimo.',
  },
  animalHandling: {
    get title() { return skillTitle('animalHandling'); },
    body: 'Žirgo suvaldymas, laukinių ar naminių gyvūnų nuraminimas ir jų ketinimų supratimas.',
  },
  arcana: {
    get title() { return skillTitle('arcana'); },
    body: 'Žinios apie burtus, magiškus daiktus, runas, pagoniškas dvasias ir kitas būties plotmes.',
  },
  athletics: {
    get title() { return skillTitle('athletics'); },
    body: 'Kopimas, plaukimas, šuoliai, sunkių kliūčių įveikimas, pargriovimas ir sugriebimas kovoje.',
  },
  deception: {
    get title() { return skillTitle('deception'); },
    body: 'Melavimas, faktų slėpimas, persirengimas ir gebėjimas įtikinamai suklaidinti pašnekovą.',
  },
  history: {
    get title() { return skillTitle('history'); },
    body: 'Žinios apie praeities karus, kunigaikščius, sutartis, senuosius kraštus ir legendas.',
  },
  insight: {
    get title() { return skillTitle('insight'); },
    body: 'Tikrųjų pašnekovo ketinimų perpratimas, melo pajautimas ir kūno kalbos skaitymas.',
  },
  intimidation: {
    get title() { return skillTitle('intimidation'); },
    body: 'Priešininkų ar pašnekovų įbauginimas grasinimais, griežta laikysena ar jėgos demonstravimu.',
  },
  investigation: {
    get title() { return skillTitle('investigation'); },
    body: 'Įkalčių paieška, paslėptų mechanizmų ar spąstų atskleidimas, loginių išvadų darymas.',
  },
  medicine: {
    get title() { return skillTitle('medicine'); },
    body: 'Mirštančio bendražygio stabilizavimas (SK 10), žaizdų tvarstymas ir ligų ar nuodų atpažinimas.',
  },
  nature: {
    get title() { return skillTitle('nature'); },
    body: 'Žinios apie miškų augalus, žvėris, orus, žoleles ir gamtos dėsnius.',
  },
  perception: {
    get title() { return skillTitle('perception'); },
    body: 'Paslėptų priešų, garsų, kvapų, pasalų ir smulkių aplinkos detalių pastebėjimas.',
  },
  performance: {
    get title() { return skillTitle('performance'); },
    body: 'Publikos pritraukimas muzika, daina, pasakojimu, šokiu ar vaidyba.',
  },
  persuasion: {
    get title() { return skillTitle('persuasion'); },
    body: 'Derybos, diplomatija, prašymai ir nuoširdus kitų įtikinimas be grasinimų ar apgaulės.',
  },
  religion: {
    get title() { return skillTitle('religion'); },
    body: 'Žinios apie baltų dievus, apeigas, šventąsias giraites, krikščionybę ir šventuosius simbolius.',
  },
  sleightOfHand: {
    get title() { return skillTitle('sleightOfHand'); },
    body: 'Kišenvagystė, smulkių daiktų paslėpimas delne, vikrus spynų ar mechanizmų krapštymas.',
  },
  stealth: {
    get title() { return skillTitle('stealth'); },
    body: 'Tylus ir nepastebimas judėjimas šešėliuose, slėpimasis nuo sargybinių ar žvėrių.',
  },
  survival: {
    get title() { return skillTitle('survival'); },
    body: 'Pėdsakų sekimas, orientavimasis girioje, maisto medžioklė ir pavojingų orų numatymas.',
  },
};

export const CORE_HELP = {
  characterName: {
    title: 'Veikėjo vardas',
    body: 'Tavo herojaus vardas pasaulyje — taip į jį kreipsis bendražygiai ir Žaidimo Meistras.',
  },
  classLevel: {
    title: 'Klasė ir lygis',
    body: 'Klasė apibrėžia veikėjo pašaukimą, kovos stilių, gyvybės kauliuką ir gebėjimus. Lygis (1–20) rodo, kiek veikėjas patyręs ir kokias galias jau įgijo.',
  },
  background: {
    get title() { return t('Kilmė', 'Background'); },
    body: 'Veikėjo praeitis prieš tampant nuotykių ieškotoju — suteikia papildomų įgūdžių, kalbų, įrangos ir ypatingą kilmės savybę.',
  },
  homeland: {
    title: 'Kraštas ir kaimas',
    body: 'Geografinė kilmės vieta 1398 m. Žemaitijoje ar kaimyninėse žemėse — svarbi pasakojimui ir vietiniams ryšiams.',
  },
  race: {
    title: 'Rasė',
    body: 'Veikėjo prigimtis ir paveldas: lemia greitį, dydį, jutimus (pvz., tamsoregę) bei įgimtas savybes.',
  },
  alignment: {
    get title() { return t('Pasaulėžiūra', 'Alignment'); },
    body: 'Moralinis kompasas dviejose ašyse: Teisėtas–Chaotiškas (požiūris į tvarką) ir Gėris–Blogis (požiūris į kitus).',
  },
  deity: {
    title: 'Tikėjimas',
    body: 'Garbinamas baltų dievas, dvasia ar tikėjimas. Svarbus veikėjo pasaulėžiūrai, o vaidiloms, paladinams ar raganiams — ir kaip magijos šaltinis.',
  },
  inspiration: {
    get title() { return t('Įkvėpimas', 'Inspiration'); },
    body: 'Žaidimo Meistro apdovanojimas už gerą vaidmenų žaidimą. Panaudojęs įkvėpimą, gali mesti vieną atakos, įgūdžio ar gelbėjimosi metimą su pranašumu (2d20, imamas didesnis).',
  },
  proficiencyBonus: {
    get title() { return t('Įgudimo premija (ĮP)', 'Proficiency Bonus (PB)'); },
    body: 'Pagal lygį auganti premija (+2…+6), kurią pridedi prie visų atakų, įgūdžių, įrankių ir gelbėjimosi metimų, kuriuose esi įgudęs, taip pat prie burtų SK.',
  },
  savingThrows: {
    get title() { return t('Gelbėjimosi metimai', 'Saving Throws'); },
    body: 'Gynybiniai metimai (d20 + premija), kai reikia išvengti ar atsispirti pavojui. Užpildytas taškas (●) reiškia, kad pridedama ir įgudimo premija.',
  },
  skills: {
    get title() { return t('Įgūdžiai', 'Skills'); },
    body: 'Meti d20 + nurodytą premiją, kai bandai atlikti konkrečią užduotį. ○ — neįgudęs, ● — įgudęs (+ĮP), ◆ — meistriškumas (+2×ĮP). Spustelėk eilutę — pamatysi pavyzdžių.',
  },
  passivePerception: {
    get title() { return t('Pasyvus pastabumas', 'Passive Perception'); },
    body: 'Automatinis pastabumo rezultatas (10 + Pastabumo premija), kurį Žaidimo Meistras naudoja be metimo — pvz., ar pastebi pasalą ar paslėptas duris.',
  },
  passiveInvestigation: {
    title: 'Pasyvus tyrinėjimas',
    body: 'Automatinis tyrinėjimo lygis (10 + Tyrinėjimo premija) smulkioms detalėms, užuominoms ar iliuzijoms pastebėti be aktyvios paieškos.',
  },
  passiveInsight: {
    title: 'Pasyvus įžvalgumas',
    body: 'Automatinis intuicijos lygis (10 + Įžvalgumo premija) pajusti, kai kas nors akivaizdžiai meluoja ar slepia jausmus.',
  },
  darkvision: {
    get title() { return t('Tamsoregė', 'Darkvision'); },
    body: 'Leidžia nurodytu nuotoliu prieblandoje matyti kaip šviesoje, o visiškoje tamsoje — kaip prieblandoje (nespalvotai).',
  },
  proficiencies: {
    title: 'Kiti įgudimai ir kalbos',
    body: 'Kalbos, kurias veikėjas moka, bei šarvai, ginklai ir įrankiai, kuriais geba naudotis be baudų (vilkint šarvus, kurių nemoki dėvėti, metimai daromi su nepalankumu ir negalima burti).',
  },
  ac: {
    get title() { return t('Šarvų klasė (ŠK)', 'Armor Class (AC)'); },
    body: 'Kaip sunku pataikyti į veikėją kovoje. Priešo atakos metimas (d20 + premija) turi būti lygus tavo ŠK arba didesnis, kad pataikytų.',
  },
  initiative: {
    get title() { return t('Iniciatyva', 'Initiative'); },
    body: 'Kovos pradžioje visi meta d20 + Iniciatyvos premiją. Didesnis rezultatas lemia, kas veikia pirmas.',
  },
  speed: {
    get title() { return t('Greitis', 'Speed'); },
    body: 'Kiek pėdų veikėjas gali nueiti per vieną kovos ėjimą (5 pėdos = 1 kovos langelis ≈ 1,5 m).',
  },
  hpMax: {
    get title() { return t('Maksimalios gyvybės', 'Max HP'); },
    body: 'Didžiausias gyvybių taškų kiekis, kurį veikėjas gali turėti visiškai pailsėjęs. Skaičiuojamas pagal klasės gyvybės kauliuką, lygį ir Ištvermę.',
  },
  hpCurrent: {
    get title() { return t('Dabartinės gyvybės', 'Current HP'); },
    body: 'Likusi veikėjo gyvybė kovoje. Nukritus iki 0, veikėjas praranda sąmonę ir pradeda mirties gelbėjimosi metimus.',
  },
  hpTemp: {
    get title() { return t('Laikinos gyvybės', 'Temporary HP'); },
    body: 'Papildomos gyvybės iš burtų ar gebėjimų, kurios pirmiausia sugeria gautą žalą. Jos nesumuojamos — paliekamas didesnis kiekis.',
  },
  hitDice: {
    get title() { return t('Gyvybės kauliukai', 'Hit Dice'); },
    body: 'Per trumpą poilsį (1 val.) gali panaudoti vieną ar kelis šiuos kauliukus: meti kauliuką + IŠT modifikatorių ir tiek gyvybių atgauni. Po ilgo poilsio atgauni bent pusę.',
  },
  deathSaves: {
    title: 'Mirties gelbėjimosi metimai',
    body: 'Kiekvieno ėjimo pradžioje turint 0 gyvybių meti d20: 10+ — sėkmė (3 sėkmės stabilizuoja), 9 ar mažiau — nesėkmė (3 nesėkmės — mirtis). Išmetus 20 atsigauni su 1 GT, o 1 laikomas dviem nesėkmėmis.',
  },
  attacks: {
    title: 'Atakos ir burtai',
    body: 'Atakuodamas meti d20 + atakos premiją prieš taikinio ŠK. Pataikius meti nurodytus žalos kauliukus (išmetus natūralų 20 — kritinis smūgis, žalos kauliukai dvigubinami).',
  },
  resources: {
    title: 'Ištekliai',
    body: 'Riboto panaudojimo klasės galios (pvz., Įniršis, Mistinis atsigavimas, Antras kvėpavimas). Panaudojęs pažymėk langelį — jie atsinaujina po nurodyto poilsio.',
  },
  coinsGp: {
    get title() { return t('Auksinai', 'Gold pieces (GP)'); },
    body: 'Pagrindinė stambi valiuta: 1 auksinas = 10 grašių = 100 denarų.',
  },
  coinsSp: {
    get title() { return t('Grašiai', 'Silver pieces (SP)'); },
    body: 'Sidabrinė kasdienė moneta: 10 grašių = 1 auksinas, 1 grašis = 10 denarų.',
  },
  coinsCp: {
    get title() { return t('Denarai', 'Copper pieces (CP)'); },
    body: 'Smulkiausia varinė moneta: 10 denarų = 1 grašis, 100 denarų = 1 auksinas.',
  },
  equipment: {
    title: 'Įranga ir inventorius',
    body: 'Visi veikėjo turimi daiktai, ginklai ir šarvai. Ženklas ✓ rodo užsidėtą arba rankoje laikomą įrangą, kuri įskaičiuota į ŠK ir atakas.',
  },
  carryWeight: {
    title: 'Nešamas svoris',
    body: 'Bendras inventoriaus svoris svarais. Didžiausias nešimo pajėgumas lygus JĖG × 15 svarų; jį viršijus, veikėjas tampa perkrautas.',
  },
  personality: {
    title: 'Asmenybės bruožai',
    body: 'Įpročiai, būdas ir elgesio ypatybės, kurios padeda atskleisti veikėją vaidmenų žaidime.',
  },
  ideals: {
    title: 'Idealai',
    body: 'Pagrindinės vertybės ir tikslai, kurių veikėjas siekia ir kurie veda jį į priekį.',
  },
  bonds: {
    get title() { return t('Ryšiai', 'Bonds'); },
    body: 'Svarbiausi žmonės, vietos ar įvykiai, siejantys veikėją su pasauliu ir kitais žaidėjais.',
  },
  flaws: {
    get title() { return t('Trūkumai ir baimės', 'Flaws'); },
    body: 'Silpnybės, baimės ar ydos, kurios kuria dramatiškas situacijas ir už kurias galima gauti įkvėpimą.',
  },
  features: {
    title: 'Savybės ir gebėjimai',
    body: 'Ypatingos klasės, subklasės, rasės, kilmės ir talentų galios. Spustelėk bet kurią eilutę, kad pamatytum tikslius šio veikėjo metimus ir poveikį.',
  },
  age: {
    title: 'Amžius (1398 m.)',
    body: 'Veikėjo amžius kampanijos pradžioje — 1398 m. rudenį, iškart po Salyno sutarties.',
  },
  size: {
    title: 'Dydžio kategorija',
    body: 'Nusako, kokią erdvę veikėjas užima kovoje (Vidutinis ir Mažas — 5×5 pėdų langelis) bei kokius sunkiuosius ginklus gali naudoti.',
  },
  spellClass: {
    title: 'Burtų klasė ir modelis',
    body: 'Klasė, iš kurios gauni burtus, ir kaip jie tvarkomi: Žinomi (fiksuotas sąrašas), Paruošiami (keičiami po ilgo poilsio), Burtų knyga (Burtininkas) arba sandėrio magija (lizdai atsinaujina po trumpo poilsio).',
  },
  spellAbility: {
    title: 'Burtų savybė',
    body: 'Pagrindinė savybė, kurios modifikatorius lemia tavo burtų gelbėjimosi SK ir burtų atakos premiją.',
  },
  spellDc: {
    get title() { return t('Burtų gelbėjimosi SK', 'Spell Save DC'); },
    body: 'Sudėtingumo klasė (8 + ĮP + burtų savybės mod.), kurią taikinys turi pasiekti arba viršyti savo gelbėjimosi metimu, kad atsispirtų tavo burtui.',
  },
  spellAttack: {
    title: 'Burtų atakos premija',
    body: 'Pridedama prie d20 metimo (ĮP + burtų savybės mod.), kai burtas reikalauja pataikyti į priešo ŠK.',
  },
  cantrips: {
    get title() { return t('Triukai (0 lygis)', 'Cantrips (level 0)'); },
    body: 'Paprasčiausi burtai, kuriuos gali burti kiek nori — jiems nereikia burtų lizdų ir stiprėja 5, 11 ir 17 veikėjo lygyje.',
  },
  spellSlots: {
    get title() { return t('Burtų lizdai', 'Spell Slots'); },
    body: 'Magiškos energijos atsargos. Kiekvienam 1 ar aukštesnio lygio burtui sunaudojamas to paties ar aukštesnio lygio lizdas. Po ilgo poilsio visi lizdai atsinaujina.',
  },
  pactSlots: {
    get title() { return t('Sandėrio burtų lizdai', 'Pact Magic'); },
    body: 'Raganius visus burtus buria aukščiausio turimo sandėrio lizdų lygiu, o panaudoti lizdai atsinaujina jau po trumpo poilsio (1 val.).',
  },
} as const;
