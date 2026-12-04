import type { Ability, SkillId } from '../../data/types';

export interface StatHelpEntry {
  title: string;
  body: string;
  detail?: string;
}

export const ABILITY_HELP: Record<Ability, { title: string; body: string }> = {
  str: {
    title: 'Jėga (Strength · JĖG)',
    body: 'Fizinė galia ir raumenų jėga. Lemiamas artimosios kovos ginklams (be „vikrus“ savybės), Atletikos patikrinimams, nešamam svoriui ir gebėjimui išsiveržti iš sugriebimo.',
  },
  dex: {
    title: 'Vikrumas (Dexterity · VIK)',
    body: 'Judrumas, reakcija ir rankų tikslumas. Pridedamas prie iniciatyvos, Šarvų klasės (be sunkiųjų šarvų), nuotolinių ir vikrių ginklų atakų bei Sėlinimo, Akrobatikos ir Miklių rankų.',
  },
  con: {
    title: 'Ištvermė (Constitution · IŠT)',
    body: 'Sveikata, atsparumas ir gyvybingumas. Didina maksimalias gyvybes kiekviename lygyje, padeda atsispirti nuodams, šalčiui ir išlaikyti susikaupimą buriant po gautos žalos.',
  },
  int: {
    title: 'Intelektas (Intelligence · INT)',
    body: 'Atmintis, logika ir žinios. Svarbus Tyrinėjimui, Mistikai, Istorijai, Gamtai ir Religijai; Burtininkų bei Išradėjų burtų savybė.',
  },
  wis: {
    title: 'Išmintis (Wisdom · IŠM)',
    body: 'Pastabumas, intuicija ir valios tvirtumas. Lemiamas Pastabumui, Įžvalgumui, Gydymui ir Išgyvenimui; Žynių, Druidų ir Klajūnų burtų savybė.',
  },
  cha: {
    title: 'Charizma (Charisma · CHA)',
    body: 'Asmenybės jėga, įtaiga ir lyderystė. Naudojama Įtikinėjimui, Apgaulei, Bauginimui ir Atlikimui; Bardų, Kerėtojų, Raganų ir Paladinų burtų savybė.',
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
    title: 'Akrobatika (VIK)',
    body: 'Pusiausvyra ant slidžių ar siaurų paviršių, kūlvirsčiai, kritimo sušvelninimas ir išsisukimas iš sugriebimo.',
  },
  animalHandling: {
    title: 'Gyvūnų valdymas (IŠM)',
    body: 'Žirgo suvaldymas, laukinių ar naminių gyvūnų nuraminimas ir jų ketinimų supratimas.',
  },
  arcana: {
    title: 'Mistika (INT)',
    body: 'Žinios apie burtus, magiškus daiktus, runas, pagoniškas dvasias ir kitas būties plotmes.',
  },
  athletics: {
    title: 'Atletika (JĖG)',
    body: 'Kopimas, plaukimas, šuoliai, sunkių kliūčių įveikimas, pargriovimas ir sugriebimas kovoje.',
  },
  deception: {
    title: 'Apgaulė (CHA)',
    body: 'Melavimas, faktų slėpimas, persirengimas ir gebėjimas įtikinamai suklaidinti pašnekovą.',
  },
  history: {
    title: 'Istorija (INT)',
    body: 'Žinios apie praeities karus, kunigaikščius, sutartis, senuosius kraštus ir legendas.',
  },
  insight: {
    title: 'Įžvalgumas (IŠM)',
    body: 'Tikrųjų pašnekovo ketinimų perpratimas, melo pajautimas ir kūno kalbos skaitymas.',
  },
  intimidation: {
    title: 'Bauginimas (CHA)',
    body: 'Priešininkų ar pašnekovų įbauginimas grasinimais, griežta laikysena ar jėgos demonstravimu.',
  },
  investigation: {
    title: 'Tyrinėjimas (INT)',
    body: 'Įkalčių paieška, paslėptų mechanizmų ar spąstų atskleidimas, loginių išvadų darymas.',
  },
  medicine: {
    title: 'Gydymas (IŠM)',
    body: 'Mirštančio bendražygio stabilizavimas (SK 10), žaizdų tvarstymas ir ligų ar nuodų atpažinimas.',
  },
  nature: {
    title: 'Gamta (INT)',
    body: 'Žinios apie miškų augalus, žvėris, orus, žoleles ir gamtos dėsnius.',
  },
  perception: {
    title: 'Pastabumas (IŠM)',
    body: 'Paslėptų priešų, garsų, kvapų, pasalų ir smulkių aplinkos detalių pastebėjimas.',
  },
  performance: {
    title: 'Atlikimas (CHA)',
    body: 'Publikos pritraukimas muzika, daina, pasakojimu, šokiu ar vaidyba.',
  },
  persuasion: {
    title: 'Įtikinėjimas (CHA)',
    body: 'Derybos, diplomatija, prašymai ir nuoširdus kitų įtikinimas be grasinimų ar apgaulės.',
  },
  religion: {
    title: 'Religija (INT)',
    body: 'Žinios apie baltų dievus, apeigas, šventąsias giraites, krikščionybę ir šventuosius simbolius.',
  },
  sleightOfHand: {
    title: 'Miklios rankos (VIK)',
    body: 'Kišenvagystė, smulkių daiktų paslėpimas delne, spynų ar mechanizmų subtilus judinimas.',
  },
  stealth: {
    title: 'Sėlinimas (VIK)',
    body: 'Tylus ir nepastebimas judėjimas šešėliuose, slėpimasis nuo sargybinių ar žvėrių.',
  },
  survival: {
    title: 'Išgyvenimas (IŠM)',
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
    body: 'Klasė apibrėžia veikėjo pašaukimą, kovos stilių, gyvybės kauliuką ir gebėjimus. Lygis (1–20) rodo patirtį ir atrakinamas galias.',
  },
  background: {
    title: 'Kilmė (Background)',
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
    title: 'Pasaulėžiūra (Alignment)',
    body: 'Moralinis kompasas dviejose ašyse: Teisėtas–Chaotiškas (požiūris į tvarką) ir Gėris–Blogis (požiūris į kitus).',
  },
  deity: {
    title: 'Tikėjimas',
    body: 'Garbinamas baltų dievas, dvasia ar tikėjimas. Svarbus veikėjo pasaulėžiūrai, o Žyniams, Paladinams ar Raganams — ir magijos šaltiniui.',
  },
  inspiration: {
    title: 'Įkvėpimas (Inspiration)',
    body: 'Žaidimo Meistro apdovanojimas už gerą vaidmenų žaidimą. Panaudojus antspaudą gali mesti vieną atakos, įgūdžio ar gelbėjimosi metimą su pranašumu (2d20, imamas didesnis).',
  },
  proficiencyBonus: {
    title: 'Įgudimo premija (Proficiency Bonus · ĮP)',
    body: 'Pagal lygį auganti premija (+2…+6), kurią pridedi prie visų atakų, įgūdžių, įrankių ir gelbėjimosi metimų, kuriuose esi įgudęs, taip pat prie burtų SK.',
  },
  savingThrows: {
    title: 'Gelbėjimosi metimai (Saving Throws)',
    body: 'Gynybiniai metimai (d20 + premija), kai reikia išvengti ar atsispirti pavojui. Pilnas taškas (●) reiškia, kad pridedama ir įgudimo premija.',
  },
  skills: {
    title: 'Įgūdžiai (Skills)',
    body: 'Meti d20 + nurodytą premiją, kai bandai atlikti konkrečią užduotį. ○ — neįgudęs, ● — įgudęs (+ĮP), ◆ — meistriškumas (+2×ĮP). Spustelėk eilutę pavyzdžiams.',
  },
  passivePerception: {
    title: 'Pasyvus pastabumas (Passive Perception)',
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
    title: 'Tamsoregė (Darkvision)',
    body: 'Leidžia nurodytu nuotoliu prieblandoje matyti kaip šviesoje, o visiškoje tamsoje — kaip prieblandoje (nespalvotai).',
  },
  proficiencies: {
    title: 'Kiti įgudimai ir kalbos',
    body: 'Kalbos, kurias veikėjas moka, bei šarvai, ginklai ir įrankiai, kuriais geba naudotis be baudų (vilkint neįgustus šarvus gaunamas nepalankumas ir negalima burti).',
  },
  ac: {
    title: 'Šarvų klasė (Armor Class · ŠK)',
    body: 'Kaip sunku pataikyti į veikėją kovoje. Priešo atakos metimas (d20 + premija) turi prilygti arba viršyti tavo ŠK, kad smūgis pasiektų tikslą.',
  },
  initiative: {
    title: 'Iniciatyva (Initiative)',
    body: 'Kovos pradžioje visi meta d20 + Iniciatyvos premiją. Didesnis rezultatas lemia, kas veikia pirmas.',
  },
  speed: {
    title: 'Greitis (Speed)',
    body: 'Kiek pėdų veikėjas gali nueiti per vieną kovos ėjimą (5 pėdos = 1 kovos langelis ≈ 1,5 m).',
  },
  hpMax: {
    title: 'Maksimalios gyvybės (Max HP)',
    body: 'Didžiausias gyvybių taškų kiekis, kurį veikėjas gali turėti visiškai pailsėjęs. Skaičiuojamas pagal klasės gyvybės kauliuką, lygį ir Ištvermę.',
  },
  hpCurrent: {
    title: 'Dabartinės gyvybės (Current HP)',
    body: 'Likusi veikėjo gyvybė kovoje. Nukritus iki 0, veikėjas praranda sąmonę ir pradeda mirties gelbėjimosi metimus.',
  },
  hpTemp: {
    title: 'Laikinos gyvybės (Temporary HP)',
    body: 'Papildomas apsauginis skydas (iš burtų ar gebėjimų), kuris pirmiausia sugeria gautą žalą. Nesumuojamos — paliekamas didesnis kiekis.',
  },
  hitDice: {
    title: 'Gyvybės kauliukai (Hit Dice)',
    body: 'Per trumpą poilsį (1 val.) gali išleisti vieną ar kelis šiuos kauliukus: meti kauliuką + IŠT modifikatorių ir tiek gyvybių atstatai. Po ilgo poilsio atgauni bent pusę.',
  },
  deathSaves: {
    title: 'Mirties gelbėjimosi metimai',
    body: 'Kiekvieno ėjimo pradžioje turint 0 gyvybių meti d20: 10+ — sėkmė (3 sėkmės stabilizuoja), 9 ar mažiau — nesėkmė (3 nesėkmės — mirtis). 20 atgaivina su 1 GT, 1 skaitosi kaip 2 nesėkmės.',
  },
  attacks: {
    title: 'Atakos ir burtai',
    body: 'Pataikymui meti d20 + Atakos premiją prieš taikinio ŠK. Pataikius meti nurodytus žalos kauliukus (išmetus natūralų 20 — kritinis smūgis, žalos kauliukai dvigubinami).',
  },
  resources: {
    title: 'Ištekliai',
    body: 'Riboto panaudojimo klasės galios (pvz., Įniršis, Mistinis atsigavimas, Antras kvėpavimas). Pažymėk kvadratėlius panaudojus — atsistato po nurodyto poilsio.',
  },
  coinsGp: {
    title: 'Auksinai (GP)',
    body: 'Pagrindinė stambi valiuta: 1 auksinas = 10 grašių = 100 denarų.',
  },
  coinsSp: {
    title: 'Grašiai (SP)',
    body: 'Sidabrinė kasdienė moneta: 10 grašių = 1 auksinas, 1 grašis = 10 denarų.',
  },
  coinsCp: {
    title: 'Denarai (CP)',
    body: 'Smulkiausia varinė moneta: 10 denarų = 1 grašis, 100 denarų = 1 auksinas.',
  },
  equipment: {
    title: 'Įranga ir inventorius',
    body: 'Visi veikėjo turimi daiktai, ginklai ir šarvai. Ženklas ✓ rodo užsidėtą arba rankoje laikomą įrangą, kuri įskaičiuota į ŠK ir atakas.',
  },
  carryWeight: {
    title: 'Nešamas svoris',
    body: 'Bendras inventoriaus svoris svarais. Didžiausias nešimo pajėgumas lygus JĖG × 15 svarų; jį viršijus veikėjas apkraunamas.',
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
    title: 'Ryšiai (Bonds)',
    body: 'Svarbiausi žmonės, vietos ar įvykiai, siejantys veikėją su pasauliu ir kitais žaidėjais.',
  },
  flaws: {
    title: 'Trūkumai ir baimės (Flaws)',
    body: 'Silpnybės, baimės ar ydos, kurios sukuria dramatiškų situacijų ir gali uždirbti Įkvėpimą.',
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
    body: 'Klasė, suteikianti burtus, bei būdas, kaip jie valdomi: Žinomi (fiksuotas sąrašas), Paruošiami (keičiami po ilgo poilsio), Burtų knyga (Burtininkas) arba Pakto magija (atsistato per trumpą poilsį).',
  },
  spellAbility: {
    title: 'Burtų savybė',
    body: 'Pagrindinė savybė, kurios modifikatorius lemia tavo burtų gelbėjimosi SK ir burtų atakos premiją.',
  },
  spellDc: {
    title: 'Burtų gelbėjimosi SK (Spell Save DC)',
    body: 'Sudėtingumo klasė (8 + ĮP + burtų savybės mod.), kurią taikinys turi pasiekti arba viršyti savo gelbėjimosi metimu, kad atsispirtų tavo burtui.',
  },
  spellAttack: {
    title: 'Burtų atakos premija',
    body: 'Pridedama prie d20 metimo (ĮP + burtų savybės mod.), kai burtas reikalauja pataikyti į priešo ŠK.',
  },
  cantrips: {
    title: 'Triukai (Cantrips · 0 lygis)',
    body: 'Paprasčiausi burtai, kuriuos gali naudoti neribotai — jie nenaudoja burtų lizdų ir stiprėja 5, 11 ir 17 veikėjo lygyje.',
  },
  spellSlots: {
    title: 'Burtų lizdai (Spell Slots)',
    body: 'Maginės energijos atsargos. Kiekvienas 1+ lygio burtas išnaudoja tokio pat ar aukštesnio lygio lizdą. Po ilgo poilsio lizdai visiškai atsistato.',
  },
  pactSlots: {
    title: 'Pakto burtų lizdai (Pact Magic)',
    body: 'Raganius visus savo burtus leidžia aukščiausiu turimu pakto lygiu, o panaudoti lizdai atsistato jau po trumpo poilsio (1 val.).',
  },
} as const;
