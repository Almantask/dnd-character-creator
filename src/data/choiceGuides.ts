/**
 * Structured "What it is / Good for / 1398 Samogitia Lore" guides for every race, subrace,
 * class, subclass, and background in the creator. Written natively in Lithuanian and English
 * so switching the UI language never leaks mixed text.
 */
import type { Label } from './types';

export interface ChoiceGuide {
  /** Kas tai — plain-language explanation of what this option represents. */
  what: Label;
  /** Kam tinka — playstyles, party roles, or class/build synergies it pairs well with. */
  goodFor: Label;
  /** Lore — evocative 1398 Samogitia / Baltic folklore context. */
  lore: Label;
}

/** Beginner-friendly classes flagged with a green pill on Step 2. */
export const BEGINNER_CLASSES = new Set(['barbarian', 'fighter', 'rogue', 'cleric']);

// ---------------------------------------------------------------------------
// Races (all 12)
// ---------------------------------------------------------------------------

export const RACE_GUIDES: Record<string, ChoiceGuide> = {
  human: {
    what: {
      lt: 'Prisitaikanti, ambicinga ir pati gausiausia pasaulio tauta — be įgimtų magiškų galių, bet pasižyminti plačiu gebėjimų spektru.',
      en: 'Adaptable, ambitious, and the most numerous people in the world — lacking innate magic, yet versatile in every craft and calling.',
    },
    goodFor: {
      lt: 'Tinka absoliučiai bet kuriai klasei; Pasirinktinis žmogus (Variant) ypač stiprus norint pradėti su talentu jau 1 lygyje.',
      en: 'Fits absolutely any class; Variant Human is especially strong if you want a defining feat right at level 1.',
    },
    lore: {
      lt: 'Žemaitijos kaimuose, dvaruose ir pasienio pilyse gyvena žemaičiai, aukštaičiai, pabėgę prūsai, rusėnų pirkliai, Trakų totoriai ir Ordino vokiečiai. 1398 m. rudenį būtent žmonių rankose — krašto likimas po Salyno sutarties.',
      en: 'Samogitia’s villages, manors, and border forts are home to Samogitians, Aukštaitians, displaced Prussians, Ruthenian traders, Trakai Tatars, and Order Germans. In autumn 1398, the fate of the land rests squarely in mortal hands.',
    },
  },
  customLineage: {
    what: {
      lt: 'Laisvas taisyklių šablonas (TCoE), leidžiantis susikurti savitą kilmę: +2 vienai savybei, 1 lygio talentas ir tamsoregė arba įgūdis.',
      en: 'A flexible rules template (TCoE) for any bespoke heritage: +2 to one ability, a level-1 feat, and either darkvision or a skill.',
    },
    goodFor: {
      lt: 'Kūrėjams, turintiems konkrečią veikėjo ar baltų tautosakos būtybės idėją ir norintiems maksimalaus startinio pranašumo vienai pagrindinei savybei.',
      en: 'Players with a specific folkloric concept in mind who want an early feat and a focused +2 boost to their main ability.',
    },
    lore: {
      lt: 'Baltų pasaulyje pilna nepaaiškinamų kraujo linijų — nuo vėjo dukrų ir marių mergelių iki senų prakeiksmų ar šventosios giraitės palaimintųjų. Toks veikėjas išsiskiria iš minios, o jo tikrąją kilmę galima kartu įpinti į kampaniją.',
      en: 'The Baltic world brims with uncanny bloodlines — from wind-maidens and sea-born orphans to old curses or blessings of a sacred grove. Such a hero stands apart, and their exact origins can be woven directly into the campaign.',
    },
  },
  dwarf: {
    what: {
      lt: 'Žemo ūgio, bet neįtikėtinai ištverminga, užsispyrusi ir amatus gerbianti giminė — atspari nuodams ir nesulėtinama sunkių šarvų.',
      en: 'Stout, stubborn, and master-crafted folk — tough as bedrock, resilient against poison, and never slowed down by heavy armor.',
    },
    goodFor: {
      lt: 'Puikiai tinka Kariams, Vaidiloms, Paladinams, Barbarams ir Išradėjams, kuriems reikia daug gyvybės, ištvermės bei tvirtos gynybos.',
      en: 'Ideal for Fighters, Clerics, Paladins, Barbarians, and Artificers who value high HP, durability, and steadfast front-line defense.',
    },
    lore: {
      lt: 'Žmonės juos laiko Teliavelio — dangaus kalvio — palaiminta gimine arba iš po žemės išėjusiais kaukais-kalviais. Jų kalvėse žėri neužgęstanti ugnis, o jų nukalti kirviai ir šarvai perduodami iš kartos į kartą.',
      en: 'Folk whisper they are smith-kin blessed by Teliavelis, the celestial smith, or subterranean kaukai craftsmen. Their forges burn hotter than any mortal hearth, and their blades are treasured heirlooms.',
    },
  },
  elf: {
    what: {
      lt: 'Ilgaamžė, grakšti ir aštrių pojūčių tauta, susijusi su senąja gamtos bei pasakų magija — nemiega įprastai, o ilsisi transe.',
      en: 'Long-lived, graceful, and razor-sharp of senses, tied to ancient fey and forest magic — resting in a 4-hour trance instead of sleep.',
    },
    goodFor: {
      lt: 'Labai tinka Šauliams, Šelmiams, Burtininkams, Žyniams ir Vienuoliams — visiems, kam svarbus Vikrumas, Pastabumas ir lankstumas.',
      en: 'A natural fit for Rangers, Rogues, Wizards, Druids, and Monks — anyone thriving on Dexterity, Perception, and agility.',
    },
    lore: {
      lt: 'Kaimuose apie juos kalba pašnibždomis: „laumės vaikas“ arba „sukeistas lopšyje“. Po 1387 m. Vilniaus krikšto senosios dvasios traukėsi į Žemaitijos girias, tad laumių kraujo palikuonys čia jaučia girios pulsą stipriau nei bet kur kitur.',
      en: 'Villagers murmur “laumė’s child” or “changeling” when they pass. Since the 1387 baptism of Vilnius drove old spirits westward into Samogitian woods, fey-blooded folk feel the forest’s pulse more keenly here than anywhere else.',
    },
  },
  halfling: {
    what: {
      lt: 'Nedidelio ūgio, vikrūs, linksmi ir neįtikėtinai sėkmingi keliautojai, gebantys praslysti pro didesnius priešus ir permesti nesėkmingus vienetus.',
      en: 'Small, nimble, warm-hearted, and uncannily lucky travelers who slip past larger foes and reroll natural 1s.',
    },
    goodFor: {
      lt: 'Puikūs Šelmiai, Dainiai, Šauliai ir Vienuoliai — žaidėjams, mėgstantiems vikrumą, sėlinimą ir patikimus metimus be „kritinių nesėkmių“.',
      en: 'Outstanding Rogues, Bards, Rangers, and Monks — great for players who love stealth, mobility, and dodging natural 1s.',
    },
    lore: {
      lt: 'Žemaičių sodybose ir senų ąžuolų šaknyse gyvena barzdukai bei kaukų giminė — maži žemės dvaselių palikuonys, nešantys skalsą geriems šeimininkams ir nepastebimai pranykstantys, kai pasirodo kryžiuočių būriai.',
      en: 'Beneath farmsteads and ancient oak roots dwell barzdukai and kaukai kin — small earth-spirit folk who bring plenty to kind hosts and vanish without a trace when crusader patrols ride by.',
    },
  },
  dragonborn: {
    what: {
      lt: 'Išdidūs, stiprūs slibinų kraujo kariai, turintys stichinį alsavimo ginklą (ugnies, žaibo, šalčio, rūgšties ar nuodų) ir atsparumą savo stichijai.',
      en: 'Proud, formidable dragon-blooded warriors wielding an elemental breath weapon and natural resistance to their ancestral element.',
    },
    goodFor: {
      lt: 'Natūraliai tinka Paladinams, Kariams, Barbarams ir Kerėtojams — jungiantiems fizinę jėgą (JĖG) su įtaigia laikysena (CHA).',
      en: 'Naturally suits Paladins, Fighters, Barbarians, and Sorcerers who pair physical might (STR) with commanding presence (CHA).',
    },
    lore: {
      lt: 'Retas svetimšalis arba senojo ugninio aitvaro bei žalčio prakeiksmo paliestos giminės palikuonis. Žemaitijoje apie sparnuotas ugnines būtybes kalbama su pagarbia baime — tokį veikėją vieni laiko dievų ženklu, kiti — slibino siuntiniu.',
      en: 'A rare outsider or scion of a line touched by an ancient fiery aitvaras or mythic serpent. In Samogitia, tales of winged flame-beings inspire awe and dread — some hail them as an omen of the gods, others fear a draconic curse.',
    },
  },
  gnome: {
    what: {
      lt: 'Smalsūs, išradingi ir gyvybingi mažieji mąstytojai, pasižymintys stipriu protu ir įgimtu atsparumu magiškiems poveikiams.',
      en: 'Curious, inventive, and lively small folk gifted with keen intellect and innate resistance against magical effects.',
    },
    goodFor: {
      lt: 'Idealiai tinka Burtininkams, Išradėjams ir Mistiniams apgavikams — visoms klasėms, kurios remiasi Intelektu ir gudrumu.',
      en: 'An ideal match for Wizards, Artificers, and Arcane Tricksters — any class built around Intelligence and cleverness.',
    },
    lore: {
      lt: 'Kaukų ir požemių amatininkų palikuonys, mėgstantys smulkius mechanizmus, paslaptingus raštus ir girių iliuzijas. Jie pažįsta slaptus takus po piliakalniais ir dažnai mato daugiau nei atrodo iš pirmo žvilgsnio.',
      en: 'Kin to kaukai and earthbound tinkerers, fascinated by clockwork, strange scripts, and woodland illusions. They know hidden passages beneath hillforts and notice far more than mortals expect.',
    },
  },
  halfElf: {
    what: {
      lt: 'Dviejų pasaulių vaikas, sujungiantis žmonių lankstumą su elfų grakštumu: didelė Charizma, +1 dviem pasirinktoms savybėms, tamsoregė ir du papildomi įgūdžiai.',
      en: 'A child of two worlds blending human adaptability with elven grace: strong Charisma, +1 to two chosen abilities, darkvision, and two extra skills.',
    },
    goodFor: {
      lt: 'Viena universaliausių rasių: nuostabiai tinka Dainiams, Paladinams, Raganiams, Kerėtojams ir Šelmiams, bet puikiai veikia beveik bet kur.',
      en: 'One of the most versatile races in 5e: shines as Bards, Paladins, Warlocks, Sorcerers, and Rogues, yet works brilliantly almost anywhere.',
    },
    lore: {
      lt: 'Dažnai vadinami laumės vaikais — vieni jų užaugo prie miško pakraščio, kiti tarp bajorų, jausdami, kad nė vienas pasaulis nėra iki galo savas. Jų žodis lengvai randa kelią tiek į dvaro tarybą, tiek į paslaptingą giraitę.',
      en: 'Often whispered to be born of a mortal and a laumė — raised at the forest’s edge or in a manor, belonging fully to neither world. Their voice moves easily between noble councils and moonlit groves.',
    },
  },
  halfOrc: {
    what: {
      lt: 'Stambus, kovingas ir sunkiai palaužiamas karys, galintis kartą per dieną išlikti su 1 gyvybe vietoje kritimo ir smogti itin galingus kritinius smūgius.',
      en: 'Broad-shouldered, fierce, and hard to bring down — able to drop to 1 HP instead of 0 once per day and land devastating critical hits.',
    },
    goodFor: {
      lt: 'Sukurti Barbarams, Kariams ir Paladinams — priekinės linijos kovotojams, kurie nebijo stoti į patį mūšio sūkurį.',
      en: 'Built for Barbarians, Fighters, and Paladins — front-line brawlers who charge headfirst into the thick of battle.',
    },
    lore: {
      lt: 'Žemaitijoje apie juos sakoma: „vilkačio kraujas“ — žmogus, kurio protėviai pažino vilkolakio prakeiksmą ar girios žvėries galią, arba rūstus svetimšalis iš tolimų rytų stepių. Priešai jo privengia vien dėl žvilgsnio.',
      en: 'In Samogitia, folk call them vilkatis-blooded — marked by an ancestral werewolf curse or primal beast-kin, or a grim outsider from distant eastern steppes. Foes think twice at a single glare.',
    },
  },
  tiefling: {
    what: {
      lt: 'Anapusinės galios paliestos giminės palikuonis su įgimta tamsorege, atsparumu ugniai ir keliais prigimtiniais pragariškais burtais.',
      en: 'Scion of an infernal-touched bloodline with innate darkvision, fire resistance, and built-in dark magic.',
    },
    goodFor: {
      lt: 'Labai tinka Raganiams, Kerėtojams, Dainiams ir Paladinams — charizmatiškiems veikėjams, norintiems įgimtų burtų ir ryškios dramos.',
      en: 'Excels as Warlocks, Sorcerers, Bards, and Paladins — charismatic heroes with built-in spells and compelling dramatic tension.',
    },
    lore: {
      lt: 'Nedideli ragiukai, ugninės akys ar ožio kanopos žymė — žmonės sako, kad tai Pinčiuko ar paties Velnio „dovana“ už seną protėvių sandėrį prie kryžkelės. Kryžiuočių kapelionai juos smerkia, o žemaičiai žiūri atsargiai, bet vertina darbus.',
      en: 'Small horns, ember-bright eyes, or a cloven mark — villagers call it Pinčiukas’s or Velnias’s “gift” from an ancestor’s crossroads bargain. Order chaplains condemn them, while Samogitians judge them warily by their deeds.',
    },
  },
  goliath: {
    what: {
      lt: 'Aukštas, kalnų ir šalčio užgrūdintas milžinų palikuonis, gebantis akimirksniu sumažinti gautą žalą ir nešti milžiniškus svorius.',
      en: 'Towering, frost-hardened giant-kin capable of shrugging off incoming damage in a heartbeat and carrying immense loads.',
    },
    goodFor: {
      lt: 'Puikiai tinka Barbarams, Kariams ir Paladinams, norintiems būti tikru komandos skydu ir jėgos ramsčiu.',
      en: 'A powerhouse for Barbarians, Fighters, and Paladins who want to anchor the front line and absorb punishment.',
    },
    lore: {
      lt: 'Žemaitijos pajūryje ir prie aukštų piliakalnių vis dar pasakojamos legendos apie senovės milžinus, supylusius kalvas ir svaidžiusius riedulius. Kiekvienas toks milžinų palikuonis — gyvas priminimas, kad seni laikai dar neišnyko.',
      en: 'Along the Baltic coast and ancient hillforts, legends still tell of primordial giants who heaped the hills and hurled boulders. Any giant-descended hero is living proof that the old ages have not faded.',
    },
  },
  firbolg: {
    what: {
      lt: 'Ramus, paslaptingas girių milžinų giminaitis, gebantis akimirksniu pranykti iš akių, keisti išvaizdą ir kalbėtis su žvėrimis bei augalais.',
      en: 'Gentle, reclusive forest giant-kin who can turn invisible in a blink, disguise themselves, and speak with beasts and plants.',
    },
    goodFor: {
      lt: 'Nuostabiai tinka Žyniams, Vaidiloms ir Šauliams — Išmintimi besiremiantiems gamtos gynėjams ir slaptiems keliautojams.',
      en: 'A standout choice for Druids, Clerics, and Rangers — Wisdom-driven nature guardians and elusive woodland scouts.',
    },
    lore: {
      lt: 'Gūdžiausių Žemaitijos sengirių globėjai, apie kuriuos medžiotojai kalba kaip apie „girių šeimininkus“. Kai 1398 m. Ordino kirtėjai ima kirsti šventuosius ąžuolynus, net ir patys tyliausi girių sargai priversti išeiti į šviesą.',
      en: 'Quiet guardians of Samogitia’s deepest old-growth forests, spoken of by hunters as the true lords of the woods. When Order woodcutters begin felling sacred oaks in 1398, even the shyest forest wardens step forth.',
    },
  },
};

// ---------------------------------------------------------------------------
// Subraces (all 11 — keyed by `${raceId}:${subraceId}`)
// ---------------------------------------------------------------------------

export const SUBRACE_GUIDES: Record<string, ChoiceGuide> = {
  'human:standard': {
    what: {
      lt: 'Klasikinis žmogus: +1 prie visų šešių savybių, suteikiantis tolygų ir patikimą pagrindą.',
      en: 'Classic Human: +1 to all six ability scores, giving a balanced, reliable foundation across the board.',
    },
    goodFor: {
      lt: 'Pradedantiesiems (paprasta skaičiuoti) ir klasėms, kurioms reikia kelių gerų savybių vienu metu (Paladinui, Vienuoliui, Šauliui).',
      en: 'Beginners who want simplicity, and classes that rely on several ability scores at once (Paladin, Monk, Ranger).',
    },
    lore: {
      lt: 'Kasdienis Žemaitijos žmogus — ūkininko sūnus, bajoraitė ar pilies sargas, kurio stiprybė slypi ištvermėje ir gebėjime išmokti visko, ko prireikia.',
      en: 'An everyday son or daughter of Samogitia — farmer, noble, or garrison guard whose strength lies in grit and adaptability.',
    },
  },
  'human:variant': {
    what: {
      lt: 'Specializuotas žmogus: +1 dviem pasirinktoms savybėms, 1 papildomas įgūdis ir 1 talentas (Feat) jau pirmajame lygyje.',
      en: 'Specialized Human: +1 to two chosen abilities, 1 extra skill, and 1 full Feat right at level 1.',
    },
    goodFor: {
      lt: 'Žaidėjams, norintiems iškart susikurti ryškų kovos ar vaidmens stilių (pvz., Taiklus šaulys, Skydo meistras ar Budrus sargas).',
      en: 'Players who want an immediate signature playstyle right out of the gate (e.g., Sharpshooter, Sentinel, or War Caster).',
    },
    lore: {
      lt: 'Išskirtinio talento ar griežtos mokyklos žmogus — nuo pat jaunystės treniruotas kalavijuočių kovoje, dvaro diplomatijoje ar girios medžioklėje.',
      en: 'Someone honed by rare talent or strict schooling — drilled from youth in fencing, court intrigue, or relentless frontier hunts.',
    },
  },
  'dwarf:hill': {
    what: {
      lt: 'Išmintingi ir ypač atkaklūs nykštukai, gaunantys +1 IŠM ir +1 papildomą gyvybės tašką kiekviename lygyje.',
      en: 'Wise and extraordinarily tough dwarves who gain +1 WIS and +1 extra hit point at every single level.',
    },
    goodFor: {
      lt: 'Vaidiloms, Žyniams ir bet kuriam kovotojui, norinčiam maksimalios gyvybės atsargos.',
      en: 'Clerics, Druids, and any front-liner who wants the deepest possible hit point pool.',
    },
    lore: {
      lt: 'Žemaičių aukštumų ir piliakalnių kalviai bei žynių pagalbininkai, garsėjantys kantrybe, ilga atmintimi ir šaltu protu sunkią valandą.',
      en: 'Hillfort smiths and wise elders of the Samogitian uplands, renowned for patience, long memories, and steady nerves in crisis.',
    },
  },
  'dwarf:mountain': {
    what: {
      lt: 'Galingi šarvuoti kariai, gaunantys +2 JĖG bei įgudimą su lengvaisiais ir vidutiniais šarvais.',
      en: 'Stalwart armored warriors gaining +2 STR along with proficiency in light and medium armor.',
    },
    goodFor: {
      lt: 'Kariams, Barbarams ir net šarvuotiems Burtininkams ar Raganiams, norintiems didesnės ŠK be papildomų talentų.',
      en: 'Fighters, Barbarians, and even armored Wizards or Warlocks looking for solid AC without spending feats.',
    },
    lore: {
      lt: 'Teliavelio kalvių giminės karinė atšaka — nuo vaikystės pratusi prie sunkių kūjų, geležies šarvų ir kovos su Ordino riteriais.',
      en: 'The martial branch of Teliavelis’s smith-kin — raised from youth with heavy hammers, iron mail, and battles against Order knights.',
    },
  },
  'elf:high': {
    what: {
      lt: 'Magiškai apdovanotas elfas (+1 INT), mokantis vieną burtininko burtelį, elfų ginklus ir papildomą kalbą.',
      en: 'Arcanely gifted elf (+1 INT) knowing one wizard cantrip, elven weapons, and an extra language.',
    },
    goodFor: {
      lt: 'Burtininkams, Mistiniams apgavikams, Mistiniams riteriams ir Išradėjams.',
      en: 'Wizards, Arcane Tricksters, Eldritch Knights, and Artificers.',
    },
    lore: {
      lt: 'Kilmingųjų laumių palikuonys, kurių gyslose teka sena dangaus ir žodžio magija — dažnai raštingi, paslaptingi ir puikiai valdantys tiek lanką, tiek kerus.',
      en: 'Scions of high-born laumės carrying ancient magic of starlight and word — often literate, aloof, and deadly with both bow and spell.',
    },
  },
  'elf:wood': {
    what: {
      lt: 'Greitakojis girių elfas (+1 IŠM, 35 pėd. greitis), gebantis pasislėpti net menkoje rūko, lietaus ar krūmų priedangoje.',
      en: 'Fleet-footed forest elf (+1 WIS, 35 ft. speed) able to hide even in light foliage, mist, or rain.',
    },
    goodFor: {
      lt: 'Šauliams, Žyniams, Vienuoliams ir Šelmiams — ypač mėgstantiems greitį, pasalas ir žvalgybą gamtoje.',
      en: 'Rangers, Druids, Monks, and Rogues — especially builds focused on speed, ambushes, and wilderness scouting.',
    },
    lore: {
      lt: 'Tikri Žemaitijos sengirių ir kūlgrindų vaikai. Jie bėga tyliau už vėją ir lengvai paklaidina kryžiuočių raitelius rudenio rūke.',
      en: 'True children of Samogitia’s old-growth woods and hidden bog causeways — moving quieter than wind and leading crusaders astray in autumn mist.',
    },
  },
  'elf:drow': {
    what: {
      lt: 'Nakties ir požemių elfas (+1 CHA) su 120 pėdų tamsorege ir įgimtais šešėlių burtais, bet jautrus tiesioginei saulės šviesai.',
      en: 'Night-born subterranean elf (+1 CHA) with 120 ft. darkvision and innate shadow spells, balanced by sunlight sensitivity.',
    },
    goodFor: {
      lt: 'Raganiams, Dainiams, Šelmiams ir Kerėtojams, mėgstantiems naktines operacijas ir tamsią paslaptį.',
      en: 'Warlocks, Bards, Rogues, and Sorcerers who relish nocturnal missions and dark mystique.',
    },
    lore: {
      lt: 'Naktinių laumių arba požemių dvasių paliesta atmaina — geriausiai jaučiasi po žvaigždėmis, pelkių rūke ir ten, kur saulė neprasiskverbia pro ąžuolų lajas.',
      en: 'Touched by nocturnal laumės or underworld spirits — most at home under starlight, marsh fog, and canopies where sunlight barely reaches.',
    },
  },
  'halfling:lightfoot': {
    what: {
      lt: 'Itin nepastebimas ir mielas pusžmogis (+1 CHA), galintis pasislėpti tiesiog už didesnio bendražygio nugaros.',
      en: 'Disarmingly charming and elusive halfling (+1 CHA) who can slip out of sight right behind a larger ally.',
    },
    goodFor: {
      lt: 'Šelmiams, Dainiams ir Kerėtojams, žaidžiantiems gudrumu, žavesiu ir pasalomis.',
      en: 'Rogues, Bards, and Sorcerers who rely on wit, charm, and darting from cover.',
    },
    lore: {
      lt: 'Klajojantys barzdukai ir smuklių pasakoriai, gebantys išklausyti visas bajorų paslaptis niekam nė nepastebėjus, kad jie sėdi prie židinio.',
      en: 'Wandering barzdukai and hearthside tale-spinners who overhear every noble secret without anyone noticing them by the fire.',
    },
  },
  'halfling:stout': {
    what: {
      lt: 'Tvirtesnis pusžmogis (+1 IŠT), atsparus nuodams ir ištvermingesnis už savo lengvakojus pusbrolius.',
      en: 'Hardier halfling (+1 CON) blessed with poison resistance and surprising grit.',
    },
    goodFor: {
      lt: 'Šelmiams, Šauliams, Kariams ir Vienuoliams, norintiems daugiau gyvybės ir patikimumo kovoje.',
      en: 'Rogues, Rangers, Fighters, and Monks who want extra durability alongside halfling luck.',
    },
    lore: {
      lt: 'Sodybų ir kalvių kaukų giminė — maži, bet kieti kaip ąžuolo gumbas, atlaikantys ir žiemos badą, ir nuodingas pelkių dujas.',
      en: 'Homestead and forge kaukai kin — small yet tough as oak knots, shrugging off harsh winters and marsh miasmas alike.',
    },
  },
  'gnome:forest': {
    what: {
      lt: 'Vikrus girių gnomas (+1 VIK), mokantis Mažąją iliuziją ir gebantis paprastai susikalbėti su mažais miško gyvūnėliais.',
      en: 'Nimble woodland gnome (+1 DEX) who knows Minor Illusion and can communicate simple ideas with small forest beasts.',
    },
    goodFor: {
      lt: 'Burtininkams (ypač Iliuzijos), Mistiniams apgavikams ir Šelmiams.',
      en: 'Wizards (especially Illusion), Arcane Tricksters, and clever Rogues.',
    },
    lore: {
      lt: 'Miško kaukai, gyvenantys tarp samanų ir voverių drevių. Jie mėgsta apsukti aplink pirštą nekviestus svečius ir žino visas girios naujienas iš paukščių.',
      en: 'Woodland kaukai dwelling among moss and hollow oaks, fond of tricking trespassers and hearing forest gossip from squirrels and birds.',
    },
  },
  'gnome:rock': {
    what: {
      lt: 'Ištvermingas išradėjas (+1 IŠT), įgudęs meistravimo įrankiais ir gebantis kurti smulkius mechaninius prietaisus.',
      en: 'Resilient tinkerer (+1 CON) proficient with tinker’s tools and able to craft tiny clockwork devices.',
    },
    goodFor: {
      lt: 'Išradėjams ir Burtininkams, kuriems praverčia ištvermė bei mechaniniai išradimai.',
      en: 'Artificers and Wizards who appreciate extra Constitution and clever mechanical gadgets.',
    },
    lore: {
      lt: 'Požemių ir akmeninių rūsio dirbtuvių meistrai, susidomėję net Ordino laikrodžiais ir parako mechanizmais — nuolat krapštantys kokį naują įrenginį.',
      en: 'Cellar and hillside workshop tinkers intrigued even by Order clockwork and gunpowder mechanisms — always fiddling with a new contraption.',
    },
  },
};

// ---------------------------------------------------------------------------
// Classes (all 13)
// ---------------------------------------------------------------------------

export const CLASS_GUIDES: Record<string, ChoiceGuide> = {
  barbarian: {
    what: {
      lt: 'Pirmapradės jėgos karys, mūšyje panyrantis į Įniršį — tampa dvigubai atsparesnis fiziniams smūgiams ir kerta su milžiniška galia.',
      en: 'A primal warrior who unleashes Rage in battle — halving physical damage while striking with ferocious strength.',
    },
    goodFor: {
      lt: 'Puikus pasirinkimas pradedantiesiems ir tiems, kas nori stovėti priekyje, sugerti didžiausius smūgius ir žaisti paprastai, be sudėtingų burtų.',
      en: 'Great for beginners and players who want to hold the front line, soak huge hits, and play straightforwardly without spell tracking.',
    },
    lore: {
      lt: 'Žemaitijos girių karys, kurį kovoje veda lokio, vilko ar protėvių dvasia. Be sunkių kryžiuočių šarvų, bet su bardišiumi rankoje jis priverčia atsitraukti net geležinius riterius.',
      en: 'A Samogitian forest warrior guided by the spirit of bear, wolf, or ancestors. Wearing no crusader plate yet swinging a broad axe, they make even ironclad knights falter.',
    },
  },
  bard: {
    what: {
      lt: 'Universalus dainius, oratorius ir burtininkas, kurio dainos bei žodžiai įkvepia sąjungininkus, klaidina priešus ir atveria visas duris už mūšio ribų.',
      en: 'A versatile performer, diplomat, and full spellcaster whose songs inspire allies, confound enemies, and shine in social scenes.',
    },
    goodFor: {
      lt: 'Žaidėjams, mėgstantiems bendravimą, kūrybiškus sprendimus, daugybę įgūdžių ir komandos palaikymą (stiprinimą bei kontrolę).',
      en: 'Players who love roleplay, creative problem-solving, tons of skills, and supporting the party with buffs and crowd control.',
    },
    lore: {
      lt: 'Kanklininkas, raudotojas ar keliaujantis vaidila, saugantis dainas apie Saulės ir Durbės mūšius. Jo žodis uždega kaimų vyrus sukilti ir priverčia suabejoti net Ordino samdinius.',
      en: 'A kanklės player, lamenter, or wandering singer keeping alive the ballads of Saulė and Durbe. Their voice can rouse a whole village or plant doubt in an Order mercenary’s heart.',
    },
  },
  cleric: {
    what: {
      lt: 'Dievybės įgaliotas žynys ar kunigas, sujungiantis stiprius gydymo bei puolimo burtus su patikimais šarvais ir skydu.',
      en: 'A divine champion who blends potent healing, buffs, and offensive spells with sturdy armor and shield.',
    },
    goodFor: {
      lt: 'Tinka pradedantiesiems ir visiems, norintiems būti komandos ramsčiu — priklausomai nuo srities gali būti gydytojas, karys priekyje arba žaibų valdytojas.',
      en: 'Beginner-friendly and ideal as the party’s backbone — depending on Domain, you can heal, brawl in heavy armor, or call down lightning.',
    },
    lore: {
      lt: '1398 m. Žemaitija — paskutinė pagoniška Europos žemė, tad čia šalia gyvena Perkūno, Žemynos ir Giltinės vaidilos bei atvykę krikščionių kunigai. Kiekviena malda čia turi tikrą, juntamą svorį.',
      en: 'In 1398 Samogitia — Europe’s last pagan land — vaidilos of Perkūnas, Žemyna, and Giltinė walk the same roads as Christian priests. Every prayer carries real, tangible weight.',
    },
  },
  druid: {
    what: {
      lt: 'Gamtos magijos meistras, valdantis augalus, orus bei gydymą ir gebantis virsti tikrais žvėrimis (Laukinis pavidalas).',
      en: 'A master of primal nature magic who commands plants, weather, and healing — and transforms into real beasts with Wild Shape.',
    },
    goodFor: {
      lt: 'Žaidėjams, mėgstantiems taktinį lankstumą, gamtos atmosferą ir kūrybišką žvalgybą ar kovą žvėries pavidalu (šiek tiek daugiau taisyklių sekti).',
      en: 'Players who enjoy tactical flexibility, wilderness flavor, and creative scouting or brawling in beast form (a bit more rules-heavy).',
    },
    lore: {
      lt: 'Šventųjų giraičių žynys, žolininkė ar girių sargas. Po 1387 m. Šventaragio išniekinimo senosios gamtos dvasios glaudžiasi Žemaitijoje — ir žynys girdi jų nerimą dėl Ordino kirvių.',
      en: 'A sacred-grove druid, herbalist, or forest warden. Since the 1387 desecration of Šventaragis, ancient nature spirits have sheltered in Samogitia — and the druid hears their warning as Order axes draw near.',
    },
  },
  fighter: {
    what: {
      lt: 'Kovos meistras, įgudęs visais ginklais ir šarvais — patikimas, lankstus ir atliekantis daugiausia atakų per ėjimą.',
      en: 'A master of arms trained in every weapon and armor — dependable, adaptable, and unmatched in raw number of attacks.',
    },
    goodFor: {
      lt: 'Vienas geriausių pasirinkimų pradedantiesiems, taip pat patyrusiems taktikams (su Mūšio meistru). Veikia tiek su kalaviju ir skydu, tiek su lanku.',
      en: 'One of the best picks for beginners and veteran tacticians alike (via Battle Master). Excels with sword-and-board, heavy polearms, or bow.',
    },
    lore: {
      lt: 'Žemaičių bajoras raitelis, patyręs samdinys arba sąžinės prabudintas Vokiečių ordino perbėgėlis. Kai diplomatija žlunga, būtent jo plienas laiko gynybos liniją.',
      en: 'A Samogitian mounted noble, seasoned mercenary, or conscience-stricken defector from the Teutonic Order. When treaties fail, their steel holds the line.',
    },
  },
  monk: {
    what: {
      lt: 'Neįtikėtinai greitas bešarvis kovos menų meistras, smogiantis kumščiais bei lazda ir naudodamas vidinę Ki energiją manevrams bei apsvaiginimui.',
      en: 'A lightning-fast unarmored martial artist who strikes in flurries and channels Ki energy to dash, deflect arrows, and stun foes.',
    },
    goodFor: {
      lt: 'Žaidėjams, mėgstantiems didelį judrumą, dinamišką „smok ir atsitrauk“ kovą bei tikslų svarbiausių priešų neutralizavimą.',
      en: 'Players who love high mobility, hit-and-run acrobatics, and locking down key enemies in battle.',
    },
    lore: {
      lt: 'Retas svečias — Bizantijos ar stepių kovos menų mokinys, arba legendinis „kūlgrindų bėgikas“, gebantis per pelkes ir tamsą judėti greičiau už žirgą.',
      en: 'A rare figure — a wanderer trained in Byzantine or steppe disciplines, or a legendary “bog-runner” able to sprint across hidden causeways faster than a horse.',
    },
  },
  paladin: {
    what: {
      lt: 'Šventą priesaiką davęs šarvuotas riteris, jungiantis galingus artimos kovos smūgius (Dieviškasis smūgis), gydymą rankomis ir sąjungininkus saugančias auras.',
      en: 'An oath-bound armored knight uniting devastating melee smites, hands-on healing, and protective auras for nearby allies.',
    },
    goodFor: {
      lt: 'Norintiems būti didvyrišku komandos lyderiu priekyje — stiprus puolime, tvirtas gynyboje, naudingas derybose ir gebantis išgelbėti draugus.',
      en: 'Anyone wanting to play a heroic front-line leader — heavy damage, tough defense, strong Charisma, and clutch party protection.',
    },
    lore: {
      lt: 'Priesaika šventajai žemei, Perkūno teisingumui arba kerštui už sudegintus kaimus — o gal net Ordino riteris, sulaužęs vienuolių įžadus dėl tikrosios garbės.',
      en: 'Sworn to the sacred earth, Perkūnas’s justice, or vengeance for burned villages — or an Order knight who broke vows of obedience for true honor.',
    },
  },
  ranger: {
    what: {
      lt: 'Girių žvalgas, medžiotojas ir pėdsekys, derinantis taiklų šaudymą ar dviejų ginklų kovą su praktine gamtos magija.',
      en: 'A wilderness scout, tracker, and hunter combining sharp archery or dual-wielding with practical nature magic.',
    },
    goodFor: {
      lt: 'Mėgstantiems lankus, gamtos išgyvenimą, žvalgybą, pasalas ir patikimą nuolatinę žalą iš saugaus atstumo.',
      en: 'Players who love bows, wilderness survival, scouting ahead, ambushes, and steady damage from range.',
    },
    lore: {
      lt: 'Žemaičių kūlgrindų vedlys, vilkų medžiotojas ir pasienio žvalgas. Kiekvienas Ordino žygis į Žemaitiją bijo ne tik pilių, bet ir nematomų šaulių tarp ąžuolų.',
      en: 'A Samogitian causeway guide, wolf-hunter, and border scout. Every Order expedition into Samogitia fears the unseen archers among the oaks as much as any fortress.',
    },
  },
  rogue: {
    what: {
      lt: 'Vikrus įgūdžių, sėlinimo ir tikslių smūgių meistras — atrakinėja spynas, apeina spąstus ir kerta milžinišką Klastingą smūgį į silpną vietą.',
      en: 'An agile master of stealth, skills, locks, and precision strikes — delivering massive Sneak Attack damage to vulnerable targets.',
    },
    goodFor: {
      lt: 'Puikiai tinka pradedantiesiems ir gudrių sprendimų mėgėjams: naudingas kiekvienoje scenoje tiek kovoje, tiek tyrinėjant ar šnipinėjant.',
      en: 'Beginner-friendly and awesome for clever players — useful in every scene, whether sneaking, scouting, disarming traps, or striking hard.',
    },
    lore: {
      lt: 'Gintaro kontrabandininkas per Nemuno muitines, bajorų tarybos šnipas, pervedėjas per pelkes ar dvigubas agentas tarp Vytauto ir Ordino.',
      en: 'An amber smuggler slipping past Nemunas tolls, a council spy, a marsh guide, or a double agent playing Vytautas and the Order against each other.',
    },
  },
  sorcerer: {
    what: {
      lt: 'Įgimtos magijos nešėjas, kuriam nereikia burtų knygų — moka mažiau burtų, bet per Metamagiją gali juos dvigubinti, tylinti ar pagreitinti.',
      en: 'An innate spellcaster who needs no spellbook — knowing fewer spells, yet reshaping them with Metamagic to twin, quicken, or cast silently.',
    },
    goodFor: {
      lt: 'Žaidėjams, norintiems dramatiškos, galingos magijos ir stiprios Charizmos, neapsikraunant didžiuliu kasdien ruošiamų burtų sąrašu.',
      en: 'Players who want explosive, customizable magic and high Charisma without juggling a massive daily prepared spell list.',
    },
    lore: {
      lt: 'Žaibo trenktas ir išgyvenęs, laumės palikuonis arba aitvaro ugnies paliestas žmogus. Jo galia plūsta tiesiai iš kraujo — ir kaimo žmonės niekada nežino, ar tai palaima, ar prakeiksmas.',
      en: 'Struck by lightning and spared, born of laumė blood, or touched by an aitvaras’s fire. Power surges straight from their veins — leaving villagers unsure whether it is blessing or curse.',
    },
  },
  warlock: {
    what: {
      lt: 'Su galinga anapusine esybe sandėrį sudaręs kerėtojas: turi patikimą Mistinį spindulį, keičiamus užkalbėjimus ir burtų krūvius, atsinaujinančius po trumpo poilsio.',
      en: 'A pact-bound caster granted eldritch power: a reliable Eldritch Blast, customizable Invocations, and spell slots that recharge on a short rest.',
    },
    goodFor: {
      lt: 'Mėgstantiems tamsesnes, paslaptingas istorijas, unikalius personažo derinius ir paprastą, bet itin veiksmingą kovos ritmą.',
      en: 'Players drawn to dark, intriguing backstories, modular character customization, and a clean yet punchy combat loop.',
    },
    lore: {
      lt: 'Sandėris prie malūno su Velniu ar Pinčiuku, pažadas laumei giraitėje ar susitarimas su Giltine. Žemaitijos tautosakoje tokia galia visada turi savo kainą — ir klausimą, kada teks ją sumokėti.',
      en: 'A pact at the mill with Velnias or Pinčiukas, a vow to a laumė, or a bargain with Giltinė. In Baltic folklore such power always carries a price — and the question of when it comes due.',
    },
  },
  wizard: {
    what: {
      lt: 'Mokytas magijos tyrinėtojas su burtų knyga — plačiausias burtų pasirinkimas visame žaidime, nuo ugnies kamuolių iki ritualų ir problemų sprendimo.',
      en: 'A scholarly arcane master with a spellbook — boasting the widest spell list in the game, from fireballs to rituals and utility.',
    },
    goodFor: {
      lt: 'Žaidėjams, mėgstantiems planuoti, rinkti burtus, kontroliuoti mūšio lauką ir turėti magišką sprendimą kiekvienai situacijai (fiziškai trapus).',
      en: 'Planners and strategists who love collecting spells, controlling the battlefield, and having a clever answer for anything (physically fragile).',
    },
    lore: {
      lt: '1398 m. raštingas žmogus Žemaitijoje — tikra retenybė: pabėgęs vienuolyno mokinys, Prahos ar Krokuvos studentas, arba drąsuolis, pavogęs slaptą Ordino kapeliono knygą.',
      en: 'In 1398 Samogitia, literacy itself feels uncanny: a runaway monastery pupil, a scholar from Prague or Kraków, or a daring thief who stole a forbidden grimoire from an Order chaplain.',
    },
  },
  artificer: {
    what: {
      lt: 'Magiškų daiktų išradėjas ir meistras, kuriantis infuzijas (laikinus magiškus ginklus bei šarvus), įrankių triukus ir praktinius burtus.',
      en: 'A magical inventor and craftsman who imbues gear with Infusions, masters tools, and casts practical spellcraft through devices.',
    },
    goodFor: {
      lt: 'Kūrybiškiems žaidėjams, mėgstantiems meistravimą, alchemiją, paraką ir galimybę aprūpinti visą komandą patobulinta įranga.',
      en: 'Inventive players who enjoy tinkering, alchemy, black powder, and upgrading the entire party’s equipment.',
    },
    lore: {
      lt: 'Žemaitijoje parakas ir pirmosios bombardos ką tik pasirodė su kryžiuočių žygiais. Toks meistras perprato Ordino „Brolių Bombardierių“ paslaptis ir sujungė jas su vietos kalvių bei žolininkų išmintimi.',
      en: 'Black powder and early bombards have only just arrived with crusader sieges. This master reverse-engineered Order artillery secrets and fused them with local smithcraft and alchemy.',
    },
  },
};

// ---------------------------------------------------------------------------
// Subclasses — "Kam tinka" for all 49 subclasses (`${classId}:${subclassId}`)
// (Each subclass already has `summary` = Kas tai and `lore` = 1398 Lore.)
// ---------------------------------------------------------------------------

export const SUBCLASS_GOOD_FOR: Record<string, Label> = {
  // Barbarian
  'barbarian:berserker': {
    lt: 'Norintiems maksimalios grynos žalos vienam taikiniui be jokios magijos.',
    en: 'Players wanting pure, relentless single-target damage with zero magic.',
  },
  'barbarian:totemWarrior': {
    lt: 'Norintiems neįtikėtino atsparumo (Lokys), judrumo (Erelis) ar komandos stiprinimo (Vilkas).',
    en: 'Those wanting unmatched durability (Bear), mobility (Eagle), or ally advantage (Wolf).',
  },
  // Fighter
  'fighter:champion': {
    lt: 'Pradedantiesiems ir mėgstantiems paprastą žaidimą su dažnais kritiniais smūgiais.',
    en: 'Beginners and anyone who enjoys clean, reliable melee with frequent critical hits.',
  },
  'fighter:battleMaster': {
    lt: 'Taktikams, norintiems parversti, nuginkluoti ir valdyti mūšį su manevrų kauliukais.',
    en: 'Tacticians who love tripping, disarming, and commanding the battlefield with maneuvers.',
  },
  'fighter:eldritchKnight': {
    lt: 'Norintiems šarvuoto kario su magiškais skydais ir ugnies ar žaibo burtais.',
    en: 'Players who want an armored warrior backed by arcane shields and elemental spells.',
  },
  // Monk
  'monk:openHand': {
    lt: 'Klasikinio kovos be ginklo mėgėjams — stumdyti, parversti ir ilgai išlikti kovoje.',
    en: 'Classic martial-arts fans — knocking foes prone, shoving them, and self-healing.',
  },
  'monk:shadow': {
    lt: 'Žvalgams ir naktiniams tylos meistrams, norintiems teleportuotis tarp šešėlių.',
    en: 'Stealthy scouts and night infiltrators who want shadow magic and shadow-stepping.',
  },
  'monk:fourElements': {
    lt: 'Mėgstantiems kovos menus derinti su ugnies, vėjo ar vandens stichijų smūgiais.',
    en: 'Those who want to weave fiery, windy, or elemental blasts into martial arts.',
  },
  // Rogue
  'rogue:thief': {
    lt: 'Klasikiniams plėšikams, laipiotojams ir kūrybiškam daiktų naudojimui mūšyje.',
    en: 'Classic burglars, nimble climbers, and creative mid-combat item users.',
  },
  'rogue:assassin': {
    lt: 'Pasalų, persirengimo ir mirtino pirmojo smūgio iš šešėlio gerbėjams.',
    en: 'Fans of ambushes, disguises, and devastating opening strikes from stealth.',
  },
  'rogue:arcaneTrickster': {
    lt: 'Norintiems derinti sėlinimą su iliuzijomis, kerais ir nematoma Mago ranka.',
    en: 'Players blending stealth with illusions, enchantments, and a tricky Mage Hand.',
  },
  // Ranger
  'ranger:hunter': {
    lt: 'Norintiems gryno, patikimo lankininko ar medžiotojo su didele nuolatine žala.',
    en: 'Players wanting a focused, high-damage archer or monster hunter.',
  },
  'ranger:beastMaster': {
    lt: 'Norintiems ištikimo žvėries palydovo (vilko, lūšies ar sakalo) šalia savęs.',
    en: 'Anyone dreaming of fighting side by side with a loyal animal companion.',
  },
  // Paladin
  'paladin:devotion': {
    lt: 'Klasikiniam kilniam riteriui, teikiančiam apsaugą ir tikslumą prieš tamsą.',
    en: 'The classic shining knight excelling at accuracy, defense, and banishing evil.',
  },
  'paladin:ancients': {
    lt: 'Komandos gynėjams nuo priešų magijos ir gamtos, giraičių saugotojams.',
    en: 'Party protectors against enemy spells and sworn guardians of nature and light.',
  },
  'paladin:vengeance': {
    lt: 'Agresyviems kovotojams, medžiojantiems pavojingiausius bosus vienas prieš vieną.',
    en: 'Aggressive strikers focused on hunting down and obliterating major bosses.',
  },
  // Bard
  'bard:lore': {
    lt: 'Norintiems daugiausia įgūdžių, burtų iš kitų klasių ir stiprios kontrolės.',
    en: 'Skill-monkeys and casters who want extra spells from any class and sharp debuffs.',
  },
  'bard:valor': {
    lt: 'Dainiams, norintiems stovėti arčiau kovos su šarvais, skydu ir dviem atakomis.',
    en: 'Bards who want to fight closer to the front with armor, shields, and Extra Attack.',
  },
  // Cleric
  'cleric:knowledge': {
    lt: 'Tyrinėtojams, derybininkams ir žinių bei paslapčių ieškotojams.',
    en: 'Investigators, lore-keepers, and characters who shine in puzzles and diplomacy.',
  },
  'cleric:life': {
    lt: 'Geriausiam komandos gydytojui — patikimas, tvirtas, lengvas pradedantiesiems.',
    en: 'The premier party healer — durable in heavy armor and very beginner-friendly.',
  },
  'cleric:light': {
    lt: 'Norintiems Vaidilos su galingais ugnies puolimo burtais (Ugnies kamuolys) ir apsauga.',
    en: 'Players wanting a blaster Cleric with Fireball and dazzling defensive flares.',
  },
  'cleric:nature': {
    lt: 'Sujungiantiems Žynio gamtos dvasią su Vaidilos šarvais ir gydymu.',
    en: 'Blending Druid-like wilderness magic with Cleric heavy armor and healing.',
  },
  'cleric:tempest': {
    lt: 'Kovingam Perkūno žyniui — sunkūs šarvai, karo ginklai ir maksimali žaibo žala.',
    en: 'A thunderous front-line caster wielding heavy armor, martial weapons, and max-damage lightning.',
  },
  'cleric:trickery': {
    lt: 'Sėlinančiai komandai, iliuzijoms ir netikėtiems, gudriems sprendimams.',
    en: 'Stealthy parties, illusions, decoys, and clever unconventional play.',
  },
  'cleric:war': {
    lt: 'Priekinės linijos kovos žyniui, norinčiam smūgiuoti ginklu kartu su maldomis.',
    en: 'Front-line battle priests who want extra weapon swings alongside divine buffs.',
  },
  'cleric:grave': {
    lt: 'Gelbėtojams ant mirties slenksčio — panaikina priešų kritinius smūgius ir padvigubina sąjungininkų žalą.',
    en: 'Clutch lifesavers who cancel enemy crits, revive downed allies at max healing, and amplify ally hits.',
  },
  'cleric:death': {
    lt: 'Tamsesniam, nekromantijos ir mirties galias valdančiam žyniui (su vedėjo sutikimu).',
    en: 'Darker death-touched casters focusing on necrotic strikes and grim magic (with DM approval).',
  },
  // Druid
  'druid:land': {
    lt: 'Norintiems daugiau burtų kasdien ir papildomų teminių burtų pagal pasirinktą gamtą.',
    en: 'Spell-focused Druids who want extra slot recovery and terrain-themed bonus spells.',
  },
  'druid:moon': {
    lt: 'Norintiems kautis priekyje pavirtus lokiu, vilku ar kitais galingais žvėrimis.',
    en: 'Players who want to fight on the front line transformed into bears, dire wolves, and beasts.',
  },
  // Sorcerer
  'sorcerer:draconic': {
    lt: 'Patikimesniam, gyvybingesniam kerėtojui su stipresne vienos stichijos žala.',
    en: 'A sturdier Sorcerer with built-in armor, extra HP, and boosted elemental damage.',
  },
  'sorcerer:wildMagic': {
    lt: 'Mėgstantiems netikėtumus, juoką ir nenuspėjamą chaoso magiją prie stalo.',
    en: 'Players who adore surprises, chaos, and wild unpredictable moments at the table.',
  },
  // Warlock
  'warlock:archfey': {
    lt: 'Apžavų, iliuzijų, paslaptingo žavesio ir greito pasprukimo mėgėjams.',
    en: 'Fans of charms, fey tricks, social finesse, and slipping away in a puff of mist.',
  },
  'warlock:fiend': {
    lt: 'Agresyviam burtininkui: ugnies burtai ir laikina gyvybė už kiekvieną įveiktą priešą.',
    en: 'Aggressive blasters gaining fiery spells and temporary HP with every foe felled.',
  },
  'warlock:greatOldOne': {
    lt: 'Telepatijai, psichinei magijai, paslaptims ir protų valdymui.',
    en: 'Telepathy, psychic magic, eerie mysteries, and subtly manipulating minds.',
  },
  // Wizard
  'wizard:abjuration': {
    lt: 'Gynėjui, saugančiam save ir draugus magišku skydu bei atremiančiam priešų burtus.',
    en: 'Protective mages shielding allies with an Arcane Ward and shutting down enemy casters.',
  },
  'wizard:conjuration': {
    lt: 'Teleportacijai, padarų iškvietimui ir kūrybiškam reikiamų daiktų sukūrimui.',
    en: 'Teleportation, summoning allies, and conjuring just the right tool out of thin air.',
  },
  'wizard:divination': {
    lt: 'Taktikams, norintiems keisti likimą — Pranašystės kauliukai leidžia nulemti lemiamus metimus.',
    en: 'Tacticians who want to bend fate — Portent dice guarantee clutch successes or enemy failures.',
  },
  'wizard:enchantment': {
    lt: 'Priešų apkerėjimui, deryboms ir mūšio valdymui be žudymo.',
    en: 'Charming foes, dominating social scenes, and disabling enemies without raw blast damage.',
  },
  'wizard:evocation': {
    lt: 'Pradedantiesiems burtininkams ir galingos ugnies ar žaibų žalos mėgėjams (saugiai šalia draugų).',
    en: 'Beginner-friendly blasters who want to throw Fireballs without scorching nearby teammates.',
  },
  'wizard:illusion': {
    lt: 'Išradingiems žaidėjams, mėgstantiems apgaudinėti priešus kūrybiškais vaizdiniais.',
    en: 'Creative players who love outsmarting enemies with believable, shifting illusions.',
  },
  'wizard:necromancy': {
    lt: 'Tamsesniems tyrinėtojams, valdantiems gyvybės siurbimą ir vėlių ar numirėlių karius.',
    en: 'Dark scholars focused on life-draining magic and commanding undead minions.',
  },
  'wizard:transmutation': {
    lt: 'Alchemikams ir lankstiems magams, keičiantiems daiktus, formas ir sąjungininkų gebėjimus.',
    en: 'Alchemists and shapeshifters who alter matter, forms, and grant versatile buffs.',
  },
  'wizard:bladesinging': {
    lt: 'Vikriems magams-fechtuotojams, derinantiems kalavijo smūgius su aukšta ŠK ir burtais.',
    en: 'Agile spellswords combining swordplay, sky-high AC, and full Wizard spellcasting.',
  },
  'wizard:scribes': {
    lt: 'Tikriems knygų magams — keiskite burtų žalos tipus ir žvalgykite gyvos knygos dvasia.',
    en: 'Bookish arcane scholars who swap spell damage types and scout with a spectral spellbook.',
  },
  'wizard:warMagic': {
    lt: 'Ištvermingiems kovos magams su greita iniciatyva ir reakciniais apsauginiais atmušimais.',
    en: 'Resilient battle mages with fast initiative and on-demand defensive reactions.',
  },
  // Artificer
  'artificer:alchemist': {
    lt: 'Komandos gydytojui ir stiprintojui, dalinančiam magiškus eliksyrus bei rūgšties ar ugnies mišinius.',
    en: 'Party healers and support crafters handing out experimental elixirs and potent brews.',
  },
  'artificer:armorer': {
    lt: 'Norintiems magiškos šarvų kostiumo galios — kaip sunkus tankas arba tylus žvalgas.',
    en: 'Players wanting magical power-armor — either as an armored tank or a stealth infiltrator.',
  },
  'artificer:artillerist': {
    lt: 'Mėgstantiems nuotolinę ugnies galią, sprogimus ir nešiojamą magišką patranką.',
    en: 'Fans of ranged firepower, explosions, and deploying a portable eldritch cannon.',
  },
  'artificer:battleSmith': {
    lt: 'Koviniam išradėjui su plieniniu gynėju palydovu ir atakomis per Intelektą.',
    en: 'Front-line inventors fighting with Intelligence alongside a loyal Steel Defender.',
  },
};

// ---------------------------------------------------------------------------
// Backgrounds (all 20 + custom)
// ---------------------------------------------------------------------------

export const BACKGROUND_GUIDES: Record<string, ChoiceGuide> = {
  acolyte: {
    what: {
      lt: 'Šventyklos, šventosios giraitės ar bažnyčios tarnas, išauklėtas apeigose, maldose ir tikėjimo bendruomenėje.',
      en: 'A servant of a temple, sacred grove, or church raised in ritual, prayer, and religious fellowship.',
    },
    goodFor: {
      lt: 'Puikiai tinka Vaidiloms, Paladinams, Žyniams ir Vienuoliams — arba bet kuriam tikinčiam veikėjui, norinčiam dviejų papildomų kalbų.',
      en: 'Natural for Clerics, Paladins, Druids, and Monks — or any devout hero who values two extra languages and sanctuary.',
    },
    lore: {
      lt: 'Amžinosios ugnies saugotojas prie Medininkų ar Palangos alko, arba jaunas krikščionių kunigo mokinys iš Vilniaus. 1398 m. tikėjimo riba kerta net šeimas, todėl tavo bendruomenė yra ir prieglobstis, ir atsakomybė.',
      en: 'A tender of the eternal flame at a Samogitian alkas, or a young pupil of a Christian priest from Vilnius. In 1398 faith divides even families, making your congregation both haven and duty.',
    },
  },
  charlatan: {
    what: {
      lt: 'Iškalbingas sukčius, persirengėlis ir klastotojas, mokantis gyventi po netikru vardu ir skaityti žmonių silpnybes.',
      en: 'A silver-tongued con artist, mimic, and forger skilled at living under a false name and reading human weakness.',
    },
    goodFor: {
      lt: 'Idealiai tinka Šelmiams, Dainiams, Raganiams ir Kerėtojams — veikėjams, sprendžiantiems problemas gudrumu, apgaule ir klastotėmis.',
      en: 'Ideal for Rogues, Bards, Warlocks, and Sorcerers who solve problems through guile, disguises, and forged papers.',
    },
    lore: {
      lt: 'Turgaus dienomis Kražiuose ar Raseiniuose tokie „keliaujantys žyniai“ vieną valandą parduoda Perkūno kirvukus, o kitą — stebuklingus šventųjų kaulus su lotyniškais raštais. Svarbiausia — išvykti anksčiau už tiesą.',
      en: 'On market days in Kražiai or Raseiniai, wandering “wise men” sell Perkūnas charms at noon and fake saintly relics with Latin writs by dusk. The trick is leaving town before the truth catches up.',
    },
  },
  criminal: {
    what: {
      lt: 'Pogrindžio žmogus, pratęs prie sėlinimo, spynų, slapto prekiavimo ir gyvenimo už įstatymo ribų.',
      en: 'An underworld operator versed in stealth, lockpicking, black markets, and living outside the law.',
    },
    goodFor: {
      lt: 'Klasikinis pasirinkimas Šelmiams, Šauliams, Vienuoliams ir Kariams, kuriems praverčia Vagies įrankiai, Sėlinimas ir ryšiai šešėliuose.',
      en: 'A classic fit for Rogues, Rangers, Monks, and Fighters wanting Thieves’ Tools, Stealth, and shady underworld contacts.',
    },
    lore: {
      lt: 'Ordino muitinės prie Nemuno tik paspartino kontrabandą pelkių takais — naktimis čia keliauja gintaras, druska, gera geležis ir žirgai. Toks žmogus pažįsta visus slaptus keltininkus ir žino, kas kam skolingas.',
      en: 'Order toll posts along the Nemunas only fueled bog-trail smuggling — amber, salt, iron, and horses move under cover of night. You know every quiet ferryman and every unspoken debt.',
    },
  },
  entertainer: {
    what: {
      lt: 'Muzikantas, pasakotojas ar akrobatas, gebantis užburti minią ir užsitarnauti nakvynę bei palankumą savo menu.',
      en: 'A musician, storyteller, or acrobat able to captivate a crowd and earn lodging and goodwill through performance.',
    },
    goodFor: {
      lt: 'Nuostabiai tinka Dainiams, Šelmiams, Vienuoliams ir bet kuriam charizmatiškam veikėjui, norinčiam lengvai įsilieti į smukles ir dvarus.',
      en: 'A natural match for Bards, Rogues, Monks, and any charismatic hero who thrives in taverns, festivals, and halls.',
    },
    lore: {
      lt: 'Žemaičių dainiai, kanklininkai ir raudotojos ne tik linksmina — jie yra gyvoji krašto atmintis. Prie laužo skambanti daina apie Durbės pergalę gali suvienyti supykusius bajorus greičiau nei kunigaikščio laiškas.',
      en: 'Samogitian singers, kanklės players, and lamenters do more than entertain — they are the living memory of the land. One fireside ballad of Durbe can unite feuding nobles faster than any royal writ.',
    },
  },
  folkHero: {
    what: {
      lt: 'Paprastas kaimo ar miestelio žmogus, vienu drąsiu žygiu tapęs paprastų žmonių viltimi ir gynėju.',
      en: 'An ordinary villager whose one act of courage turned them into a champion and hope for common folk.',
    },
    goodFor: {
      lt: 'Puikiai tinka Kariams, Barbarams, Paladinams, Šauliams ir Žyniams — norintiems tvirto ryšio su paprastais žmonėmis ir išgyvenimo įgūdžių.',
      en: 'Great for Fighters, Barbarians, Paladins, Rangers, and Druids who want survival skills and fierce grassroots support.',
    },
    lore: {
      lt: 'Gal atrėmei kryžiuočių reidą prie kaimo brastos, išvedei šeimas kūlgrinda per pelkę arba vienas nudobei siautėjusį vilkatį. Paprasti žemaičiai tavimi tiki ir paslėps net nuo paties komtūro raitelių.',
      en: 'Maybe you turned back a crusader raid at a ford, led families across a hidden bog causeway, or slew a rampaging vilkatis. Common folk trust you and will shelter you even from Order riders.',
    },
  },
  guildArtisan: {
    what: {
      lt: 'Įgudęs amatininkas, priklausantis pirklių ar meistrų bendrijai — išmano savo amatą, derybas ir miestų papročius.',
      en: 'A skilled craftsperson backed by a trade guild — sharp at their craft, bargaining, and navigating town politics.',
    },
    goodFor: {
      lt: 'Puikus pasirinkimas Išradėjams, Burtininkams, Dainiams, Vaidiloms ir Kariams, kuriems naudingi įrankiai, Įtikinėjimas ir Įžvalga.',
      en: 'A strong pick for Artificers, Wizards, Bards, Clerics, and Fighters who benefit from artisan tools, Persuasion, and Insight.',
    },
    lore: {
      lt: 'Kalvis, gintaro meistras ar laivadirbys, mokęsis Karaliaučiaus, Rygos ar Dancigo Hanzos cechų dirbtuvėse. Tavo darbai kalba patys už save, o gildijos laiškas atveria duris net svetimuose miestuose.',
      en: 'A smith, amber-carver, or shipwright trained in the Hanseatic guilds of Königsberg, Riga, or Danzig. Your craft speaks for itself, and a guild letter opens doors even in foreign ports.',
    },
  },
  hermit: {
    what: {
      lt: 'Ilgai vienatvėje gyvenęs mąstytojas, žolininkas ar maldininkas, tyloje atradęs svarbią paslaptį ar tiesą.',
      en: 'A seeker, herbalist, or ascetic who spent years in solitude and uncovered a rare, life-changing secret.',
    },
    goodFor: {
      lt: 'Labai tinka Žyniams, Vienuoliams, Vaidiloms, Šauliams ir Burtininkams — suteikia Gydymą, Religiją ir Žolininko rinkinį.',
      en: 'A natural fit for Druids, Monks, Clerics, Rangers, and Wizards — granting Medicine, Religion, and an Herbalism Kit.',
    },
    lore: {
      lt: 'Po 1387 m. Vilniaus krikšto nemažai senųjų žynių ir atsiskyrėlių pasitraukė į atokias Žemaitijos giraites. Tarp samanų, žolelių ir senų akmenų jie saugo žinias, kurių nenori paleisti į priešo rankas.',
      en: 'After the 1387 baptism of Vilnius, many old priests and hermits withdrew into remote Samogitian groves. Amid moss, herbs, and altar stones, they guard truths they will not yield to invaders.',
    },
  },
  noble: {
    what: {
      lt: 'Kilmingos giminės atstovas, užaugęs tarp valdžios, diplomatijos, žemių reikalų ir aukštuomenės papročių.',
      en: 'A scion of an influential house raised in politics, land stewardship, etiquette, and high-stakes diplomacy.',
    },
    goodFor: {
      lt: 'Puikiai tinka Paladinams, Kariams, Dainiams, Kerėtojams ir Burtininkams, norintiems įtakos, Istorijos, Įtikinėjimo ir didesnio pradinio kapitalo.',
      en: 'Great for Paladins, Fighters, Bards, Sorcerers, and Wizards who want social clout, History, Persuasion, and extra starting gold.',
    },
    lore: {
      lt: 'Žemaitijos bajorų giminės sėdi krašto taryboje, sprendžia dėl karo ir taikos, o 1398 m. rudenį patiria skaudžiausią smūgį — Ordinas reikalauja jų vaikų įkaitais į Prūsijos pilis.',
      en: 'Samogitian noble houses sit on the land council deciding war and peace — and in autumn 1398 face the cruelest blow as the Order demands their children as hostages in Prussian fortresses.',
    },
  },
  knight: {
    what: {
      lt: 'Bajoro atmaina: kilmingas karys ar raitelis, keliaujantis su trimis ištikimais palydovais (ginklanešiu ir tarnais).',
      en: 'A Noble variant: a titled warrior who rides with three loyal retainers — a squire and two attendants.',
    },
    goodFor: {
      lt: 'Kariams ir Paladinams, mėgstantiems riterišką vaidmenį, garbės kodeksus ir spalvingą mažą palydą kelionėse.',
      en: 'Fighters and Paladins who enjoy chivalric roleplay, codes of honor, and a colorful small retinue on the road.',
    },
    lore: {
      lt: 'Žemaičių bajoras raitelis su savo kariaunos likučiais arba Ordino riteris, pasibaisėjęs Salyno klasta ir perėjęs į žemaičių pusę. Kur bebūtum, tavo herbas ir palyda pritraukia žvilgsnius.',
      en: 'A Samogitian mounted lord with loyal retainers, or an Order knight disgusted by the betrayal at Salynas who switched sides. Wherever you ride, your crest and followers draw eyes.',
    },
  },
  outlander: {
    what: {
      lt: 'Laukinių girių, pelkių ir kelionių žmogus, niekada nepaklystantis gamtoje ir gebantis prasimaitinti ten, kur kiti pražūtų.',
      en: 'A child of the wilds who remembers every trail and can forage food and water where city folk would starve.',
    },
    goodFor: {
      lt: 'Idealiai tinka Barbarams, Šauliams, Žyniams ir Kariams — suteikia Atletiką, Išgyvenimą ir nepamainomą naudą kelionėse.',
      en: 'Ideal for Barbarians, Rangers, Druids, and Fighters — granting Athletics, Survival, and priceless wilderness travel utility.',
    },
    lore: {
      lt: 'Medžiotojas, drevių bitininkas ar pelkių pakraščio gyventojas. Žemaitijos girios — ne tuščias miškas, o gyva tvirtovė su kūlgrindomis, šventais šaltiniais ir takais, kuriuos žino tik savi.',
      en: 'A hunter, wild-forest beekeeper, or marsh-dweller. Samogitia’s forests are no empty woods, but a living fortress of hidden causeways, sacred springs, and paths known only to locals.',
    },
  },
  sage: {
    what: {
      lt: 'Išsilavinęs raštininkas, mokslininkas ar archyvų tyrinėtojas, žinantis istoriją, magijos teoriją ir kur rasti trūkstamas žinias.',
      en: 'A learned scribe, scholar, or researcher grounded in history, arcane lore, and knowing exactly where to uncover hidden facts.',
    },
    goodFor: {
      lt: 'Geriausias pasirinkimas Burtininkams, Išradėjams, Žinių srities Vaidiloms ir Raganiams — duoda Magiją, Istoriją ir 2 kalbas.',
      en: 'Top pick for Wizards, Artificers, Knowledge Clerics, and Warlocks — granting Arcana, History, and 2 extra languages.',
    },
    lore: {
      lt: 'LDK kanceliarijos raštininkas, vienuolyno perrašinėtojas ar senųjų baltų giesmių rinkėjas. 1398 m. raštas yra galingas ginklas — vienas antspauduotas pergamentas ką tik atidavė visą kraštą be mūšio.',
      en: 'A Grand Duchy chancery scribe, monastery copyist, or collector of ancient hymns. In 1398 ink is a weapon — a single sealed parchment has just handed over an entire land without a battle.',
    },
  },
  sailor: {
    what: {
      lt: 'Upių ar jūrų žmogus, įgudęs laivyboje, navigacijoje, mazguose ir kovoje ant siūbuojančio denio.',
      en: 'A veteran of rivers or seas skilled in navigation, rigging, keen watchkeeping, and fighting on a pitching deck.',
    },
    goodFor: {
      lt: 'Puikiai tinka Kariams, Barbarams, Šelmiams, Šauliams ir Audros Vaidiloms — suteikia Atletiką ir labai naudingą Pastabumą.',
      en: 'Great for Fighters, Barbarians, Rogues, Rangers, and Tempest Clerics — offering Athletics and the ever-useful Perception.',
    },
    lore: {
      lt: 'Nemuno sielininkas, Kuršių marių žvejys ar Baltijos pajūrio jūreivis. Upės yra pagrindiniai 1398 m. keliai — būtent Nemunu dabar plaukia Ordino laivai su kalkėmis ir akmenimis naujoms pilims.',
      en: 'A Nemunas timber-rafter, Curonian Lagoon fisherman, or Baltic sailor. Rivers are the highways of 1398 — the very waters now carrying Order barges loaded with lime and stone for new castles.',
    },
  },
  pirate: {
    what: {
      lt: 'Jūreivio atmaina: pavojingos reputacijos jūrų plėšikas, kurio vardas kelia baimę uostuose ir smuklėse.',
      en: 'A Sailor variant: a feared sea raider whose grim reputation makes townsfolk look the other way.',
    },
    goodFor: {
      lt: 'Šelmiams, Kariams, Barbarams ir Dainiams, mėgstantiems drąsų, maištingą ir laisvą nuotykių ieškotojo charakterį.',
      en: 'Rogues, Fighters, Barbarians, and Bards who want a bold, rebellious, swashbuckling edge.',
    },
    lore: {
      lt: '1398 m. pavasarį Vokiečių ordinas išvijo Viktualijų brolius — garsiuosius Baltijos piratus — iš Gotlando. Ne vienas jų pasitraukė į Žemaitijos pajūrį su sena sąskaita kryžiuočiams.',
      en: 'In spring 1398 the Teutonic Order drove the Victual Brothers — famed Baltic pirates — out of Gotland. More than one slipped ashore in Samogitia with a score to settle against the crusaders.',
    },
  },
  soldier: {
    what: {
      lt: 'Kariuomenės ar pilies įgulos veteranas, išmokęs drausmės, kovos rikiuotės ir turintis karinį laipsnį, kurį gerbia buvę bendražygiai.',
      en: 'An army or garrison veteran shaped by discipline and battle lines, holding a military rank still respected by former comrades.',
    },
    goodFor: {
      lt: 'Klasikinis pagrindas Kariams, Paladinams, Barbarams ir Karo Vaidiloms — suteikia Atletiką ir Bauginimą.',
      en: 'A classic foundation for Fighters, Paladins, Barbarians, and War Clerics — granting Athletics and Intimidation.',
    },
    lore: {
      lt: 'Kovojai Kęstučio ar Vytauto žygiuose, budėjai Medininkų ar Veliuonos pilyse, o gal pamatei 1389 m. Medininkų pergalę. Dabar tavo buvęs vadas pasirašė sutartį su priešu — kam liksi ištikimas?',
      en: 'You marched under Kęstutis or Vytautas, stood watch on hillfort ramparts, or fought at Medininkai in 1389. Now your former lord has signed a pact with the enemy — where does your loyalty lie?',
    },
  },
  mercenaryVeteran: {
    what: {
      lt: 'Samdomas karys, pažįstantis įvairių kraštų karines vėliavas, kainas ir samdinių būrių nerašytas taisykles.',
      en: 'A seasoned sell-sword who knows mercenary companies, rates of pay, and the unwritten code of hired blades.',
    },
    goodFor: {
      lt: 'Kariams, Šelmiams, Barbarams, Šauliams ir Raganiams — sujungia jėgą (Atletika) su derybų įgūdžiu (Įtikinėjimas).',
      en: 'Fighters, Rogues, Barbarians, Rangers, and Warlocks — pairing Athletics with practical Persuasion.',
    },
    lore: {
      lt: '1390-aisiais Baltijos pasienyje pilna samdinių iš Lenkijos, Bohemijos, vokiečių žemių ir LDK. Šiandien kovoji už Ordiną, rytoj — prieš jį, bet Žemaitijos rudenį ateina metas pasirinkti pusę ne tik už auksą.',
      en: 'In the 1390s the Baltic frontier teems with sell-swords from Poland, Bohemia, German lands, and Lithuania. You’ve fought for silver on both sides — yet this autumn forces a choice beyond coin.',
    },
  },
  factionAgent: {
    what: {
      lt: 'Slaptos organizacijos, dvaro ar politinės jėgos pasiuntinys bei šnipas, turintis rėmėjų tinklą ir saugius prieglobsčius.',
      en: 'An envoy, spy, or operative of a political or secret faction backed by safe houses and hidden contacts.',
    },
    goodFor: {
      lt: 'Šelmiams, Dainiams, Burtininkams, Vienuoliams ir Vaidiloms — puikiai tinka intrigoms, tyrimams ir 2 papildomoms kalboms.',
      en: 'Rogues, Bards, Wizards, Monks, and Clerics — superb for intrigue, investigation, and 2 extra languages.',
    },
    lore: {
      lt: 'Tarnauji Vytauto žvalgybai, Jogailos dvarui, Vokiečių ordinui ar slaptai žemaičių bajorų tarybai. Po Salyno sutarties kiekvienas laiškas ir kiekvienas šnipas gali nulemti sukilimo sėkmę.',
      en: 'You answer to Vytautas’s spies, Jogaila’s court, the Teutonic Order, or a covert Samogitian noble council. After Salynas, a single intercepted letter can decide whether a rebellion lives or dies.',
    },
  },
  farTraveler: {
    what: {
      lt: 'Atvykėlis iš tolimų kraštų, kurio kalba, apranga ir papročiai traukia vietinių smalsumą bei atveria netikėtas pažintis.',
      en: 'A visitor from distant lands whose accent, dress, and customs draw curiosity and open unexpected doors.',
    },
    goodFor: {
      lt: 'Bet kuriai klasei — ypač jei nori sužaisti „svetimšalio akimis“ ir gauti du labai stiprius įgūdžius: Įžvalgą bei Pastabumą.',
      en: 'Any class — especially if you want an outsider’s perspective plus two top-tier skills: Insight and Perception.',
    },
    lore: {
      lt: 'Didžiojo Naugardo kailių pirklys, Hanzos prekeivis, Bizantijos piligrimas ar tolimas stepių keliautojas. Žemaitija tau — paslaptingas Europos pakraštys, kur senieji dievai dar gyvi.',
      en: 'A fur merchant from Novgorod, Hanseatic trader, Byzantine pilgrim, or steppe traveler. To your eyes, Samogitia is Europe’s mysterious frontier where ancient gods still walk.',
    },
  },
  inheritor: {
    what: {
      lt: 'Ypatingo palikimo — relikvijos, ginklo, žiedo ar slaptos žinios — paveldėtojas, aplink kurį sukasi kiti suinteresuoti žmonės.',
      en: 'Heir to a mysterious legacy — an heirloom weapon, ring, relic, or secret truth that others fiercely desire.',
    },
    goodFor: {
      lt: 'Kerėtojams, Paladinams, Raganiams, Burtininkams ir Kariams — puikus variklis asmeninei veikėjo istorijai nuo pat 1 sesijos.',
      en: 'Sorcerers, Paladins, Warlocks, Wizards, and Fighters — a built-in personal quest engine from session one.',
    },
    lore: {
      lt: 'Senelio kirvis iš Saulės mūšio, laumės įteiktas gintaro žiedas ar užantspauduotas pergamentas iš sudegusios Šventaragio šventyklos. Tu tik pradedi suprasti, kodėl dėl šio palikimo kiti pasiryžę žudyti.',
      en: 'A grandfather’s axe from Saulė, an amber ring gifted by a laumė, or a sealed scroll saved from Šventaragis. You are only beginning to learn why others would kill to claim it.',
    },
  },
  hauntedOne: {
    what: {
      lt: 'Sunkaus, šiurpaus ar antgamtiško išgyvenimo paženklintas žmogus, išmokęs kovoti su tamsa ir keliantis tylią užuojautą paprastiems žmonėms.',
      en: 'A survivor marked by a harrowing supernatural ordeal who knows how to face the dark and earns quiet sympathy from commoners.',
    },
    goodFor: {
      lt: 'Raganiams, Kapo Vaidiloms, Šauliams, Keršto Paladinams ir Šelmiams — tamsesnėms, gotikinėms, baltų pasakų įkvėptoms istorijoms.',
      en: 'Warlocks, Grave Clerics, Rangers, Vengeance Paladins, and Rogues — ideal for gothic, dark-folklore arcs.',
    },
    lore: {
      lt: 'Tave persekioja nerami vėlė, pranašiškas Giltinės šešėlis, vilkatis ar prisiminimai iš sudegusio kaimo. Žemaičiai tiki vėlėmis ir iškart atpažįsta žmogų, kuris pažvelgė anapus — ir grįžo gyvas.',
      en: 'Haunted by a restless vėlė, Giltinė’s shadow, a vilkatis, or the ashes of a burned village. Samogitians know the spirit world is real and immediately recognize someone who looked beyond — and returned.',
    },
  },
  urchin: {
    what: {
      lt: 'Skurde užaugęs našlaitis ar gatvės vaikas, išmokęs išgyventi gudrumu, greitomis rankomis ir slaptų skersgatvių pažinimu.',
      en: 'A street-smart orphan raised in hardship who survived through quick fingers, stealth, and knowing every back alley.',
    },
    goodFor: {
      lt: 'Puikiai tinka Šelmiams, Vienuoliams, Šauliams ir Raganiams — suteikia Vikrias rankas, Sėlinimą ir Vagies įrankius.',
      en: 'Tailor-made for Rogues, Monks, Rangers, and Warlocks — granting Sleight of Hand, Stealth, and Thieves’ Tools.',
    },
    lore: {
      lt: 'Našlaitis iš kryžiuočių sudeginto kaimo arba pabėgęs Kauno, Vilniaus ar Karaliaučiaus skersgatvių vaikas. Tu niekuo lengvai nepasitiki, bet kai atsiranda savi — saugai juos kaip šeimą.',
      en: 'An orphan from a village burned by raiders, or a runaway from the alleys of Kaunas, Vilnius, or Königsberg. You don’t trust easily, but once you claim someone as yours, you guard them fiercely.',
    },
  },
  custom: {
    what: {
      lt: 'PHB taisyklių numatytas konstruktorius: pats susirenki 2 įgūdžius, 2 įrankius arba kalbas ir bet kurios kilmės ypatingą savybę.',
      en: 'The official PHB custom builder: pick any 2 skills, 2 tools or languages, and any existing background feature.',
    },
    goodFor: {
      lt: 'Žaidėjams, kurių veikėjo profesija ar praeitis netelpa į standartinį sąrašą (pvz., drevių bitininkas, gintaro rinkėjas, keltininkas).',
      en: 'Players whose character concept doesn’t fit a preset (e.g., forest beekeeper, amber gatherer, ferryman, or village midwife).',
    },
    lore: {
      lt: '1398 m. Žemaitijoje gyveno dešimtys savitų amatų ir likimų — nuo sūdytos žuvies pirklių ir kaimo pribuvėjų iki slaptų kunigaikščio žirgininkų. Susižymėk mechaniką, o istoriją suderinsime kartu su vedėju.',
      en: '1398 Samogitia held dozens of distinct callings — from salt-fish peddlers and midwives to ducal horse-breeders. Build the mechanics you need and weave the backstory with your DM.',
    },
  },
};
