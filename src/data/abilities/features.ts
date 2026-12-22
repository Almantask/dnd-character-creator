import { parseAbilityRows } from './types';

/**
 * Class and subclass feature cards. Lookup order: `${subclassId}:${en}`, `${classId}:${en}`, `${en}`.
 * Effect "=" falls back to the feature's own summary.
 * key | kinds | target | range | area | roll | effect | visual
 */
export const FEATURE_CARDS = parseAbilityRows(`
# --- Bendros ---
Ability Score Improvement|passive|Tu pats||||+2 vienai arba +1 dviem savybėms, arba talentas.|Treniruotės, mūšiai ir patirtis palieka žymę — tampi stipresnis, vikresnis ar išmintingesnis.
Spellcasting|util|Tu pats|||val:8+pb+mod:Burtų SK (taikiniai gelbėjasi prieš jį); val:pb+mod:Burto atakos premija|Buri burtus; SK ir atakos premija priklauso nuo burtų savybės ir ĮP.|Žodžiai, gestai ir židinys sujungia tavo valią su magijos audiniu — ore suvirpa nematomos gijos.
Extra Attack|dmg|1–2 padarai|Ginklo||atk:weapon; dmg:weapon|Atakos veiksmu atakuoji du kartus.|Vienu sklandžiu judesiu kerti du kartus — antras smūgis seka, kol priešas dar atsigauna nuo pirmo.
Expertise|passive|Tu pats||||Dviguba įgudimo premija pasirinktiems įgūdžiams.|Šitą darai taip gerai, kad kiti gali tik stebėtis.
Fighting Style|buff|Tu pats||||Pasirinktas kovos stilius (žr. pasirinkimą žemiau).|Metų metai pratybų suformavo tavo kovos būdą — jis matyti kiekviename judesyje.
Bonus Proficiencies|passive|Tu pats||||=|Nauji mokytojai, nauji ginklai ir šarvai — rankos greitai pripranta.
Bonus Proficiency|passive|Tu pats||||=|Šventyklos ginklininkai išmokė tave nešioti sunkesnį plieną.
Tool Proficiency|passive|Tu pats||||=|Rankos įgudo prie amato įrankių — kiekvienas judesys tikslus.
Bonus Cantrip|util|Tu pats||||=|Mažas stebuklas, kuris tau tapo toks pat natūralus kaip kvėpavimas.
Land's Stride|move|Tu pats||||Nemagiška sunki vietovė nelėtina, augalai nekliudo; pranašumas gelbėtis nuo magiškų augalų.|Brūzgynai prasiskiria, o vijokliai atsitraukia, kai eini pro šalį.
Evasion|def|Tu pats|||selfsave:dex:Pavykus — jokios žalos, nepavykus — tik pusė|VIK gelbėjimuisi nuo plotinių burtų ir pavojų (pvz., Ugnies kamuolio).|Ugnies kamuoliui sprogus tu jau esi už kampo — nė plauko neapdeginęs.

# --- Barbaras ---
Rage|buff,def|Tu pats|||val:rage:Žalos priedas JĖG ginklų atakoms|Papildomu veiksmu 1 min: pranašumas JĖG patikrinimams ir gelbėjimuisi, atsparumas kertamajai, durtinei ir smūginei žalai. Negali burti.|Akys pasrūva krauju, gyslos išsipučia, iš gerklės išsiveržia žvėriškas riksmas — tu tampi audra.
barbarian:Unarmored Defense|def|Tu pats|||val:10+dex+con:ŠK be šarvų (skydas leidžiamas)|=|Be šarvų tavo kūnas kaip ąžuolas: randuota oda ir sukietėję raumenys sugeria smūgius.
Reckless Attack|buff|Tu pats / tave puolantys|||atk:weapon; their:Iki tavo kito ėjimo priešai tave atakuoja su pranašumu|Pirmoji JĖG artimos kovos ataka šį ėjimą — su pranašumu.|Atsiveri visiškai — užsimoji su visa jėga, nepaisydamas jokios gynybos.
Danger Sense|def|Tu pats|||selfsave:dex:Su pranašumu prieš matomus pavojus|Pranašumas VIK gelbėjimuisi nuo matomų efektų (spąstų, burtų), jei nesi apakęs ar bejėgis.|Plaukai pasišiaušia dar prieš spragtelint spąstams — kūnas atšoka pats.
Fast Movement|move|Tu pats||||=|Bėgi lengvai, ilgais žingsniais, lyg vilkas per sniegą.
Feral Instinct|def|Tu pats|||check:init:Iniciatyva su pranašumu|Pranašumas iniciatyvai; užkluptas gali veikti, jei įsiunti.|Tu nubundi dar prieš priešui sujudant — instinktas greitesnis už mintį.
Brutal Critical|dmg|Kritiškai pataikytas padaras|||val:min(3, floor((lvl-5)/4)):Papildomi ginklo kauliukai kritiniam smūgiui|=|Kritinis kirtis nusileidžia su tokia jėga, kad lūžta skydai ir kaulai.
Relentless Rage|def|Tu pats|||selfsave:con:SK 10, kaskart +5 iki poilsio — pavykus lieki su 1 gyvybe|Įniršio metu nukritus iki 0 gyvybių.|Kritęs ant kelių vėl atsistoji — kraujuojantis, bet dar nepalaužtas.
Persistent Rage|buff|Tu pats||||=|Įniršis nebeslopsta — dega, kol pats nusprendi jį užgesinti.
Indomitable Might|buff|Tu pats|||val:s_str:Mažiausias JĖG patikrinimo rezultatas|=|Tavo jėga tokia, kad kauliuko nesėkmė jai neturi reikšmės.
Primal Champion|passive|Tu pats||||=|Tavo kūnas pasiekia pirmapradę tobulybę — lyg pats Perkūnas būtų jį iškalęs.
Frenzy|dmg|1 padaras|5 pėd.||atk:weapon/melee; dmg:weapon|Įniršio metu kiekvieną ėjimą papildomu veiksmu viena artimos kovos ataka; pasibaigus — 1 išsekimo lygis.|Puoli lyg pasiutęs vilkas — kerti vėl ir vėl, nejausdamas nei skausmo, nei nuovargio.
Mindless Rage|def|Tu pats||||Įniršio metu negali būti apžavėtas ar išgąsdintas.|Įniršyje protas tampa siaura raudona liepsna — joks kerėjimas jos nepasiekia.
Intimidating Presence|cc|1 padaras|30 pėd.||dc:8+pb+cha; save:wis:Pavykus — 24 val. atsparus šiam efektui|Veiksmu išgąsdini iki tavo kito ėjimo pabaigos; gali pratęsti kitais ėjimais.|Tavo žvilgsnis ir riaumojimas tokie baisūs, kad priešas atsitraukia drebėdamas.
Retaliation|dmg|Tave sužeidęs padaras|5 pėd.||atk:weapon/melee; dmg:weapon|Reakcija: kai priešas iš 5 pėd. tave sužeidžia — atakuoji jį.|Smūgis dar nespėja nuskambėti, o tu jau atkerti atgal.
Spirit Seeker|sense,social|Tu pats||||=|Kuždi totemo dvasiai, ir girios žvėrys atsiliepia.
Totem Spirit|buff|Tu pats||||Totemo dvasia suteikia galią įniršio metu (žr. pasirinkimą).|Ant pečių užsimeti žvėries kailį, o įniršyje aplink tave šmėžuoja dvasios siluetas.
Aspect of the Beast|util|Tu pats||||Antra totemo dovana: lokio jėga nešti, erelio regėjimas ar vilko sekimas.|Tavo pojūčiai paaštrėja kaip žvėries — jauti, girdi ir matai lyg vilkas.
Spirit Walker|social|Tu pats||||Gali ritualu burti Bendrystę su gamta.|Ramiai medituojant pas tave ateina totemo dvasia ir pasakoja apie girią.
Totemic Attunement|buff,cc|Tu pats ar priešai šalia|5 pėd.|||Įniršio metu: lokys — priešai šalia atakuoja kitus su nepalankumu; erelis — skrydis; vilkas — papildomu veiksmu parverti pataikytą priešą.|Totemo dvasia susilieja su tavimi — pats tampi lokiu, ereliu ar vilku.

# --- Dainius ---
Musical Instruments|passive|Tu pats||||=|Kanklės, birbynė ar skudučiai tavo rankose skamba lyg gyvi.
Bardic Inspiration|buff|1 sąjungininkas (ne tu)|60 pėd.||bonus:1d(bi):Taikinys prideda prie atakos, patikrinimo ar gelbėjimosi; val:max(1, cha):Kartų per poilsį|Papildomu veiksmu duodi įkvėpimo kauliuką; jis gali jį panaudoti per 10 min.|Užtrauki trumpą, įkvepiančią giesmę — draugo akys sužimba, rankos nustoja drebėti.
Jack of All Trades|passive|Tu pats|||val:floor(pb/2):Priedas neįgudusiems patikrinimams ir iniciatyvai|=|Truputį moki visko — nuo arklių kaustymo iki burtažodžių.
Song of Rest|heal|Sąjungininkai, ilsintys su tavimi|||heal:1d(sr):Papildomai kiekvienam, išleidusiam gyvybės kauliuką|Trumpo poilsio metu groji ar pasakoji.|Prie laužo skamba rami daina, ir pavargę draugai atsigauna greičiau nei įprastai.
Font of Inspiration|passive|Tu pats||||=|Įkvėpimas trykšta iš tavęs kaip šaltinis — net trumpas atokvėpis jį atgaivina.
Countercharm|def|Tu ir sąjungininkai aplink|30 pėd.||selfsave:wis:Sąjungininkai gelbėjasi nuo išgąsčio ir apžavų su pranašumu|Veiksmu groji iki tavo kito ėjimo pabaigos.|Užgroji senovinę melodiją, kuri išsklaido kerus kaip vėjas rūką.
Magical Secrets|util|Tu pats||||Du burtai iš bet kurios klasės sąrašo.|Iš kitų tradicijų pavogtos paslaptys įsipina į tavo dainas.
Superior Inspiration|buff|Tu pats||||Pradėjus kovą be įkvėpimo kauliukų, atgauni vieną.|Mūšio įkarštis pats įžiebia tavyje dainą.
Cutting Words|debuff|1 matomas padaras|60 pėd.||bonus:1d(bi):Atima iš taikinio atakos, patikrinimo ar žalos|Reakcija: panaudoji įkvėpimo kauliuką priešo metimui sumažinti.|Kandus žodis priverčia priešą suklupti pačiu smūgio metu.
Additional Magical Secrets|util|Tu pats||||Du burtai iš bet kurios klasės sąrašo.|Senose knygose radai burtų, kurių tavo kolegija nemoko.
Peerless Skill|buff|Tu pats|||bonus:1d(bi):Prie savo patikrinimo|Panaudoji įkvėpimo kauliuką savo savybės patikrinimui.|Kai visiems nesiseka, tu sušvinti — lyg pati Laima tau pamerktų akį.
Combat Inspiration|buff,def|Įkvėptas sąjungininkas|||bonus:1d(bi):Prie ginklo žalos arba ŠK prieš vieną ataką|Įkvėptasis kauliuką prideda prie žalos arba reakcija — prie ŠK.|Tavo karo giesmė skamba mūšyje, ir draugų skydai pakyla tiksliau.
Battle Magic|dmg|1 padaras|Ginklo||atk:weapon; dmg:weapon|Veiksmu panaudojęs burtą, papildomu veiksmu atakuoji ginklu.|Burtažodis dar aidi, o tavo kardas jau kerta.

# --- Vaidila (kunigas) ---
cleric:Channel Divinity|util|Tu pats||||=|Iškeli šventą simbolį — per tave tiesiogiai prabyla dievybė.
Turn Undead|cc|Numirėliai aplink|30 pėd.||dc:8+pb+wis; save:wis:Pavykus nebėga|Numirėliai 1 min bėga nuo tavęs, kol negauna žalos.|Iškeli šventą simbolį — numirėliai cypia ir traukiasi nuo akinančios šviesos.
Destroy Undead|dmg|Atstumti numirėliai|30 pėd.|||Atstumti numirėliai, kurių CR ne didesnis nei ½ (5 lyg.), 1 (8), 2 (11), 3 (14), 4 (17), iškart sunaikinami.|Šventa šviesa paverčia silpnus numirėlius pelenais.
Divine Intervention|util|Tu pats|||val:lvl:Pavyksta, jei d100 ne daugiau nei|Prašai dievo pagalbos; 20 lygyje pavyksta visada.|Šauki savo dievą — ir kartais dangus atsako griausmu.
Blessings of Knowledge|passive|Tu pats||||=|Senųjų giesmių ir raštų žinios guli tavo atmintyje kaip atversta knyga.
Channel Divinity (Domain)|util|Tu pats||||Srities dieviškoji galia (žr. srities aprašą).|Tavo dievas kalba per tave savo srities kalba.
knowledge:Channel Divinity (Domain)|buff|Tu pats||||Amžių žinios: 10 min įgudimas pasirinktam įgūdžiui ar įrankiui.|Iš dievo gauni žinių blyksnį — rankos pačios žino, ką daryti.
life:Channel Divinity (Domain)|heal|Padarai iki 30 pėd.|30 pėd.||heal:5*lvl:Gydymo atsarga (dalijama)|Gyvybės išsaugojimas: paskirstai gyvybes, bet ne daugiau nei iki pusės kiekvieno maksimumo.|Iškeli simbolį — pasklinda gyvybės banga, užtraukianti žaizdas.
light:Channel Divinity (Domain)|dmg|Priešai aplink|30 pėd.||dc:8+pb+wis; save:con:half; dmg:2d10+lvl:radiant|Aušros spindesys: išsklaido magišką tamsą ir degina priešus.|Pliūpteli aušros šviesa — tamsa išsisklaido, o priešai užsidengia akis.
nature:Channel Divinity (Domain)|cc,social|Žvėrys ir augalai|30 pėd.||dc:8+pb+wis; save:wis:neg|Žvėrių ir augalų apžavėjimas: 1 min apžavėti, kol negauna žalos.|Pakeli simbolį, ir žvėrys bei vijokliai nusilenkia tau.
tempest:Channel Divinity (Domain)|dmg|Tu pats||||Naikinanti rūstybė: žaibo ar griaustinio žalos kauliukai — maksimalūs.|Tavo žaibas trenkia su visa Perkūno rūstybe.
trickery:Channel Divinity (Domain)|util|Iliuzinis antrininkas|30 pėd.|||Antrininko iškvietimas: 1 min antrininkas; gali burti iš jo vietos; pranašumas atakoms, kai abu per 5 pėd. nuo taikinio.|Šalia tavęs atsiranda tavo kopija ir šaiposi iš priešų.
war:Channel Divinity (Domain)|buff|Tu pats|||val:10:Atakos metimo priedas|Nukreiptas smūgis: +10 vienai atakai (nusprendi pamatęs metimą).|Dievas pats nukreipia tavo ranką — ašmenys randa plyšį šarvuose.
grave:Channel Divinity (Domain)|debuff|1 padaras|30 pėd.|||Kelias į kapą: kitas pataikymas jam daro dvigubą žalą.|Pažymi priešą Giltinės ženklu — jo kūnas tampa trapus kaip sudžiūvęs lapas.
death:Channel Divinity (Domain)|dmg|Pataikytas padaras|5 pėd.||dmg:5+2*lvl:necrotic:Prie artimos kovos pataikymo|Mirties prisilietimas.|Tavo smūgis išsiurbia gyvybę — oda aplink žaizdą pajuoduoja.
Domain Feature|passive|Tu pats||||Antroji srities savybė (žr. pasirinktos srities aprašą).|Ilgainiui dievo dovana tampa tavo dalimi.
Divine Strike / Potent Spellcasting|dmg|Pataikytas padaras|||dmg:(min(2, 1+floor(lvl/14)))d8:var:Kartą per ėjimą prie ginklo pataikymo|Dieviškasis smūgis arba Galingi burteliai (+IŠM burtelių žalai) — pagal sritį.|Tavo ginklas ar burtas sužimba dievo spalva.
life:Divine Strike / Potent Spellcasting|dmg|Pataikytas padaras|||dmg:(min(2, 1+floor(lvl/14)))d8:radiant:Kartą per ėjimą prie ginklo pataikymo|Dieviškasis smūgis.|Ginklas sušvinta gyvybės šviesa ir degina priešo blogį.
nature:Divine Strike / Potent Spellcasting|dmg|Pataikytas padaras|||dmg:(min(2, 1+floor(lvl/14)))d8:var:Šalčio, ugnies ar žaibo — kartą per ėjimą|Dieviškasis smūgis.|Ginklą apgaubia šerkšnas, liepsna ar žaibeliai — gamtos rūstybė.
tempest:Divine Strike / Potent Spellcasting|dmg|Pataikytas padaras|||dmg:(min(2, 1+floor(lvl/14)))d8:thunder:Kartą per ėjimą prie ginklo pataikymo|Dieviškasis smūgis.|Smūgis nuaidi kaip griaustinis.
trickery:Divine Strike / Potent Spellcasting|dmg|Pataikytas padaras|||dmg:(min(2, 1+floor(lvl/14)))d8:poison:Kartą per ėjimą prie ginklo pataikymo|Dieviškasis smūgis.|Ašmenys pažaliuoja nuo nuodų, kurie atsiranda iš niekur.
war:Divine Strike / Potent Spellcasting|dmg|Pataikytas padaras|||dmg:(min(2, 1+floor(lvl/14)))d8:weapon:Kartą per ėjimą prie ginklo pataikymo|Dieviškasis smūgis.|Ginklas smogia su karo dievo svoriu.
death:Divine Strike / Potent Spellcasting|dmg|Pataikytas padaras|||dmg:(min(2, 1+floor(lvl/14)))d8:necrotic:Kartą per ėjimą prie ginklo pataikymo|Dieviškasis smūgis.|Ginklas palieka juodus, rūkstančius randus.
knowledge:Divine Strike / Potent Spellcasting|dmg|Burtelių taikiniai|||val:wis:Prie vaidilos burtelių žalos|Galingi burteliai.|Tavo burteliai degina stipriau — dievas prideda savo jėgos.
light:Divine Strike / Potent Spellcasting|dmg|Burtelių taikiniai|||val:wis:Prie vaidilos burtelių žalos|Galingi burteliai.|Šventoji ugnis tavo rankose dega kaitriau nei bet kada.
grave:Divine Strike / Potent Spellcasting|dmg|Burtelių taikiniai|||val:wis:Prie vaidilos burtelių žalos|Galingi burteliai.|Mirties varpo dūžis tavo lūpose skamba dvigubai grėsmingiau.
Domain Capstone|passive|Tu pats||||17 lygio srities savybė (žr. srities aprašą).|Tu tampi gyvu savo dievo įsikūnijimu.
Disciple of Life|heal|Gydomi padarai|||heal:3:Papildomai su 1 lygio burtu (+1 už kiekvieną krūvio lygį)|=|Tavo gydomoji šviesa ryškesnė — Žemyna pati laimina žaizdas.
Warding Flare|def|Tave atakuojantis padaras|30 pėd.||val:max(1, wis):Kartų per ilgą poilsį; their:Puolantis atakuoja su nepalankumu|Reakcija prieš ataką (ne prieš matantį nematomus).|Prieš pat smūgį tarp tavęs ir priešo sužimba akinantis blyksnis.
Acolyte of Nature|passive|Tu pats||||=|Žyniai išmokė tave girios kalbos ir mažų stebuklų.
Wrath of the Storm|dmg|Tave pataikęs padaras|5 pėd.||dc:8+pb+wis; save:dex:half; dmg:2d8:var:Žaibo ar griaustinio|Reakcija; IŠM kartų per ilgą poilsį.|Kai tave kerta, iš dangaus trenkia žaibas tiesiai į užpuoliką.
Blessing of the Trickster|buff|1 noriai sutinkantis padaras|Prisilietimas|||1 val. pranašumas Sėlinimui.|Paliesti draugą — ir jo žingsniai tampa tylūs kaip lapės.
War Priest|dmg|1 padaras|Ginklo||atk:weapon; dmg:weapon; val:max(1, wis):Kartų per ilgą poilsį|Atakos veiksmu atakavęs — papildomu veiksmu dar viena ginklo ataka.|Karo dievas veda tavo ranką — antras smūgis seka iškart po pirmojo.
Circle of Mortality|heal|Padarai su 0 gyvybių||||=|Kritusiems tavo gydymas veikia visa jėga — Giltinė dar palauks.
Eyes of the Grave|sense|Tu pats|60 pėd.||val:max(1, wis):Kartų per ilgą poilsį|Veiksmu iki kito ėjimo pabaigos jauti numirėlius aplink.|Akys pabąla, ir tu matai numirėlių šešėlius pro sienas.
Reaper|dmg|2 gretimi padarai|5 pėd. vienas nuo kito|||Nekromantijos burtelis, taikantis vieną padarą, gali taikyti du.|Tavo mirties magija išsišakoja kaip dalgis, kertantis du stiebus.

# --- Žynys ---
Druidic|social|Tu pats||||=|Ant medžio žievės išraižyti ženklai, kuriuos supranta tik žyniai.
Wild Shape|move,util|Tu pats|||val:max(1, floor(lvl/2)):Valandų trukmė|Veiksmu virsti matytu žvėrimi (CR ¼ nuo 2 lyg., ½ nuo 4, 1 nuo 8); gauni jo gyvybes ir fizines savybes.|Tavo kūnas susiriečia, apauga kailiu ar plunksnomis — ir tu jau vilkas, lūšis ar varnas.
druid:Timeless Body|passive|Tu pats||||Senėji 10 kartų lėčiau.|Laikas tavęs nebeliečia — kaip ąžuolo, augančio šimtmečiais.
Beast Spells|util|Tu pats||||Gali burti būdamas laukiniu pavidalu.|Net vilko pavidalu tavo kauksmas tampa burtažodžiu.
Archdruid|buff|Tu pats||||Neribotas laukinis pavidalas; ignoruoji burtų komponentus be kainos.|Gamta ir tu tampate viena — kiekvienas lapas tau paklūsta.
Natural Recovery|util|Tu pats|||val:ceil(lvl/2):Atgaunamų krūvių lygių suma (ne 6+ lygio)|Kartą per dieną per trumpą poilsį atgauni burtų krūvius.|Pasėdėjęs ant samanų prie šaltinio jauti, kaip magija vėl pripildo tave.
Circle Spells|util|Tu pats||||Pagal kraštovaizdį visada paruošti papildomi burtai.|Tavo giraitės dvasia moko tave savo burtų.
Nature's Ward|def|Tu pats||||Imunitetas ligoms ir nuodams; stichijos ir laumės negali tavęs apžavėti ar išgąsdinti.|Gamta tave pripažįsta savu — nuodai ir ligos tavęs nebeliečia.
Nature's Sanctuary|def|Tave puolantis žvėris ar augalas|||save:wis:Pavykus gali pulti, nepavykus renkasi kitą taikinį|Žvėrys ir augalai dvejoja tave pulti.|Vilkai sustoja kelyje, o vijokliai nusuka ūglius nuo tavęs.
Combat Wild Shape|heal|Tu pats|||heal:1d8:Už kiekvieną išleisto krūvio lygį|Pavidalą įgauni papildomu veiksmu; laukiniame pavidale eikvoji krūvį gydymui.|Žvėries žaizdos užsitraukia, kai įkvepi magijos.
Circle Forms|util|Tu pats|||val:max(1, floor(lvl/3)):Didžiausias žvėries CR|Galingesni laukiniai pavidalai.|Virsti lokiu — dideliu, gauruotu ir pavojingu.
Primal Strike|dmg|Tu pats||||Laukinio pavidalo atakos laikomos magiškomis.|Tavo nagai ir iltys švyti silpna mėnulio šviesa.
Elemental Wild Shape|summon,move|Tu pats||||Už du laukinio pavidalo panaudojimus virsti oro, žemės, ugnies ar vandens stichija.|Kūnas suyra į liepsnas, akmenį ar sūkurį — tu tampi pačia stichija.
Thousand Forms|util|Tu pats||||Kūno permainą gali burti bet kada, be krūvio.|Tavo veidas ir kūnas keičiasi taip lengvai, kaip debesys danguje.

# --- Karys ---
Second Wind|heal|Tu pats|||heal:1d10+lvl|Papildomu veiksmu atgauni gyvybių; kartą per trumpą poilsį.|Giliai įkvepi, sukandi dantis — ir jėgos sugrįžta.
Action Surge|buff|Tu pats||||Šį ėjimą gauni dar vieną veiksmą.|Akimirką viskas aplink sulėtėja, o tu spėji padaryti dvigubai daugiau.
Indomitable|def|Tu pats|||selfsave:any:Permeti nepavykusį gelbėjimąsi|1 kartas per ilgą poilsį (13 lyg. — 2, 17 lyg. — 3).|Kai kūnas jau pasiduoda, valia jį vėl pastato ant kojų.
Extra Attack (2)|dmg|1–3 padarai|Ginklo||atk:weapon; dmg:weapon|Atakos veiksmu atakuoji tris kartus.|Tavo ašmenys šoka kaip žaibas — trys smūgiai per vieną įkvėpimą.
Extra Attack (3)|dmg|1–4 padarai|Ginklo||atk:weapon; dmg:weapon|Atakos veiksmu atakuoji keturis kartus.|Plieno sūkurys — keturi smūgiai, ir priešas nespėja net mirktelėti.
Improved Critical|dmg|Tu pats|||val:19:Kritinis smūgis nuo d20 rezultato|Ginklo atakos kritinės išmetus 19–20.|Tu tiksliai žinai, kur kirsti — į šarvų siūles.
Remarkable Athlete|buff|Tu pats|||val:ceil(pb/2):Priedas neįgudusiems JĖG, VIK, IŠT patikrinimams|+½ ĮP (į viršų) neįgudusiems JĖG, VIK ir IŠT patikrinimams; ilgesni šuoliai.|Tavo kūnas — tobulas karo įrankis: lengvai šoki, bėgi ir kopi.
Additional Fighting Style|buff|Tu pats||||Antras kovos stilius.|Išmokai ir kitą kovos būdą — priešai nebežino, ko tikėtis.
Superior Critical|dmg|Tu pats|||val:18:Kritinis smūgis nuo d20 rezultato|Ginklo atakos kritinės išmetus 18–20.|Beveik kiekvienas tavo smūgis randa silpnąją vietą.
Survivor|heal|Tu pats|||heal:5+con:Kiekvieno ėjimo pradžioje|Jei turi ne daugiau nei pusę gyvybių (bet ne 0).|Sužeistas tu tik užsispyrimu laikaisi — ir žaizdos pačios užsitraukia.
Combat Superiority|dmg,cc|Tu pats|||val:1d(sup):Manevrų kauliukas; val:8+pb+max(str, dex):Manevrų SK|Manevrams naudoji manevrų kauliukus (atsinaujina po trumpo poilsio).|Kiekvienas tavo judesys apgalvotas — finta, kirtis, parvertimas.
Student of War|passive|Tu pats||||=|Kalvėje ar dirbtuvėse išmokai amato tarp karo žygių.
Know Your Enemy|sense|1 padaras|||| Stebėdamas priešą 1 min sužinai, ar jis stipresnis ar silpnesnis dviem pasirinktais rodikliais.|Žvilgsnis į priešo laikyseną, ginklą ir randus — ir jau žinai, ko verta jo ranka.
Improved Combat Superiority|buff|Tu pats|||val:1d(sup):Manevrų kauliukas|Kauliukas tampa d10 (18 lyg. — d12).|Patirtis paverčia tavo manevrus dar pavojingesniais.
Relentless|buff|Tu pats||||Pradėjus kovą be manevrų kauliukų, atgauni vieną.|Net išsekęs randi jėgų dar vienam gudriam kirčiui.
Weapon Bond|util|Tu pats||||Ritualu susieji iki dviejų ginklų: negali būti nuginkluotas, papildomu veiksmu ginklas grįžta į ranką.|Tavo kardas iššoka iš makštų ir pats įskrenda į delną.
War Magic|dmg|1 padaras|Ginklo||atk:weapon; dmg:weapon|Veiksmu panaudojęs burtelį, papildomu veiksmu atakuoji ginklu.|Ugnies kibirkštis iš delno, o paskui — kirtis kardu.
Eldritch Strike|debuff|Pataikytas padaras|||their:Kitą tavo burtą iki tavo kito ėjimo pabaigos gelbėjasi su nepalankumu|Pataikius ginklu, priešo apsauga nuo tavo magijos susilpnėja.|Kirtis palieka ant priešo švytinčią runą.
Arcane Charge|move|Tu pats|30 pėd.|||Panaudojus Jėgų antplūdį, teleportuojiesi iki 30 pėd.|Sužimbi ir išnyksti — po akimirkos stovi priešui už nugaros.
Improved War Magic|dmg|1 padaras|Ginklo||atk:weapon; dmg:weapon|Veiksmu panaudojęs burtą, papildomu veiksmu atakuoji ginklu.|Burtas ir plienas susilieja į vieną nepertraukiamą judesį.

# --- Vienuolis ---
monk:Unarmored Defense|def|Tu pats|||val:10+dex+wis:ŠK be šarvų ir skydo|=|Lengvai išsisukinėji nuo smūgių, lyg nujaustum kiekvieną judesį iš anksto.
Martial Arts|dmg|1 padaras|5 pėd.||atk:martial; dmg:1d(ma)+max(str, dex):bludgeoning:Smūgis be ginklo ar vienuolio ginklu|VIK smūgiams; smūgio kauliukas didėja; po Atakos veiksmo — papildomu veiksmu dar vienas smūgis.|Tavo kumščiai ir kojos juda greičiau, nei akis spėja sekti — lyg šokis, tik mirtinas.
Ki|buff|Tu pats|||val:lvl:Ki taškai; val:8+pb+wis:Ki SK|Smūgių kruša (2 smūgiai papildomu veiksmu), Kantri gynyba (išsisukimas), Vėjo žingsnis (spurtas ar atsitraukimas, šuolis ×2).|Giliai įkvėpus pilve įsižiebia vidinė ugnis, ir kūnas tampa lengvas kaip plunksna.
Unarmored Movement|move|Tu pats||||=|Bėgi taip greitai, kad dulkės vos spėja pakilti iš po kojų.
Deflect Missiles|def|Tu pats|||val:1d10+dex+lvl:Žalos sumažinimas|Reakcija prieš nuotolinę ataką; sumažinus iki 0 — už 1 ki sviedi šovinį atgal.|Sugauni strėlę ore pirštais ir sviedi ją atgal šauliui.
Slow Fall|def|Tu pats|||val:5*lvl:Kritimo žalos sumažinimas|Reakcija krentant.|Krisdamas atsispiri nuo sienos, apsiverti ore ir lengvai nusileidi ant kojų.
Stunning Strike|cc|Pataikytas padaras|5 pėd.||dc:8+pb+wis; save:con:neg|Pataikius artimoje kovoje, už 1 ki taikinys apsvaigsta iki tavo kito ėjimo pabaigos.|Tikslus smūgis į nervinį mazgą — priešas sustingsta, nesuprasdamas, kas atsitiko.
Ki-Empowered Strikes|dmg|Tu pats||||Smūgiai be ginklo laikomi magiškais.|Tavo kumščiai švyti vidine jėga, pramušančia net magiškas apsaugas.
Stillness of Mind|def|Tu pats||||Veiksmu nutrauki savo apžavėjimą ar išgąstį.|Užmerki akis, įkvepi — ir svetimi kerai nuslysta kaip vanduo nuo akmens.
Purity of Body|def|Tu pats||||Imunitetas ligoms ir nuodams.|Vidinė ki tėkmė išvalo kūną nuo bet kokių nuodų.
Tongue of the Sun and Moon|social|Tu pats||||Supranti visas kalbas ir esi suprantamas.|Tavo žodžiai pasiekia kiekvieną širdį, kokia kalba ji bekalbėtų.
Diamond Soul|def|Tu pats|||selfsave:any:Visi gelbėjimosi metimai su ĮP, nepavykus — už 1 ki permeti|Įgudimas visiems gelbėjimosi metimams.|Tavo dvasia kieta kaip deimantas — nė vienas kerėjimas jos neperskelia.
monk:Timeless Body|passive|Tu pats||||Nebesensti nuo laiko; nereikia maisto ir vandens.|Kūnas sustoja laike — tik akys liudija, kiek daug matei.
Empty Body|def|Tu pats||||Už 4 ki — 1 min nematomas ir atsparus visai žalai (išskyrus jėgos); už 8 ki — Astralinė kelionė.|Kūnas tampa permatomas kaip rūkas, ir smūgiai praeina kiaurai.
Perfect Self|buff|Tu pats||||Pradėjus kovą be ki, atgauni 4 ki taškus.|Tobula ramybė: kiekviena kova prasideda nuo gilaus, švaraus įkvėpimo.
Open Hand Technique|cc|Smūgių krušos pataikytas padaras|5 pėd.||dc:8+pb+wis; save:dex:Parvertimas — pavykus nepargriūna; save:str:Nustūmimas 15 pėd. — pavykus nenustumiamas|Kiekvienam Smūgių krušos pataikymui: parverti, nustumi arba atimi reakcijas.|Delnas smogia į krūtinę — priešas skrieja atgal kaip lapas vėjyje.
Wholeness of Body|heal|Tu pats|||heal:3*lvl|Veiksmu, kartą per ilgą poilsį.|Sėdi ramiai, ir žaizdos pačios užsiveria nuo vidinės šviesos.
Tranquility|def|Tu pats|||dc:8+pb+wis; save:wis:Puolantis tave turi išsigelbėti — kitaip renkasi kitą taikinį|Po ilgo poilsio tave saugo Šventovė, kol pats nepuoli.|Aplink tave tvyro tokia ramybė, kad priešai dvejoja kelti ginklą.
Quivering Palm|dmg|Pataikytas padaras|5 pėd.||dc:8+pb+wis; save:con:Pavykus — 10d10 nekrozinė žala, nepavykus krenta iki 0 gyvybių; dmg:10d10:necrotic:Pavykus gelbėjimuisi|Už 3 ki pataikius sukeli virpesius; vėliau veiksmu juos paleidi.|Lengvas delno prisilietimas — ir po kelių dienų priešo širdis tiesiog sustoja.
Shadow Arts|util|Tu pats||||Už 2 ki: Tamsa, Tamsoregė, Be pėdsakų ar Tyla; Mažoji iliuzija (burtelis).|Šešėliai susirenka aplink tave ir paklūsta kaip šunys.
Shadow Step|move|Tu pats|60 pėd.|||Papildomu veiksmu iš šešėlio į šešėlį; pranašumas kitai artimos kovos atakai.|Įžengi į šešėlį ir išlendi iš kito — tiesiai priešui už nugaros.
Cloak of Shadows|def|Tu pats||||Tamsoje veiksmu tampi nematomas.|Tamsa apsigaubia tave kaip apsiaustas — tu tiesiog išnyksti.
Opportunist|dmg|Padaras šalia|5 pėd.||atk:martial; dmg:1d(ma)+max(str, dex):bludgeoning|Reakcija: kai kitas pataiko padarą šalia tavęs — tu jį atakuoji.|Pastebėjęs atsivėrusį plyšį, smogi akimirksniu.
Disciple of the Elements|dmg,util|Pagal discipliną|||val:8+pb+wis:Ki SK|Ki paverti stichijų magija (pvz., ugnies gyvatės iltys, vandens botagas ir kt.).|Ugnis išsiveržia iš kumščio, vanduo virsta botagu — tavo judesiai šaukia stichijas.

# --- Paladinas ---
Divine Sense|sense|Tu pats|60 pėd.||val:1+max(0, cha):Kartų per ilgą poilsį|Veiksmu iki kito ėjimo pabaigos jauti dangiškuosius, velnius ir numirėlius.|Užmerki akis ir jauti: šventumas kvepia smilkalais, blogis — sieros dvoku.
Lay on Hands|heal|1 padaras (prisilietimas)|||val:5*lvl:Gydymo atsarga|Veiksmu gydai iš atsargos; už 5 taškus išgydai ligą ar nuodus.|Uždedi rankas — iš delnų sklinda šiluma ir šviesa, sutraukianti žaizdas.
Divine Smite|dmg|Pataikytas padaras|||dmg:2d8:radiant:Su 1 lygio krūviu (+1d8 už lygį, iki 5d8); dmg:1d8:radiant:Papildomai prieš numirėlius ir velnius|Pataikius artimoje kovoje, eikvoji krūvį.|Ginklas sužimba šventa šviesa ir smogia su dievišku griausmu.
Divine Health|def|Tu pats||||Imunitetas ligoms.|Dievo palaima saugo tavo kūną nuo bet kokio maro.
Aura of Protection|def|Tu ir sąjungininkai auroje|10 pėd.||val:max(1, cha):Gelbėjimosi metimų priedas|=|Aplink tave švyti šilta šviesa — draugai jaučiasi saugūs šalia tavęs.
Aura of Courage|def|Tu ir sąjungininkai auroje|10 pėd.|||Tavęs ir šalia esančių sąjungininkų negalima išgąsdinti, kol esi sąmoningas.|Šalia tavęs net bailys stovi tvirtai.
Improved Divine Smite|dmg|Pataikytas padaras|||dmg:1d8:radiant:Prie kiekvieno artimos kovos pataikymo|Kiekvienas artimos kovos pataikymas — papildoma spinduliavimo žala.|Kiekvienas tavo smūgis spinduliuoja dievišką šviesą.
Cleansing Touch|heal|1 padaras|||val:max(1, cha):Kartų per ilgą poilsį|Veiksmu nutrauki vieną burtą sau ar kitam.|Prisilietimu ištirpdai prakeiksmą lyg sniegą saulėje.
Oath Spells|util|Tu pats||||Priesaikos burtai visada paruošti.|Priesaika atveria tau dievo dovanotus burtus.
Channel Divinity|util|Tu pats||||Priesaikos dieviškoji galia.|Iškeli ginklą ar simbolį — per tave prabyla tavo priesaika.
devotion:Channel Divinity|buff|Tu pats|||val:max(1, cha):Atakos priedas (Šventasis ginklas)|Šventasis ginklas: 1 min ginklas švyti; Nešvariųjų išvaikymas: velniai ir numirėliai bėga (IŠM).|Ginklas nušvinta šventa šviesa, o velniai traukiasi nuo tavo žvilgsnio.
ancients:Channel Divinity|cc|1 padaras|10 pėd.||dc:8+pb+cha; save:str:Pavykus nesukaustomas (gali rinktis VIK)|Gamtos rūstybė: vijokliai sukausto; Netikinčiųjų išvaikymas: laumės ir velniai bėga.|Iš žemės išsiveržia spektriniai vijokliai ir apsiveja priešą.
vengeance:Channel Divinity|buff|1 padaras|10 pėd.|||Priešiškumo įžadas: 1 min pranašumas atakoms prieš taikinį; Priešo prakeikimas: priešas sustingsta iš baimės (IŠM).|Prisieki sunaikinti priešą — ir tavo akyse jis švyti kaip taikinys.
Aura|def|Tu ir sąjungininkai auroje|10 pėd.|||Priesaikos aura (žr. priesaikos aprašą).|Aplink tave jaučiama tavo priesaikos jėga.
Oath Feature|passive|Tu pats||||15 lygio priesaikos savybė.|Priesaika tampa tavo antra prigimtimi.
Capstone|buff|Tu pats||||20 lygio priesaikos virsmas (1 min, kartą per ilgą poilsį).|Tu sušvinti kaip dievo pasiuntinys — sparnai, šviesa ar keršto šešėlis.

# --- Šaulys ---
Favored Enemy|sense,social|Pasirinkto tipo priešai||||Pranašumas juos sekant ir prisimenant apie juos; papildoma kalba.|Žinai jų pėdsakus, kvapą ir įpročius kaip savo delną.
Natural Explorer|move,sense|Tu pats||||Gimtajame kraštovaizdyje keliauji greitai, nepasiklysti, randi dvigubai maisto.|Giria tau kaip namai: kiekvienas takas ir brastas pažįstamas.
Primeval Awareness|sense|Tu pats|1 mylia (6 — gimtojoje vietovėje)|||Už burtų krūvį jauti aberacijas, dangiškuosius, slibinus, stichijas, laumes, velnius ir numirėlius.|Klausaisi girios — ir ji pasakoja apie svetimas būtybes.
Hide in Plain Sight|util|Tu pats|||val:10:Sėlinimo priedas, kol nejudi|Per 1 min pasiruošęs maskuojiesi.|Purvas, samanos ir lapai paverčia tave miško dalimi.
Vanish|util|Tu pats||||Slėpimasis — papildomu veiksmu; nepalieki pėdsakų.|Mirktelėjus akimis tavęs jau nebėra.
Feral Senses|sense|Tu pats|30 pėd.|||Atakuoji nematomus be nepalankumo; jauti juos šalia.|Jauti priešo kvapą ir kvėpavimą net tamsoje.
Foe Slayer|dmg|Prisiekęs priešas|||val:wis:Priedas atakai arba žalai (kartą per ėjimą)|=|Tavo strėlė randa kiekvieno priešo silpniausią vietą.
Hunter's Prey|dmg|1 padaras|Ginklo||dmg:1d8:weapon:Kolosų žudikas — jau sužeistam (kartą per ėjimą)|Kolosų žudikas, Milžinų žudikas (reakcija prieš Didelius) arba Ordų laužytojas (papildoma ataka gretimam).|Tu žinai, kaip nugalėti milžiną — kirsti į kelį, o paskui į širdį.
Defensive Tactics|def|Tu pats||||Pabėgimas iš apsupties, Gynyba nuo daugybinių atakų (+4 ŠK) arba Plieninė valia (pranašumas prieš išgąstį).|Išmokai išsisukti iš apsupties ir atremti gaujos puolimą.
Multiattack|dmg|Padarai plote|Ginklo|10 pėd. spindulys arba 5 pėd. aplink|atk:weapon; dmg:weapon|Strėlių salvė — nuotolinė ataka kiekvienam plote; Sūkurio ataka — artima ataka kiekvienam šalia.|Strėlių lietus ar plieno sūkurys — priešai krenta vienu metu.
Superior Hunter's Defense|def|Tu pats||||Išsisukinėjimas, Atsispyrimas bangai arba Nepaprastas išsisukimas.|Joks priešas nebegali tavęs užklupti netikėtai.
Ranger's Companion|summon|Žvėris palydovas||||Žvėris (CR ¼ ar mažiau) kovoja kartu; veikia tavo įsakymu; prideda tavo ĮP.|Šalia tavęs tyliai žingsniuoja vilkas, o virš galvos sklendžia sakalas.
Exceptional Training|buff|Žvėris palydovas||||Papildomu veiksmu įsakai spurtą, atsitraukimą, išsisukimą ar pagalbą; jo atakos magiškos.|Užtenka švilptelėti — ir tavo žvėris jau žino, ką daryti.
Bestial Fury|dmg|Žvėris palydovas||||Įsakius atakuoti, palydovas atakuoja du kartus.|Tavo žvėris puola dvigubu įniršiu.
Share Spells|buff|Tu ir palydovas|30 pėd.|||Burtas, taikomas tau, gali paveikti ir palydovą.|Tarp tavęs ir žvėries pulsuoja ta pati magija.

# --- Plėšikas ---
Sneak Attack|dmg|1 padaras|Ginklo||atk:weapon; dmg:(ceil(lvl/2))d6:weapon:Papildoma žala (kartą per ėjimą)|Su pranašumu arba kai sąjungininkas šalia taikinio; tik vikriu ar nuotoliniu ginklu.|Akimirka, kai priešas nusisuka — ir tavo peilis randa plyšį tarp šonkaulių.
Thieves' Cant|social|Tu pats||||=|Ženklas kreida ant tvoros, mirktelėjimas, keistas žodis — ir saviškiai supranta.
Cunning Action|move|Tu pats||||Papildomu veiksmu — spurtas, atsitraukimas arba slėpimasis.|Žaibiškai išsprūsti, pasislepi ar dingsti už kampo.
Uncanny Dodge|def|Tu pats||||Reakcija: perpus sumažini matomo puolėjo atakos žalą.|Paskutinę akimirką pasisuki, ir ašmenys vos brūkšteli.
Reliable Talent|buff|Tu pats|||val:10:Mažiausias d20 rezultatas įgudusiems patikrinimams|=|Tavo įgūdžiai tokie patikimi, kad nesėkmė tiesiog neįmanoma.
Blindsense|sense|Tu pats|10 pėd.|||Jauti paslėptus ir nematomus padarus šalia, jei girdi.|Ausys gaudo kiekvieną šnaresį — net užsimerkęs žinai, kas šalia.
Slippery Mind|def|Tu pats|||selfsave:wis|=|Svetimos mintys nuslysta nuo tavo proto kaip lietus nuo stogo.
Elusive|def|Tu pats||||Atakos prieš tave negali turėti pranašumo, kol nesi bejėgis.|Nė vienas priešas negali tavęs užklupti — tu visada kitur.
Stroke of Luck|buff|Tu pats||||Prašovus — paverti pataikymu; nepavykus patikrinimui — d20 laikomas 20. Kartą per trumpą poilsį.|Kai viskas atrodo prarasta, Laima tau nusišypso.
Fast Hands|util|Tu pats||||Papildomu veiksmu: Rankų miklumas, vagies įrankiai ar daikto panaudojimas.|Tavo pirštai juda greičiau nei akys — piniginė jau tavo.
Second-Story Work|move|Tu pats|||val:dex:Ilgesnis šuolis (pėdos)|Laipiodamas nesugaišti papildomo judėjimo.|Lyg katė lipi sienomis ir šokinėji stogais.
Supreme Sneak|util|Tu pats|||check:stealth:Sėlinimas su pranašumu (judant ne daugiau nei pusę greičio)|=|Žingsniuoji taip tyliai, kad net šunys nesubunda.
Use Magic Device|util|Tu pats||||Ignoruoji klasės, rasės ir lygio reikalavimus magiškiems daiktams.|Nesvarbu, kam skirtas daiktas — tu išsiaiškinsi, kaip jis veikia.
Thief's Reflexes|buff|Tu pats||||Pirmąjį kovos raundą — du ėjimai (antrasis — iniciatyva −10).|Pirmą kovos akimirką tu spėji du kartus.
Assassinate|dmg|Dar neveikęs padaras|Ginklo||atk:weapon; their:Užkluptas — tavo pataikymas automatiškai kritinis|Pranašumas atakoms prieš dar neveikusius.|Priešas net nespėja suprasti, kad kova jau prasidėjo.
Infiltration Expertise|social|Tu pats||||Per 7 d. ir 25 auksinius susikuri patikimą netikrą tapatybę.|Naujas vardas, nauji popieriai, nauja praeitis — ir niekas neįtaria.
Impostor|social|Stebimas asmuo|||contest:deception/insight|Tiksliai mėgdžioji kito kalbą, raštą ir elgesį; pranašumas apgaulei.|Tavo balsas, eisena ir raštas — tikslios kito žmogaus kopijos.
Death Strike|dmg|Užkluptas padaras|Ginklo||atk:weapon; dc:8+pb+dex; save:con:Pavykus — įprasta žala, nepavykus — dviguba|Pirmą kovos raundą pataikius užkluptam.|Vienas tikslus dūris — ir priešas sukniumba be garso.
Mage Hand Legerdemain|util|Daiktas ar padaras|30 pėd.||contest:sleightOfHand/perception|Nematoma Mago ranka vagia ir padeda daiktus, atrakina spynas; valdai papildomu veiksmu.|Nematomi pirštai išsega piniginę, kol tu šypsodamasis kalbiesi.
Magical Ambush|debuff|Taikinys|||their:Gelbėjasi nuo tavo burto su nepalankumu|Kai buri iš slėptuvės.|Iš šešėlio paleistas burtas užklumpa nepasiruošusį.
Versatile Trickster|buff|1 padaras šalia Mago rankos|5 pėd.|||Papildomu veiksmu pranašumas atakoms prieš taikinį.|Nematoma ranka timpteli priešą už apsiausto — jis atsivėrė.
Spell Thief|util|Tave užkerėjęs padaras|||their:Gelbėjasi savo burtų savybe prieš tavo burtų SK|Reakcija: burtas tavęs nepaveikia, o tu 8 val. gali jį burti pats.|Ištiesi ranką ir išsiurbi priešo burtą lyg dūmą.

# --- Kerėtojas ---
Font of Magic|util|Tu pats|||val:lvl:Kerėjimo taškai|Kerėjimo taškus keiti į krūvius ir atgal.|Magija verda tavo kraujyje ir liejasi per kraštus.
Metamagic|util|Tu pats||||Kerėjimo taškais keiti burtų savybes (žr. pasirinkimus).|Lenki ir tempi burtą kaip karštą stiklą.
Sorcerous Restoration|util|Tu pats|||val:4:Kerėjimo taškai po trumpo poilsio|=|Trumpas atokvėpis — ir magija vėl kunkuliuoja.
Dragon Ancestor|social|Tu pats||||Slibinų kalba; dviguba ĮP CHA patikrinimams su slibinais.|Ant odos kartais sužiba žvynelių atšvaitai.
Draconic Resilience|def|Tu pats|||val:13+dex:ŠK be šarvų|=|Odą dengia ploni, kieti slibino žvynai.
Elemental Affinity|dmg|Tu pats|||val:cha:Prie protėvio stichijos burtų žalos|Už 1 kerėjimo tašką — 1 val. atsparumas tai stichijai.|Tavo protėvio stichija veržiasi per tavo burtus.
Dragon Wings|move|Tu pats||||Papildomu veiksmu išskleidi sparnus — skrydžio greitis lygus ėjimo.|Iš nugaros išsiskleidžia didžiuliai žvynuoti sparnai.
Draconic Presence|cc,social|Padarai aplink|60 pėd.||save:wis:neg|Už 5 kerėjimo taškus — 1 min apžavi arba išgąsdini.|Aplink tave sklinda slibino didybė — vieni klaupia, kiti bėga.
Wild Magic Surge|util|Tu pats|||val:1d20:Panaudojus 1 ar aukštesnio lygio burtą (1 — antplūdis); val:1d100:Antplūdžio lentelė|Magija kartais išsiveržia savo valia.|Magija išsiveržia pati — kartais gėlėmis, kartais ugnimi.
Tides of Chaos|buff|Tu pats||||Kartą per ilgą poilsį — pranašumas vienam metimui.|Užsikabini už chaoso bangos ir leidi jai nešti sėkmę.
Bend Luck|buff,debuff|Matomas padaras|||bonus:1d4:Prideda arba atima iš jo metimo (2 kerėjimo taškai)|Reakcija.|Spragteli pirštais — ir kauliukas apsiverčia kita puse.
Controlled Chaos|util|Tu pats||||Antplūdžio lentelėje meti du kartus ir renkiesi.|Chaosas tau paklūsta — bent truputį.
Spell Bombardment|dmg|Tu pats||||Išmetus didžiausią žalos kauliuko reikšmę, metamas dar vienas toks kauliukas (kartą per ėjimą).|Tavo burtai sprogsta stipriau nei turėtų.

# --- Raganius ---
Pact Magic|util|Tu pats|||val:8+pb+mod:Burtų SK (taikiniai gelbėjasi prieš jį); val:pb+mod:Burto atakos premija|Visi krūviai to paties lygio ir atsinaujina po trumpo poilsio.|Globėjo dovanota galia pulsuoja tavyje kaip svetima širdis.
Eldritch Invocations|buff|Tu pats||||Mistiniai užkalbėjimai (žr. pasirinkimus).|Ant odos išryškėja globėjo ženklai, suteikiantys naujų galių.
Pact Boon|util|Tu pats||||Sandėrio dovana (žr. pasirinkimą).|Globėjas įteikia dovaną — ginklą, knygą ar ištikimą dvasią palydovę.
Mystic Arcanum|util|Tu pats||||Po vieną 6, 7, 8, 9 lygio burtą kartą per ilgą poilsį.|Globėjas atskleidžia tau paslaptį, kurią moka tik dievai.
Eldritch Master|util|Tu pats||||Kartą per ilgą poilsį per 1 min atgauni visus sandėrio krūvius.|Maldauji globėjo — ir jis vėl pripildo tave galia.
Fey Presence|cc|Padarai kube|10 pėd. kubas nuo tavęs||save:wis:neg|Veiksmu apžavi arba išgąsdini iki tavo kito ėjimo pabaigos; kartą per trumpą poilsį.|Akimirkai tampi tokia gražia ar baisia kaip pati laumė.
Misty Escape|def,move|Tu pats|60 pėd.|||Reakcija gavus žalos: tampi nematomas ir teleportuojiesi.|Ištirpsti sidabriniame rūke ir dingsti iš akių.
Beguiling Defenses|def|Tave kerintis padaras|||save:wis:Pavykus išvengia, nepavykus 1 min apžavėtas tavęs|Imunitetas apžavams; reakcija atsuki apžavą atgal.|Svetimi kerai atšoka nuo tavęs ir apgaubia patį kerėtoją.
Dark Delirium|cc|1 padaras|60 pėd.||save:wis:neg|1 min apžavi ar išgąsdini; taikinys pasiklysta iliuzinėje laumių karalystėje.|Priešas staiga atsiduria rūke apgaubtame miške ir nebegirdi pasaulio.
Dark One's Blessing|def|Tu pats|||thp:max(1, cha+lvl):Numušus priešą iki 0|=|Kiekvienas kritęs priešas pripildo tave tamsios jėgos.
Dark One's Own Luck|buff|Tu pats|||bonus:1d10:Prie savo patikrinimo ar gelbėjimosi|Kartą per trumpą poilsį.|Velnias pasirūpina, kad jo skolininkas neišeitų per anksti.
Fiendish Resilience|def|Tu pats||||Po poilsio pasirenki žalos tipą, kuriam esi atsparus.|Tavo oda įgauna pragaro tvirtumo.
Hurl Through Hell|dmg|Pataikytas padaras|||dmg:10d10:psychic:Grįžus (ne velniams)|Pataikius ataka, taikinys iki tavo kito ėjimo pabaigos nusiunčiamas per pragarą.|Priešas dingsta liepsnose ir grįžta rėkdamas iš siaubo.
Awakened Mind|social|1 padaras|30 pėd.|||Telepatiškai kalbiesi su bet kuo, kas moka kalbą.|Tavo mintys skamba svetimoje galvoje lyg jo paties.
Entropic Ward|def|Tave atakuojantis padaras|||their:Atakuoja su nepalankumu, prašovus tavo kita ataka prieš jį — su pranašumu|Reakcija, kartą per trumpą poilsį.|Puolėjo kardas nuslysta, lyg pasaulis pats pasislinktų.
Thought Shield|def|Tu pats||||Tavo mintys neperskaitomos; atsparumas psichinei žalai; ją padaręs gauna tiek pat.|Tavo protas apsuptas tamsios jūros, kurioje paskęsta svetimi žvilgsniai.
Create Thrall|cc|Bejėgis humanoidas|Prisilietimas|||Prisilietimu apžavi, kol nutrauks Prakeiksmo nuėmimas; telepatija.|Prisilieti prie kaktos — ir jo akyse įsikuria tavo valia.

# --- Burtininkas ---
Arcane Recovery|util|Tu pats|||val:ceil(lvl/2):Atgaunamų krūvių lygių suma (ne 6+ lygio)|Kartą per dieną po trumpo poilsio.|Atsiverti burtų knygą, ir raidės pripildo tave magija.
Spell Mastery|util|Tu pats||||Po vieną 1 ir 2 lygio burtą buri be krūvio.|Šiuos burtus moki taip gerai, kad jie nebeeikvoja jėgų.
Signature Spells|util|Tu pats||||Du 3 lygio burtai visada paruošti; kiekvieną iš jų kartą per trumpą poilsį buri be krūvio.|Tavo vardas siejamas su šiais burtais — jie tavo parašas.
School Savant|util|Tu pats||||Savo mokyklos burtus perrašai į knygą perpus pigiau ir greičiau.|Tavo mokyklos burtai lengvai įsirašo į knygą, lyg patys žinotų kelią.
School Feature|passive|Tu pats||||Mokyklos savybė (žr. mokyklos aprašą).|Tavo tradicijos paslaptys atsiskleidžia vis giliau.
School Capstone|passive|Tu pats||||14 lygio mokyklos viršūnė.|Tampi savo mokyklos meistru, apie kurį kalba kiti burtininkai.

# --- Išradėjas ---
Artisan's Tools|passive|Tu pats||||=|Įrankiai tavo rankose — tarsi pirštų tęsinys.
Magical Tinkering|util|Mažas daiktas|Prisilietimas|||Įdedi į daiktą šviesą, įrašytą žinią, kvapą ar vaizdą.|Varinis žiedas sužiba, o sagutė ima groti melodiją.
Infuse Item|buff|Daiktai||||Suteiki daiktams magiškų patobulinimų — infuzijų (žr. pasirinkimus).|Ant daikto išryškėja švytinčios grandinės ir runos.
The Right Tool for the Job|util|Tu pats||||Per valandą pasigamini bet kuriuos amatininko įrankius.|Iš krūvos laužo surenki būtent tą įrankį, kurio reikia.
Tool Expertise|passive|Tu pats||||Dviguba ĮP visiems įrankių patikrinimams.|Tavo meistriškumas — legenda tarp amatininkų.
Flash of Genius|buff|Tu ar sąjungininkas|30 pėd.||bonus:max(1, int):Prie patikrinimo ar gelbėjimosi|Reakcija; INT kartų per ilgą poilsį.|Šūkteli patarimą — ir draugas suranda išeitį.
Magic Item Adept|util|Tu pats||||Prisiderini prie 4 daiktų; įprastus ir retesnius gamini greičiau ir pigiau.|Magiški daiktai tau atsiveria kaip seni pažįstami.
Spell-Storing Item|util|Daiktas|||val:2*max(1, int):Panaudojimų|Įrašai 1–2 lygio burtą; laikantis gali jį paleisti.|Lazdelėje sužimba įrašytas burtas, laukiantis savo valandos.
Magic Item Savant|util|Tu pats||||Prisiderini prie 5 daiktų; ignoruoji reikalavimus.|Joks magiškas daiktas tau nebėra paslaptis.
Magic Item Master|util|Tu pats||||Prisiderini prie 6 daiktų.|Esi apkabinėtas magiškais daiktais kaip kalvio dirbtuvė įrankiais.
Soul of Artifice|def|Tu pats||||+1 gelbėjimuisi už kiekvieną prisiderintą daiktą; nukritus iki 0 — sunaikini infuziją ir lieki su 1 gyvybe.|Tavo išradimai saugo tave lyg gyvi.
Experimental Elixir|heal,buff|Gerianti būtybė|||heal:2d4+int:Gydomasis eliksyras; val:1d6:Atsitiktinis eliksyras|Po ilgo poilsio sukuri eliksyrą: gydymas, greitis, atsparumas, skrydis, permaina.|Buteliuke burbuliuoja mirgantis skystis, keičiantis spalvą.
Specialist Feature|passive|Tu pats||||Specialisto savybė (žr. specializacijos aprašą).|Tavo išradimai tampa vis gudresni.
Specialist Capstone|passive|Tu pats||||15 lygio specializacijos viršūnė.|Tavo kūrinys — šedevras, apie kurį kalbės kalviai.
Tools of the Trade|passive|Tu pats||||=|Kalvio priekalas tau — kaip altorius.
Arcane Armor|def|Tu pats||||Šarvai tampa magiški, be JĖG reikalavimo, tarnauja kaip židinys.|Šarvų plokštės sušvinta runomis ir prigula prie kūno lyg antra oda.
Eldritch Cannon|dmg,def|Priešai ar sąjungininkai prie patrankos|60 pėd.||dc:8+pb+int; save:dex:Liepsnosvaidis — pavykus perpus žalos; dmg:2d8:fire:Liepsnosvaidis (15 pėd. kūgis); atk; dmg:2d8:force:Jėgos balista; thp:1d8+int:Apsauga (10 pėd. aplink)|Papildomu veiksmu valdai mistinę patranką.|Ant trikojo sužioruoja mažytė patranka, iš kurios vamzdžio rūksta mėlyni dūmai.
Battle Ready|dmg|1 padaras|Ginklo||atk:weapon|Magiškais ginklais atakuoji INT vietoj JĖG ar VIK.|Tavo protas valdo ginklą tiksliau nei raumenys.
Steel Defender|summon,def|Plieninis gynėjas|||atk; dmg:1d8+pb:force:Gynėjo smūgis|Mechaninis palydovas kovoja, reakcija trukdo priešo atakoms, gydo save.|Šalia tavęs girgždėdamas žingsniuoja plieninis šuo švytinčiomis akimis.
Abjuration Savant|util|Tu pats||||=|Aplink tave sužimba ir užgęsta melsvi apsauginiai ženklai.
Arcane Ward|def|Tu pats||||=|Aplink tave sužimba ir užgęsta melsvi apsauginiai ženklai.
Projected Ward|def|Tu pats||||=|Aplink tave sužimba ir užgęsta melsvi apsauginiai ženklai.
Improved Abjuration|util|Tu pats||||=|Aplink tave sužimba ir užgęsta melsvi apsauginiai ženklai.
Spell Resistance|def|Tu pats||||=|Aplink tave sužimba ir užgęsta melsvi apsauginiai ženklai.
Conjuration Savant|util|Tu pats||||=|Oras sutirštėja, ir iš niekur atsiranda tai, ko reikia.
Minor Conjuration|util|Tu pats||||=|Oras sutirštėja, ir iš niekur atsiranda tai, ko reikia.
Benign Transposition|move|Tu pats||||=|Oras sutirštėja, ir iš niekur atsiranda tai, ko reikia.
Focused Conjuration|util|Tu pats||||=|Oras sutirštėja, ir iš niekur atsiranda tai, ko reikia.
Durable Summons|util|Tu pats||||=|Oras sutirštėja, ir iš niekur atsiranda tai, ko reikia.
Divination Savant|util|Tu pats||||=|Laimos siūlai trumpam tampa matomi tavo akims.
Portent|buff|Tu pats||||=|Laimos siūlai trumpam tampa matomi tavo akims.
Expert Divination|util|Tu pats||||=|Laimos siūlai trumpam tampa matomi tavo akims.
The Third Eye|util|Tu pats||||=|Laimos siūlai trumpam tampa matomi tavo akims.
Greater Portent|buff|Tu pats||||=|Laimos siūlai trumpam tampa matomi tavo akims.
Enchantment Savant|util|Tu pats||||=|Tavo balsas tampa šiltas ir neatsispiriamas.
Hypnotic Gaze|cc|Tu pats||||=|Tavo balsas tampa šiltas ir neatsispiriamas.
Instinctive Charm|def|Tu pats||||=|Tavo balsas tampa šiltas ir neatsispiriamas.
Split Enchantment|util|Tu pats||||=|Tavo balsas tampa šiltas ir neatsispiriamas.
Alter Memories|util|Tu pats||||=|Tavo balsas tampa šiltas ir neatsispiriamas.
Evocation Savant|util|Tu pats||||=|Delnuose sutvinksta gryna stichijų jėga.
Sculpt Spells|util|Tu pats||||=|Delnuose sutvinksta gryna stichijų jėga.
Potent Cantrip|dmg|Tu pats||||=|Delnuose sutvinksta gryna stichijų jėga.
Empowered Evocation|dmg|Tu pats||||=|Delnuose sutvinksta gryna stichijų jėga.
Overchannel|dmg|Tu pats||||=|Delnuose sutvinksta gryna stichijų jėga.
Illusion Savant|util|Tu pats||||=|Tikrovė sumirga, ir niekas nebežino, kas tikra.
Improved Minor Illusion|util|Tu pats||||=|Tikrovė sumirga, ir niekas nebežino, kas tikra.
Malleable Illusions|util|Tu pats||||=|Tikrovė sumirga, ir niekas nebežino, kas tikra.
Illusory Self|def|Tu pats||||=|Tikrovė sumirga, ir niekas nebežino, kas tikra.
Illusory Reality|util|Tu pats||||=|Tikrovė sumirga, ir niekas nebežino, kas tikra.
Necromancy Savant|util|Tu pats||||=|Pajunti šaltą Giltinės alsavimą ir moki juo naudotis.
Grim Harvest|util|Tu pats||||=|Pajunti šaltą Giltinės alsavimą ir moki juo naudotis.
Undead Thralls|util|Tu pats||||=|Pajunti šaltą Giltinės alsavimą ir moki juo naudotis.
Inured to Undeath|def|Tu pats||||=|Pajunti šaltą Giltinės alsavimą ir moki juo naudotis.
Command Undead|cc|Tu pats||||=|Pajunti šaltą Giltinės alsavimą ir moki juo naudotis.
Transmutation Savant|util|Tu pats||||=|Medžiaga po tavo pirštais minkštėja ir keičia pavidalą.
Minor Alchemy|util|Tu pats||||=|Medžiaga po tavo pirštais minkštėja ir keičia pavidalą.
Transmuter's Stone|util|Tu pats||||=|Medžiaga po tavo pirštais minkštėja ir keičia pavidalą.
Shapechanger|util|Tu pats||||=|Medžiaga po tavo pirštais minkštėja ir keičia pavidalą.
Master Transmuter|util|Tu pats||||=|Medžiaga po tavo pirštais minkštėja ir keičia pavidalą.
Training in War and Song|util|Tu pats||||=|Kardas sukasi kaip šokio partneris, o burtai skamba su kiekvienu žingsniu.
Bladesong|buff|Tu pats||||=|Kardas sukasi kaip šokio partneris, o burtai skamba su kiekvienu žingsniu.
Song of Defense|def|Tu pats||||=|Kardas sukasi kaip šokio partneris, o burtai skamba su kiekvienu žingsniu.
Song of Victory|dmg|Tu pats||||=|Kardas sukasi kaip šokio partneris, o burtai skamba su kiekvienu žingsniu.
Wizardly Quill|util|Tu pats||||=|Plunksna rašo pati, o knygos puslapiai šnibžda atsakymus.
Awakened Spellbook|util|Tu pats||||=|Plunksna rašo pati, o knygos puslapiai šnibžda atsakymus.
Manifest Mind|util|Tu pats||||=|Plunksna rašo pati, o knygos puslapiai šnibžda atsakymus.
Master Scrivener|util|Tu pats||||=|Plunksna rašo pati, o knygos puslapiai šnibžda atsakymus.
One with the Word|def|Tu pats||||=|Plunksna rašo pati, o knygos puslapiai šnibžda atsakymus.
Arcane Deflection|def|Tu pats||||=|Magija tampa skydu ir kardu tuo pačiu metu.
Tactical Wit|buff|Tu pats||||=|Magija tampa skydu ir kardu tuo pačiu metu.
Power Surge|dmg|Tu pats||||=|Magija tampa skydu ir kardu tuo pačiu metu.
Durable Magic|def|Tu pats||||=|Magija tampa skydu ir kardu tuo pačiu metu.
Deflecting Shroud|dmg|Tu pats||||=|Magija tampa skydu ir kardu tuo pačiu metu.
`);
