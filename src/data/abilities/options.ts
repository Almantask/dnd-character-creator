import { parseAbilityRows } from './types';

/**
 * Cards for featureChoice options (fighting styles, maneuvers, invocations…).
 * Lookup order: `${choiceId}:${optionId}`, then `${optionId}` (fighting styles are shared by several classes).
 * key | kinds | target | range | area | roll | effect | visual
 */
export const OPTION_CARDS = parseAbilityRows(`
# --- Kovos stiliai (kario, paladino, kliedžio) ---
archery|buff|Tu pats|Nuotolinio ginklo||bonus:2:Nuotolinių ginklų atakoms|+2 atakos metimams nuotoliniais ginklais.|Įkvepi, sulaikai kvapą — ir strėlė lekia ten, kur žiūri akis.
defense|def|Tu pats|||bonus:1:ŠK dėvint šarvus|+1 ŠK, kai dėvi šarvus.|Kiekvienas šarvų plokštės kampas atsuktas taip, kad smūgis nuslystų.
dueling|dmg|Tu pats|Ginklo||bonus:2:Žalai vienarankiu artimos kovos ginklu|+2 žalai, kai laikai vieną artimos kovos ginklą ir jokio kito ginklo.|Laisva ranka už nugaros, ašmenys šoka tiksliai kaip fechtuotojo.
greatWeapon|dmg|Tu pats|Ginklo|||Dvirankio ar universalaus ginklo žalos kauliukuose 1 ar 2 galima permesti (vieną kartą).|Didžiulis ginklas, kuris niekada nenusileidžia silpnai — kiekvienas mostas sunkus kaip kūjis.
protection|def|Sąjungininkas šalia|1,5 m (5 pėdos)||their:Puolėjas atakuoja tavo sąjungininką su nepalankumu|Reakcija su skydu: priešo ataka prieš šalia esantį sąjungininką — su nepalankumu.|Skydas šauna į šoną ir uždengia draugo petį pačią paskutinę akimirką.
twoWeapon|dmg|1 padaras|Ginklo||atk:weapon/light; dmg:weapon:weapon:Antrojo ginklo žala (su savybės modifikatoriumi)|Papildomo veiksmo atakai antruoju ginklu pridedi savybės modifikatorių.|Du ašmenys sukasi kaip malūno sparnai — vienas kerta, kitas jau seka.
blindFighting|sense|Tu pats|3 m (10 pėdų)|||Aklaregystė 3 m: matai nematomus ir paslėptus padarus, jei jie neslepiasi už priedangos.|Užsimerki — ir girdi kvėpavimą, jauti grindų virpesį, žinai, kur stovi priešas.
interception|def|Sąjungininkas šalia|1,5 m (5 pėdos)||val:1d10+pb:Sumažinta žala|Reakcija: sumažini šalia esančiam sąjungininkui padarytą žalą (reikia skydo ar ginklo).|Tavo ašmenys kerta per priešo smūgį ir nukreipia jį nuo draugo galvos.
thrownWeapon|dmg|Tu pats|Mėtomo ginklo||bonus:2:Žalai mėtomu ginklu|Svaidomąjį ginklą išsitrauki atakuodamas; metus +2 žalai.|Kirvukas jau skrieja, kol priešas dar mato tuščią ranką.
unarmed|dmg|1 padaras|Pasiekiamumas||atk:unarmed; dmg:1d6+str:bludgeoning:Smūgis (1d8 abiem laisvom rankom); dmg:1d4:bludgeoning:Sugriebtam ėjimo pradžioje|Smūgis be ginklo 1d6 + JĖG (1d8 be ginklų ir skydo); sugriebtam padarui 1d4 kiekvieno ėjimo pradžioje.|Kumščiai sunkūs kaip akmenys, o sugriebtas priešas jaučia, kaip traška jo šonkauliai.
blessedWarrior|util|Tu pats||||Du vaidilos burteliai, kuriuos buri CHA.|Prieš mūšį sušnibždi maldą — ir ašmenys sužimba šventa šviesa.

# --- Totemo dvasia (barbaras) ---
totemSpirit:bear|def|Tu pats||||Įniršio metu atsparumas visai žalai, išskyrus psichinę.|Už nugaros iškyla milžiniškos lokio dvasios šešėlis; smūgiai atsimuša lyg į kailį.
totemSpirit:eagle|move,def|Tu pats||||Įniršio metu priešai prieš tave turi nepalankumą progos atakoms; spurtas — papildomu veiksmu.|Judi taip greitai, kad aplink sukasi plunksnos ir vėjas, o priešų smūgiai kerta tuščią orą.
totemSpirit:wolf|buff|Sąjungininkai|1,5 m (5 pėdos) nuo tavęs||their:Tavo artimi priešai: sąjungininkai juos atakuoja su pranašumu|Įniršio metu sąjungininkai turi pranašumą artimos kovos atakoms prieš priešus šalia tavęs.|Kaukimas, ir visa gauja puola tą patį grobį — tu tik pirmasis vilkas.

# --- Žemės ratas (žynys) ---
landTerrain:forest|util|Tu pats||||Ratas: Žievės oda, Voro žingsnis, Žaibo šaukimas, Augalų vešėjimas, Pranašystė, Judėjimo laisvė, Bendrystė su gamta, Medžių takas visada paruošti.|Tavo magija kvepia sakais ir drėgnomis samanomis.
landTerrain:swamp|util|Tu pats||||Ratas: Tamsa, Rūgšties strėlė, Ėjimas vandeniu, Dvokiantis debesis, Judėjimo laisvė, Rasti padarą, Vabzdžių maras, Aiškiaregystė visada paruošti.|Tavo kerai atsiduoda pelkės rūku ir dumblu.
landTerrain:coast|util|Tu pats||||Ratas: Veidrodiniai atvaizdai, Rūko žingsnis, Kvėpavimas po vandeniu, Ėjimas vandeniu, Vandens valdymas, Judėjimo laisvė, Iškviesti stichiją, Aiškiaregystė visada paruošti.|Kai keri, ore pasigirsta bangų ošimas ir druskos kvapas.
landTerrain:grassland|util|Tu pats||||Ratas: Nematomumas, Be pėdsakų, Dienos šviesa, Pagreitinimas, Pranašystė, Judėjimo laisvė, Sapnas, Vabzdžių maras visada paruošti.|Tavo magija šnara kaip vėjas per aukštą žolę.
landTerrain:mountain|util|Tu pats||||Ratas: Voro žingsnis, Dygliai, Žaibo strėlė, Susilieti su akmeniu, Akmens formavimas, Akmens oda, Praėjimas per sieną, Akmens siena visada paruošti.|Kai keri, po kojomis sudunda akmuo.
landTerrain:arctic|util|Tu pats||||Ratas: Sustingdyti žmogų, Dygliai, Šlapdriba, Sulėtinimas, Judėjimo laisvė, Ledo audra, Bendrystė su gamta, Šalčio kūgis visada paruošti.|Tavo kvėpavimas virsta šerkšnu, kai kalbi kerų žodžius.

# --- Mūšio meistro manevrai (manevrų kauliukas) ---
maneuvers:commandersStrike|dmg,buff|1 sąjungininkas|Matomas, girdi tave||val:1d(sup):Prideda prie sąjungininko žalos|Atsisakai vienos atakos ir papildomo veiksmo: sąjungininkas reakcija atakuoja ir prideda kauliuką prie žalos.|Trumpas šūksnis ir mostas kardu — draugas jau žino, kur kirsti.
maneuvers:disarming|dmg,debuff|1 padaras|Ginklo||dmg:1d(sup):weapon:Papildoma žala; dc:8+pb+max(str, dex); save:str:Nepavykus išmeta laikomą daiktą tau po kojomis|Pataikęs pridedi kauliuką prie žalos ir bandai išmušti ginklą.|Ašmenys užkabina rankeną — ir priešo kardas skamba ant akmenų.
maneuvers:distracting|dmg,debuff|1 padaras|Ginklo||dmg:1d(sup):weapon:Papildoma žala; their:Kito sąjungininko ataka prieš jį — su pranašumu|Pataikęs pridedi kauliuką; kita kito puolėjo (ne tavo) ataka prieš taikinį — su pranašumu.|Apgaulingas mostas akių lygyje — priešas pažvelgia ne ten, kur reikia.
maneuvers:evasiveFootwork|def,move|Tu pats|||val:1d(sup):Prie ŠK judant|Judėdamas pridedi kauliuką prie ŠK, kol baigi judėti.|Šoki per kovos lauką, vengdamas kiekvieno smūgio kaip vėjo genama plunksna.
maneuvers:feinting|buff,dmg|1 padaras|1,5 m (5 pėdos)||dmg:1d(sup):weapon:Papildoma žala pataikius|Papildomu veiksmu apgauni priešą: kita ataka prieš jį šį ėjimą — su pranašumu, pataikius + kauliukas.|Pečių judesys į kairę, žvilgsnis į kairę — o smūgis atkeliauja iš dešinės.
maneuvers:goading|dmg,debuff|1 padaras|Ginklo||dmg:1d(sup):weapon:Papildoma žala; dc:8+pb+max(str, dex); save:wis:Nepavykus iki tavo kito ėjimo galo kitus atakuoja su nepalankumu|Pataikęs pridedi kauliuką ir provokuoji priešą pulti tik tave.|Pašaipus šypsnys ir trumpas „Na?“ — priešas nebemato nieko kito.
maneuvers:lunging|dmg|1 padaras|+1,5 m pasiekiamumas||dmg:1d(sup):weapon:Papildoma žala|Viena artimos kovos ataka pasiekia 1,5 m toliau; pataikius + kauliukas.|Ilgas išpuolis — kūnas išsitiesia kaip styga, ir ašmenys pasiekia tolimesnį priešą.
maneuvers:maneuvering|dmg,move|1 sąjungininkas|Ginklo||dmg:1d(sup):weapon:Papildoma žala|Pataikęs pridedi kauliuką; sąjungininkas reakcija pasitraukia per pusę greičio be progos atakų nuo tavo taikinio.|Priešas užsiėmęs tavo ašmenimis, kol draugas išsprūsta iš jo pasiekiamumo.
maneuvers:menacing|dmg,cc|1 padaras|Ginklo||dmg:1d(sup):weapon:Papildoma žala; dc:8+pb+max(str, dex); save:wis:Nepavykus bijo tavęs iki tavo kito ėjimo pabaigos|Pataikęs pridedi kauliuką ir bandai įbauginti.|Kirtis su tokiu riaumojimu, kad priešo akyse sušmėkščioja panika.
maneuvers:parry|def|Tu pats|||val:1d(sup)+dex:Sumažinta žala|Reakcija: kai tave pataiko artimoje kovoje, sumažini žalą.|Plienas į plieną — kibirkštys, ir priešo ašmenys nuslysta šalia peties.
maneuvers:precision|buff|Tu pats|||val:1d(sup):Prie atakos metimo|Pridedi kauliuką prie atakos metimo (gali nuspręsti ir pamatęs rezultatą).|Akimirkos sustojimas, ir tu randi tarpą tarp šarvų plokščių.
maneuvers:pushing|dmg,cc|1 padaras (Didelis ar mažesnis)|Ginklo||dmg:1d(sup):weapon:Papildoma žala; dc:8+pb+max(str, dex); save:str:Nepavykus nustumiamas iki 4,5 m (15 pėdų)|Pataikęs pridedi kauliuką ir nustumi priešą.|Smūgis peties pagalba — priešas atšoka atgal, paslysdamas ant žolės.
maneuvers:rally|heal|1 sąjungininkas|Matomas, girdi tave||thp:1d(sup)+cha:Laikinos gyvybės|Papildomu veiksmu sąjungininkas gauna laikinų gyvybių.|„Stovėk! Dar ne tavo diena!“ — ir draugas vėl tvirtai suspaudžia ginklą.
maneuvers:riposte|dmg|1 padaras|Ginklo||atk:weapon; dmg:weapon; dmg:1d(sup):weapon:Papildoma žala|Reakcija, kai priešas prašauna artimoje kovoje: atakuoji jį ir pridedi kauliuką.|Jo kirtis nuslysta pro šalį, o tavo atsakas jau sminga į atsivėrusį šoną.
maneuvers:sweeping|dmg|Antras padaras šalia|1,5 m nuo pirmojo||dmg:1d(sup):weapon:Žala antram padarui (jei ataka būtų pataikiusi)|Pataikęs kitas padaras šalia gauna kauliuko žalą.|Platus kirtis lanku — ašmenys pereina per vieną priešą ir užkabina kitą.
maneuvers:trip|dmg,cc|1 padaras (Didelis ar mažesnis)|Ginklo||dmg:1d(sup):weapon:Papildoma žala; dc:8+pb+max(str, dex); save:str:Nepavykus parverčiamas|Pataikęs pridedi kauliuką ir parverti priešą.|Ašmenys pakerta pakinklį — priešas sunkiai nugriūva ant žemės.

# --- Kliedžio mėgstamas priešas ---
favoredEnemy:humanoidsOrder|sense,social|Pasirinkti humanoidai||||Pranašumas IŠM (Išgyvenimas) patikrinimams sekant juos ir INT patikrinimams prisimenant apie juos; jų kalba.|Iš įlinkusios žolės ir pamestos sagos žinai, kuris kryžiuočių būrys čia praėjo.
favoredEnemy:beasts|sense|Žvėrys||||Pranašumas sekant žvėris ir prisimenant apie juos.|Gali pasakyti, kiek vilkų gaujoje — vien iš pėdsakų sniege.
favoredEnemy:fey|sense|Laumės ir fėjos||||Pranašumas sekant laumių padarus ir prisimenant apie juos; jų kalba.|Žinai, kad grybų ratas — ne sutapimas, ir kada geriau jį apeiti.
favoredEnemy:fiends|sense|Velniai ir demonai||||Pranašumas sekant pragaro padarus ir prisimenant apie juos; jų kalba.|Sieros kvapas ir išdegusi žolė tau pasako daugiau nei bet kokia knyga.
favoredEnemy:undead|sense|Numirėliai||||Pranašumas sekant numirėlius ir prisimenant apie juos.|Šaltas dvelkimas ir nutilę paukščiai — žinai, kad netoli klajoja vėlė.
favoredEnemy:monstrosities|sense|Pabaisos||||Pranašumas sekant pabaisas ir prisimenant apie jas.|Išsukinėti medžiai ir per didelės pėdos — žinai, kokia pabaisa čia gyvena.
favoredEnemy:favoredFoe|dmg|1 pažymėtas padaras|Ginklo||dmg:1d(4+2*min(2, floor((lvl+2)/8))):weapon:Papildoma žala (kartą per ėjimą)|Pataikęs pažymi taikinį 1 min. (susikaupimas): kartą per ėjimą + kauliuko žala.|Tavo žvilgsnis prilimpa prie grobio — nuo šios akimirkos jis neišsprūs.

# --- Kliedžio gimtoji vietovė ---
favoredTerrain:forest|move,sense|Grupė||||Miške: sunki vietovė nelėtina grupės, nepasiklysti, budi net užsiėmęs, dvigubai daugiau maisto.|Girioje tu kaip namie — takai atsiveria, o šakos negirgžda po kojomis.
favoredTerrain:swamp|move,sense|Grupė||||Pelkėse: sunki vietovė nelėtina grupės, nepasiklysti, budi net užsiėmęs, dvigubai daugiau maisto.|Žinai, kuris kupstas atlaikys, o kuris praris arklį.
favoredTerrain:coast|move,sense|Grupė||||Pajūryje: sunki vietovė nelėtina grupės, nepasiklysti, budi net užsiėmęs, dvigubai daugiau maisto.|Kopos ir marios tau kaip atversta knyga.
favoredTerrain:grassland|move,sense|Grupė||||Lygumose: sunki vietovė nelėtina grupės, nepasiklysti, budi net užsiėmęs, dvigubai daugiau maisto.|Iš vėjo krypties žolėje žinai, kur slepiasi raiteliai.
favoredTerrain:hill|move,sense|Grupė||||Kalvose: sunki vietovė nelėtina grupės, nepasiklysti, budi net užsiėmęs, dvigubai daugiau maisto.|Kiekvienas piliakalnis ir griovys — tavo sąjungininkas.
favoredTerrain:arctic|move,sense|Grupė||||Žiemą ir šaltyje: sunki vietovė nelėtina grupės, nepasiklysti, budi net užsiėmęs, dvigubai daugiau maisto.|Sniegas tau pasakoja apie kiekvieną praėjusį žvėrį.
favoredTerrain:deftExplorer|passive,move|Tu pats||||Meistriškumas viename įgūdyje ir dvi kalbos; vėliau greitis ir laipiojimas/plaukimas, galiausiai išsekimo mažinimas.|Keliauji lengvai ir greitai, kalbiesi su kiekvienu sutiktu.

# --- Burtininko metamagija ---
metamagic:careful|buff|Iki CHA modifikatoriaus sąjungininkų|Burto||val:max(1, cha):Kiek padarų apsaugoti|1 kerėjimo taškas: pasirinkti padarai automatiškai išsigelbsti nuo tavo burto.|Tavo pirštų mostu liepsnos ar žaibo srovė prasiskiria aplink draugus tarsi upė aplink akmenis, palikdama juos saugius.
metamagic:distant|buff|Burto taikinys|Dvigubas||| 1 kerėjimo taškas: dvigubas burto nuotolis (lietimo burtai — 9 m).|Ore tarp tavo delno ir tolimo taikinio ištįsta švytinti magijos gija, nunešanti burtą per visą mūšio lauką.
metamagic:empowered|dmg|Burto taikiniai|Burto||val:max(1, cha):Kiek žalos kauliukų permesti|1 kerėjimo taškas: permeti dalį burto žalos kauliukų.|Magija tavo delnuose staiga sutvinksi baltu karščiu, sustiprindama burto smūgį iki akinančios jėgos.
metamagic:extended|buff|Burtas|Burto|||1 kerėjimo taškas: dviguba trukmė (iki 24 val.).|Burtas įsitvirtina ore gilesniu švytėjimu, atsisakydamas išsisklaidyti dvigubai ilgiau nei įprastai.
metamagic:heightened|debuff|1 burto taikinys|Burto||their:Pirmajam gelbėjimuisi nuo burto — nepalankumas|3 kerėjimo taškai: vienas taikinys pirmąjį gelbėjimąsi meta su nepalankumu.|Tavo kerų žodis nuskamba dvigubu aidu, tiesiogiai prislėgdamas priešo valią ir suardydamas jo gynybą.
metamagic:quickened|buff|Tu pats||||2 kerėjimo taškai: burtą, kuriam reikia veiksmo, buri papildomu veiksmu.|Burtas išsprūsta nuo pirštų galiukų per pusę įkvėpimo — greičiau, nei priešas spėja pastebėti tavo judesį.
metamagic:subtle|util|Tu pats||||1 kerėjimo taškas: burtas be žodžių ir gestų — niekas nemato, kad buri.|Tavo rankos lieka ramios, lūpos sučiauptos — tik akimirką vos suvirpa oras, ir burtas suveikia niekam neįtariant.
metamagic:twinned|buff|Antras taikinys|Burto||| Kerėjimo taškų tiek, kiek burto lygis (burteliui — 1): vienam taikiniui skirtas burtas paveikia du.|Paleistas burtas ore sublyksi ir suskyla į dvi vienodas švytinčias gijas, vienu metu pataikančias į du taikinius.

# --- Raganiaus kvietimai ---
invocations:agonizingBlast|dmg|Mistinio spindulio taikinys|Burto||bonus:cha:Prie kiekvieno Mistinio spindulio žalos|Prie kiekvieno Mistinio spindulio žalos pridedi CHA modifikatorių.|Spindulys smigdamas dar ir sudrasko, palikdamas juodus ugnies pėdsakus.
invocations:armorOfShadows|def|Tu pats|||val:13+dex:ŠK su Mago šarvais|Mago šarvai sau bet kada, be krūvio.|Šešėliai apsiveja kūną kaip antras apsiaustas.
invocations:beastSpeech|social|Žvėrys||||Kalba su žvėrimis bet kada, be krūvio.|Varnas ant tvoros atsako tau balsu, kurį girdi tik tu.
invocations:beguilingInfluence|social|Tu pats||||Įgudimas Apgaule ir Įtikinėjimu.|Tavo balsas medaus saldumo — ir kiekvienas žodis atrodo tiesa.
invocations:devilsSight|sense|Tu pats|36 m (120 pėdų)|||Matai įprastoje ir magiškoje tamsoje.|Tavo akys nušvinta pragaro raudoniu, ir tamsa tampa skaidri.
invocations:eldritchSight|sense|Tu pats||||Aptikti magiją bet kada, be krūvio.|Magija aplink švyti spalvotomis gijomis.
invocations:eldritchSpear|dmg|Mistinio spindulio taikinys|90 m (300 pėdų)|||Mistinio spindulio nuotolis — 90 m.|Spindulys tįsta per visą lauką lyg mesta ietis.
invocations:eyesOfRuneKeeper|util|Tu pats||||Skaitai bet kokį raštą.|Svetimi ženklai persirikiuoja tavo akyse į pažįstamus žodžius.
invocations:fiendishVigor|def|Tu pats|||thp:1:Laikinos gyvybės (Netikra gyvybė, kas kart 1d4 + 4 1 lygio krūviu)|Netikra gyvybė sau bet kada, be krūvio.|Pragaro šiluma užlieja gyslas ir užpildo kūną svetimu gyvybingumu.
invocations:maskOfManyFaces|social|Tu pats||||Persikūnijimas bet kada, be krūvio.|Veidas susiraibuliuoja kaip vanduo ir tampa svetimu.
invocations:mistyVisions|util|Tu pats||||Tylus vaizdas bet kada, be krūvio.|Iš rūko iškyla vaizdai, kurių nėra.
invocations:repellingBlast|cc|Mistinio spindulio taikinys|Burto|||Kiekvienas pataikęs spindulys nustumia taikinį iki 3 m nuo tavęs.|Spindulys smogia kaip taranas, nubloškiantis priešą atgal.
invocations:thiefOfFiveFates|debuff|1 padaras|Burto||save:cha:neg|Pražūtis kartą per ilgą poilsį raganiaus krūviu.|Ištari jo vardą, ir likimo siūlai aplink jį susipainioja.

# --- Sandėrio dovana ---
pactBoon:chain|summon|Ypatinga dvasia palydovė||||Dvasios palydovės iškvietimas ypatingu pavidalu (velniūkštis, pseudoslibinas, kvazitas, fėja); ji gali atakuoti tavo vietoje.|Ant peties tupi mažas padaras su per daug protingomis akimis.
pactBoon:blade|dmg|Tu pats|||atk:weapon/melee; dmg:weapon|Veiksmu iškvieti sandėrio ginklą; su juo esi įgudęs.|Iš tamsos rankoje susiformuoja ginklas — šaltas, juodas, tavo.
pactBoon:tome|util|Tu pats||||Šešėlių knyga: trys papildomi burteliai iš bet kurios klasės.|Knyga, kurios puslapiai šnabžda, kai jų niekas neskaito.

# --- Išradėjo įkvėpimai ---
infusions:enhancedArcaneFocus|buff|Židinio laikytojas||||+1 burto atakoms; burtai ignoruoja dalinę priedangą.|Lazdelės galas švyti mėlynomis runomis.
infusions:enhancedDefense|def|Šarvų ar skydo nešiotojas|||bonus:1:ŠK|+1 ŠK šarvams ar skydui (+2 nuo 10 lygio).|Plokštės plona runų linija dūzgia, kai smūgis atšoka.
infusions:enhancedWeapon|dmg|Ginklo laikytojas||||+1 atakai ir žalai šiuo ginklu (+2 nuo 10 lygio).|Ašmenys įgauna metalinį atspalvį, kurio nėra jokiame kitame pliene.
infusions:homunculusServant|summon|Homunkulas||||Sukuri mechaninį pagalbininką, kuris kovoja ir neša burtus tavo vietoje.|Mažas variu žvilgantis padarėlis su sparneliais ir akimis-brangakmeniais.
infusions:repeatingShot|dmg|Ginklo laikytojas||||+1 atakai ir žalai; nereikia užtaisyti; sukuria šaudmenis.|Arbaletas pats užsitempia ir užsitaiso su spragtelėjimu.
infusions:replicateMagicItem|util|Daikto laikytojas||||Sukuri pasirinktą paprastą magišką daiktą.|Ant stalo atgimsta legendinis daiktas — kol kas tik tavo sukurta kopija.
infusions:returningWeapon|dmg|Ginklo laikytojas||||+1 atakai ir žalai; metus grįžta į ranką.|Kirvukas, smogęs priešui, pats grįžta į delną.
infusions:bagOfHolding|util|Krepšio nešiotojas||||Sukuri Bedugnį krepšį.|Krepšelis, kuriame telpa daugiau nei atrodo.

# --- Savita kilmė ---
customLineageTrait:darkvision|sense|Tu pats|18 m (60 pėdų)|||Matai prieblandoje kaip šviesoje, tamsoje — kaip prieblandoje (be spalvų).|Tamsoje tavo akys sužiba kaip katės.
customLineageTrait:skill|passive|Tu pats||||Įgudimas vienu pasirinktu įgūdžiu.|Tai, ką darai nuo vaikystės, darai be pastangų.
`);
