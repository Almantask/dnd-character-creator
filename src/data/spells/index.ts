import type { CastingTime, SourceCode, Spell, SpellSchool } from '../types';
import { localizeDeep } from '../localize';
import { SPELL_GUIDES } from './guides';

/**
 * Compact spell rows:
 *   id | LT name | EN name | level | school | time | range | components | duration | flags | classes | source | summary
 * flags: c = concentration, r = ritual. Classes: b bard, c cleric, d druid, p paladin, r ranger,
 * s sorcerer, k warlock, w wizard, a artificer. Summaries combine concise mechanics with vivid clarity.
 */
const ROWS = `
acidSplash|Rūgšties purslai|Acid Splash|0|con|A|60 pėd.|V,S|Akimirka|-|swa|PHB|Sviedi šnypščiantį rūgšties burbulą: 1d6 rūgšties žala vienam arba dviem greta stovintiems taikiniams (VIK gelbėjimasis).
bladeWard|Apsauga nuo ašmenų|Blade Ward|0|abj|A|Tu pats|V,S|1 raundas|-|bskw|PHB|Ore nubrėži apsauginį ženklą, suteikiantį atsparumą ginklų kertamajai, durtinei ir smūginei žalai iki kito ėjimo.
chillTouch|Ledinis prisilietimas|Chill Touch|0|nec|A|120 pėd.|V,S|1 raundas|-|skw|PHB|Vaiduokliška kaulėta ranka smogia 1d8 nekrozinės žalos; taikinys negali gydytis, o numirėliai tave puola su nepalankumu.
dancingLights|Klajojančios šviesos|Dancing Lights|0|evo|A|120 pėd.|V,S,M|1 min|c|bswa|PHB|Sukuri iki keturių ore plaukiančių deglų šviesų ar blankų švytintį siluetą, kurį gali judinti papildomu veiksmu.
druidcraft|Žynio menas|Druidcraft|0|trs|A|30 pėd.|V,S|Akimirka|-|d|PHB|Smulkūs gamtos stebuklai: parodai 24 val. orų ženklą, pražydini pumpurą, sukuri miško garsą ar kvapą, uždegi ar užgesini žvakę.
eldritchBlast|Mistinis spindulys|Eldritch Blast|0|evo|A|120 pėd.|V,S|Akimirka|-|k|PHB|Traškantis magiškos jėgos spindulys (1d10 žalos); aukštesniuose lygiuose paleidi kelis spindulius skirtingiems ar vienam taikiniui.
fireBolt|Ugnies strėlė|Fire Bolt|0|evo|A|120 pėd.|V,S|Akimirka|-|swa|PHB|Sviedi liepsnojančią strėlę (1d10 ugnies žalos), kuri pataikiusi uždega nepridengtus degius daiktus.
friends|Draugiškumas|Friends|0|enc|A|Tu pats|S,M|1 min|c|bskw|PHB|Pranašumas CHA patikrinimams prieš vieną nepriešišką padarą, bet burtui pasibaigus jis supranta buvęs apkerėtas ir supyksta.
guidance|Dievų vedimas|Guidance|0|div|A|Prisilietimas|V,S|1 min|c|cda|PHB|Palieti sąjungininką švelniu palaiminimu — jis kartą prideda +1d4 prie pasirinkto savybės patikrinimo.
light|Šviesa|Light|0|evo|A|Prisilietimas|V,M|1 val|-|bcswa|PHB|Paliestas daiktas ima ryškiai šviesti kaip deglas (20 pėd. ryškios ir 20 pėd. blankios šviesos pasirinkta spalva).
mageHand|Mago ranka|Mage Hand|0|con|A|30 pėd.|V,S|1 min|-|bskwa|PHB|Sklandanti vaiduokliška ranka iki 30 pėd. atstumu atidaro duris, kilnoja iki 10 svarų daiktus, paduoda raktus ar išpila buteliukus.
mending|Taisymas|Mending|0|trs|min|Prisilietimas|V,S,M|Akimirka|-|bcdswa|PHB|Be jokio pėdsako sujungia vieną lūžį ar plyšį iki 1 pėdos: sulūžusį raktą, nutrūkusią grandinę, suplėšytą apsiaustą ar ąsotį.
message|Žinia|Message|0|trs|A|120 pėd.|V,S,M|1 raundas|-|bswa|PHB|Rodydamas pirštu nusiunti tylų šnabždesį, kurį girdi tik taikinys — net per plonas sienas; jis gali tyliai atsakyti.
minorIllusion|Mažoji iliuzija|Minor Illusion|0|ill|A|30 pėd.|S,M|1 min|-|bskw|PHB|Sukuri įtikinamą garsą (žingsnius, šūksnį, riaumojimą) arba nejudantį iki 5 pėd. dydžio vaizdą — skrynią, krūmą, kėdę ar pėdsaką.
poisonSpray|Nuodų purslas|Poison Spray|0|con|A|10 pėd.|V,S|Akimirka|-|dskwa|PHB|Iš delno išpuči nuodingų garų debesėlį: 1d12 nuodų žala (IŠT gelbėjimasis).
prestidigitation|Smulkūs kerai|Prestidigitation|0|trs|A|10 pėd.|V,S|1 val|-|bskwa|PHB|Smulkūs burtininko triukai: kibirkštys, vėjo gūsis, švarūs ar sutepti drabužiai, pašildytas ir pagardintas maistas, ženklas ar mažas iliuzinis niekutis.
produceFlame|Liepsna delne|Produce Flame|0|con|A|Tu pats|V,S|10 min|-|d|PHB|Delne dega nedeginanti liepsna, apšviečianti kelią; bet kada gali ją sviesti į priešą (1d8 ugnies žalos).
rayOfFrost|Šalčio spindulys|Ray of Frost|0|evo|A|60 pėd.|V,S|Akimirka|-|swa|PHB|Melsvai baltas šerkšno spindulys daro 1d8 šalčio žalos ir sumažina taikinio greitį 10 pėdų iki kito tavo ėjimo.
resistance|Atsparumas|Resistance|0|abj|A|Prisilietimas|V,S,M|1 min|c|cda|PHB|Palieti sąjungininką apsauginiu ženklu — jis kartą per minutę gali pridėti +1d4 prie vieno gelbėjimosi metimo.
sacredFlame|Šventoji ugnis|Sacred Flame|0|evo|A|60 pėd.|V,S|Akimirka|-|c|PHB|Iš viršaus ant priešo nusileidžia liepsnos švytėjimas: 1d8 spinduliavimo žalos (VIK gelbėjimasis), ignoruojant priedangą.
shillelagh|Žynio lazda|Shillelagh|0|trs|BA|Prisilietimas|V,S,M|1 min|-|d|PHB|Medinė lazda ar vėzdas prisipildo gamtos galios: tampa magiškas, daro 1d8 žalos ir atakai bei žalai naudoja Išmintį.
shockingGrasp|Žaibo gniaužtas|Shocking Grasp|0|evo|A|Prisilietimas|V,S|Akimirka|-|swa|PHB|Iš delno trenkia žaibas (1d8 žaibo žalos, pranašumas prieš metalinius šarvus), o sukrėstas priešas netenka reakcijos.
spareTheDying|Mirštančiojo išgelbėjimas|Spare the Dying|0|nec|A|Prisilietimas|V,S|Akimirka|-|ca|PHB|Prisilietimu iškart stabilizuoji mirštantį gyvą padarą su 0 gyvybių — jam nebereikia mirties gelbėjimosi metimų.
thaumaturgy|Stebuklai|Thaumaturgy|0|trs|A|30 pėd.|V|1 min|-|c|PHB|Smulkūs dieviški ženklai: trigubai garsesnis balsas, mirgančios liepsnos, drebanti žemė, staiga atsilapojančios durys ar švytinčios akys.
thornWhip|Erškėčių botagas|Thorn Whip|0|trs|A|30 pėd.|V,S,M|Akimirka|-|da|PHB|Iš delno iššauna ilgas erškėčiuotas vijoklis: 1d6 durtinė žala ir pritraukia Didelį ar mažesnį taikinį iki 10 pėdų arčiau.
trueStrike|Taiklus smūgis|True Strike|0|div|A|30 pėd.|S|1 raundas|c|bskw|PHB|Trumpam įžvelgi priešo gynybos spragą — kitą ėjimą pirmoji tavo ataka prieš jį bus su pranašumu.
viciousMockery|Gelianti pašaipa|Vicious Mockery|0|enc|A|60 pėd.|V|Akimirka|-|b|PHB|Taiklus magiškas įžeidimas sužeidžia priešo protą (1d4 psichinės žalos) ir suteikia nepalankumą jo kitai atakai.
tollTheDead|Mirties varpas|Toll the Dead|0|nec|A|60 pėd.|V,S,M|Akimirka|-|ckw|XGtE|Ore nuaidi šiurpus laidotuvių varpo dūžis: 1d8 nekrozinės žalos sveikam arba 1d12 jau sužeistam taikiniui (IŠM gelbėjimasis).
wordOfRadiance|Spindesio žodis|Word of Radiance|0|evo|A|5 pėd.|V,M|Akimirka|-|c|XGtE|Ištari šventą žodį ir pliūpteli šviesa: 1d6 spinduliavimo žalos pasirinktiems aplinkiniams priešams (IŠT gelbėjimasis).
frostbite|Nušalimas|Frostbite|0|evo|A|60 pėd.|V,S|Akimirka|-|dskwa|XGtE|Taikinį sukausto geliantis šerkšnas: 1d6 šalčio žala ir nepalankumas jo kitai ginklo atakai (IŠT gelbėjimasis).
magicStone|Magiški akmenys|Magic Stone|0|trs|BA|Prisilietimas|V,S|1 min|-|dka|XGtE|Užkeri iki trijų akmenukų: metami ar paleisti svaidykle jie daro 1d6 + burtų modifikatoriaus smūginę žalą.
thunderclap|Griaustinio trenksmas|Thunderclap|0|evo|A|5 pėd.|S|Akimirka|-|bdskwa|XGtE|Sukeli kurtinantį 100 pėd. girdimą trenksmą, darantį 1d6 griaustinio žalos visiems padarams šalia tavęs.
createBonfire|Laužas|Create Bonfire|0|con|A|60 pėd.|V,S|1 min|c|dskwa|XGtE|Ant žemės įžiebi 5 pėd. magišką laužą, darantį 1d8 ugnies žalos kiekvienam, kas jame stovi ar įžengia.
infestation|Kenkėjų spiečius|Infestation|0|con|A|30 pėd.|V,S,M|Akimirka|-|dskw|XGtE|Taikinį akimirksniu apspinta blusų ir erkių debesis: 1d6 nuodų žalos ir priverstinis 5 pėdų šuolis atsitiktine kryptimi.
alarm|Sargybos ženklas|Alarm|1|abj|min|30 pėd.|V,S,M|8 val|r|rwa|PHB|Nematoma magiška gija apjuosia duris ar stovyklą ir tyliu signalu mintyse arba varpeliu įspėja apie įžengusį svetimąjį.
animalFriendship|Draugystė su žvėrimi|Animal Friendship|1|enc|A|30 pėd.|V,S,M|24 val|-|bdr|PHB|Nuramini paprastą žvėrį (INT ≤ 3) — jis 24 val. tampa tau draugiškas ir tavęs nepuola, kol niekas jam nekenkia.
armorOfAgathys|Agatio šarvai|Armor of Agathys|1|abj|A|Tu pats|V,S,M|1 val|-|k|PHB|Tave apgaubia speigo šarvai: 5 laikinos gyvybės ir 5 šalčio atpildo žala kiekvienam, kas pataiko artimoje kovoje.
armsOfHadar|Hadaro rankos|Arms of Hadar|1|con|A|Tu pats (10 pėd.)|V,S|Akimirka|-|k|PHB|Iš tavo šešėlio ištrykšta tamsūs čiuptuvai: 2d6 nekrozinė žala aplinkiniams, o neišsigelbėję priešai netenka reakcijų.
bane|Pražūtis|Bane|1|enc|A|30 pėd.|V,S,M|1 min|c|bc|PHB|Iki trijų priešų apgaubia nelaimės šešėlis — jie atima 1d4 iš visų atakų ir gelbėjimosi metimų.
bless|Palaima|Bless|1|enc|A|30 pėd.|V,S,M|1 min|c|cp|PHB|Šventa šviesa palaimina iki trijų sąjungininkų, suteikdama jiems +1d4 prie visų atakų ir gelbėjimosi metimų.
burningHands|Liepsnojantys delnai|Burning Hands|1|evo|A|Tu pats (15 pėd. kūgis)|V,S|Akimirka|-|sw|PHB|Iš suglaustų delnų išsiveržia plati liepsnos vėduoklė: 3d6 ugnies žalos kūgyje ir užsidegantys degūs daiktai.
charmPerson|Apžavėti žmogų|Charm Person|1|enc|A|30 pėd.|V,S|1 val|-|bdskw|PHB|Humanoidas valandai pradeda laikyti tave artimu draugu ir tavęs nepuola (burtui pasibaigus supranta buvęs apkerėtas).
chromaticOrb|Spalvų sfera|Chromatic Orb|1|evo|A|90 pėd.|V,S,M|Akimirka|-|sw|PHB|Sviedi mirgančią 4 colių stichijos sferą (3d8 rūgšties, šalčio, ugnies, žaibo, nuodų ar griaustinio žalos).
colorSpray|Spalvų pliūpsnis|Color Spray|1|ill|A|Tu pats (15 pėd. kūgis)|V,S,M|1 raundas|-|sw|PHB|Akinantis vaivorykštės žybsnių kūgis vienam raundui apakina silpniausius padarus (iki 6d10 gyvybių sumos).
command|Įsakymas|Command|1|enc|A|60 pėd.|V|1 raundas|-|cp|PHB|Ištari vieną valingą žodį (pvz., Prieik, Gulk, Bėk, Mesk, Stok), ir neišsigelbėjęs priešas privalo jį įvykdyti kitą ėjimą.
compelledDuel|Priverstinė dvikova|Compelled Duel|1|enc|BA|30 pėd.|V|1 min|c|p|PHB|Meti riterišką iššūkį: priešas puola kitus su nepalankumu ir negali savo noru nutolti toliau nei 30 pėdų nuo tavęs.
comprehendLanguages|Kalbų supratimas|Comprehend Languages|1|div|A|Tu pats|V,S,M|1 val|r|bskw|PHB|Valandą tiesiogiai supranti bet kurią šnekamą kalbą, o palietęs pergamentą ar akmenį — perskaitai bet kokį raštą.
createOrDestroyWater|Sukurti ar sunaikinti vandenį|Create or Destroy Water|1|trs|A|30 pėd.|V,S,M|Akimirka|-|cd|PHB|Pripildai indus iki 10 galonų tyro vandens, paleidi lietų ugniai gesinti arba išgarini vandenį bei išsklaidai rūką.
cureWounds|Žaizdų gydymas|Cure Wounds|1|evo|A|Prisilietimas|V,S|Akimirka|-|bcdpra|PHB|Šiltas švytintis delnų prisilietimas sutraukia žaizdas ir atkuria 1d8 + burtų modifikatoriaus gyvybių.
detectEvilAndGood|Aptikti gėrį ir blogį|Detect Evil and Good|1|div|A|Tu pats|V,S|10 min|c|cp|PHB|10 min. jauti netoliese esančius velnius, numirėlius, laumes, dangiškuosius, stichijas, aberacijas ir pašventintas ar prakeiktas vietas.
detectMagic|Aptikti magiją|Detect Magic|1|div|A|Tu pats|V,S|10 min|cr|bcdprswa|PHB|Jauti magiją 30 pėdų spinduliu, o susitelkęs pamatai spalvotą jos aurą ir sužinai burto mokyklą.
detectPoisonAndDisease|Aptikti nuodus ir ligas|Detect Poison and Disease|1|div|A|Tu pats|V,S,M|10 min|cr|cdpr|PHB|10 min. 30 pėdų spinduliu atpažįsti paslėptus nuodus, nuodingus padarus ir ligas bei jų rūšį.
disguiseSelf|Persikūnijimas|Disguise Self|1|ill|A|Tu pats|V,S|1 val|-|bswa|PHB|Iliuzija valandai visiškai pakeičia tavo veidą, balsą lydinčią išvaizdą, ūgį (±1 pėda), drabužius, šarvus ir ginklus.
dissonantWhispers|Disonanso šnabždesiai|Dissonant Whispers|1|enc|A|60 pėd.|V|Akimirka|-|b|PHB|Priešo galvoje suskamba šiurpi nedarni melodija: 3d6 psichinės žalos, o neišsigelbėjęs jis reakcija puola bėgti nuo tavęs.
divineFavor|Dievų malonė|Divine Favor|1|evo|BA|Tu pats|V,S|1 min|c|p|PHB|Tavo ginklą apgaubia šventa šviesa, suteikdama +1d4 spinduliavimo žalos kiekvienam ginklo pataikymui.
ensnaringStrike|Sukaustantis smūgis|Ensnaring Strike|1|con|BA|Tu pats|V|1 min|c|r|PHB|Kitas ginklo pataikymas sukelia iš žemės išnyrančius erškėčių vijoklius, kurie sukausto ir bado priešą (1d6 kas ėjimą).
entangle|Vijokliai|Entangle|1|con|A|90 pėd.|V,S|1 min|c|d|PHB|20 pėd. kvadrate staiga suveši tankūs gyvi vijokliai ir šaknys, lėtinančios judėjimą ir sukaustančios priešus.
expeditiousRetreat|Skubus atsitraukimas|Expeditious Retreat|1|trs|BA|Tu pats|V,S|10 min|c|skwa|PHB|Magija pagreitina tavo žingsnius, leisdama kiekvieną ėjimą papildomu veiksmu atlikti Spurto (Dash) veiksmą.
faerieFire|Laumių ugnis|Faerie Fire|1|evo|A|60 pėd.|V|1 min|c|bda|PHB|20 pėd. kube visus daiktus ir priešus apgaubia švytinti laumių ugnis — jie negali būti nematomi, o atakos prieš juos turi pranašumą.
falseLife|Netikra gyvybė|False Life|1|nec|A|Tu pats|V,S,M|1 val|-|swa|PHB|Suteiki sau dirbtinio nekromantinio gyvybingumo, gaudamas 1d4 + 4 laikinas gyvybes valandai.
featherFall|Lengvas kritimas|Feather Fall|1|trs|R|60 pėd.|V,M|1 min|-|bswa|PHB|Reakcija sulėtini iki penkių krentančių padarų kritimą iki plunksnos greičio, kad jie nusileistų nesusižeidę.
findFamiliar|Dvasios palydovės iškvietimas|Find Familiar|1|con|hr|10 pėd.|V,S,M|Akimirka|r|w|PHB|Iškvieti ištikimą dvasią gyvūno pavidalu (varną, pelėdą, katę, žaltį…), kuri žvalgo, mato už tave ir perduoda prisilietimo burtus.
fogCloud|Rūko debesis|Fog Cloud|1|con|A|120 pėd.|V,S|1 val|c|drsw|PHB|Akimirksniu sukuri 20 pėdų spindulio tirštą nepermatomą rūko sieną, visiškai uždengiančią regėjimą.
goodberry|Gydančios uogos|Goodberry|1|trs|A|Prisilietimas|V,S,M|Akimirka|-|dr|PHB|Delne atsiranda dešimt magiškų uogų — kiekviena atkuria 1 gyvybę ir suteikia sočiai maisto visai parai.
grease|Slidus tepalas|Grease|1|con|A|60 pėd.|V,S,M|1 min|-|wa|PHB|10 pėd. plotą padengi blizgiu slidžiu tepalu — žemė tampa sunkia vietove, o neišsigelbėję padarai parkrenta.
guidingBolt|Vedamasis spindulys|Guiding Bolt|1|evo|A|120 pėd.|V,S|1 raundas|-|c|PHB|Sviedi akinantį šviesos žaibą (4d6 spinduliavimo žalos), kuris palieka taikinį mirguliuojantį ir suteikia pranašumą kitai atakai.
hailOfThorns|Erškėčių kruša|Hail of Thorns|1|con|BA|Tu pats|V|1 min|c|r|PHB|Kita tavo paleista strėlė pataikiusi sprogsta aštrių erškėčių kruša, daranti 1d10 durtinės žalos taikiniui ir visiems šalia.
healingWord|Gydantis žodis|Healing Word|1|evo|BA|60 pėd.|V|Akimirka|-|bcda|PHB|Trumpu šūksniu papildomu veiksmu pasiunti gydančią šviesą per 60 pėdų, atkuriančią 1d4 + burtų modifikatoriaus gyvybių.
hellishRebuke|Pragariškas atkirtis|Hellish Rebuke|1|evo|R|60 pėd.|V,S|Akimirka|-|k|PHB|Reakcija į tave sužeidusį priešą: parodai pirštu, ir jį akimirksniu apgaubia 2d10 pragariškų liepsnų.
heroism|Didvyriškumas|Heroism|1|enc|A|Prisilietimas|V,S|1 min|c|bpa|PHB|Įkvėpi draugui narsos: jis tampa atsparus išgąsčiui ir kiekvieno savo ėjimo pradžioje gauna laikinų gyvybių.
hex|Užkeikimas|Hex|1|enc|BA|90 pėd.|V,S,M|1 val|c|k|PHB|Prakeiki priešą: tavo pataikymai daro +1d6 nekrozinės žalos, o jis meta pasirinktos savybės patikrinimus su nepalankumu.
huntersMark|Medžiotojo žymė|Hunter's Mark|1|div|BA|90 pėd.|V|1 val|c|r|PHB|Mistiškai pažymi grobį: tavo ginklai daro jam +1d6 papildomos žalos ir gauni pranašumą sekdamas jo pėdsakus.
identify|Atpažinimas|Identify|1|div|min|Prisilietimas|V,S,M|Akimirka|r|bwa|PHB|Apžiūrėjęs daiktą ar padarą sužinai visas jo magiškas savybes, krūvius, prisiderinimą ir ant jo veikiančius burtus.
illusoryScript|Iliuzinis raštas|Illusory Script|1|ill|min|Prisilietimas|S,M|10 d.|r|bkw|PHB|Parašai užslėptą laišką: tavo nurodyti žmonės mato tikrąją žinią, o visiems kitiems tekstas atrodo kaip nekalta kita žinutė ar keverzonė.
inflictWounds|Žaizdų sukėlimas|Inflict Wounds|1|nec|A|Prisilietimas|V,S|Akimirka|-|c|PHB|Tamsi nekrozinė energija sruvena per tavo delną ir artimu prisilietimu padaro net 3d10 nekrozinės žalos.
jump|Šuolis|Jump|1|trs|A|Prisilietimas|V,S,M|1 min|-|drswa|PHB|Palieti sąjungininką ir vienai minutei patrigubini jo šuolio tolį bei aukštį.
longstrider|Ilgažingsnis|Longstrider|1|trs|A|Prisilietimas|V,S,M|1 val|-|bdrwa|PHB|Palietus taikinio žingsniai tampa lengvi ir greiti — jo greitis valandai padidėja +10 pėdų.
mageArmor|Mago šarvai|Mage Armor|1|abj|A|Prisilietimas|V,S,M|8 val|-|sw|PHB|Bešarvį taikinį 8 val. apgaubia nematomas magiškas jėgos sluoksnis, padidinantis jo ŠK iki 13 + VIK.
magicMissile|Magiškos strėlės|Magic Missile|1|evo|A|120 pėd.|V,S|Akimirka|-|sw|PHB|Paleidi tris švytinčias magiškos jėgos strėles (po 1d4 + 1 žalos), kurios be metimo visada pataiko į pasirinktus taikinius.
protectionFromEvilAndGood|Apsauga nuo blogio ir gėrio|Protection from Evil and Good|1|abj|A|Prisilietimas|V,S,M|10 min|c|cpkw|PHB|Apsauginis šydas saugo taikinį nuo velnių, numirėlių, laumių, dangiškųjų, stichijų ir aberacijų atakų, apžavų bei baimės.
purifyFoodAndDrink|Maisto apvalymas|Purify Food and Drink|1|trs|A|10 pėd.|V,S|Akimirka|r|cdpa|PHB|5 pėd. spinduliu akimirksniu išvalo visus nuodus ir ligas iš nemagiško maisto bei gėrimų.
rayOfSickness|Ligos spindulys|Ray of Sickness|1|nec|A|60 pėd.|V,S|Akimirka|-|sw|PHB|Paleidi žalsvą liguistą spindulį (2d8 nuodų žalos), kuris neišsigelbėjusį priešą trumpam apnuodija.
sanctuary|Šventovė|Sanctuary|1|abj|BA|30 pėd.|V,S,M|1 min|-|ca|PHB|Taikinį apgaubia šventa apsauga: kiekvienas puolėjas turi įveikti IŠM gelbėjimąsi, kitaip negali jo pulti (baigiasi, jei taikinys puola).
searingSmite|Svilinantis smūgis|Searing Smite|1|evo|BA|Tu pats|V|1 min|c|p|PHB|Kitas ginklo pataikymas įžiebia baltą liepsną: +1d6 ugnies žalos ir taikinys dega toliau, kol užgesina ugnį.
shield|Skydas|Shield|1|abj|R|Tu pats|V,S|1 raundas|-|swa|PHB|Reakcija prieš pat smūgį iškeli nematomą jėgos barjerą: +5 ŠK iki kito ėjimo ir visiškas imunitetas Magiškoms strėlėms.
shieldOfFaith|Tikėjimo skydas|Shield of Faith|1|abj|BA|60 pėd.|V,S,M|10 min|c|cp|PHB|Aplink pasirinktą sąjungininką 10 min. mirga švytintis apsauginis skydas, pridedantis +2 ŠK.
silentImage|Tylus vaizdas|Silent Image|1|ill|A|60 pėd.|V,S,M|10 min|c|bsw|PHB|Sukuri iki 15 pėd. dydžio regimąją iliuziją be garso — sieną, vežimą, būtybę ar rūką — ir gali ją sklandžiai judinti.
sleep|Miegas|Sleep|1|enc|A|90 pėd.|V,S,M|1 min|-|bsw|PHB|Magiškas snaudulys be gelbėjimosi metimo 20 pėd. spindulyje užmigdo silpniausius padarus (iki 5d8 gyvybių sumos).
speakWithAnimals|Kalba su žvėrimis|Speak with Animals|1|div|A|Tu pats|V,S|10 min|r|bdr|PHB|10 min. supranti žvėrių kalbą ir gali su jais kalbėtis — klausinėti apie aplinką, sekti pėdsakus ar prašyti smulkios paslaugos.
tashasHideousLaughter|Nevaldomas juokas|Tasha's Hideous Laughter|1|enc|A|30 pėd.|V,S,M|1 min|c|bw|PHB|Taikinį ištinka isteriško juoko priepuolis — jis parkrenta ant žemės, tampa bejėgis ir negali veikti, kol atsipeikėja.
tensersFloatingDisk|Sklandantis diskas|Tenser's Floating Disk|1|con|A|30 pėd.|V,S,M|1 val|r|w|PHB|Ore už tavęs pakimba 3 pėd. švytintis jėgos diskas, gabenantis iki 500 svarų krovinio ar sužeistą bendražygį.
thunderousSmite|Griaustinio smūgis|Thunderous Smite|1|evo|BA|Tu pats|V|1 min|c|p|PHB|Ginklas nuaidi 300 pėd. girdimu griausmu: +2d6 griaustinio žalos, o neišsigelbėjęs priešas nubloškiamas 10 pėdų ir parkrenta.
thunderwave|Griaustinio banga|Thunderwave|1|evo|A|Tu pats (15 pėd. kubas)|V,S|Akimirka|-|bdswa|PHB|Nuo tavęs nuvilnija griaustinio smūgio banga: 2d8 griaustinio žalos ir 10 pėdų nustūmimas visiems priekyje.
unseenServant|Nematomas tarnas|Unseen Servant|1|con|A|60 pėd.|V,S,M|1 val|r|bkw|PHB|Nematoma paklusni jėga valandą atlieka paprastus darbus: neša žibintą, atidaro duris, tvarko stovyklą ar paduoda daiktus.
witchBolt|Raganos žaibas|Witch Bolt|1|evo|A|30 pėd.|V,S,M|1 min|c|skw|PHB|Tarp tavęs ir priešo įsitempia mėlyna žaibo grandis: 1d12 žaibo žalos pataikius ir dar po 1d12 kas ėjimą veiksmu.
wrathfulSmite|Rūstybės smūgis|Wrathful Smite|1|evo|BA|Tu pats|V|1 min|c|p|PHB|Ginklo smūgį lydi šiurpi psichinė jėga: +1d6 psichinės žalos ir taikinį apima gilus išgąstis tavęs.
absorbElements|Stichijų sugėrimas|Absorb Elements|1|abj|R|Tu pats|S|1 raundas|-|drswa|XGtE|Reakcija sugeri dalį gautos rūgšties, šalčio, ugnies, žaibo ar griaustinio žalos ir pridedi +1d6 jos jėgos kitam savo smūgiui.
catapult|Katapulta|Catapult|1|trs|A|60 pėd.|S|Akimirka|-|swa|XGtE|Telekinetiškai iššauni iki 5 svarų daiktą 90 pėdų tiesia linija — pirmam kelyje pasitaikiusiam padarui jis padaro 3d8 smūginės žalos.
iceKnife|Ledo peilis|Ice Knife|1|con|A|60 pėd.|S,M|Akimirka|-|dsw|XGtE|Sviedi aštrią ledo šukę (1d10 durtinės žalos), kuri akimirksniu sprogsta šalčio kristalais, darydama 2d6 šalčio žalos aplinkiniams.
chaosBolt|Chaoso strėlė|Chaos Bolt|1|evo|A|120 pėd.|V,S|Akimirka|-|s|XGtE|Paleidi nenuspėjamą 2d8 + 1d6 atsitiktinės stichijos energijos kamuolį, kuris išmetus du vienodus d8 šoka į kitą priešą.
aid|Pagalba|Aid|2|abj|A|30 pėd.|V,S,M|8 val|-|cpa|PHB|Palaimini iki trijų sąjungininkų, 8 valandoms padidindamas jų maksimalias ir dabartines gyvybes +5 taškais.
alterSelf|Kūno permaina|Alter Self|2|trs|A|Tu pats|V,S|1 val|c|sw|PHB|Fiziškai pertvarkai savo kūną: išsiaugini žiaunas ir plaukmenis, tikroviškai pakeiti išvaizdą arba aštrius +1 magiškus nagus.
animalMessenger|Žvėris pasiuntinys|Animal Messenger|2|enc|A|30 pėd.|V,S,M|24 val|r|bdr|PHB|Mažas paukštis ar žvėrelis įsimena iki 25 tavo žodžių ir nuskrenda perduoti žinios nurodytoje vietoje (iki 50 mylių).
arcaneLock|Mistinė spyna|Arcane Lock|2|abj|A|Prisilietimas|V,S,M|Kol išsklaidoma|-|wa|PHB|Magiškai užantspauduoji duris, vartus ar skrynią — tave ir pasirinktus draugus praleidžia, o laužti tampa +10 sunkiau.
augury|Ženklų būrimas|Augury|2|div|min|Tu pats|V,S,M|Akimirka|r|c|PHB|Išmeti runas ar kauliukus ir gauni dievų ženklą apie artimiausių 30 min. sprendimą: Gerai, Blogai, Abu arba Nieko.
barkskin|Žievės oda|Barkskin|2|trs|A|Prisilietimas|V,S,M|1 val|c|dr|PHB|Paliesto sąjungininko oda sukietėja kaip ąžuolo žievė, užtikrindama, kad jo ŠK nenukris žemiau 16.
blindnessDeafness|Aklumas / kurtumas|Blindness/Deafness|2|nec|A|30 pėd.|V|1 min|-|bcsw|PHB|Uždedi prakeiksmą, akimirksniu apakinantį arba apkurtinantį priešą iki minutės (be susikaupimo!).
blur|Neryškus pavidalas|Blur|2|ill|A|Tu pats|V|1 min|c|swa|PHB|Tavo kūno kontūrai ima virpėti ir lietis ore, todėl visos regimu būdu nukreiptos atakos prieš tave turi nepalankumą.
brandingSmite|Žymintis smūgis|Branding Smite|2|evo|BA|Tu pats|V|1 min|c|pa|PHB|Ginklo smūgis sudega šviesa (+2d6 spinduliavimo žalos) ir pažymi priešą švytėjimu, neleidžiančiu jam tapti nematomam.
calmEmotions|Emocijų nuraminimas|Calm Emotions|2|enc|A|60 pėd.|V,S|1 min|c|bc|PHB|20 pėd. spinduliu nuslopini humanoidų baimę bei apžavus arba nuramini priešiškus žmones, kad jie nebepultų.
cloudOfDaggers|Durklų debesis|Cloud of Daggers|2|con|A|60 pėd.|V,S,M|1 min|c|bskw|PHB|5 pėd. kube įsuka spiečių švytinčių besisukančių durklų, automatiškai darančių 4d4 kertamosios žalos kiekvienam viduje.
crownOfMadness|Beprotybės karūna|Crown of Madness|2|enc|A|120 pėd.|V,S|1 min|c|bskw|PHB|Virš humanoido galvos sužiba spygliuota karūna, verčianti jį savo ėjime kirsti šalia esančiam tavo pasirinktam taikiniui.
darkness|Tamsa|Darkness|2|evo|A|60 pėd.|V,M|10 min|c|skw|PHB|15 pėd. spinduliu pasklinda neįžvelgiama magiška tamsa, kurios nepramuša nei deglai, nei paprasta tamsoregė.
darkvision|Tamsoregė|Darkvision|2|trs|A|Prisilietimas|V,S,M|8 val|-|drswa|PHB|Suteiki paliestam sąjungininkui 60 pėdų tamsoregę 8 valandoms — tamsa jo akims tampa aiški kaip prieblanda.
detectThoughts|Minčių skaitymas|Detect Thoughts|2|div|A|Tu pats|V,S,M|1 min|c|bsw|PHB|Klausaisi netoliese esančių padarų paviršinių minčių, jauti mąstančius už sienų ir gali bandyti skverbtis giliau į paslaptis.
enhanceAbility|Savybės sustiprinimas|Enhance Ability|2|trs|A|Prisilietimas|V,S,M|1 val|c|bcdsa|PHB|Valandai pažadini žvėries dvasią (lokio, katės, erelio, lapės, jaučio ar pelėdos): pranašumas pasirinktos savybės patikrinimams ir papildomas priedas.
enlargeReduce|Padidinti / sumažinti|Enlarge/Reduce|2|trs|A|30 pėd.|V,S,M|1 min|c|swa|PHB|Padvigubini padaro ar daikto dydį (pranašumas JĖG, +1d4 žalos) arba perpus sumažini (nepalankumas JĖG, −1d4 žalos).
enthrall|Užburti klausytojus|Enthrall|2|enc|A|60 pėd.|V,S|1 min|-|bk|PHB|Įtaigia kalba ar giesme prikaustai klausytojų dėmesį prie savęs, kad jie su nepalankumu pastebėtų kitus tavo draugus.
findSteed|Žirgo iškvietimas|Find Steed|2|con|min|30 pėd.|V,S|Akimirka|-|p|PHB|Iškvieti ištikimą protingą dvasinį žirgą (ar elnią, vilką), su kuriuo bendrauji telepatiškai ir dalijiesi savęs stiprinimo burtais.
findTraps|Rasti spąstus|Find Traps|2|div|A|120 pėd.|V,S|Akimirka|-|cdr|PHB|Akimirksniu pajunti, ar tavo matymo lauke slypi kokių nors spąstų ir kokio jie pobūdžio (bet ne tikslią vietą).
flameBlade|Liepsnos ašmenys|Flame Blade|2|evo|BA|Tu pats|V,S,M|10 min|c|d|PHB|Laisvoje rankoje įžiebi lenktą ugnies kalaviją, apšviečiantį aplinką ir kertantį 3d6 ugnies žalos burto ataka.
flamingSphere|Liepsnojanti sfera|Flaming Sphere|2|con|A|60 pėd.|V,S,M|1 min|c|dwa|PHB|Sukuri 5 pėd. ugnies rutulį, kurį papildomu veiksmu ridini per mūšio lauką ir degini priešus po 2d6 ugnies žalos.
gentleRepose|Kūno išsaugojimas|Gentle Repose|2|nec|A|Prisilietimas|V,S,M|10 d.|r|cw|PHB|10 dienų sustabdai lavono irimą, apsaugai jį nuo pavirtimo numirėliu ir pratęsi laiką prikėlimo burtams.
gustOfWind|Vėjo gūsis|Gust of Wind|2|evo|A|Tu pats (60 pėd. linija)|V,S,M|1 min|c|dsw|PHB|Iš tavęs pučia galingas 60 pėd. vėjo srautas, atstumiantis priešus 15 pėdų, išsklaidantis rūką ir gesinantis liepsnas.
heatMetal|Įkaitinti metalą|Heat Metal|2|trs|BA|60 pėd.|V,S,M|1 min|c|bda|PHB|Įkaitini metalinius šarvus ar ginklą iki raudonumo: 2d8 ugnies žala kas ėjimą, o priešas turi išmesti daiktą arba kovoti su nepalankumu.
holdPerson|Sustingdyti žmogų|Hold Person|2|enc|A|60 pėd.|V,S,M|1 min|c|bcdskw|PHB|Paralyžiuoji humanoidą vietoje (IŠM gelbėjimasis) — jis negali judėti, o visi artimi smūgiai jam tampa kritiniais.
invisibility|Nematomumas|Invisibility|2|ill|A|Prisilietimas|V,S,M|1 val|c|bskwa|PHB|Paliestas padaras kartu su visa savo įranga valandai visiškai išnyksta iš akių, kol pats puola arba buria.
knock|Atrakinimas|Knock|2|trs|A|60 pėd.|V|Akimirka|-|bsw|PHB|Garsiu 300 pėd. girdimu trenksmu akimirksniu atrakina užrakintas duris, skrynią, antrankius ar prislopina Mistinę spyną.
lesserRestoration|Mažasis atkūrimas|Lesser Restoration|2|abj|A|Prisilietimas|V,S|Akimirka|-|bcdpra|PHB|Švytinčiu prisilietimu išgydai vieną ligą arba panaikini apakimą, apkurtimą, paralyžių ar apnuodijimą.
levitate|Levitacija|Levitate|2|trs|A|60 pėd.|V,S,M|10 min|c|swa|PHB|Pakeli padarą arba iki 500 svarų daiktą iki 20 pėdų į orą ir kas ėjimą gali jį sklandžiai kelti ar leisti.
locateAnimalsOrPlants|Rasti žvėris ar augalus|Locate Animals or Plants|2|div|A|Tu pats|V,S,M|Akimirka|r|bdr|PHB|5 mylių spinduliu sužinai kryptį ir atstumą iki artimiausio nurodytos rūšies žvėries arba reto augalo.
locateObject|Rasti daiktą|Locate Object|2|div|A|Tu pats|V,S,M|10 min|c|bcdprw|PHB|1 000 pėdų spinduliu jauti tikslią pažįstamo daikto arba artimiausio nurodytos rūšies objekto kryptį (blokuoja švinas).
magicMouth|Kalbantis ženklas|Magic Mouth|2|ill|min|30 pėd.|V,S,M|Kol išsklaidoma|r|bwa|PHB|Užkeri daiktą, kad įvykus nurodytai sąlygai ant jo pasirodytų iliuzinė burna ir tavo balsu ištartų iki 25 žodžių žinią.
magicWeapon|Magiškas ginklas|Magic Weapon|2|trs|BA|Prisilietimas|V,S|1 val|c|pwa|PHB|Įprastas ginklas valandai nušvinta runomis, tampa magiškas ir gauna +1 atakos bei žalos metimams.
melfsAcidArrow|Rūgšties strėlė|Melf's Acid Arrow|2|evo|A|90 pėd.|V,S,M|Akimirka|-|wa|PHB|Žalia šnypščianti rūgšties strėlė pataikiusi daro 4d4 žalos iškart ir dar 2d4 kito taikinio ėjimo pabaigoje.
mirrorImage|Veidrodiniai atvaizdai|Mirror Image|2|ill|A|Tu pats|V,S|1 min|-|skw|PHB|Šalia tavęs atsiranda trys identiški iliuziniai tavo antrininkai, klaidinantys priešus ir sugeriantys tau skirtus smūgius.
mistyStep|Rūko žingsnis|Misty Step|2|con|BA|Tu pats|V|Akimirka|-|skw|PHB|Papildomu veiksmu akimirksniu ištirpsti sidabriniame rūke ir pasirodai bet kurioje matomoje vietoje iki 30 pėdų.
moonbeam|Mėnesienos spindulys|Moonbeam|2|evo|A|120 pėd.|V,S,M|1 min|c|d|PHB|Nusileidžia blyškus 40 pėd. mėnesienos stulpas (2d10 spinduliavimo žalos), kurį gali perkelti, o pavidalų keitėjus jis grąžina į tikrą pavidalą.
passWithoutTrace|Be pėdsakų|Pass without Trace|2|abj|A|Tu pats|V,S,M|1 val|c|dr|PHB|Šešėlių ir tylos šydas 30 pėd. spinduliu suteikia visai grupei +10 Sėlinimui ir neleidžia palikti pėdsakų.
phantasmalForce|Fantazmas|Phantasmal Force|2|ill|A|60 pėd.|V,S,M|1 min|c|bskw|PHB|Taikinio prote sukuri visiškai tikrovišką iki 10 pėd. iliuziją (ugnį, spąstus, pabaisą), kuri jam atrodo tikra ir gali daryti 1d6 psichinės žalos.
prayerOfHealing|Gydymo malda|Prayer of Healing|2|evo|min|30 pėd.|V|Akimirka|-|c|PHB|Per 10 min. ramią maldą iki šešių sąjungininkų šiltoje šviesoje atgauna po 2d8 + burtų modifikatoriaus gyvybių.
protectionFromPoison|Apsauga nuo nuodų|Protection from Poison|2|abj|A|Prisilietimas|V,S|1 val|-|cdpra|PHB|Neutralizuoja vieną taikinio organizme esantį nuodą ir valandai suteikia pranašumą prieš apnuodijimą bei atsparumą nuodų žalai.
rayOfEnfeeblement|Silpninantis spindulys|Ray of Enfeeblement|2|nec|A|60 pėd.|V,S|1 min|c|kw|PHB|Juodas silpnumo spindulys ištraukia priešo jėgas — jo JĖG ginklų smūgiai daro tik pusę įprastos žalos.
ropeTrick|Virvės slėptuvė|Rope Trick|2|trs|A|Prisilietimas|V,S,M|1 val|-|wa|PHB|Virvė pati iškyla į orą, o jos viršuje atsiveria nematoma erdvės slėptuvė, kurioje saugiai telpa iki aštuonių keliautojų.
scorchingRay|Svilinantys spinduliai|Scorching Ray|2|evo|A|120 pėd.|V,S|Akimirka|-|sw|PHB|Paleidi tris liepsnojančius ugnies spindulius (kiekvienas — atskira 2d6 ugnies ataka) į vieną arba kelis priešus.
seeInvisibility|Matyti nematomą|See Invisibility|2|div|A|Tu pats|V,S,M|1 val|-|bswa|PHB|Valandai tavo žvilgsnis praskverbia uždangą — aiškiai matai nematomus padarus, daiktus ir eterinės plotmės šešėlius.
shatter|Suskaldymas|Shatter|2|evo|A|60 pėd.|V,S,M|Akimirka|-|bskw|PHB|Skvarbus garsinis sprogimas 10 pėd. spinduliu daro 3d8 griaustinio žalos, o akmeniniai ir metaliniai padarai gelbėjasi su nepalankumu.
silence|Tyla|Silence|2|ill|A|120 pėd.|V,S|10 min|cr|bcr|PHB|20 pėd. spindulio sferoje dingsta bet koks garsas: niekas negirdi triukšmo, o burtai su žodiniais komponentais tampa neįmanomi.
spiderClimb|Voro žingsnis|Spider Climb|2|trs|A|Prisilietimas|V,S,M|1 val|c|skwa|PHB|Paliestas sąjungininkas valandą gali laisvomis rankomis vaikščioti stačiomis sienomis ir aukštyn kojomis lubomis.
spikeGrowth|Dygliai|Spike Growth|2|trs|A|150 pėd.|V,S,M|10 min|c|dr|PHB|20 pėd. spinduliu žemė pasidengia užmaskuotais aštriais dygliais: sunki vietovė ir 2d4 durtinės žalos už kiekvienas 5 judėjimo pėdas.
spiritualWeapon|Dvasinis ginklas|Spiritual Weapon|2|evo|BA|60 pėd.|V,S|1 min|-|c|PHB|Ore iškyla švytintis spektrinis tavo dievo ginklas, kuris be susikaupimo papildomu veiksmu skrenda ir kerta 1d8 + mod. jėgos žalos.
suggestion|Įteigimas|Suggestion|2|enc|A|30 pėd.|V,M|8 val|c|bskw|PHB|Įtaigiu sakiniu įdiegi taikiniui pagrįstai skambantį pasiūlymą, kurį neišsigelbėjęs jis nuoširdžiai vykdo iki 8 valandų.
wardingBond|Sergėjimo ryšys|Warding Bond|2|abj|A|Prisilietimas|V,S,M|1 val|-|ca|PHB|Platininiais žiedais susieji save su draugu: jis gauna +1 ŠK, +1 gelbėjimuisi ir atsparumą visai žalai, o tu prisiimi likusią pusę žalos.
web|Voratinklis|Web|2|con|A|60 pėd.|V,S,M|1 val|c|swa|PHB|20 pėd. kubą užpildo storos lipnios voratinklio gijos, sukaustančios priešus ir lengvai užsiliepsnojančios nuo ugnies.
zoneOfTruth|Tiesos zona|Zone of Truth|2|enc|A|60 pėd.|V,S|10 min|-|bcp|PHB|15 pėd. spindulio švytinčiame rate neišsigelbėję padarai negali tyčia pasakyti melo, o tu žinai, kas atsispyrė kerams.
dragonsBreath|Slibino kvapas|Dragon's Breath|2|trs|BA|Prisilietimas|V,S,M|1 min|c|sw|XGtE|Suteiki paliestam sąjungininkui galią kas ėjimą iškvėpti 15 pėd. pasirinktos stichijos kūgį (3d6 žalos).
mindSpike|Minčių dūris|Mind Spike|2|div|A|60 pėd.|S|1 val|c|skw|XGtE|Į priešo protą sminga aštrus psichinis dūris (3d8 žalos), o tu valandą visada žinai tikslią jo buvimo vietą.
animateDead|Prikelti mirusius|Animate Dead|3|nec|min|10 pėd.|V,S,M|Akimirka|-|cw|PHB|Tamsi magija pakelia kaulus ar lavoną kaip paklusnų skeletą ar zombį, tarnaujantį tau 24 valandas.
auraOfVitality|Gyvybingumo aura|Aura of Vitality|3|evo|A|Tu pats (30 pėd.)|V|1 min|c|pa|PHB|Aplink tave sklinda šilta gyvybės šviesa, leidžianti kas ėjimą papildomu veiksmu atkurti 2d6 gyvybių pasirinktam draugui.
beaconOfHope|Vilties švyturys|Beacon of Hope|3|abj|A|30 pėd.|V,S|1 min|c|c|PHB|Pasirinktus sąjungininkus apšviečia vilties spindulys: pranašumas IŠM ir mirties metimams, o bet koks gydymas jiems visada maksimalus.
bestowCurse|Prakeikti|Bestow Curse|3|nec|A|Prisilietimas|V,S|1 min|c|bcw|PHB|Prisilietimu uždedi pasirinktą prakeiksmą: susilpnini savybę, atakas, atimi veiksmus arba padidini savo daromą žalą +1d8.
blindingSmite|Apakinantis smūgis|Blinding Smite|3|evo|BA|Tu pats|V|1 min|c|p|PHB|Kitas ginklo smūgis sprogsta akinančia šviesa: +3d8 spinduliavimo žalos, o neišsigelbėjęs priešas apanka.
blink|Šuolis tarp plotmių|Blink|3|trs|A|Tu pats|V,S|1 min|-|swa|PHB|Kiekvieno ėjimo pabaigoje meti d20: išmetus 11+ dingsti į eterinę plotmę ir grįžti kitą ėjimą pasirinktoje vietoje šalia.
callLightning|Žaibo šaukimas|Call Lightning|3|con|A|120 pėd.|V,S|10 min|c|d|PHB|Virš mūšio lauko sutelkia juodą audros debesį ir kas ėjimą veiksmu trenkia 3d10 Perkūno žaibu (tikroje audroje — 4d10).
clairvoyance|Toliregystė|Clairvoyance|3|div|min|1 mylia|V,S,M|10 min|c|bcsw|PHB|Iki mylios atstumu žinomoje vietoje sukuri nematomą jutiklį, per kurį 10 min. matai arba klausaisi ten vykstančių įvykių.
conjureAnimals|Iškviesti žvėris|Conjure Animals|3|con|A|60 pėd.|V,S|1 val|c|dr|PHB|Iškvieti būrį laumių dvasių žvėrių pavidalu (pvz., aštuonis vilkus arba du lokius), kurie kovoja ir žvalgo tavo komandomis.
conjureBarrage|Ginklų kruša|Conjure Barrage|3|con|A|Tu pats (60 pėd. kūgis)|V,S,M|Akimirka|-|ra|PHB|Paleistas ginklas ar strėlė ore pasidaugina šimtais kopijų ir nušluoja 60 pėd. kūgį (3d8 ginklo tipo žalos).
counterspell|Kontraburtas|Counterspell|3|abj|R|60 pėd.|S|Akimirka|-|skw|PHB|Reakcija išardai priešo burtą dar jam nesuveikus (3 lygio ir žemesnius automatiškai, aukštesnius — po burtų savybės patikrinimo).
createFoodAndWater|Sukurti maisto ir vandens|Create Food and Water|3|con|A|30 pėd.|V,S|Akimirka|-|cpa|PHB|Akimirksniu sukuri 45 svarus paprasto sotaus maisto ir 30 galonų švaraus vandens — pakanka 15 žmonių visai parai.
crusadersMantle|Šventoji skraistė|Crusader's Mantle|3|evo|A|Tu pats|V|1 min|c|p|PHB|30 pėd. spinduliu aplink tave švyti kovos aura — kiekvienas draugiškų padarų ginklo smūgis daro +1d4 spinduliavimo žalos.
daylight|Dienos šviesa|Daylight|3|evo|A|60 pėd.|V,S|1 val|-|cdprs|PHB|Paliestas taškas ar daiktas 60 pėd. spinduliu nušvinta ryškia dienos šviesa ir išsklaido iki 3 lygio magišką tamsą.
dispelMagic|Išsklaidyti magiją|Dispel Magic|3|abj|A|120 pėd.|V,S|Akimirka|-|bcdpskwa|PHB|Išardai magiškus kerus taikinyje ar daikte — 3 lygio ir žemesni burtai baigiasi iškart, aukštesni po patikrinimo.
elementalWeapon|Stichijos ginklas|Elemental Weapon|3|trs|A|Prisilietimas|V,S|1 val|c|pa|PHB|Nemagiškas ginklas apsitraukia liepsna, šalčiu, žaibu, rūgštimi ar griausmu: tampa magiškas +1 ir daro +1d4 stichijos žalos.
fear|Baimė|Fear|3|ill|A|Tu pats (30 pėd. kūgis)|V,S,M|1 min|c|bskw|PHB|30 pėd. kūgyje sukeli siaubingą regėjimą — išsigandę priešai išmeta laikomus ginklus ir privalo bėgti kuo toliau nuo tavęs.
feignDeath|Apsimesti mirusiu|Feign Death|3|nec|A|Prisilietimas|V,S,M|1 val|r|bcdw|PHB|Valandai panardini sutinkantį draugą į mirties apgaulę: jis atrodo visiškai miręs, atsparus beveik visai žalai, nuodams ir ligoms.
fireball|Ugnies kamuolys|Fireball|3|evo|A|150 pėd.|V,S,M|Akimirka|-|sw|PHB|Švytintis ugnies taškas nuskrieja ir sprogsta griaudinčiu 20 pėd. liepsnų kamuoliu (8d6 ugnies žalos), apeinančiu kampus.
fly|Skrydis|Fly|3|trs|A|Prisilietimas|V,S,M|10 min|c|skwa|PHB|Paliestas sąjungininkas 10 minučių pakyla į orą ir gauna 60 pėdų skrydžio greitį.
gaseousForm|Rūko pavidalas|Gaseous Form|3|trs|A|Prisilietimas|V,S,M|1 val|c|skwa|PHB|Taikinys valandai virsta pilku rūko debesėliu: skrenda 10 pėd., prateka pro plyšius ir turi atsparumą nemagiškai žalai.
glyphOfWarding|Sergėjimo ženklas|Glyph of Warding|3|abj|hr|Prisilietimas|V,S,M|Kol išsklaidoma|-|bcwa|PHB|Ant paviršiaus ar daikto įrašai beveik nematomą spąstų runą, kuri suveikusi sprogsta 5d8 stichija arba paleidžia įrašytą burtą.
haste|Pagreitinimas|Haste|3|trs|A|30 pėd.|V,S,M|1 min|c|swa|PHB|Sąjungininkas juda žaibo greičiu: dvigubas greitis, +2 ŠK, pranašumas VIK gelbėjimuisi ir vienas papildomas ribotas veiksmas kas ėjimą.
hungerOfHadar|Hadaro alkis|Hunger of Hadar|3|con|A|150 pėd.|V,S,M|1 min|c|k|PHB|Atsiveria 20 pėd. juodos tuštumos sfera, pilna šnaresio, aklumo, stingdančio 2d6 šalčio ir 2d6 rūgšties žalos.
hypnoticPattern|Hipnotizuojantis raštas|Hypnotic Pattern|3|ill|A|120 pėd.|S,M|1 min|c|bskw|PHB|Ore 30 pėd. kube sužimba besisukantis spalvų raštas, apžavintis ir bejėgiais sustingdantis visus neišsigelbėjusius priešus.
leomundsTinyHut|Mažoji trobelė|Leomund's Tiny Hut|3|evo|min|Tu pats (10 pėd.)|V,S,M|8 val|r|bw|PHB|10 pėd. spindulio nepramušamas jėgos kupolas 8 val. saugo iki devynių keliautojų nuo lietaus, šalčio, strėlių, burtų ir priešų.
lightningBolt|Žaibo strėlė|Lightning Bolt|3|evo|A|Tu pats (100 pėd. linija)|V,S,M|Akimirka|-|sw|PHB|Iš tavęs trenkia akinanti 100 pėd. ilgio ir 5 pėd. pločio Perkūno žaibo linija, daranti 8d6 žaibo žalos visiems kelyje.
magicCircle|Magiškas ratas|Magic Circle|3|abj|min|10 pėd.|V,S,M|1 val|-|cpkw|PHB|Sidabru išbrėžtas 10 pėd. cilindras valandą neleidžia įeiti (arba išeiti) velniams, laumėms, numirėliams, stichijoms ar dangiškiesiems.
majorImage|Didžioji iliuzija|Major Image|3|ill|A|120 pėd.|V,S,M|10 min|c|bskw|PHB|Sukuri visiškai tikrovišką iki 20 pėd. judančią iliuziją su garsais, kvapais ir šiluma — gyvą sceną, pabaisą ar pastatą.
massHealingWord|Masinis gydantis žodis|Mass Healing Word|3|evo|BA|60 pėd.|V|Akimirka|-|ca|PHB|Galingu gydančiu šūksniu papildomu veiksmu atgaivini iki šešių matomų draugų po 1d4 + burtų modifikatoriaus gyvybių.
meldIntoStone|Susilieti su akmeniu|Meld into Stone|3|trs|A|Prisilietimas|V,S|8 val|r|cd|PHB|Įžengi tiesiai į uolą ar storą akmens sieną ir gali joje nematomas slėptis iki 8 valandų.
nondetection|Neaptinkamumas|Nondetection|3|abj|A|Prisilietimas|V,S,M|8 val|-|brw|PHB|8 valandoms paslepi taikinį ar daiktą nuo bet kokios būrimo magijos, aiškiaregystės ir magiškų sekimo jutiklių.
phantomSteed|Vaiduoklis žirgas|Phantom Steed|3|ill|min|30 pėd.|V,S|1 val|r|w|PHB|Iš rūko išnyra pusiau tikras tamsus žirgas su pabalnotu balnu ir 100 pėd. greičiu, per valandą nunešantis iki 13 mylių.
plantGrowth|Augalų vešėjimas|Plant Growth|3|trs|A|150 pėd.|V,S|Akimirka|-|bdr|PHB|Veiksmu 100 pėd. spinduliu suvešini neįžengiamus krūmus (4× lėtesnis ėjimas) arba 8 val. ritualu padvigubini apylinkių derlių metams.
protectionFromEnergy|Apsauga nuo stichijos|Protection from Energy|3|abj|A|Prisilietimas|V,S|1 val|c|cdrswa|PHB|Paliestas sąjungininkas valandai įgyja atsparumą pasirinktai stichijai: ugniai, šalčiui, žaibui, rūgščiai ar griaustiniui.
removeCurse|Nuimti prakeiksmą|Remove Curse|3|abj|A|Prisilietimas|V,S|Akimirka|-|cpkw|PHB|Vienu šviesos prisilietimu nutrauki visus prakeiksmus, slegiančius padarą arba prakeiktą magišką daiktą.
revivify|Atgaivinimas|Revivify|3|nec|A|Prisilietimas|V,S,M|Akimirka|-|cpa|PHB|Sudegindamas deimantą sugrąžini į gyvenimą su 1 gyvybe padarą, žuvusį ne seniau kaip prieš minutę.
sending|Žinios siuntimas|Sending|3|evo|A|Neribota|V,S,M|1 raundas|-|bcw|PHB|Per bet kokį atstumą (net tarp plotmių) siunti pažįstamam asmeniui iki 25 žodžių žinią mintyse ir iškart gauni atsakymą.
sleetStorm|Šlapdriba|Sleet Storm|3|con|A|150 pėd.|V,S,M|1 min|c|dsw|PHB|40 pėd. spinduliu užklumpa ledinė pūga: viskas tampa nematoma, žemė apledėja, priešai griūva ir praranda burtų susikaupimą.
slow|Sulėtinimas|Slow|3|trs|A|120 pėd.|V,S,M|1 min|c|sw|PHB|Iki šešių pasirinktų priešų sustingsta laike: greitis perpus, −2 ŠK, tik viena ataka, jokių reakcijų ir uždelsti burtai.
speakWithDead|Kalba su mirusiais|Speak with Dead|3|nec|A|10 pėd.|V,S,M|10 min|-|bc|PHB|Trumpam pažadini lavono likutį, kad jis atsakytų į penkis tavo klausimus tuo, ką žinojo būdamas gyvas.
speakWithPlants|Kalba su augalais|Speak with Plants|3|trs|A|Tu pats (30 pėd.)|V,S|10 min|-|bdr|PHB|Medžiai, žolės ir krūmai 30 pėd. spinduliu prabyla — pasakoja apie praėjusius keliautojus, prasiskiria arba sulaiko priešus.
spiritGuardians|Dvasios sargai|Spirit Guardians|3|con|A|Tu pats (15 pėd.)|V,S,M|10 min|c|c|PHB|15 pėd. spinduliu aplink tave sukasi švytinčios protėvių ar dievo dvasios, lėtinančios priešus perpus ir darančios 3d8 žalos.
stinkingCloud|Dvokiantis debesis|Stinking Cloud|3|con|A|90 pėd.|V,S,M|1 min|c|bsw|PHB|20 pėd. spindulio geltonas dvokiantis rūkas uždengia matymą ir priverčia neišsigelbėjusius padarus tą ėjimą prarasti veiksmą.
tongues|Kalbos|Tongues|3|div|A|Prisilietimas|V,M|1 val|-|bcskw|PHB|Valandai paliestas padaras supranta visas šnekamas kalbas, o jo paties žodžius kiekvienas girdi gimtąja kalba.
vampiricTouch|Vampyro prisilietimas|Vampiric Touch|3|nec|A|Tu pats|V,S|1 min|c|kw|PHB|Tavo ranką apgaubia šešėlis: artimu prisilietimu darai 3d6 nekrozinės žalos ir atgauni pusę tiek gyvybių.
waterBreathing|Kvėpavimas po vandeniu|Water Breathing|3|trs|A|30 pėd.|V,S,M|24 val|r|drswa|PHB|Iki dešimties pasirinktų padarų 24 valandas gali laisvai kvėpuoti po vandeniu, neprarasdami gebėjimo kvėpuoti oru.
waterWalk|Ėjimas vandeniu|Water Walk|3|trs|A|30 pėd.|V,S,M|1 val|r|cdrsa|PHB|Iki dešimties padarų valandą vaikšto upėmis, ežerais, sniegu, purvu ar pelkėmis taip, tarsi po kojomis būtų kieta žemė.
windWall|Vėjo siena|Wind Wall|3|evo|A|120 pėd.|V,S,M|1 min|c|dr|PHB|Iškyla 50 pėd. staugianti vėjo siena, atmušanti strėles, išsklaidanti rūką ir daranti 3d8 smūginės žalos ją sukuriant.
arcaneEye|Mistinė akis|Arcane Eye|4|div|A|30 pėd.|V,S,M|1 val|c|wa|PHB|Sukuri nematomą skraidančią akį su tamsorege, kuri valandą lenda pro plyšius ir perduoda tau viską, ką mato.
auraOfPurity|Tyrumo aura|Aura of Purity|4|abj|A|Tu pats (30 pėd.)|V|10 min|c|pa|PHB|30 pėd. spindulio tyra šviesa saugo sąjungininkus nuo ligų, suteikia atsparumą nuodams ir pranašumą prieš daugelį būsenų.
banishment|Ištrėmimas|Banishment|4|abj|A|60 pėd.|V,S,M|1 min|c|cpskw|PHB|Išsiunti taikinį į kitą plotmę (CHA gelbėjimasis); jei tai anapusinė būtybė ir išlaikai burtą minutę — ji nebegrįžta.
blight|Nuvytimas|Blight|4|nec|A|30 pėd.|V,S|Akimirka|-|dskw|PHB|Išsiurbi gyvybės drėgmę iš taikinio (8d8 nekrozinės žalos), o augalinėms būtybėms padarai maksimalią žalą.
confusion|Sumaištis|Confusion|4|enc|A|90 pėd.|V,S,M|1 min|c|bdw|PHB|10 pėd. spinduliu sujauki priešų protus — jie klaidžioja, stovi bejėgiai arba puola artimiausią padarą.
controlWater|Vandens valdymas|Control Water|4|trs|A|300 pėd.|V,S,M|10 min|c|cdw|PHB|100 pėd. kube valdai didelius vandens telkinius: sukeli potvynį, perskiri upę, pakeiti srovę arba įsuki laivus ryjantį sūkurį.
deathWard|Mirties sergėjimas|Death Ward|4|abj|A|Prisilietimas|V,S|8 val|-|cp|PHB|8 val. saugai sąjungininką nuo mirties: pirmą kartą nukritus iki 0 gyvybių jis lieka su 1, o staigios mirties efektas nutrūksta.
dimensionDoor|Dimensijų durys|Dimension Door|4|con|A|500 pėd.|V|Akimirka|-|bskw|PHB|Akimirksniu persikeli iki 500 pėdų į pasirinktą vietą (net jos nematydamas!) ir gali pasiimti vieną sąjungininką.
divination|Pranašystė|Divination|4|div|A|Tu pats|V,S,M|Akimirka|r|c|PHB|Aukoji smilkalus ir gauni tiesų, trumpą dievų atsakymą apie konkretų tikslą ar įvykį per artimiausias septynias dienas.
dominateBeast|Pavergti žvėrį|Dominate Beast|4|enc|A|60 pėd.|V,S|1 min|c|ds|PHB|Telepatiniu ryšiu perimi žvėries valią ir gali valdyti jo veiksmus tiek kovoje, tiek žvalgyboje.
evardsBlackTentacles|Juodieji čiuptuvai|Evard's Black Tentacles|4|con|A|90 pėd.|V,S,M|1 min|c|w|PHB|20 pėd. kvadrate iš žemės išnyra juodi gleivėti čiuptuvai, sukaustantys priešus ir traiškantys juos po 3d6 žalos kas ėjimą.
fireShield|Ugnies skydas|Fire Shield|4|evo|A|Tu pats|V,S,M|10 min|-|wa|PHB|Apsigaubi liepsnų arba šalčio aura (be susikaupimo): atsparumas priešingai stichijai ir 2d8 atpildo žala kiekvienam tave pataikiusiam.
freedomOfMovement|Judėjimo laisvė|Freedom of Movement|4|abj|A|Prisilietimas|V,S,M|1 val|-|bcdra|PHB|Valandai sąjungininkas tampa nesustabdomas: jo nesulėtina sunki vietovė, nesukausto magija ar gniaužtai ir nevaržo vanduo.
graspingVine|Sukaustanti vija|Grasping Vine|4|con|BA|30 pėd.|V,S|1 min|c|dr|PHB|Iš žemės išauga stora gyva vija, kuri papildomu veiksmu čiumpa ir pritraukia priešus iki 20 pėdų.
greaterInvisibility|Didysis nematomumas|Greater Invisibility|4|ill|A|Prisilietimas|V,S|1 min|c|bsw|PHB|Paliestas sąjungininkas minutę lieka visiškai nematomas net atakuodamas ir burdamas.
guardianOfFaith|Tikėjimo sargas|Guardian of Faith|4|con|A|30 pėd.|V|8 val|-|c|PHB|8 valandoms iškyla didžiulis švytintis spektrinis karys, kuris kerta po 20 spinduliavimo žalos kiekvienam priartėjusiam priešui (iki 60 iš viso).
iceStorm|Ledo audra|Ice Storm|4|evo|A|300 pėd.|V,S,M|Akimirka|-|dsw|PHB|20 pėd. spinduliu pasipila kietos ledo krušos liūtis: 2d8 smūginės + 4d6 šalčio žalos ir apledėjusi žemė vienam raundui.
locateCreature|Rasti padarą|Locate Creature|4|div|A|Tu pats|V,S,M|1 val|c|bcdprw|PHB|Valandą 1 000 pėdų spinduliu jauti pažįstamo padaro arba artimiausio jo rūšies atstovo kryptį (blokuoja tekantis vanduo).
polymorph|Pavertimas|Polymorph|4|trs|A|60 pėd.|V,S,M|1 val|c|bdsw|PHB|Valandai paverčia sąjungininką ar priešą bet kuriuo žvėrimi (CR ≤ lygio) su visomis jo gyvybėmis ir fizinėmis galiomis.
stoneShape|Akmens formavimas|Stone Shape|4|trs|A|Prisilietimas|V,S,M|Akimirka|-|cdwa|PHB|Minkštai kaip molį performuoji iki 5 pėd. akmens luitą — išpjauni duris sienoje, sukuri slėptuvę, tiltą ar ginklą.
stoneskin|Akmens oda|Stoneskin|4|abj|A|Prisilietimas|V,S,M|1 val|c|drswa|PHB|Sąjungininko oda sukietėja kaip granitas, suteikdama atsparumą nemagiškai kertamajai, durtinei ir smūginei žalai.
wallOfFire|Ugnies siena|Wall of Fire|4|evo|A|120 pėd.|V,S,M|1 min|c|dsw|PHB|Iš žemės pakyla 60 pėd. ilgio arba 20 pėd. žiedo kaitri ugnies siena, daranti 5d8 ugnies žalos kertantiems ar stovintiems šalia.
antilifeShell|Barjeras nuo gyvųjų|Antilife Shell|5|abj|A|Tu pats (10 pėd.)|V,S|1 val|c|d|PHB|Aplink tave susiformuoja 10 pėd. mirgantis barjeras, pro kurį negali priartėti joks gyvas padaras (išskyrus numirėlius ir konstruktus).
banishingSmite|Ištremiantis smūgis|Banishing Smite|5|abj|BA|Tu pats|V|1 min|c|pa|PHB|Ginklo smūgis sudega +5d10 magiškos jėgos žala ir, jei taikiniui lieka 50 ar mažiau gyvybių, ištremia jį į kitą plotmę.
cloudkill|Mirties debesis|Cloudkill|5|con|A|120 pėd.|V,S|10 min|c|sw|PHB|20 pėd. spindulio žalsvas nuodų debesis kas ėjimą šliaužia tolyn nuo tavęs, darydamas 5d8 nuodų žalos visiems viduje.
commune|Bendrystė|Commune|5|div|min|Tu pats|V,S,M|1 min|r|cp|PHB|Susisieki su savo dievybe ir užduodi tris konkrečius klausimus, į kuriuos gauni teisingus „taip“, „ne“ arba „neaišku“ atsakymus.
coneOfCold|Šalčio kūgis|Cone of Cold|5|evo|A|Tu pats (60 pėd. kūgis)|V,S,M|Akimirka|-|sw|PHB|Iš delnų išsiveržia milžiniškas 60 pėd. stingdančio šalčio kūgis (8d8 šalčio žalos), paverčiantis žuvusiuosius ledo statulomis.
conjureElemental|Iškviesti stichiją|Conjure Elemental|5|con|min|90 pėd.|V,S,M|1 val|c|dw|PHB|Iš ugnies, vandens, žemės ar oro pažadini galingą CR 5 stichiją, tarnaujančią tau valandą (praradus susikaupimą ji tampa priešiška).
destructiveWave|Naikinanti banga|Destructive Wave|5|evo|A|Tu pats (30 pėd.)|V|Akimirka|-|p|PHB|Smogi į žemę ir 30 pėd. spinduliu paleidi dievišką bangą: 5d6 griaustinio + 5d6 spinduliavimo ar nekrozinės žalos ir parvertimas tik priešams.
dominatePerson|Pavergti žmogų|Dominate Person|5|enc|A|60 pėd.|V,S|1 min|c|bsw|PHB|Užvaldai humanoido protą telepatiniu ryšiu — jis vykdo tavo įsakymus, o veiksmu gali visiškai perimti jo kontrolę.
dream|Sapnas|Dream|5|ill|min|Ypatingas|V,S,M|8 val|-|bkw|PHB|Įžengi į pažįstamo miegančiojo sapną: gali ramiai pasikalbėti per bet kokį atstumą arba sukelti 3d6 psichinės žalos košmarą be poilsio.
flameStrike|Liepsnos stulpas|Flame Strike|5|evo|A|60 pėd.|V,S,M|Akimirka|-|c|PHB|Iš dangaus griausmingai nusileidžia 10 pėd. spindulio dieviškos ugnies stulpas (4d6 ugnies + 4d6 spinduliavimo žalos).
hallow|Pašventinimas|Hallow|5|evo|hr|Prisilietimas|V,S,M|Kol išsklaidoma|-|c|PHB|Per 24 val. visam laikui pašventini 60 pėd. spindulio vietą: anapusinės būtybės negali įeiti, o zonoje veikia pasirinkta palaima ar tamsa.
holdMonster|Sustingdyti pabaisą|Hold Monster|5|enc|A|90 pėd.|V,S,M|1 min|c|bskw|PHB|Paralyžiuoji bet kokio tipo padarą (išskyrus numirėlius) — jis sustingsta, o visi artimi smūgiai jam tampa automatiniais kritiniais.
insectPlague|Vabzdžių maras|Insect Plague|5|con|A|300 pėd.|V,S,M|10 min|c|cds|PHB|20 pėd. spindulio sferą užpildo ūžiantis geliančių skėrių spiečius, paverčiantis ją sunkia vietove ir darantis 4d10 durtinės žalos.
legendLore|Legendų žinios|Legend Lore|5|div|min|Tu pats|V,S,M|Akimirka|-|bcw|PHB|Prabunda senosios giesmės ir sakmės — gauni trumpą legendinę žinią apie garsų asmenį, vietą arba relikviją.
massCureWounds|Masinis žaizdų gydymas|Mass Cure Wounds|5|evo|A|60 pėd.|V,S|Akimirka|-|bcda|PHB|30 pėd. spinduliu nuvilnija ryški gydymo banga, atkurianti po 3d8 + burtų modifikatoriaus gyvybių iki šešiems sąjungininkams.
modifyMemory|Atminties keitimas|Modify Memory|5|enc|A|30 pėd.|V,S|1 min|c|bw|PHB|Pakeri taikinį ir perrašai, ištrini arba sukuri iki 10 minučių trukmės jo prisiminimą iš paskutinių 24 valandų.
passwall|Praėjimas per sieną|Passwall|5|trs|A|30 pėd.|V,S,M|1 val|-|w|PHB|Medžio, tinko ar akmens sienoje valandai atveri 5 × 8 pėdų ir iki 20 pėdų gylio praėjimą be jokios žalos pastatui.
raiseDead|Prikėlimas|Raise Dead|5|nec|hr|Prisilietimas|V,S,M|Akimirka|-|bcpa|PHB|Valandos ritualu su deimantu grąžini į gyvenimą iki 10 dienų mirusį padarą su 1 gyvybe (laikinas −4 nusilpimas praeina po poilsių).
scrying|Aiškiaregystė|Scrying|5|div|min|Tu pats|V,S,M|10 min|c|bcdkw|PHB|Per veidrodį, vandenį ar krištolą 10 min. matai ir girdi tolimą padarą arba pažįstamą vietą per bet kokį atstumą.
seeming|Regimybė|Seeming|5|ill|A|30 pėd.|V,S|8 val|-|bskw|PHB|8 valandoms iliuzija pakeiti bet kiek netoliese esančių sąjungininkų (ar priešininko) veidus, ūgį ir drabužius.
telekinesis|Telekinezė|Telekinesis|5|trs|A|60 pėd.|V,S|10 min|c|sw|PHB|10 min. gryna minties galia kilnoji iki 1 000 svarų daiktus, plėši ginklus iš rankų arba pakabini ir sukaustai padarus ore.
treeStride|Medžių takas|Tree Stride|5|con|A|Tu pats|V,S|1 min|c|dr|PHB|Įžengi į vieno medžio kamieną ir akimirksniu išžengi iš kito tokios pat rūšies medžio iki 500 pėdų atstumu — kas ėjimą.
wallOfForce|Jėgos siena|Wall of Force|5|evo|A|120 pėd.|V,S,M|10 min|c|wa|PHB|Iškeli nematomą, fiziškai nesunaikinamą jėgos sieną arba kupolą, pro kurį nepraeina nei kūnai, nei burtai.
wallOfStone|Akmens siena|Wall of Stone|5|evo|A|120 pėd.|V,S,M|10 min|c|dswa|PHB|Iš žemės pakeli 10 sujungtų akmens plokščių sieną ar tiltą — išlaikius susikaupimą 10 min. ji tampa tikra ir nuolatine.
`;

const CLASS_CODES: Record<string, string> = { b: 'bard', c: 'cleric', d: 'druid', p: 'paladin', r: 'ranger', s: 'sorcerer', k: 'warlock', w: 'wizard', a: 'artificer' };

export const SPELLS: Spell[] = ROWS.trim().split('\n').map((line) => {
  const [id, lt, en, level, school, time, range, components, duration, flags, classes, source, summary] = line.split('|');
  const guide = SPELL_GUIDES[id];
  if (!guide) throw new Error(`Missing spell guide for: ${id}`);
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
    recommended: guide.recommended,
    recommendation: guide.reason,
  };
});

localizeDeep(SPELLS);

export const SPELL_BY_ID: Record<string, Spell> = Object.fromEntries(SPELLS.map((s) => [s.id, s]));

export function spellsForClass(list: string, maxLevel = 9): Spell[] {
  return SPELLS.filter((s) => s.classes.includes(list) && s.level <= maxLevel);
}
