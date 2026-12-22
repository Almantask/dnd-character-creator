import { parseAbilityRows } from './types';

/**
 * Feat cards, keyed by feat id. Effect "=" falls back to the feat's own summary.
 * key | kinds | target | range | area | roll | effect | visual
 */
export const FEAT_CARDS = parseAbilityRows(`
actor|social|Tu pats / klausytojai|||check:deception:Apgaulė apsimetant (su pranašumu); vs:insight:Įžvalgumas prieš tavo Apgaulę|=|Pakeiti balsą, laikyseną, net eiseną — ir prieš tave stovi visai kitas žmogus.
alert|def|Tu pats|||check:init:Iniciatyva (jau su +5)|=|Miegi viena akimi; nė vienas šešėlis neprasmunka pro tave.
athlete|move|Tu pats|||check:athletics|=|Užšoki ant sienos ir persiverti per ją, net neatsikvėpęs.
charger|dmg,cc|1 padaras|Pasiekiamumas||atk:weapon/melee; dmg:weapon; bonus:5:Žalai po įsibėgėjimo; contest:athletics/athletics,acrobatics|=|Įsibėgėji kaip jautis ir trenkiesi į priešą visu svoriu.
crossbowExpert|dmg|1 padaras|Arbaleto||atk:weapon/crossbow; dmg:weapon|=|Užtaisai, šauni, užtaisai — arbaletas tavo rankose tarška kaip ratelis.
defensiveDuelist|def|Tu pats|||bonus:pb:ŠK prieš vieną artimos kovos ataką|=|Ašmenų blyksnis — ir priešo smūgis nuslysta šalia.
dualWielder|dmg,def|Tu pats|||bonus:1:ŠK kovojant dviem ginklais|=|Du ginklai, du skydai — vienas puola, kitas gina.
dungeonDelver|sense,def|Tu pats|||check:perception:Ieškant slaptų durų (pranašumas); selfsave:any:Pranašumas prieš spąstus|=|Sustoji vienu žingsniu prieš įspaustą akmenį.
durable|heal|Tu pats|||val:max(2, 2*con):Mažiausias gyvybės kauliuko rezultatas|=|Žaizdos gyja greičiau nei kitiems — ryte jau esi ant kojų.
elementalAdept|dmg|Burtų taikiniai||||=|Tavo stichija degina net tuos, kurie jos nebijo.
grappler|cc|Sugriebtas padaras|1,5 m (5 pėdos)||contest:athletics/athletics,acrobatics|=|Rankos kaip geležiniai pančiai — priešas nebegali pajudėti.
greatWeaponMaster|dmg|1 padaras|Ginklo||atk:weapon/heavy; dmg:weapon; val:10:Papildoma žala už −5 ataką|=|Užsimoji iš peties su visa jėga — kirtis skelia ir šarvus, ir kaulus.
healer|heal|1 padaras|Lietimas||heal:1d6+4+lvl:Gydymas (kartą per poilsį tam pačiam)|=|Greitai sutvarstai, pridedi žolelių, ir draugas vėl kvėpuoja lygiai.
heavilyArmored|def|Tu pats||||=|Sunkūs šarvai tau nebe našta, o antra oda.
heavyArmorMaster|def|Tu pats|||val:3:Sumažinta nemagiška fizinė žala|=|Smūgiai atšoka nuo šarvų, palikdami tik įlenkimus.
inspiringLeader|buff|Iki 6 sąjungininkų|9 m (30 pėdų)||thp:lvl+cha:Laikinos gyvybės|=|Kalbi trumpai, bet karštai — ir kiekvienas pasijunta nenugalimas.
keenMind|sense|Tu pats||||=|Prisimeni kiekvieną žodį, kiekvieną posūkį, kiekvieną veidą.
lightlyArmored|def|Tu pats||||=|Odiniai šarvai nevaržo nė vieno judesio.
linguist|social|Tu pats|||val:s_int+pb:Šifro iššifravimo SK kitiems|=|Kalbi trimis kalbomis daugiau ir rašai šifrais, kurių niekas neperskaito.
lucky|buff|Tu pats||||=|Likimas tau šypsosi — ir tu tai žinai.
mageSlayer|dmg,def|Burtų kūrėjas šalia|1,5 m (5 pėdos)||atk:weapon/melee; dmg:weapon; their:Burtininkas pataikytas meta IŠT gelbėjimąsi susikaupimui su nepalankumu|=|Ašmenys nutraukia kerų žodį pusiaukelėje.
magicInitiate|util|Tu pats||||=|Pirmieji kerai, išmokti iš seno mokytojo.
martialAdept|buff|Tu pats|||val:1d6:Manevrų kauliukas; val:8+pb+max(str, dex):Manevrų SK|=|Keli gudrūs mokytojo triukai, kurie ne kartą išgelbės gyvybę.
mediumArmorMaster|def|Tu pats||||=|Grandininiai šarvai neskamba, net kai bėgi.
mobile|move|Tu pats||||=|Prieš priešo smūgį tu jau kitur.
moderatelyArmored|def|Tu pats||||=|Skydas ir šarvai tampa tavo kasdienybe.
mountedCombatant|dmg,def|Tu pats / žirgas||||=|Žirgas ir raitelis — vienas kūnas, viena valia.
observant|sense|Tu pats||||=|Matai, ką kiti praleidžia, ir skaitai žodžius iš lūpų.
polearmMaster|dmg|1 padaras|3 m pasiekiamumas||atk:weapon/polearm; dmg:1d4+str:bludgeoning:Koto galo smūgis (papildomas veiksmas)|=|Ietis sukasi rankose — smaigalys, kotas, smaigalys.
resilient|def|Tu pats|||selfsave:any:Pasirinktos savybės gelbėjimasis su ĮP|=|Ten, kur kiti palūžta, tu laikaisi.
ritualCaster|util|Tu pats||||=|Sena ritualų knyga ir valandos kantraus darbo.
savageAttacker|dmg|1 padaras|Ginklo||atk:weapon/melee; dmg:weapon|=|Kirtis po kirčio — kiekvienas žiauresnis už ankstesnį.
sentinel|cc|1 padaras|Pasiekiamumas||atk:weapon/melee; their:Pataikytas nustoja judėti (greitis 0) iki ėjimo pabaigos|=|Niekas nepraeina pro tave — nė vienas.
sharpshooter|dmg|1 padaras|Ginklo nuotolis||atk:weapon/ranged; dmg:weapon; val:10:Papildoma žala už −5 ataką|=|Strėlė perskrodžia orą ir randa tarpą tarp skydų.
shieldMaster|cc,def|1 padaras|1,5 m (5 pėdos)||contest:athletics/athletics,acrobatics; selfsave:dex:+2 nuo skydo|=|Skydas tampa taranu — ir priešas jau guli.
skilled|passive|Tu pats||||=|Daug ko išmokai — po truputį iš visur.
skulker|util|Tu pats|||contest:stealth/perception|=|Šešėliai tave myli — net prašovęs lieki nepastebėtas.
spellSniper|dmg|1 padaras|Dvigubas burto||atk|=|Tavo kerai pasiekia net tolimiausią priešą.
tavernBrawler|dmg,cc|1 padaras|1,5 m (5 pėdos)||atk:unarmed; dmg:1d4+str:bludgeoning:Smūgis be ginklo|=|Kėdė, butelis, kumštis — bet kas tinka.
tough|def|Tu pats|||val:2*lvl:Papildomos gyvybės|=|Kietas kaip ąžuolo šaknis.
warCaster|buff|Tu pats|||selfsave:con:Susikaupimas su pranašumu|=|Keri net su kardu ir skydu rankose, net kai aplink kraujas.
weaponMaster|passive|Tu pats||||=|Keturi nauji ginklai — ir tu jau valdai juos kaip savus.
feyTouched|util,move|Tu pats|||val:8+pb+mod:Burtų SK|=|Laumių prisilietimas — ir tu žengi per rūką.
shadowTouched|util|Tu pats|||val:8+pb+mod:Burtų SK|=|Šešėlių pasaulis palietė tave — ir tu kartais išnyksti.
skillExpert|passive|Tu pats||||=|Šitą sritį išmanai geriau už visus.
prodigy|passive|Tu pats||||=|Talentas, kurio kiti pavydi.
crusher|passive|Tu pats||||=|Kūjis trinkteli, ir priešas nuskrieja žingsnį atgal.
piercer|dmg|Tu pats||||=|Smaigalys randa tarpą tarp šarvo plokščių.
slasher|debuff|Tu pats||||=|Kirtis per koją — ir priešas nebepabėga.
telekinetic|util|Tu pats||||=|Nematoma ranka pastumia priešą nuo tavęs.
telepathic|social|Tu pats||||=|Tavo žodžiai skamba tiesiai kito galvoje.
fightingInitiate|buff|Tu pats||||=|Pirmosios karo pamokos įaugo į kūną.
`);
