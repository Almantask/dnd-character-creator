import type { CastingTime, SourceCode, Spell, SpellSchool } from '../types';
import { localizeDeep } from '../localize';

/**
 * Compact spell rows:
 *   id | LT name | EN name | level | school | time | range | components | duration | flags | classes | source | summary
 * flags: c = concentration, r = ritual. Classes: b bard, c cleric, d druid, p paladin, r ranger,
 * s sorcerer, k warlock, w wizard, a artificer. Summaries are original mechanical précis.
 */
const ROWS = `
acidSplash|Rūgšties purslai|Acid Splash|0|con|A|60 pėd.|V,S|Akimirka|-|swa|PHB|1d6 rūgšties žala vienam ar dviem gretimiems taikiniams.
bladeWard|Apsauga nuo ašmenų|Blade Ward|0|abj|A|Tu pats|V,S|1 raundas|-|bskw|PHB|Atsparumas fizinei ginklų žalai iki kito ėjimo.
chillTouch|Ledinis prisilietimas|Chill Touch|0|nec|A|120 pėd.|V,S|1 raundas|-|skw|PHB|1d8 nekrozinė žala; taikinys negali gydytis.
dancingLights|Klajojančios šviesos|Dancing Lights|0|evo|A|120 pėd.|V,S,M|1 min|c|bswa|PHB|Iki keturių sklandančių šviesų.
druidcraft|Žynio menas|Druidcraft|0|trs|A|30 pėd.|V,S|Akimirka|-|d|PHB|Smulkūs gamtos stebuklai: orai, žiedai, kvapai.
eldritchBlast|Mistinis spindulys|Eldritch Blast|0|evo|A|120 pėd.|V,S|Akimirka|-|k|PHB|1d10 magiškos jėgos žala; daugiau spindulių su lygiu.
fireBolt|Ugnies strėlė|Fire Bolt|0|evo|A|120 pėd.|V,S|Akimirka|-|swa|PHB|1d10 ugnies žala; uždega daiktus.
friends|Draugiškumas|Friends|0|enc|A|Tu pats|S,M|1 min|c|bskw|PHB|Pranašumas CHA patikrinimams prieš vieną padarą.
guidance|Dievų vedimas|Guidance|0|div|A|Prisilietimas|V,S|1 min|c|cda|PHB|+1d4 vienam savybės patikrinimui.
light|Šviesa|Light|0|evo|A|Prisilietimas|V,M|1 val|-|bcswa|PHB|Daiktas šviečia kaip deglas.
mageHand|Mago ranka|Mage Hand|0|con|A|30 pėd.|V,S|1 min|-|bskwa|PHB|Nematoma ranka kilnoja iki 10 svarų.
mending|Taisymas|Mending|0|trs|min|Prisilietimas|V,S,M|Akimirka|-|bcdswa|PHB|Sutaiso nedidelį įtrūkimą ar plyšį.
message|Žinia|Message|0|trs|A|120 pėd.|V,S,M|1 raundas|-|bswa|PHB|Šnabždesys, kurį girdi tik taikinys.
minorIllusion|Mažoji iliuzija|Minor Illusion|0|ill|A|30 pėd.|S,M|1 min|-|bskw|PHB|Garsas arba nejudantis vaizdas.
poisonSpray|Nuodų purslas|Poison Spray|0|con|A|10 pėd.|V,S|Akimirka|-|dskwa|PHB|1d12 nuodų žala (IŠT gelbėjimasis).
prestidigitation|Smulkūs kerai|Prestidigitation|0|trs|A|10 pėd.|V,S|1 val|-|bskwa|PHB|Smulkūs magiški pokštai ir stebuklai.
produceFlame|Liepsna delne|Produce Flame|0|con|A|Tu pats|V,S|10 min|-|d|PHB|Šviesa arba metama liepsna 1d8.
rayOfFrost|Šalčio spindulys|Ray of Frost|0|evo|A|60 pėd.|V,S|Akimirka|-|swa|PHB|1d8 šalčio žala, −10 pėdų greičio.
resistance|Atsparumas|Resistance|0|abj|A|Prisilietimas|V,S,M|1 min|c|cda|PHB|+1d4 vienam gelbėjimosi metimui.
sacredFlame|Šventoji ugnis|Sacred Flame|0|evo|A|60 pėd.|V,S|Akimirka|-|c|PHB|1d8 spinduliavimo žala (VIK gelbėjimasis), ignoruoja priedangą.
shillelagh|Žynio lazda|Shillelagh|0|trs|BA|Prisilietimas|V,S,M|1 min|-|d|PHB|Lazda ar vėzdas: d8 ir IŠM atakai.
shockingGrasp|Žaibo gniaužtas|Shocking Grasp|0|evo|A|Prisilietimas|V,S|Akimirka|-|swa|PHB|1d8 žaibo žala; taikinys netenka reakcijos.
spareTheDying|Mirštančiojo išgelbėjimas|Spare the Dying|0|nec|A|Prisilietimas|V,S|Akimirka|-|ca|PHB|Stabilizuoja mirštantį padarą.
thaumaturgy|Stebuklai|Thaumaturgy|0|trs|A|30 pėd.|V|1 min|-|c|PHB|Griaudintis balsas, mirgančios liepsnos, drebanti žemė.
thornWhip|Erškėčių botagas|Thorn Whip|0|trs|A|30 pėd.|V,S,M|Akimirka|-|da|PHB|1d6 durtinė žala ir pritraukia 10 pėdų.
trueStrike|Taiklus smūgis|True Strike|0|div|A|30 pėd.|S|1 raundas|c|bskw|PHB|Pranašumas kitai atakai prieš taikinį.
viciousMockery|Gelianti pašaipa|Vicious Mockery|0|enc|A|60 pėd.|V|Akimirka|-|b|PHB|1d4 psichinė žala ir nepalankumas atakai.
tollTheDead|Mirties varpas|Toll the Dead|0|nec|A|60 pėd.|V,S,M|Akimirka|-|ckw|XGtE|1d8 arba 1d12 nekrozinė žala sužeistam.
wordOfRadiance|Spindesio žodis|Word of Radiance|0|evo|A|5 pėd.|V,M|Akimirka|-|c|XGtE|1d6 spinduliavimo žala aplinkiniams priešams.
frostbite|Nušalimas|Frostbite|0|evo|A|60 pėd.|V,S|Akimirka|-|dskwa|XGtE|1d6 šalčio žala ir nepalankumas ginklo atakai.
magicStone|Magiški akmenys|Magic Stone|0|trs|BA|Prisilietimas|V,S|1 min|-|dka|XGtE|Trys akmenukai, 1d6 + burtų modifikatorius.
thunderclap|Griaustinio trenksmas|Thunderclap|0|evo|A|5 pėd.|S|Akimirka|-|bdskwa|XGtE|1d6 griaustinio žala visiems aplink.
createBonfire|Laužas|Create Bonfire|0|con|A|60 pėd.|V,S|1 min|c|dskwa|XGtE|Magiškas laužas, 1d8 ugnies žala.
infestation|Kenkėjų spiečius|Infestation|0|con|A|30 pėd.|V,S,M|Akimirka|-|dskw|XGtE|1d6 nuodų žala ir priverstinis pasislinkimas.
alarm|Sargybos ženklas|Alarm|1|abj|min|30 pėd.|V,S,M|8 val|r|rwa|PHB|Įspėja apie įžengusį į saugomą vietą.
animalFriendship|Draugystė su žvėrimi|Animal Friendship|1|enc|A|30 pėd.|V,S,M|24 val|-|bdr|PHB|Žvėris tampa draugiškas.
armorOfAgathys|Agatio šarvai|Armor of Agathys|1|abj|A|Tu pats|V,S,M|1 val|-|k|PHB|5 laikinų gyvybių ir 5 šalčio žala puolančiam.
armsOfHadar|Hadaro rankos|Arms of Hadar|1|con|A|Tu pats (10 pėd.)|V,S|Akimirka|-|k|PHB|2d6 nekrozinė žala aplink, priešai netenka reakcijų.
bane|Pražūtis|Bane|1|enc|A|30 pėd.|V,S,M|1 min|c|bc|PHB|Iki trijų taikinių −1d4 atakoms ir gelbėjimuisi.
bless|Palaima|Bless|1|enc|A|30 pėd.|V,S,M|1 min|c|cp|PHB|Iki trijų sąjungininkų +1d4 atakoms ir gelbėjimuisi.
burningHands|Liepsnojantys delnai|Burning Hands|1|evo|A|Tu pats (15 pėd. kūgis)|V,S|Akimirka|-|sw|PHB|3d6 ugnies žala kūgyje.
charmPerson|Apžavėti žmogų|Charm Person|1|enc|A|30 pėd.|V,S|1 val|-|bdskw|PHB|Humanoidas tampa draugiškas.
chromaticOrb|Spalvų sfera|Chromatic Orb|1|evo|A|90 pėd.|V,S,M|Akimirka|-|sw|PHB|3d8 pasirinkto tipo žala.
colorSpray|Spalvų pliūpsnis|Color Spray|1|ill|A|Tu pats (15 pėd. kūgis)|V,S,M|1 raundas|-|sw|PHB|Apakina padarus su mažiausiomis gyvybėmis.
command|Įsakymas|Command|1|enc|A|60 pėd.|V|1 raundas|-|cp|PHB|Vieno žodžio įsakymas.
compelledDuel|Priverstinė dvikova|Compelled Duel|1|enc|BA|30 pėd.|V|1 min|c|p|PHB|Priešas priverstas kovoti tik su tavimi.
comprehendLanguages|Kalbų supratimas|Comprehend Languages|1|div|A|Tu pats|V,S,M|1 val|r|bskw|PHB|Supranta bet kurią kalbą.
createOrDestroyWater|Sukurti ar sunaikinti vandenį|Create or Destroy Water|1|trs|A|30 pėd.|V,S,M|Akimirka|-|cd|PHB|Iki 10 galonų vandens.
cureWounds|Žaizdų gydymas|Cure Wounds|1|evo|A|Prisilietimas|V,S|Akimirka|-|bcdpra|PHB|Gydo 1d8 + burtų modifikatorius.
detectEvilAndGood|Aptikti gėrį ir blogį|Detect Evil and Good|1|div|A|Tu pats|V,S|10 min|c|cp|PHB|Jaučia dangiškus, velniškus ir numirėlius.
detectMagic|Aptikti magiją|Detect Magic|1|div|A|Tu pats|V,S|10 min|cr|bcdprswa|PHB|Jaučia magiją 30 pėdų spinduliu.
detectPoisonAndDisease|Aptikti nuodus ir ligas|Detect Poison and Disease|1|div|A|Tu pats|V,S,M|10 min|cr|cdpr|PHB|Jaučia nuodus ir ligas.
disguiseSelf|Persikūnijimas|Disguise Self|1|ill|A|Tu pats|V,S|1 val|-|bswa|PHB|Pakeičia savo išvaizdą.
dissonantWhispers|Disonanso šnabždesiai|Dissonant Whispers|1|enc|A|60 pėd.|V|Akimirka|-|b|PHB|3d6 psichinė žala ir taikinys bėga.
divineFavor|Dievų malonė|Divine Favor|1|evo|BA|Tu pats|V,S|1 min|c|p|PHB|+1d4 spinduliavimo žala ginklo atakoms.
ensnaringStrike|Sukaustantis smūgis|Ensnaring Strike|1|con|BA|Tu pats|V|1 min|c|r|PHB|Vijokliai sukausto taikinį.
entangle|Vijokliai|Entangle|1|con|A|90 pėd.|V,S|1 min|c|d|PHB|Augalai sukausto zonoje.
expeditiousRetreat|Skubus atsitraukimas|Expeditious Retreat|1|trs|BA|Tu pats|V,S|10 min|c|skwa|PHB|Spurtas papildomu veiksmu.
faerieFire|Laumių ugnis|Faerie Fire|1|evo|A|60 pėd.|V|1 min|c|bda|PHB|Švytintys taikiniai — pranašumas juos atakuoti.
falseLife|Netikra gyvybė|False Life|1|nec|A|Tu pats|V,S,M|1 val|-|swa|PHB|1d4 + 4 laikinos gyvybės.
featherFall|Lengvas kritimas|Feather Fall|1|trs|R|60 pėd.|V,M|1 min|-|bswa|PHB|Lėtas kritimas iki penkiems padarams.
findFamiliar|Dvasios palydovės iškvietimas|Find Familiar|1|con|hr|10 pėd.|V,S,M|Akimirka|r|w|PHB|Dvasia gyvūno pavidalu tarnauja tau.
fogCloud|Rūko debesis|Fog Cloud|1|con|A|120 pėd.|V,S|1 val|c|drsw|PHB|20 pėdų spindulio tirštas rūkas.
goodberry|Gydančios uogos|Goodberry|1|trs|A|Prisilietimas|V,S,M|Akimirka|-|dr|PHB|Dešimt uogų, kiekviena gydo 1 ir maitina.
grease|Slidus tepalas|Grease|1|con|A|60 pėd.|V,S,M|1 min|-|wa|PHB|Slidi zona — padarai parkrenta.
guidingBolt|Vedamasis spindulys|Guiding Bolt|1|evo|A|120 pėd.|V,S|1 raundas|-|c|PHB|4d6 spinduliavimo žala, pranašumas kitai atakai.
hailOfThorns|Erškėčių kruša|Hail of Thorns|1|con|BA|Tu pats|V|1 min|c|r|PHB|Kita strėlė išsprogsta erškėčiais (1d10).
healingWord|Gydantis žodis|Healing Word|1|evo|BA|60 pėd.|V|Akimirka|-|bcda|PHB|Gydo 1d4 + burtų modifikatorius iš toli.
hellishRebuke|Pragariškas atkirtis|Hellish Rebuke|1|evo|R|60 pėd.|V,S|Akimirka|-|k|PHB|Reakcija: 2d10 ugnies žala užpuolikui.
heroism|Didvyriškumas|Heroism|1|enc|A|Prisilietimas|V,S|1 min|c|bpa|PHB|Imunitetas baimei ir laikinos gyvybės kas ėjimą.
hex|Užkeikimas|Hex|1|enc|BA|90 pėd.|V,S,M|1 val|c|k|PHB|+1d6 nekrozinė žala ir nepalankumas savybei.
huntersMark|Medžiotojo žymė|Hunter's Mark|1|div|BA|90 pėd.|V|1 val|c|r|PHB|+1d6 žala pažymėtam taikiniui.
identify|Atpažinimas|Identify|1|div|min|Prisilietimas|V,S,M|Akimirka|r|bwa|PHB|Atskleidžia magiško daikto savybes.
illusoryScript|Iliuzinis raštas|Illusory Script|1|ill|min|Prisilietimas|S,M|10 d.|r|bkw|PHB|Slaptas raštas, matomas tik pasirinktiems.
inflictWounds|Žaizdų sukėlimas|Inflict Wounds|1|nec|A|Prisilietimas|V,S|Akimirka|-|c|PHB|3d10 nekrozinė žala prisilietimu.
jump|Šuolis|Jump|1|trs|A|Prisilietimas|V,S,M|1 min|-|drswa|PHB|Triguba šuolio distancija.
longstrider|Ilgažingsnis|Longstrider|1|trs|A|Prisilietimas|V,S,M|1 val|-|bdrwa|PHB|+10 pėdų greitis.
mageArmor|Mago šarvai|Mage Armor|1|abj|A|Prisilietimas|V,S,M|8 val|-|sw|PHB|Be šarvų ŠK = 13 + VIK.
magicMissile|Magiškos strėlės|Magic Missile|1|evo|A|120 pėd.|V,S|Akimirka|-|sw|PHB|Trys visada pataikančios strėlės po 1d4 + 1.
protectionFromEvilAndGood|Apsauga nuo blogio ir gėrio|Protection from Evil and Good|1|abj|A|Prisilietimas|V,S,M|10 min|c|cpkw|PHB|Apsaugo nuo velnių, numirėlių, laumių ir kt.
purifyFoodAndDrink|Maisto apvalymas|Purify Food and Drink|1|trs|A|10 pėd.|V,S|Akimirka|r|cdpa|PHB|Išvalo nuodus ir ligas iš maisto.
rayOfSickness|Ligos spindulys|Ray of Sickness|1|nec|A|60 pėd.|V,S|Akimirka|-|sw|PHB|2d8 nuodų žala ir apnuodijimas.
sanctuary|Šventovė|Sanctuary|1|abj|BA|30 pėd.|V,S,M|1 min|-|ca|PHB|Priešai turi sėkmingai atlikti IŠM gelbėjimosi metimą, kad galėtų pulti taikinį.
searingSmite|Svilinantis smūgis|Searing Smite|1|evo|BA|Tu pats|V|1 min|c|p|PHB|Smūgis uždega taikinį (1d6 ugnies).
shield|Skydas|Shield|1|abj|R|Tu pats|V,S|1 raundas|-|swa|PHB|Reakcija: +5 ŠK iki kito ėjimo.
shieldOfFaith|Tikėjimo skydas|Shield of Faith|1|abj|BA|60 pėd.|V,S,M|10 min|c|cp|PHB|+2 ŠK taikiniui.
silentImage|Tylus vaizdas|Silent Image|1|ill|A|60 pėd.|V,S,M|10 min|c|bsw|PHB|Judanti iliuzija be garso.
sleep|Miegas|Sleep|1|enc|A|90 pėd.|V,S,M|1 min|-|bsw|PHB|Užmigdo padarus, turinčius iš viso 5d8 gyvybių.
speakWithAnimals|Kalba su žvėrimis|Speak with Animals|1|div|A|Tu pats|V,S|10 min|r|bdr|PHB|Supranta žvėris ir kalbasi su jais.
tashasHideousLaughter|Nevaldomas juokas|Tasha's Hideous Laughter|1|enc|A|30 pėd.|V,S,M|1 min|c|bw|PHB|Taikinys parkrenta iš juoko.
tensersFloatingDisk|Sklandantis diskas|Tenser's Floating Disk|1|con|A|30 pėd.|V,S,M|1 val|r|w|PHB|Diskas neša iki 500 svarų.
thunderousSmite|Griaustinio smūgis|Thunderous Smite|1|evo|BA|Tu pats|V|1 min|c|p|PHB|+2d6 griaustinio žala ir nustūmimas.
thunderwave|Griaustinio banga|Thunderwave|1|evo|A|Tu pats (15 pėd. kubas)|V,S|Akimirka|-|bdswa|PHB|2d8 griaustinio žala ir nustūmimas 10 pėdų.
unseenServant|Nematomas tarnas|Unseen Servant|1|con|A|60 pėd.|V,S,M|1 val|r|bkw|PHB|Nematoma jėga atlieka paprastus darbus.
witchBolt|Raganos žaibas|Witch Bolt|1|evo|A|30 pėd.|V,S,M|1 min|c|skw|PHB|1d12 žaibo žala kas ėjimą.
wrathfulSmite|Rūstybės smūgis|Wrathful Smite|1|evo|BA|Tu pats|V|1 min|c|p|PHB|+1d6 psichinė žala ir išgąstis.
absorbElements|Stichijų sugėrimas|Absorb Elements|1|abj|R|Tu pats|S|1 raundas|-|drswa|XGtE|Reakcija: atsparumas stichijai ir +1d6 žala kitam smūgiui.
catapult|Katapulta|Catapult|1|trs|A|60 pėd.|S|Akimirka|-|swa|XGtE|Mėtomas daiktas daro 3d8 žalą.
iceKnife|Ledo peilis|Ice Knife|1|con|A|60 pėd.|S,M|Akimirka|-|dsw|XGtE|1d10 durtinė + 2d6 šalčio žala aplink.
chaosBolt|Chaoso strėlė|Chaos Bolt|1|evo|A|120 pėd.|V,S|Akimirka|-|s|XGtE|2d8 + 1d6 atsitiktinio tipo žala, gali šokinėti.
aid|Pagalba|Aid|2|abj|A|30 pėd.|V,S,M|8 val|-|cpa|PHB|Trims sąjungininkams +5 maksimalių gyvybių.
alterSelf|Kūno permaina|Alter Self|2|trs|A|Tu pats|V,S|1 val|c|sw|PHB|Žiaunos, nagai ar kita išvaizda.
animalMessenger|Žvėris pasiuntinys|Animal Messenger|2|enc|A|30 pėd.|V,S,M|24 val|r|bdr|PHB|Mažas žvėris nuneša žinią.
arcaneLock|Mistinė spyna|Arcane Lock|2|abj|A|Prisilietimas|V,S,M|Kol išsklaidoma|-|wa|PHB|Užrakina duris ar skrynią.
augury|Ženklų būrimas|Augury|2|div|min|Tu pats|V,S,M|Akimirka|r|c|PHB|Ženklas: gerai, blogai, abu ar niekas.
barkskin|Žievės oda|Barkskin|2|trs|A|Prisilietimas|V,S,M|1 val|c|dr|PHB|ŠK ne mažesnė nei 16.
blindnessDeafness|Aklumas / kurtumas|Blindness/Deafness|2|nec|A|30 pėd.|V|1 min|-|bcsw|PHB|Taikinys apanka arba apkursta.
blur|Neryškus pavidalas|Blur|2|ill|A|Tu pats|V|1 min|c|swa|PHB|Atakos prieš tave su nepalankumu.
brandingSmite|Žymintis smūgis|Branding Smite|2|evo|BA|Tu pats|V|1 min|c|pa|PHB|+2d6 spinduliavimo žala, taikinys švyti.
calmEmotions|Emocijų nuraminimas|Calm Emotions|2|enc|A|60 pėd.|V,S|1 min|c|bc|PHB|Slopina baimę, apžavus ar priešiškumą.
cloudOfDaggers|Durklų debesis|Cloud of Daggers|2|con|A|60 pėd.|V,S,M|1 min|c|bskw|PHB|4d4 kertamoji žala kube.
crownOfMadness|Beprotybės karūna|Crown of Madness|2|enc|A|120 pėd.|V,S|1 min|c|bskw|PHB|Humanoidas puola tavo pasirinktą taikinį.
darkness|Tamsa|Darkness|2|evo|A|60 pėd.|V,M|10 min|c|skw|PHB|Magiška tamsa 15 pėdų spinduliu.
darkvision|Tamsoregė|Darkvision|2|trs|A|Prisilietimas|V,S,M|8 val|-|drswa|PHB|60 pėdų tamsoregė.
detectThoughts|Minčių skaitymas|Detect Thoughts|2|div|A|Tu pats|V,S,M|1 min|c|bsw|PHB|Skaito paviršines mintis.
enhanceAbility|Savybės sustiprinimas|Enhance Ability|2|trs|A|Prisilietimas|V,S,M|1 val|c|bcdsa|PHB|Pranašumas vienos savybės patikrinimams.
enlargeReduce|Padidinti / sumažinti|Enlarge/Reduce|2|trs|A|30 pėd.|V,S,M|1 min|c|swa|PHB|Padvigubina ar perpus sumažina dydį.
enthrall|Užburti klausytojus|Enthrall|2|enc|A|60 pėd.|V,S|1 min|-|bk|PHB|Klausytojų dėmesys prikaustytas prie tavęs.
findSteed|Žirgo iškvietimas|Find Steed|2|con|min|30 pėd.|V,S|Akimirka|-|p|PHB|Dvasia žirgo pavidalu.
findTraps|Rasti spąstus|Find Traps|2|div|A|120 pėd.|V,S|Akimirka|-|cdr|PHB|Jaučia spąstų buvimą.
flameBlade|Liepsnos ašmenys|Flame Blade|2|evo|BA|Tu pats|V,S,M|10 min|c|d|PHB|Ugnies ašmenys, 3d6 ugnies žala.
flamingSphere|Liepsnojanti sfera|Flaming Sphere|2|con|A|60 pėd.|V,S,M|1 min|c|dwa|PHB|Riedanti ugnies sfera, 2d6 žala.
gentleRepose|Kūno išsaugojimas|Gentle Repose|2|nec|A|Prisilietimas|V,S,M|10 d.|r|cw|PHB|Kūnas nepūva ir netampa numirėliu.
gustOfWind|Vėjo gūsis|Gust of Wind|2|evo|A|Tu pats (60 pėd. linija)|V,S,M|1 min|c|dsw|PHB|Stiprus vėjas stumia ir gesina liepsnas.
heatMetal|Įkaitinti metalą|Heat Metal|2|trs|BA|60 pėd.|V,S,M|1 min|c|bda|PHB|Metalas įkaista: 2d8 ugnies žala.
holdPerson|Sustingdyti žmogų|Hold Person|2|enc|A|60 pėd.|V,S,M|1 min|c|bcdskw|PHB|Humanoidas paralyžiuotas.
invisibility|Nematomumas|Invisibility|2|ill|A|Prisilietimas|V,S,M|1 val|c|bskwa|PHB|Taikinys tampa nematomas.
knock|Atrakinimas|Knock|2|trs|A|60 pėd.|V|Akimirka|-|bsw|PHB|Atidaro užrakintą daiktą.
lesserRestoration|Mažasis atkūrimas|Lesser Restoration|2|abj|A|Prisilietimas|V,S|Akimirka|-|bcdpra|PHB|Panaikina ligą ar būseną.
levitate|Levitacija|Levitate|2|trs|A|60 pėd.|V,S,M|10 min|c|swa|PHB|Taikinys pakyla į orą.
locateAnimalsOrPlants|Rasti žvėris ar augalus|Locate Animals or Plants|2|div|A|Tu pats|V,S,M|Akimirka|r|bdr|PHB|Randa artimiausią žvėrį ar augalą.
locateObject|Rasti daiktą|Locate Object|2|div|A|Tu pats|V,S,M|10 min|c|bcdprw|PHB|Jaučia daikto kryptį.
magicMouth|Kalbantis ženklas|Magic Mouth|2|ill|min|30 pėd.|V,S,M|Kol išsklaidoma|r|bwa|PHB|Daiktas ištaria žinią sąlygai įvykus.
magicWeapon|Magiškas ginklas|Magic Weapon|2|trs|BA|Prisilietimas|V,S|1 val|c|pwa|PHB|Ginklas tampa +1.
melfsAcidArrow|Rūgšties strėlė|Melf's Acid Arrow|2|evo|A|90 pėd.|V,S,M|Akimirka|-|wa|PHB|4d4 rūgšties žala ir dar 2d4 kitą ėjimą.
mirrorImage|Veidrodiniai atvaizdai|Mirror Image|2|ill|A|Tu pats|V,S|1 min|-|skw|PHB|Trys iliuziniai antrininkai.
mistyStep|Rūko žingsnis|Misty Step|2|con|BA|Tu pats|V|Akimirka|-|skw|PHB|Teleportuojasi 30 pėdų.
moonbeam|Mėnesienos spindulys|Moonbeam|2|evo|A|120 pėd.|V,S,M|1 min|c|d|PHB|Sidabrinis spindulys, 2d10 spinduliavimo žala.
passWithoutTrace|Be pėdsakų|Pass without Trace|2|abj|A|Tu pats|V,S,M|1 val|c|dr|PHB|+10 Sėlinimui visiems šalia.
phantasmalForce|Fantazmas|Phantasmal Force|2|ill|A|60 pėd.|V,S,M|1 min|c|bskw|PHB|Iliuzija taikinio prote, 1d6 psichinė žala.
prayerOfHealing|Gydymo malda|Prayer of Healing|2|evo|min|30 pėd.|V|Akimirka|-|c|PHB|Šeši padarai atgauna 2d8 + modifikatorius.
protectionFromPoison|Apsauga nuo nuodų|Protection from Poison|2|abj|A|Prisilietimas|V,S|1 val|-|cdpra|PHB|Neutralizuoja nuodus, atsparumas jiems.
rayOfEnfeeblement|Silpninantis spindulys|Ray of Enfeeblement|2|nec|A|60 pėd.|V,S|1 min|c|kw|PHB|JĖG ginklų žala perpus.
ropeTrick|Virvės slėptuvė|Rope Trick|2|trs|A|Prisilietimas|V,S,M|1 val|-|wa|PHB|Slaptas erdvės kambarys virvės gale.
scorchingRay|Svilinantys spinduliai|Scorching Ray|2|evo|A|120 pėd.|V,S|Akimirka|-|sw|PHB|Trys spinduliai po 2d6 ugnies žalos.
seeInvisibility|Matyti nematomą|See Invisibility|2|div|A|Tu pats|V,S,M|1 val|-|bswa|PHB|Mato nematomus ir eterinius.
shatter|Suskaldymas|Shatter|2|evo|A|60 pėd.|V,S,M|Akimirka|-|bskw|PHB|3d8 griaustinio žala 10 pėdų spinduliu.
silence|Tyla|Silence|2|ill|A|120 pėd.|V,S|10 min|cr|bcr|PHB|Jokio garso 20 pėdų spinduliu.
spiderClimb|Voro žingsnis|Spider Climb|2|trs|A|Prisilietimas|V,S,M|1 val|c|skwa|PHB|Laipioja sienomis ir lubomis.
spikeGrowth|Dygliai|Spike Growth|2|trs|A|150 pėd.|V,S,M|10 min|c|dr|PHB|Dygliuota zona: 2d4 žala kas 5 pėdas.
spiritualWeapon|Dvasinis ginklas|Spiritual Weapon|2|evo|BA|60 pėd.|V,S|1 min|-|c|PHB|Sklandantis ginklas, 1d8 + modifikatorius.
suggestion|Įteigimas|Suggestion|2|enc|A|30 pėd.|V,M|8 val|c|bskw|PHB|Taikinys vykdo pagrįstą pasiūlymą.
wardingBond|Sergėjimo ryšys|Warding Bond|2|abj|A|Prisilietimas|V,S,M|1 val|-|ca|PHB|+1 ŠK ir gelbėjimuisi, dalijatės žala.
web|Voratinklis|Web|2|con|A|60 pėd.|V,S,M|1 val|c|swa|PHB|Lipnus voratinklis sukausto.
zoneOfTruth|Tiesos zona|Zone of Truth|2|enc|A|60 pėd.|V,S|10 min|-|bcp|PHB|Zonoje neįmanoma tyčia meluoti.
dragonsBreath|Slibino kvapas|Dragon's Breath|2|trs|BA|Prisilietimas|V,S,M|1 min|c|sw|XGtE|Taikinys iškvepia 3d6 stichijos žalos.
mindSpike|Minčių dūris|Mind Spike|2|div|A|60 pėd.|S|1 val|c|skw|XGtE|3d8 psichinė žala ir seka taikinį.
animateDead|Prikelti mirusius|Animate Dead|3|nec|min|10 pėd.|V,S,M|Akimirka|-|cw|PHB|Skeletas ar zombis tarnauja tau.
auraOfVitality|Gyvybingumo aura|Aura of Vitality|3|evo|A|Tu pats (30 pėd.)|V|1 min|c|pa|PHB|Papildomu veiksmu gydo 2d6.
beaconOfHope|Vilties švyturys|Beacon of Hope|3|abj|A|30 pėd.|V,S|1 min|c|c|PHB|Pranašumas IŠM ir mirties metimams, maksimalus gydymas.
bestowCurse|Prakeikti|Bestow Curse|3|nec|A|Prisilietimas|V,S|1 min|c|bcw|PHB|Prakeiksmas su pasirinktu poveikiu.
blindingSmite|Apakinantis smūgis|Blinding Smite|3|evo|BA|Tu pats|V|1 min|c|p|PHB|+3d8 spinduliavimo žala ir apakimas.
blink|Šuolis tarp plotmių|Blink|3|trs|A|Tu pats|V,S|1 min|-|swa|PHB|Atsitiktinai dingsta į eterinę plotmę.
callLightning|Žaibo šaukimas|Call Lightning|3|con|A|120 pėd.|V,S|10 min|c|d|PHB|Audros debesis, 3d10 žaibo žala kas ėjimą.
clairvoyance|Toliregystė|Clairvoyance|3|div|min|1 mylia|V,S,M|10 min|c|bcsw|PHB|Mato ar girdi tolimą vietą.
conjureAnimals|Iškviesti žvėris|Conjure Animals|3|con|A|60 pėd.|V,S|1 val|c|dr|PHB|Iškviečia laumių dvasias žvėrių pavidalu.
conjureBarrage|Ginklų kruša|Conjure Barrage|3|con|A|Tu pats (60 pėd. kūgis)|V,S,M|Akimirka|-|ra|PHB|3d8 žala kūgyje.
counterspell|Kontraburtas|Counterspell|3|abj|R|60 pėd.|S|Akimirka|-|skw|PHB|Reakcija: nutraukia kito burtą.
createFoodAndWater|Sukurti maisto ir vandens|Create Food and Water|3|con|A|30 pėd.|V,S|Akimirka|-|cpa|PHB|Maisto ir vandens 15 žmonių parai.
crusadersMantle|Šventoji skraistė|Crusader's Mantle|3|evo|A|Tu pats|V|1 min|c|p|PHB|Sąjungininkų atakos +1d4 spinduliavimo žala.
daylight|Dienos šviesa|Daylight|3|evo|A|60 pėd.|V,S|1 val|-|cdprs|PHB|60 pėdų spindulio ryški šviesa.
dispelMagic|Išsklaidyti magiją|Dispel Magic|3|abj|A|120 pėd.|V,S|Akimirka|-|bcdpskwa|PHB|Panaikina burtus taikinyje.
elementalWeapon|Stichijos ginklas|Elemental Weapon|3|trs|A|Prisilietimas|V,S|1 val|c|pa|PHB|Ginklas +1 ir +1d4 stichijos žala.
fear|Baimė|Fear|3|ill|A|Tu pats (30 pėd. kūgis)|V,S,M|1 min|c|bskw|PHB|Padarai išsigąsta ir bėga.
feignDeath|Apsimesti mirusiu|Feign Death|3|nec|A|Prisilietimas|V,S,M|1 val|r|bcdw|PHB|Taikinys atrodo miręs.
fireball|Ugnies kamuolys|Fireball|3|evo|A|150 pėd.|V,S,M|Akimirka|-|sw|PHB|8d6 ugnies žala 20 pėdų spinduliu.
fly|Skrydis|Fly|3|trs|A|Prisilietimas|V,S,M|10 min|c|skwa|PHB|60 pėdų skrydžio greitis.
gaseousForm|Rūko pavidalas|Gaseous Form|3|trs|A|Prisilietimas|V,S,M|1 val|c|skwa|PHB|Taikinys virsta rūku.
glyphOfWarding|Sergėjimo ženklas|Glyph of Warding|3|abj|hr|Prisilietimas|V,S,M|Kol išsklaidoma|-|bcwa|PHB|Spąstų ženklas su sprogimu ar burtu.
haste|Pagreitinimas|Haste|3|trs|A|30 pėd.|V,S,M|1 min|c|swa|PHB|Dvigubas greitis, +2 ŠK, dar vienas (ribotas) veiksmas.
hungerOfHadar|Hadaro alkis|Hunger of Hadar|3|con|A|150 pėd.|V,S,M|1 min|c|k|PHB|Tamsos sfera: šaltis ir rūgštis.
hypnoticPattern|Hipnotizuojantis raštas|Hypnotic Pattern|3|ill|A|120 pėd.|S,M|1 min|c|bskw|PHB|Padarai sustingsta apžavėti.
leomundsTinyHut|Mažoji trobelė|Leomund's Tiny Hut|3|evo|min|Tu pats (10 pėd.)|V,S,M|8 val|r|bw|PHB|Nepramušamas kupolas poilsiui.
lightningBolt|Žaibo strėlė|Lightning Bolt|3|evo|A|Tu pats (100 pėd. linija)|V,S,M|Akimirka|-|sw|PHB|8d6 žaibo žala linijoje.
magicCircle|Magiškas ratas|Magic Circle|3|abj|min|10 pėd.|V,S,M|1 val|-|cpkw|PHB|Ratas sulaiko velnius, laumes ar numirėlius.
majorImage|Didžioji iliuzija|Major Image|3|ill|A|120 pėd.|V,S,M|10 min|c|bskw|PHB|Iliuzija su garsu, kvapu ir šiluma.
massHealingWord|Masinis gydantis žodis|Mass Healing Word|3|evo|BA|60 pėd.|V|Akimirka|-|ca|PHB|Šeši padarai atgauna 1d4 + modifikatorius.
meldIntoStone|Susilieti su akmeniu|Meld into Stone|3|trs|A|Prisilietimas|V,S|8 val|r|cd|PHB|Įžengia į akmenį ir slepiasi jame.
nondetection|Neaptinkamumas|Nondetection|3|abj|A|Prisilietimas|V,S,M|8 val|-|brw|PHB|Slepia nuo būrimo magijos.
phantomSteed|Vaiduoklis žirgas|Phantom Steed|3|ill|min|30 pėd.|V,S|1 val|r|w|PHB|Pusiau tikras greitas žirgas.
plantGrowth|Augalų vešėjimas|Plant Growth|3|trs|A|150 pėd.|V,S|Akimirka|-|bdr|PHB|Tankūs krūmai arba derlingumas metams.
protectionFromEnergy|Apsauga nuo stichijos|Protection from Energy|3|abj|A|Prisilietimas|V,S|1 val|c|cdrswa|PHB|Atsparumas pasirinktai stichijai.
removeCurse|Nuimti prakeiksmą|Remove Curse|3|abj|A|Prisilietimas|V,S|Akimirka|-|cpkw|PHB|Panaikina prakeiksmus.
revivify|Atgaivinimas|Revivify|3|nec|A|Prisilietimas|V,S,M|Akimirka|-|cpa|PHB|Prikelia prieš minutę mirusį.
sending|Žinios siuntimas|Sending|3|evo|A|Neribota|V,S,M|1 raundas|-|bcw|PHB|25 žodžių žinia bet kur.
sleetStorm|Šlapdriba|Sleet Storm|3|con|A|150 pėd.|V,S,M|1 min|c|dsw|PHB|Ledo audra: slidu ir nematoma.
slow|Sulėtinimas|Slow|3|trs|A|120 pėd.|V,S,M|1 min|c|sw|PHB|Šeši padarai sulėtėja.
speakWithDead|Kalba su mirusiais|Speak with Dead|3|nec|A|10 pėd.|V,S,M|10 min|-|bc|PHB|Lavonas atsako į penkis klausimus.
speakWithPlants|Kalba su augalais|Speak with Plants|3|trs|A|Tu pats (30 pėd.)|V,S|10 min|-|bdr|PHB|Augalai kalba ir paklūsta.
spiritGuardians|Dvasios sargai|Spirit Guardians|3|con|A|Tu pats (15 pėd.)|V,S,M|10 min|c|c|PHB|Dvasios aplink daro 3d8 žalą.
stinkingCloud|Dvokiantis debesis|Stinking Cloud|3|con|A|90 pėd.|V,S,M|1 min|c|bsw|PHB|Nuodingas debesis — padarai praranda veiksmą.
tongues|Kalbos|Tongues|3|div|A|Prisilietimas|V,M|1 val|-|bcskw|PHB|Supranta ir kalba bet kuria kalba.
vampiricTouch|Vampyro prisilietimas|Vampiric Touch|3|nec|A|Tu pats|V,S|1 min|c|kw|PHB|3d6 nekrozinė žala, gydo perpus.
waterBreathing|Kvėpavimas po vandeniu|Water Breathing|3|trs|A|30 pėd.|V,S,M|24 val|r|drswa|PHB|Dešimt padarų kvėpuoja po vandeniu.
waterWalk|Ėjimas vandeniu|Water Walk|3|trs|A|30 pėd.|V,S,M|1 val|r|cdrsa|PHB|Dešimt padarų vaikšto vandeniu.
windWall|Vėjo siena|Wind Wall|3|evo|A|120 pėd.|V,S,M|1 min|c|dr|PHB|Vėjo siena atremia strėles, 3d8 žala.
arcaneEye|Mistinė akis|Arcane Eye|4|div|A|30 pėd.|V,S,M|1 val|c|wa|PHB|Nematoma skraidanti akis.
auraOfPurity|Tyrumo aura|Aura of Purity|4|abj|A|Tu pats (30 pėd.)|V|10 min|c|pa|PHB|Apsauga nuo ligų, nuodų ir būsenų.
banishment|Ištrėmimas|Banishment|4|abj|A|60 pėd.|V,S,M|1 min|c|cpskw|PHB|Išsiunčia taikinį į kitą plotmę.
blight|Nuvytimas|Blight|4|nec|A|30 pėd.|V,S|Akimirka|-|dskw|PHB|8d8 nekrozinė žala.
confusion|Sumaištis|Confusion|4|enc|A|90 pėd.|V,S,M|1 min|c|bdw|PHB|Padarai elgiasi atsitiktinai.
controlWater|Vandens valdymas|Control Water|4|trs|A|300 pėd.|V,S,M|10 min|c|cdw|PHB|Valdo vandenį kube: potvynis, perskyrimas, sūkurys.
deathWard|Mirties sergėjimas|Death Ward|4|abj|A|Prisilietimas|V,S|8 val|-|cp|PHB|Pirmą kartą nukritus iki 0 — lieka 1 gyvybė.
dimensionDoor|Dimensijų durys|Dimension Door|4|con|A|500 pėd.|V|Akimirka|-|bskw|PHB|Teleportacija iki 500 pėdų.
divination|Pranašystė|Divination|4|div|A|Tu pats|V,S,M|Akimirka|r|c|PHB|Tiesus atsakymas iš dievų.
dominateBeast|Pavergti žvėrį|Dominate Beast|4|enc|A|60 pėd.|V,S|1 min|c|ds|PHB|Žvėris paklūsta tavo valiai.
evardsBlackTentacles|Juodieji čiuptuvai|Evard's Black Tentacles|4|con|A|90 pėd.|V,S,M|1 min|c|w|PHB|Čiuptuvai sukausto ir daro 3d6 žalą.
fireShield|Ugnies skydas|Fire Shield|4|evo|A|Tu pats|V,S,M|10 min|-|wa|PHB|Šilta ar šalta aura, atpildo žala.
freedomOfMovement|Judėjimo laisvė|Freedom of Movement|4|abj|A|Prisilietimas|V,S,M|1 val|-|bcdra|PHB|Nesukaustomas, nelėtinamas.
graspingVine|Sukaustanti vija|Grasping Vine|4|con|BA|30 pėd.|V,S|1 min|c|dr|PHB|Vija pritraukia padarus.
greaterInvisibility|Didysis nematomumas|Greater Invisibility|4|ill|A|Prisilietimas|V,S|1 min|c|bsw|PHB|Nematomas net atakuojant.
guardianOfFaith|Tikėjimo sargas|Guardian of Faith|4|con|A|30 pėd.|V|8 val|-|c|PHB|Spektrinis sargas, 20 žalos priešams.
iceStorm|Ledo audra|Ice Storm|4|evo|A|300 pėd.|V,S,M|Akimirka|-|dsw|PHB|2d8 smūginė + 4d6 šalčio žala.
locateCreature|Rasti padarą|Locate Creature|4|div|A|Tu pats|V,S,M|1 val|c|bcdprw|PHB|Jaučia padaro kryptį.
polymorph|Pavertimas|Polymorph|4|trs|A|60 pėd.|V,S,M|1 val|c|bdsw|PHB|Paverčia padarą žvėrimi.
stoneShape|Akmens formavimas|Stone Shape|4|trs|A|Prisilietimas|V,S,M|Akimirka|-|cdwa|PHB|Formuoja akmenį.
stoneskin|Akmens oda|Stoneskin|4|abj|A|Prisilietimas|V,S,M|1 val|c|drswa|PHB|Atsparumas nemagiškai fizinei žalai.
wallOfFire|Ugnies siena|Wall of Fire|4|evo|A|120 pėd.|V,S,M|1 min|c|dsw|PHB|Ugnies siena, 5d8 žala.
antilifeShell|Barjeras nuo gyvųjų|Antilife Shell|5|abj|A|Tu pats (10 pėd.)|V,S|1 val|c|d|PHB|Gyvi padarai negali priartėti.
banishingSmite|Ištremiantis smūgis|Banishing Smite|5|abj|BA|Tu pats|V|1 min|c|pa|PHB|+5d10 magiškos jėgos žala, gali ištremti.
cloudkill|Mirties debesis|Cloudkill|5|con|A|120 pėd.|V,S|10 min|c|sw|PHB|Nuodų debesis, 5d8 žala.
commune|Bendrystė|Commune|5|div|min|Tu pats|V,S,M|1 min|r|cp|PHB|Trys taip/ne klausimai dievybei.
coneOfCold|Šalčio kūgis|Cone of Cold|5|evo|A|Tu pats (60 pėd. kūgis)|V,S,M|Akimirka|-|sw|PHB|8d8 šalčio žala kūgyje.
conjureElemental|Iškviesti stichiją|Conjure Elemental|5|con|min|90 pėd.|V,S,M|1 val|c|dw|PHB|Iškviečia stichijų dvasią.
destructiveWave|Naikinanti banga|Destructive Wave|5|evo|A|Tu pats (30 pėd.)|V|Akimirka|-|p|PHB|5d6 griaustinio + 5d6 spinduliavimo ar nekrozinė žala.
dominatePerson|Pavergti žmogų|Dominate Person|5|enc|A|60 pėd.|V,S|1 min|c|bsw|PHB|Humanoidas paklūsta.
dream|Sapnas|Dream|5|ill|min|Ypatingas|V,S,M|8 val|-|bkw|PHB|Kalbiesi su miegančiu sapne.
flameStrike|Liepsnos stulpas|Flame Strike|5|evo|A|60 pėd.|V,S,M|Akimirka|-|c|PHB|4d6 ugnies + 4d6 spinduliavimo žala.
hallow|Pašventinimas|Hallow|5|evo|hr|Prisilietimas|V,S,M|Kol išsklaidoma|-|c|PHB|Pašventina vietą.
holdMonster|Sustingdyti pabaisą|Hold Monster|5|enc|A|90 pėd.|V,S,M|1 min|c|bskw|PHB|Bet koks padaras paralyžiuotas.
insectPlague|Vabzdžių maras|Insect Plague|5|con|A|300 pėd.|V,S,M|10 min|c|cds|PHB|Skėrių spiečius, 4d10 žala.
legendLore|Legendų žinios|Legend Lore|5|div|min|Tu pats|V,S,M|Akimirka|-|bcw|PHB|Atskleidžia legendas apie asmenį, vietą ar daiktą.
massCureWounds|Masinis žaizdų gydymas|Mass Cure Wounds|5|evo|A|60 pėd.|V,S|Akimirka|-|bcda|PHB|Šeši padarai atgauna 3d8 + modifikatorius.
modifyMemory|Atminties keitimas|Modify Memory|5|enc|A|30 pėd.|V,S|1 min|c|bw|PHB|Pakeičia taikinio prisiminimus.
passwall|Praėjimas per sieną|Passwall|5|trs|A|30 pėd.|V,S,M|1 val|-|w|PHB|Praėjimas per sieną.
raiseDead|Prikėlimas|Raise Dead|5|nec|hr|Prisilietimas|V,S,M|Akimirka|-|bcpa|PHB|Prikelia iki 10 dienų mirusį.
scrying|Aiškiaregystė|Scrying|5|div|min|Tu pats|V,S,M|10 min|c|bcdkw|PHB|Stebi padarą bet kur.
seeming|Regimybė|Seeming|5|ill|A|30 pėd.|V,S|8 val|-|bskw|PHB|Pakeičia kelių padarų išvaizdą.
telekinesis|Telekinezė|Telekinesis|5|trs|A|60 pėd.|V,S|10 min|c|sw|PHB|Judina padarus ir daiktus mintimi.
treeStride|Medžių takas|Tree Stride|5|con|A|Tu pats|V,S|1 min|c|dr|PHB|Keliauja iš medžio į medį.
wallOfForce|Jėgos siena|Wall of Force|5|evo|A|120 pėd.|V,S,M|10 min|c|wa|PHB|Nematoma nepralaužiama siena.
wallOfStone|Akmens siena|Wall of Stone|5|evo|A|120 pėd.|V,S,M|10 min|c|dswa|PHB|Akmens siena.
`;

const CLASS_CODES: Record<string, string> = { b: 'bard', c: 'cleric', d: 'druid', p: 'paladin', r: 'ranger', s: 'sorcerer', k: 'warlock', w: 'wizard', a: 'artificer' };

export const SPELLS: Spell[] = ROWS.trim().split('\n').map((line) => {
  const [id, lt, en, level, school, time, range, components, duration, flags, classes, source, summary] = line.split('|');
  return {
    id,
    name: { lt, en },
    level: Number(level),
    school: school as SpellSchool,
    castingTime: time as CastingTime,
    range,
    components,
    duration,
    concentration: flags.includes('c'),
    ritual: flags.includes('r'),
    classes: [...classes].map((c) => CLASS_CODES[c]),
    source: source as SourceCode,
    summary,
  };
});

localizeDeep(SPELLS);

export const SPELL_BY_ID: Record<string, Spell> = Object.fromEntries(SPELLS.map((s) => [s.id, s]));

export function spellsForClass(list: string, maxLevel = 9): Spell[] {
  return SPELLS.filter((s) => s.classes.includes(list) && s.level <= maxLevel);
}
