import { parseAbilityRows } from './types';

/**
 * Race trait cards. Lookup order: `${raceId}:${en}`, then `${en}`.
 * key | kinds | target | range | area | roll | effect | visual
 */
export const TRAIT_CARDS = parseAbilityRows(`
Ability Score Increase|passive|Tu pats||||=|Tavo tauta tau davė savo stiprybę — ji matyti laikysenoje ir žvilgsnyje.
Languages|social|Tu pats||||=|Kalbi gimtąja kalba ir dar kitomis, kurias išmokai turguose ir kelionėse.
Variant Human|passive|Tu pats||||=|Paprastas žmogus, bet su nepaprastu talentu.
Variable Trait|passive|Tu pats||||=|Tavo kilmė savita — ji nepanaši į jokią kitą.
Darkvision|sense|Tu pats|18 m (60 pėdų)|||Matai prieblandoje kaip šviesoje, tamsoje — kaip prieblandoje (be spalvų).|Tamsoje tavo akys sužiba, o pasaulis tampa pilkas, bet aiškus.
Dwarven Resilience|def|Tu pats|||selfsave:con:Su pranašumu prieš nuodus|Pranašumas gelbėtis nuo nuodų; atsparumas nuodų žalai.|Nuodai tavo gerklei — kaip stiprus alus: suraukia nosį, ir tiek.
Stonecunning|sense|Tu pats|||check:history:Istorija apie akmens darbą (dviguba ĮP)|Dviguba ĮP Istorijos patikrinimams apie akmens mūrą.|Paglostai sieną ir žinai, kas ją mūrijo ir kada.
Speed|move|Tu pats||||=|Žingsnis trumpas, bet nesustabdomas — net su sunkiais šarvais.
Dwarven Toughness|def|Tu pats|||val:lvl:Papildomos gyvybės|+1 gyvybė kiekvienam lygiui.|Kaulai kaip granitas, oda kaip odinis šarvas.
Dwarven Armor Training|def|Tu pats||||Įgudimas lengvaisiais ir vidutiniais šarvais.|Šarvai tau — kaip antra oda, kalta tavo protėvių kalvėse.
Fey Ancestry|def|Tu pats|||selfsave:any:Pranašumas prieš apžavėjimą|Pranašumas gelbėtis nuo apžavėjimo; magija negali užmigdyti.|Laumių kraujas tavo gyslose atmeta svetimus kerus kaip vanduo aliejų.
Trance|util|Tu pats||||Vietoj miego pakanka 4 val. meditacijos.|Sėdi nejudėdamas, akys pusiau atmerktos, ir sapnuoji atmerktomis akimis.
Cantrip|util|Tu pats||||Vienas burtininko burtelis (INT).|Mažas stebuklas, išmoktas dar vaikystėje.
Fleet of Foot|move|Tu pats||||Greitis 10,5 m (35 pėdos).|Bėgi per mišką lengvai kaip stirna.
Mask of the Wild|util|Tu pats|||contest:stealth/perception|Gali slėptis net tada, kai tave tik šiek tiek dengia gamta (lietus, rūkas, lapija).|Sustingsti tarp lapų — ir miškas tave paslepia.
Sunlight Sensitivity|debuff|Tu pats||||Tiesioginėje saulėje nepalankumas atakoms ir Pastabumo (regos) patikrinimams.|Ryški saulė degina akis — prisimerki ir dangstaisi ranka.
Lucky|buff|Tu pats||||Kai d20 kauliuku iškrenta 1 (atakai, patikrinimui, gelbėjimuisi), permeti.|Paslysti — ir būtent dėl to strėlė praskrenda virš galvos.
Brave|def|Tu pats|||selfsave:any:Pranašumas prieš išgąstį|Pranašumas gelbėtis nuo išgąsčio.|Maži, bet drąsūs — žiūri pabaisai į akis ir nesitrauki.
Halfling Nimbleness|move|Tu pats||||Gali judėti per didesnio už tave padaro vietą.|Prasmunki tarp milžino kojų kaip kiškis.
Naturally Stealthy|util|Tu pats|||contest:stealth/perception|Gali slėptis už didesnio padaro.|Pasislepi už draugo nugaros ir tampi nematomas.
Stout Resilience|def|Tu pats|||selfsave:con:Su pranašumu prieš nuodus|Pranašumas gelbėtis nuo nuodų; atsparumas nuodų žalai.|Pilvas, užaugintas ant sūrio ir alaus, atlaiko bet kokius nuodus.
Breath Weapon|dmg|Visi plote|Linija 1,5×9 m arba kūgis 4,5 m|Pagal protėvį|dmg:(breath)d6:breath; val:8+con+pb:Gelbėjimosi SK; their:VIK (linija) arba IŠT (kūgis) gelbėjimasis — pavykus perpus žalos|Veiksmu iškvepi protėvio stichiją; kartą per trumpą ar ilgą poilsį.|Krūtinė išsipučia, ir iš gerklės prasiveržia ugnis, ledas ar žaibas — kaip tavo protėvio drakono.
Damage Resistance|def|Tu pats||||Atsparumas protėvio stichijos žalai.|Ugnis ar šaltis tik paglosto žvynus.
Gnome Cunning|def|Tu pats|||selfsave:any:Pranašumas INT, IŠM ir CHA gelbėjimuisi nuo magijos|Pranašumas INT, IŠM ir CHA gelbėjimuisi nuo magijos.|Svetimi kerai susipainioja tavo greitose mintyse.
Speak with Small Beasts|social|Maži žvėrys||||Paprastas mintis gali perduoti mažiems žvėrims ir juos suprasti.|Pelė sucypia, ir tu supranti, kur yra sandėlis.
Artificer's Lore|sense|Tu pats|||check:history:Istorija apie magiškus daiktus ir mechanizmus (dviguba ĮP)|Dviguba ĮP Istorijos patikrinimams apie magiškus ir techninius daiktus.|Pažiūri į daiktą ir žinai, kas jį pagamino.
Tinker|util|Tu pats||||Meistro įrankiais gamini mažus mechanizmus.|Iš krūvelės krumpliaračių atsiranda šokantis paukštelis.
Skill Versatility|passive|Tu pats||||Įgudimas dviem pasirinktais įgūdžiais.|Dviejų pasaulių vaikas — išmokai iš abiejų.
Relentless Endurance|def|Tu pats||||Nukritus iki 0 gyvybių (ne iškart mirštant) lieki su 1; kartą per ilgą poilsį.|Kritęs vėl atsistoji, šluostydamas kraują nuo burnos.
Savage Attacks|dmg|Kritiškai pataikytas|Ginklo||val:1:Papildomas ginklo žalos kauliukas kritiniam|Kritinio smūgio metu dar vienas ginklo žalos kauliukas.|Kirtis toks žiaurus, kad net sąjungininkai susiraukia.
Hellish Resistance|def|Tu pats||||Atsparumas ugnies žalai.|Liepsnos tik apšildo tavo odą.
Infernal Legacy|dmg,util|1 padaras|18 m (60 pėdų)||dc:8+pb+cha; dmg:3d10:fire:Pragariškas atkirtis (nuo 3 lygio); save:dex:half|Stebuklai; nuo 3 lygio Pragariškas atkirtis (2 lygio), nuo 5 lygio Tamsa (kartą per ilgą poilsį).|Akys sužiba žarijomis, o skriaudėją apgaubia pragaro liepsna.
Stone's Endurance|def|Tu pats|||val:1d12+con:Sumažinta žala|Reakcija sumažina gautą žalą; kartą per trumpą ar ilgą poilsį.|Smūgis atsimuša lyg į uolą.
Powerful Build|passive|Tu pats||||Nešant, stumiant ir keliant laikomas vienu dydžiu didesniu.|Pakeli vežimą, kurio nepajudina du arkliai.
Mountain Born|def|Tu pats||||Atsparumas šalčiui; aukštis tau nekenkia.|Kalnų šaltis tau — kaip pavasario vėjas.
Firbolg Magic|util|Tu pats||||Aptikti magiją ir Persikūnijimas kartą per trumpą poilsį (IŠM).|Palieti medį, ir magija aplink sušvinta.
Hidden Step|util|Tu pats||||Papildomu veiksmu tampi nematomas iki kito ėjimo pradžios ar kol atakuoji; kartą per trumpą poilsį.|Žengi žingsnį — ir ištirpsti ore kaip rūkas.
Speech of Beast and Leaf|social|Žvėrys ir augalai|||contest:persuasion/insight|Žvėrys ir augalai supranta, ką nori pasakyti; pranašumas CHA patikrinimams juos įtikinant.|Ąžuolas sušnara atsakydamas, o kiškis klausosi pastatęs ausis.
Skill|passive|Tu pats||||=|Ką kiti mokosi metus, tau sekasi iš prigimties.
Feat|passive|Tu pats||||=|Ypatingas talentas, išskiriantis tave iš minios.
Keen Senses|sense|Tu pats||||=|Girdi lapo šlamesį ir matai judesį tolimame krūme.
Elf Weapon Training|passive|Tu pats||||=|Kardas ir lankas tavo rankose — tarsi šeimos paveldas.
Extra Language|social|Tu pats||||=|Dar viena kalba — dar vienos durys į svetimą pasaulį.
`);
