import { parseAbilityRows } from './types';

/**
 * Class and subclass feature cards. Lookup order: `${subclassId}:${en}`, `${classId}:${en}`, `${en}`.
 * Effect "=" falls back to the feature's own summary.
 * key | kinds | target | range | area | roll | effect | visual
 */
export const FEATURE_CARDS = parseAbilityRows(`
# --- Bendros ---
Ability Score Improvement|passive|Savęs||||+2 vienai arba +1 dviem savybėms, arba talentas (feat).|Treniruotės, mūšiai ir patirtis palieka žymę — tampi stipresnis, vikresnis ar išmintingesnis.
Spellcasting|util|Savęs|||val:8+pb+mod:Burtų SK (taikiniai gelbėjasi prieš jį); val:pb+mod:Burto atakos premija|Kerti burtus; SK ir atakos premija priklauso nuo burtų savybės ir MP.|Žodžiai, gestai ir židinys sujungia tavo valią su magijos audiniu — ore suvirpa nematomos gijos.
Extra Attack|dmg|1–2 padarai|Ginklo||atk:weapon; dmg:weapon|Atakos veiksmu atakuoji du kartus.|Vienu sklandžiu judesiu kerti du kartus — antras smūgis seka, kol priešas dar atsigauna nuo pirmo.
Expertise|passive|Savęs||||Dviguba įgudimo premija pasirinktiems įgūdžiams.|Šitą darai taip gerai, kad kiti gali tik stebėtis.
Fighting Style|buff|Savęs||||Pasirinktas kovos stilius (žr. pasirinkimą žemiau).|Metų metai pratybų suformavo tavo kovos būdą — jis matyti kiekviename judesyje.
Bonus Proficiencies|passive|Savęs||||=|Nauji mokytojai, nauji ginklai ir šarvai — rankos greitai pripranta.
Bonus Proficiency|passive|Savęs||||=|Šventyklos ginklininkai išmokė tave nešioti sunkesnį plieną.
Tool Proficiency|passive|Savęs||||=|Rankos įgudo prie amato įrankių — kiekvienas judesys tikslus.
Bonus Cantrip|util|Savęs||||=|Mažas stebuklas, kuris tau tapo toks pat natūralus kaip kvėpavimas.
Land's Stride|move|Savęs||||Nemagiškas sunkus reljefas nelėtina, augalai nekliudo; pranašumas gelbėtis nuo magiškų augalų.|Brūzgynai prasiskiria, o vijokliai atsitraukia, kai eini pro šalį.
Evasion|def|Savęs|||selfsave:dex:Pavykus — jokios žalos, nepavykus — tik pusė|VIK gelbėjimuisi nuo plotinių efektų (pvz., Fireball).|Ugnies kamuoliui sprogus tu jau esi už kampo — nė plauko neapdeginęs.

# --- Barbaras ---
Rage|buff,def|Savęs|||val:rage:Žalos priedas JĖG ginklų atakoms|Premijos veiksmu 1 min: pranašumas JĖG patikrinimams ir gelbėjimuisi, atsparumas kertamajai, durtinei ir smūginei žalai. Negali kerėti.|Akys pasrūva krauju, gyslos išsipučia, iš gerklės išsiveržia žvėriškas riksmas — tu tampi audra.
barbarian:Unarmored Defense|def|Savęs|||val:10+dex+con:ŠK be šarvų (skydas leidžiamas)|=|Be šarvų tavo kūnas kaip ąžuolas: randuota oda ir sukietėję raumenys sugeria smūgius.
Reckless Attack|buff|Savęs / tave puolantys|||atk:weapon; their:Iki tavo kito ėjimo priešai tave atakuoja su pranašumu|Pirmoji JĖG artimos kovos ataka šį ėjimą — su pranašumu.|Atsiveri visiškai — užsimoji su visa jėga, nepaisydamas jokios gynybos.
Danger Sense|def|Savęs|||selfsave:dex:Su pranašumu prieš matomus pavojus|Pranašumas VIK gelbėjimuisi nuo matomų efektų (spąstų, burtų), jei nesi apakęs ar bejėgis.|Plaukai pasišiaušia dar prieš spragtelint spąstams — kūnas atšoka pats.
Fast Movement|move|Savęs||||=|Bėgi lengvai, ilgais žingsniais, lyg vilkas per sniegą.
Feral Instinct|def|Savęs|||check:init:Iniciatyva su pranašumu|Pranašumas iniciatyvai; užkluptas gali veikti, jei įsiunti.|Tu nubundi dar prieš priešui sujudant — instinktas greitesnis už mintį.
Brutal Critical|dmg|Kritiškai pataikytas padaras|||val:min(3, floor((lvl-5)/4)):Papildomi ginklo kauliukai kritiniam smūgiui|=|Kritinis kirtis nusileidžia su tokia jėga, kad lūžta skydai ir kaulai.
Relentless Rage|def|Savęs|||selfsave:con:SK 10, kaskart +5 iki poilsio — pavykus lieki su 1 gyvybe|Įniršio metu nukritus iki 0 gyvybių.|Kritęs ant kelių vėl atsistoji — kraujuojantis, bet dar nepalaužtas.
Persistent Rage|buff|Savęs||||=|Įniršis nebeslopsta — dega, kol pats nusprendi jį užgesinti.
Indomitable Might|buff|Savęs|||val:s_str:Mažiausias JĖG patikrinimo rezultatas|=|Tavo jėga tokia, kad kauliuko nesėkmė jai neturi reikšmės.
Primal Champion|passive|Savęs||||=|Tavo kūnas pasiekia pirmapradę tobulybę — lyg pats Perkūnas būtų jį iškalęs.
Frenzy|dmg|1 padaras|5 ft||atk:weapon; dmg:weapon|Įniršio metu kiekvieną ėjimą premijos veiksmu viena artimos kovos ataka; pasibaigus — 1 išsekimo lygis.|Puoli lyg pasiutęs vilkas — kerti vėl ir vėl, nejausdamas nei skausmo, nei nuovargio.
Mindless Rage|def|Savęs||||Įniršio metu negali būti apžavėtas ar išgąsdintas.|Įniršyje protas tampa siaura raudona liepsna — joks kerėjimas jos nepasiekia.
Intimidating Presence|cc|1 padaras|30 ft||dc:8+pb+cha; save:wis:Pavykus — 24 val. atsparus šiam efektui|Veiksmu išgąsdini iki tavo kito ėjimo pabaigos; gali pratęsti kitais ėjimais.|Tavo žvilgsnis ir riaumojimas tokie baisūs, kad priešas atsitraukia drebėdamas.
Retaliation|dmg|Tave sužeidęs padaras|5 ft||atk:weapon; dmg:weapon|Reakcija: kai priešas iš 5 ft tave sužeidžia — atakuoji jį.|Smūgis dar nespėja nuskambėti, o tu jau atkerti atgal.
Spirit Seeker|sense,social|Savęs||||=|Kuždi totemo dvasiai, ir girios žvėrys atsiliepia.
Totem Spirit|buff|Savęs||||Totemo dvasia suteikia galią įniršio metu (žr. pasirinkimą).|Ant pečių užsimeti žvėries kailį, o įniršyje aplink tave šmėžuoja dvasios siluetas.
Aspect of the Beast|util|Savęs||||Antra totemo dovana: lokio jėga nešti, erelio regėjimas ar vilko sekimas.|Tavo pojūčiai paaštrėja kaip žvėries — jauti, girdi ir matai lyg vilkas.
Spirit Walker|social|Savęs||||Ritualu kerti Commune with Nature.|Ramiai meditojant pas tave ateina totemo dvasia ir pasakoja apie girią.
Totemic Attunement|buff,cc|Savęs ar priešai šalia|5 ft|||Įniršio metu: lokys — priešai šalia atakuoja kitus su nepalankumu; erelis — skrydis; vilkas — premijos veiksmu parverti pataikytą priešą.|Totemo dvasia susilieja su tavimi — pats tampi lokiu, ereliu ar vilku.

# --- Dainius ---
Musical Instruments|passive|Savęs||||=|Kanklės, birbynė ar skudučiai tavo rankose skamba lyg gyvi.
Bardic Inspiration|buff|1 sąjungininkas (ne tu)|60 ft||bonus:1d(bi):Taikinys prideda prie atakos, patikrinimo ar gelbėjimosi; val:max(1, cha):Kartų per poilsį|Premijos veiksmu duodi įkvėpimo kauliuką; jis gali jį panaudoti per 10 min.|Užtrauki trumpą, įkvepiančią giesmę — draugo akys sužimba, rankos nustoja drebėti.
Jack of All Trades|passive|Savęs|||val:floor(pb/2):Priedas neįgudusiems patikrinimams ir iniciatyvai|=|Truputį moki visko — nuo arklių kaustymo iki burtažodžių.
Song of Rest|heal|Sąjungininkai, ilsintys su tavimi|||heal:1d(sr):Papildomai kiekvienam, išleidusiam gyvybės kauliuką|Trumpo poilsio metu groji ar pasakoji.|Prie laužo skamba rami daina, ir pavargę draugai atsigauna greičiau nei įprastai.
Font of Inspiration|passive|Savęs||||=|Įkvėpimas trykšta iš tavęs kaip šaltinis — net trumpas atokvėpis jį atgaivina.
Countercharm|def|Tu ir sąjungininkai aplink|30 ft||selfsave:wis:Sąjungininkai gelbėjasi nuo išgąsčio ir apžavų su pranašumu|Veiksmu groji iki tavo kito ėjimo pabaigos.|Užgroji senovinę melodiją, kuri išsklaido kerus kaip vėjas rūką.
Magical Secrets|util|Savęs||||Du burtai iš bet kurios klasės sąrašo.|Iš kitų tradicijų pavogtos paslaptys įsipina į tavo dainas.
Superior Inspiration|buff|Savęs||||Pradėjus kovą be įkvėpimo kauliukų, atgauni vieną.|Mūšio įkarštis pats įžiebia tavyje dainą.
Cutting Words|debuff|1 matomas padaras|60 ft||bonus:1d(bi):Atima iš taikinio atakos, patikrinimo ar žalos|Reakcija: panaudoji įkvėpimo kauliuką priešo metimui sumažinti.|Kandi replika priverčia priešą suklupti pačiu smūgio metu.
Additional Magical Secrets|util|Savęs||||Du burtai iš bet kurios klasės sąrašo.|Senose knygose radai burtų, kurių tavo kolegija nemoko.
Peerless Skill|buff|Savęs|||bonus:1d(bi):Prie savo patikrinimo|Panaudoji įkvėpimo kauliuką savo savybės patikrinimui.|Kai visiems nesiseka, tu sušvinti — lyg pati Laima tau pamerktų akį.
Combat Inspiration|buff,def|Įkvėptas sąjungininkas|||bonus:1d(bi):Prie ginklo žalos arba ŠK prieš vieną ataką|Įkvėptasis kauliuką prideda prie žalos arba reakcija — prie ŠK.|Tavo karo giesmė skamba mūšyje, ir draugų skydai pakyla tiksliau.
Battle Magic|dmg|1 padaras|Ginklo||atk:weapon; dmg:weapon|Veiksmu kerėjęs burtą, premijos veiksmu atakuoji ginklu.|Burtažodis dar aidi, o tavo kardas jau kerta.

# --- Vaidila (kunigas) ---
cleric:Channel Divinity|util|Savęs||||=|Iškeli šventą simbolį — per tave tiesiogiai prabyla dievybė.
Turn Undead|cc|Numirėliai aplink|30 ft||dc:8+pb+wis; save:wis:Pavykus nebėga|Numirėliai 1 min bėga nuo tavęs, kol negauna žalos.|Iškeli šventą simbolį — numirėliai cypia ir traukiasi nuo akinančios šviesos.
Destroy Undead|dmg|Atstumti numirėliai|30 ft|||Atstumti numirėliai, kurių CR ne didesnis nei ½ (5 lyg.), 1 (8), 2 (11), 3 (14), 4 (17), iškart sunaikinami.|Šventa šviesa paverčia silpnus numirėlius pelenais.
Divine Intervention|util|Savęs|||val:lvl:Pavyksta, jei d100 ne daugiau nei|Prašai dievo pagalbos; 20 lygyje pavyksta visada.|Šauki savo dievą — ir kartais dangus atsako griausmu.
Blessings of Knowledge|passive|Savęs||||=|Senųjų giesmių ir raštų žinios guli tavo atmintyje kaip atversta knyga.
Channel Divinity (Domain)|util|Savęs||||Srities dieviškasis kanalas (žr. srities aprašą).|Tavo dievas kalba per tave savo srities kalba.
knowledge:Channel Divinity (Domain)|buff|Savęs||||Knowledge of the Ages: 10 min įgudimas pasirinktam įgūdžiui ar įrankiui.|Iš dievo gauni žinių blyksnį — rankos pačios žino, ką daryti.
life:Channel Divinity (Domain)|heal|Padarai iki 30 ft|30 ft||heal:5*lvl:Gydymo telkinys (dalijamas)|Preserve Life: paskirstai gyvybes, bet ne daugiau nei iki pusės kiekvieno maksimumo.|Iškeli simbolį — pasklinda gyvybės banga, užtraukianti žaizdas.
light:Channel Divinity (Domain)|dmg|Priešai aplink|30 ft||dc:8+pb+wis; save:con:half; dmg:2d10+lvl:radiant|Radiance of the Dawn: išsklaido magišką tamsą ir degina priešus.|Pliūpteli aušros šviesa — tamsa išsisklaido, o priešai užsidengia akis.
nature:Channel Divinity (Domain)|cc,social|Žvėrys ir augalai|30 ft||dc:8+pb+wis; save:wis:neg|Charm Animals and Plants: 1 min apžavėti, kol negauna žalos.|Pakeli simbolį, ir žvėrys bei vijokliai nusilenkia tau.
tempest:Channel Divinity (Domain)|dmg|Savęs||||Destructive Wrath: žaibo ar griaustinio žalos kauliukai — maksimalūs.|Tavo žaibas trenkia su visa Perkūno rūstybe.
trickery:Channel Divinity (Domain)|util|Iliuzinis antrininkas|30 ft|||Invoke Duplicity: 1 min antrininkas; kerėji iš jo vietos; pranašumas atakoms, kai abu per 5 ft nuo taikinio.|Šalia tavęs atsiranda tavo kopija ir šaiposi iš priešų.
war:Channel Divinity (Domain)|buff|Savęs|||val:10:Atakos metimo priedas|Guided Strike: +10 vienai atakai (nusprendi pamatęs metimą).|Dievas pats nukreipia tavo ranką — ašmenys randa plyšį šarvuose.
grave:Channel Divinity (Domain)|debuff|1 padaras|30 ft|||Path to the Grave: kitas pataikymas jam daro dvigubą žalą.|Pažymi priešą Giltinės ženklu — jo kūnas tampa trapus kaip sudžiūvęs lapas.
death:Channel Divinity (Domain)|dmg|Pataikytas padaras|5 ft||dmg:5+2*lvl:necrotic:Prie artimos kovos pataikymo|Touch of Death.|Tavo smūgis išsiurbia gyvybę — oda aplink žaizdą pajuoduoja.
Domain Feature|passive|Savęs||||Antroji srities savybė (žr. pasirinktos srities aprašą).|Ilgainiui dievo dovana tampa tavo dalimi.
Divine Strike / Potent Spellcasting|dmg|Pataikytas padaras|||dmg:(min(2, 1+floor(lvl/14)))d8:var:Kartą per ėjimą prie ginklo pataikymo|Divine Strike arba Potent Spellcasting (+IŠM triukų žalai) — pagal sritį.|Tavo ginklas ar burtas sužimba dievo spalva.
life:Divine Strike / Potent Spellcasting|dmg|Pataikytas padaras|||dmg:(min(2, 1+floor(lvl/14)))d8:radiant:Kartą per ėjimą prie ginklo pataikymo|Divine Strike.|Ginklas sušvinta gyvybės šviesa ir degina priešo blogį.
nature:Divine Strike / Potent Spellcasting|dmg|Pataikytas padaras|||dmg:(min(2, 1+floor(lvl/14)))d8:var:Šalčio, ugnies ar žaibo — kartą per ėjimą|Divine Strike.|Ginklą apgaubia šerkšnas, liepsna ar žaibeliai — gamtos rūstybė.
tempest:Divine Strike / Potent Spellcasting|dmg|Pataikytas padaras|||dmg:(min(2, 1+floor(lvl/14)))d8:thunder:Kartą per ėjimą prie ginklo pataikymo|Divine Strike.|Smūgis nuaidi kaip griaustinis.
trickery:Divine Strike / Potent Spellcasting|dmg|Pataikytas padaras|||dmg:(min(2, 1+floor(lvl/14)))d8:poison:Kartą per ėjimą prie ginklo pataikymo|Divine Strike.|Ašmenys pažaliuoja nuo nuodų, kurie atsiranda iš niekur.
war:Divine Strike / Potent Spellcasting|dmg|Pataikytas padaras|||dmg:(min(2, 1+floor(lvl/14)))d8:weapon:Kartą per ėjimą prie ginklo pataikymo|Divine Strike.|Ginklas smogia su karo dievo svoriu.
death:Divine Strike / Potent Spellcasting|dmg|Pataikytas padaras|||dmg:(min(2, 1+floor(lvl/14)))d8:necrotic:Kartą per ėjimą prie ginklo pataikymo|Divine Strike.|Ginklas palieka juodus, rūkstančius randus.
knowledge:Divine Strike / Potent Spellcasting|dmg|Triukų taikiniai|||val:wis:Prie dvasininko triukų žalos|Potent Spellcasting.|Tavo triukai degina stipriau — dievas prideda savo jėgos.
light:Divine Strike / Potent Spellcasting|dmg|Triukų taikiniai|||val:wis:Prie dvasininko triukų žalos|Potent Spellcasting.|Šventoji ugnis tavo rankose dega kaitriau nei bet kada.
grave:Divine Strike / Potent Spellcasting|dmg|Triukų taikiniai|||val:wis:Prie dvasininko triukų žalos|Potent Spellcasting.|Mirties varpo dūžis tavo lūpose skamba dvigubai grėsmingiau.
Domain Capstone|passive|Savęs||||17 lygio srities savybė (žr. srities aprašą).|Tu tampi gyvu savo dievo įsikūnijimu.
Disciple of Life|heal|Gydomi padarai|||heal:3:Papildomai su 1 lygio burtu (+1 už kiekvieną lizdo lygį)|=|Tavo gydomoji šviesa ryškesnė — Žemyna pati laimina žaizdas.
Warding Flare|def|Tave atakuojantis padaras|30 ft||val:max(1, wis):Kartų per ilgą poilsį; their:Puolantis atakuoja su nepalankumu|Reakcija prieš ataką (ne prieš matantį nematomus).|Prieš pat smūgį tarp tavęs ir priešo sužimba akinantis blyksnis.
Acolyte of Nature|passive|Savęs||||=|Žyniai išmokė tave girios kalbos ir mažų stebuklų.
Wrath of the Storm|dmg|Tave pataikęs padaras|5 ft||dc:8+pb+wis; save:dex:half; dmg:2d8:var:Žaibo ar griaustinio|Reakcija; IŠM kartų per ilgą poilsį.|Kai tave kerta, iš dangaus trenkia žaibas tiesiai į užpuoliką.
Blessing of the Trickster|buff|1 noriai sutinkantis padaras|Prisilietimas|||1 val. pranašumas Sėlinimui.|Paliesti draugą — ir jo žingsniai tampa tylūs kaip lapės.
War Priest|dmg|1 padaras|Ginklo||atk:weapon; dmg:weapon; val:max(1, wis):Kartų per ilgą poilsį|Atakos veiksmu atakavęs — premijos veiksmu dar viena ginklo ataka.|Karo dievas veda tavo ranką — antras smūgis seka iškart po pirmojo.
Circle of Mortality|heal|Padarai su 0 gyvybių||||=|Kritusiems tavo gydymas veikia visa jėga — Giltinė dar palauks.
Eyes of the Grave|sense|Savęs|60 ft||val:max(1, wis):Kartų per ilgą poilsį|Veiksmu iki kito ėjimo pabaigos jauti numirėlius aplink.|Akys pabąla, ir tu matai numirėlių šešėlius pro sienas.
Reaper|dmg|2 gretimi padarai|5 ft vienas nuo kito|||Nekromantijos triukas, taikantis vieną padarą, gali taikyti du.|Tavo mirties magija išsišakoja kaip dalgis, kertantis du stiebus.

# --- Žynys ---
Druidic|social|Savęs||||=|Ant medžio žievės išraižyti ženklai, kuriuos supranta tik žyniai.
Wild Shape|move,util|Savęs|||val:max(1, floor(lvl/2)):Valandų trukmė|Veiksmu virsti matytu žvėrimi (CR ¼ nuo 2 lyg., ½ nuo 4, 1 nuo 8); gauni jo gyvybes ir fizines savybes.|Tavo kūnas susiriečia, apauga kailiu ar plunksnomis — ir tu jau vilkas, lūšis ar varnas.
druid:Timeless Body|passive|Savęs||||Senėji 10 kartų lėčiau.|Laikas tavęs nebeliečia — kaip ąžuolo, augančio šimtmečiais.
Beast Spells|util|Savęs||||Gali kerėti būdamas laukiniame pavidale.|Net vilko pavidalu tavo kauksmas tampa burtažodžiu.
Archdruid|buff|Savęs||||Neribotas laukinis pavidalas; ignoruoji burtų komponentus be kainos.|Gamta ir tu tampate viena — kiekvienas lapas tau paklūsta.
Natural Recovery|util|Savęs|||val:ceil(lvl/2):Atgaunamų lizdų lygių suma (ne 6+ lygio)|Kartą per dieną per trumpą poilsį atgauni burtų lizdus.|Pasėdėjęs ant samanų prie šaltinio jauti, kaip magija vėl pripildo tave.
Circle Spells|util|Savęs||||Pagal kraštovaizdį visada paruošti papildomi burtai.|Tavo giraitės dvasia moko tave savo burtų.
Nature's Ward|def|Savęs||||Imunitetas ligoms ir nuodams; stichijos ir laumės negali tavęs apžavėti ar išgąsdinti.|Gamta tave pripažįsta savu — nuodai ir ligos tavęs nebeliečia.
Nature's Sanctuary|def|Tave puolantis žvėris ar augalas|||save:wis:Pavykus gali pulti, nepavykus renkasi kitą taikinį|Žvėrys ir augalai dvejoja tave pulti.|Vilkai sustoja kelyje, o vijokliai nusuka ūglius nuo tavęs.
Combat Wild Shape|heal|Savęs|||heal:1d8:Už kiekvieną išleisto lizdo lygį|Pavidalą įgauni premijos veiksmu; laukiniame pavidale eikvoji lizdą gydymui.|Žvėries žaizdos užsitraukia, kai įkvepi magijos.
Circle Forms|util|Savęs|||val:max(1, floor(lvl/3)):Didžiausias žvėries CR|Galingesni laukiniai pavidalai.|Virsti lokiu — dideliu, gauruotu ir pavojingu.
Primal Strike|dmg|Savęs||||Laukinio pavidalo atakos laikomos magiškomis.|Tavo nagai ir iltys švyti silpna mėnulio šviesa.
Elemental Wild Shape|summon,move|Savęs||||Už du laukinio pavidalo panaudojimus virsti oro, žemės, ugnies ar vandens stichija.|Kūnas suyra į liepsnas, akmenį ar sūkurį — tu tampi pačia stichija.
Thousand Forms|util|Savęs||||Alter Self kerėji savo noru.|Tavo veidas ir kūnas keičiasi taip lengvai, kaip debesys danguje.

# --- Karys ---
Second Wind|heal|Savęs|||heal:1d10+lvl|Premijos veiksmu atgauni gyvybių; kartą per trumpą poilsį.|Giliai įkvepi, sukandi dantis — ir jėgos sugrįžta.
Action Surge|buff|Savęs||||Vienas papildomas veiksmas šį ėjimą.|Akimirką viskas aplink sulėtėja, o tu spėji padaryti dvigubai daugiau.
Indomitable|def|Savęs|||selfsave:any:Permeti nepavykusį gelbėjimąsi|1 kartas per ilgą poilsį (13 lyg. — 2, 17 lyg. — 3).|Kai kūnas jau pasiduoda, valia jį vėl pastato ant kojų.
Extra Attack (2)|dmg|1–3 padarai|Ginklo||atk:weapon; dmg:weapon|Atakos veiksmu atakuoji tris kartus.|Tavo ašmenys šoka kaip žaibas — trys smūgiai per vieną įkvėpimą.
Extra Attack (3)|dmg|1–4 padarai|Ginklo||atk:weapon; dmg:weapon|Atakos veiksmu atakuoji keturis kartus.|Plieno sūkurys — keturi smūgiai, ir priešas nespėja net mirktelėti.
Improved Critical|dmg|Savęs|||val:19:Kritinis smūgis nuo d20 rezultato|Ginklo atakos kritinės ant 19–20.|Tu tiksliai žinai, kur kirsti — į šarvų siūles.
Remarkable Athlete|buff|Savęs|||val:ceil(pb/2):Priedas neįgudusiems JĖG, VIK, IŠT patikrinimams|+½ MP (į viršų) neįgudusiems JĖG, VIK ir IŠT patikrinimams; ilgesni šuoliai.|Tavo kūnas — tobulas karo įrankis: lengvai šoki, bėgi ir kopi.
Additional Fighting Style|buff|Savęs||||Antras kovos stilius.|Išmokai ir kitą kovos būdą — priešai nebežino, ko tikėtis.
Superior Critical|dmg|Savęs|||val:18:Kritinis smūgis nuo d20 rezultato|Ginklo atakos kritinės ant 18–20.|Beveik kiekvienas tavo smūgis randa silpnąją vietą.
Survivor|heal|Savęs|||heal:5+con:Kiekvieno ėjimo pradžioje|Jei turi ne daugiau nei pusę gyvybių (bet ne 0).|Sužeistas tu tik užsispyrimu laikaisi — ir žaizdos pačios užsitraukia.
Combat Superiority|dmg,cc|Savęs|||val:1d(sup):Pranašumo kauliukas; val:8+pb+max(str, dex):Manevrų SK|Manevrams naudoji pranašumo kauliukus (atsistato per trumpą poilsį).|Kiekvienas tavo judesys apgalvotas — finta, kirtis, parvertimas.
Student of War|passive|Savęs||||=|Kalvėje ar dirbtuvėse išmokai amato tarp karo žygių.
Know Your Enemy|sense|1 padaras|||| Stebėdamas priešą 1 min sužinai, ar jis stipresnis ar silpnesnis dviem pasirinktais rodikliais.|Žvilgsnis į priešo laikyseną, ginklą ir randus — ir jau žinai, ko verta jo ranka.
Improved Combat Superiority|buff|Savęs|||val:1d(sup):Pranašumo kauliukas|Kauliukas tampa d10 (18 lyg. — d12).|Patirtis paverčia tavo triukus dar pavojingesniais.
Relentless|buff|Savęs||||Pradėjus kovą be pranašumo kauliukų, atgauni vieną.|Net išsekęs randi jėgų dar vienam gudriam kirčiui.
Weapon Bond|util|Savęs||||Ritualu susieji iki dviejų ginklų: negali būti nuginkluotas, premijos veiksmu ginklas grįžta į ranką.|Tavo kardas iššoka iš makštų ir pats įskrenda į delną.
War Magic|dmg|1 padaras|Ginklo||atk:weapon; dmg:weapon|Veiksmu kerėjęs triuką — premijos veiksmu viena ginklo ataka.|Ugnies kibirkštis iš delno, o paskui — kirtis kardu.
Eldritch Strike|debuff|Pataikytas padaras|||their:Kitą tavo burtą iki tavo kito ėjimo pabaigos gelbėjasi su nepalankumu|Pataikius ginklu, priešo apsauga nuo tavo magijos susilpnėja.|Kirtis palieka ant priešo švytinčią runą.
Arcane Charge|move|Savęs|30 ft|||Panaudojus Action Surge, teleportuojiesi iki 30 ft.|Sužimbi ir išnyksti — po akimirkos stovi priešui už nugaros.
Improved War Magic|dmg|1 padaras|Ginklo||atk:weapon; dmg:weapon|Veiksmu kerėjęs burtą — premijos veiksmu viena ginklo ataka.|Burtas ir plienas susilieja į vieną nepertraukiamą judesį.

# --- Vienuolis ---
monk:Unarmored Defense|def|Savęs|||val:10+dex+wis:ŠK be šarvų ir skydo|=|Lengvai išsisukinėji nuo smūgių, lyg nujaustum kiekvieną judesį iš anksto.
Martial Arts|dmg|1 padaras|5 ft||atk:martial; dmg:1d(ma)+max(str, dex):bludgeoning:Smūgis be ginklo ar vienuolio ginklu|VIK smūgiams; smūgio kauliukas didėja; po Atakos veiksmo — premijos veiksmu papildomas smūgis.|Tavo kumščiai ir kojos juda greičiau, nei akis spėja sekti — lyg šokis, tik mirtinas.
Ki|buff|Savęs|||val:lvl:Ki taškai; val:8+pb+wis:Ki SK|Flurry of Blows (2 smūgiai premijos veiksmu), Patient Defense (Dodge), Step of the Wind (Dash ar Disengage, šuolis ×2).|Giliai įkvėpus pilve įsižiebia vidinė ugnis, ir kūnas tampa lengvas kaip plunksna.
Unarmored Movement|move|Savęs||||=|Bėgi taip greitai, kad dulkės vos spėja pakilti iš po kojų.
Deflect Missiles|def|Savęs|||val:1d10+dex+lvl:Žalos sumažinimas|Reakcija prieš nuotolinę ataką; sumažinus iki 0 — už 1 ki sviedi šovinį atgal.|Sugauni strėlę ore pirštais ir sviedi ją atgal šauliui.
Slow Fall|def|Savęs|||val:5*lvl:Kritimo žalos sumažinimas|Reakcija krentant.|Krisdamas atsispiri nuo sienos, apsiverti ore ir lengvai nusileidi ant kojų.
Stunning Strike|cc|Pataikytas padaras|5 ft||dc:8+pb+wis; save:con:neg|Pataikius artimoje kovoje, už 1 ki taikinys apsvaigsta iki tavo kito ėjimo pabaigos.|Tikslus smūgis į nervinį mazgą — priešas sustingsta, nesuprasdamas, kas atsitiko.
Ki-Empowered Strikes|dmg|Savęs||||Smūgiai be ginklo laikomi magiškais.|Tavo kumščiai švyti vidine jėga, pramušančia net magiškas apsaugas.
Stillness of Mind|def|Savęs||||Veiksmu nutrauki savo apžavėjimą ar išgąstį.|Užmerki akis, įkvepi — ir svetimi kerai nuslysta kaip vanduo nuo akmens.
Purity of Body|def|Savęs||||Imunitetas ligoms ir nuodams.|Vidinė ki tėkmė išvalo kūną nuo bet kokių nuodų.
Tongue of the Sun and Moon|social|Savęs||||Supranti visas kalbas ir esi suprantamas.|Tavo žodžiai pasiekia kiekvieną širdį, kokia kalba ji bekalbėtų.
Diamond Soul|def|Savęs|||selfsave:any:Visi gelbėjimosi metimai su MP, nepavykus — už 1 ki permeti|Įgudimas visiems gelbėjimosi metimams.|Tavo dvasia kieta kaip deimantas — nė vienas kerėjimas jos neperskelia.
monk:Timeless Body|passive|Savęs||||Nebesensti nuo laiko; nereikia maisto ir vandens.|Kūnas sustoja laike — tik akys liudija, kiek daug matei.
Empty Body|def|Savęs||||Už 4 ki — 1 min nematomas ir atsparus visai žalai (išskyrus jėgos); už 8 ki — Astral Projection.|Kūnas tampa permatomas kaip rūkas, ir smūgiai praeina kiaurai.
Perfect Self|buff|Savęs||||Pradėjus kovą be ki, atgauni 4 ki taškus.|Tobula ramybė: kiekviena kova prasideda nuo gilaus, švaraus įkvėpimo.
Open Hand Technique|cc|Flurry of Blows pataikytas padaras|5 ft||dc:8+pb+wis; save:dex:Parvertimas — pavykus nepargriūna; save:str:Nustūmimas 15 ft — pavykus nenustumiamas|Kiekvienam Flurry of Blows pataikymui: parverti, nustumi arba atimi reakcijas.|Delnas smogia į krūtinę — priešas skrieja atgal kaip lapas vėjyje.
Wholeness of Body|heal|Savęs|||heal:3*lvl|Veiksmu, kartą per ilgą poilsį.|Sėdi ramiai, ir žaizdos pačios užsiveria nuo vidinės šviesos.
Tranquility|def|Savęs|||dc:8+pb+wis; save:wis:Puolantis tave turi išsigelbėti — kitaip renkasi kitą taikinį|Po ilgo poilsio — Sanctuary efektas, kol pats nepuoli.|Aplink tave tvyro tokia ramybė, kad priešai dvejoja kelti ginklą.
Quivering Palm|dmg|Pataikytas padaras|5 ft||dc:8+pb+wis; save:con:Pavykus — 10d10 nekrozinė žala, nepavykus krenta iki 0 gyvybių; dmg:10d10:necrotic:Pavykus gelbėjimuisi|Už 3 ki pataikius sukeli virpesius; vėliau veiksmu juos paleidi.|Lengvas delno prisilietimas — ir po kelių dienų priešo širdis tiesiog sustoja.
Shadow Arts|util|Savęs||||Už 2 ki: Darkness, Darkvision, Pass without Trace ar Silence; Minor Illusion triukas.|Šešėliai susirenka aplink tave ir paklūsta kaip šunys.
Shadow Step|move|Savęs|60 ft|||Premijos veiksmu iš šešėlio į šešėlį; pranašumas kitai artimos kovos atakai.|Įžengi į šešėlį ir išlendi iš kito — tiesiai priešui už nugaros.
Cloak of Shadows|def|Savęs||||Tamsoje veiksmu tampi nematomas.|Tamsa apsigaubia tave kaip apsiaustas — tu tiesiog išnyksti.
Opportunist|dmg|Padaras šalia|5 ft||atk:martial; dmg:1d(ma)+max(str, dex):bludgeoning|Reakcija: kai kitas pataiko padarą šalia tavęs — tu jį atakuoji.|Pastebėjęs atsivėrusį plyšį, smogi akimirksniu.
Disciple of the Elements|dmg,util|Pagal discipliną|||val:8+pb+wis:Ki SK|Ki paverti stichijų magija (Fangs of the Fire Snake, Water Whip ir kt.).|Ugnis išsiveržia iš kumščio, vanduo virsta botagu — tavo judesiai šaukia stichijas.

# --- Paladinas ---
Divine Sense|sense|Savęs|60 ft||val:1+max(0, cha):Kartų per ilgą poilsį|Veiksmu iki kito ėjimo pabaigos jauti dangiškuosius, velnius ir numirėlius.|Užmerki akis ir jauti: šventumas kvepia smilkalais, blogis — sieros dvoku.
Lay on Hands|heal|1 padaras (prisilietimas)|||val:5*lvl:Gydymo telkinys|Veiksmu gydai iš telkinio; už 5 taškus išgydai ligą ar nuodus.|Uždedi rankas — iš delnų sklinda šiluma ir šviesa, sutraukianti žaizdas.
Divine Smite|dmg|Pataikytas padaras|||dmg:2d8:radiant:Su 1 lygio lizdu (+1d8 už lygį, iki 5d8); dmg:1d8:radiant:Papildomai prieš numirėlius ir velnius|Pataikius artimoje kovoje, eikvoji lizdą.|Ginklas sužimba šventa šviesa ir smogia su dievišku griausmu.
Divine Health|def|Savęs||||Imunitetas ligoms.|Dievo palaima saugo tavo kūną nuo bet kokio maro.
Aura of Protection|def|Tu ir sąjungininkai aure|10 ft||val:max(1, cha):Gelbėjimosi metimų priedas|=|Aplink tave švyti šilta šviesa — draugai jaučiasi saugūs šalia tavęs.
Aura of Courage|def|Tu ir sąjungininkai aure|10 ft|||Negalite būti išgąsdinti, kol esi sąmoningas.|Šalia tavęs net bailys stovi tvirtai.
Improved Divine Smite|dmg|Pataikytas padaras|||dmg:1d8:radiant:Prie kiekvieno artimos kovos pataikymo|Kiekvienas artimos kovos pataikymas — papildoma spinduliavimo žala.|Kiekvienas tavo smūgis spinduliuoja dievišką šviesą.
Cleansing Touch|heal|1 padaras|||val:max(1, cha):Kartų per ilgą poilsį|Veiksmu nutrauki vieną burtą sau ar kitam.|Prisilietimu ištirpdai prakeiksmą lyg sniegą saulėje.
Oath Spells|util|Savęs||||Priesaikos burtai visada paruošti.|Priesaika atveria tau dievo dovanotus burtus.
Channel Divinity|util|Savęs||||Priesaikos dieviškasis kanalas.|Iškeli ginklą ar simbolį — per tave prabyla tavo priesaika.
devotion:Channel Divinity|buff|Savęs|||val:max(1, cha):Atakos priedas (Sacred Weapon)|Sacred Weapon: 1 min ginklas švyti; Turn the Unholy: velniai ir numirėliai bėga (IŠM).|Ginklas nušvinta šventa šviesa, o velniai traukiasi nuo tavo žvilgsnio.
ancients:Channel Divinity|cc|1 padaras|10 ft||dc:8+pb+cha; save:str:Pavykus nesukaustomas (gali rinktis VIK)|Nature's Wrath: vijokliai sukausto; Turn the Faithless: laumės ir velniai bėga.|Iš žemės išsiveržia spektriniai vijokliai ir apsiveja priešą.
vengeance:Channel Divinity|buff|1 padaras|10 ft|||Vow of Enmity: 1 min pranašumas atakoms prieš taikinį; Abjure Enemy: priešas sustingsta iš baimės (IŠM).|Prisieki sunaikinti priešą — ir tavo akyse jis švyti kaip taikinys.
Aura|def|Tu ir sąjungininkai aure|10 ft|||Priesaikos aura (žr. priesaikos aprašą).|Aplink tave jaučiama tavo priesaikos jėga.
Oath Feature|passive|Savęs||||15 lygio priesaikos savybė.|Priesaika tampa tavo antra prigimtimi.
Capstone|buff|Savęs||||20 lygio priesaikos virsmas (1 min, kartą per ilgą poilsį).|Tu sušvinti kaip dievo pasiuntinys — sparnai, šviesa ar keršto šešėlis.

# --- Pėdsekys ---
Favored Enemy|sense,social|Pasirinkto tipo priešai||||Pranašumas juos sekant ir prisimenant apie juos; papildoma kalba.|Žinai jų pėdsakus, kvapą ir įpročius kaip savo delną.
Natural Explorer|move,sense|Savęs||||Pamėgtame reljefe keliauji greitai, nepasiklysti, randi dvigubai maisto.|Giria tau kaip namai: kiekvienas takas ir brastas pažįstamas.
Primeval Awareness|sense|Savęs|1 mylia (6 — pamėgtame reljefe)|||Už burtų lizdą jauti aberacijas, dangiškuosius, slibinus, stichijas, laumes, velnius ir numirėlius.|Klausaisi girios — ir ji pasakoja apie svetimas būtybes.
Hide in Plain Sight|util|Savęs|||val:10:Sėlinimo priedas, kol nejudi|Per 1 min pasiruošęs maskuojiesi.|Purvas, samanos ir lapai paverčia tave miško dalimi.
Vanish|util|Savęs||||Hide — premijos veiksmu; nepalieki pėdsakų.|Mirktelėjus akimis tavęs jau nebėra.
Feral Senses|sense|Savęs|30 ft|||Atakuoji nematomus be nepalankumo; jauti juos šalia.|Jauti priešo kvapą ir kvėpavimą net tamsoje.
Foe Slayer|dmg|Pamėgtas priešas|||val:wis:Priedas atakai arba žalai (kartą per ėjimą)|=|Tavo strėlė randa kiekvieno priešo silpniausią vietą.
Hunter's Prey|dmg|1 padaras|Ginklo||dmg:1d8:weapon:Colossus Slayer — jau sužeistam (kartą per ėjimą)|Colossus Slayer, Giant Killer (reakcija prieš Didelius) arba Horde Breaker (papildoma ataka gretimam).|Tu žinai, kaip nugalėti milžiną — kirsti į kelį, o paskui į širdį.
Defensive Tactics|def|Savęs||||Escape the Horde, Multiattack Defense (+4 ŠK) arba Steel Will (pranašumas prieš išgąstį).|Išmokai išsisukti iš apsupties ir atremti gaujos puolimą.
Multiattack|dmg|Padarai plote|Ginklo|10 ft spindulys arba 5 ft aplink|atk:weapon; dmg:weapon|Volley — nuotolinė ataka kiekvienam plote; Whirlwind Attack — artima ataka kiekvienam šalia.|Strėlių lietus ar plieno sūkurys — priešai krenta vienu metu.
Superior Hunter's Defense|def|Savęs||||Evasion, Stand Against the Tide arba Uncanny Dodge.|Joks priešas nebegali tavęs užklupti netikėtai.
Ranger's Companion|summon|Žvėris palydovas||||Žvėris (CR ¼ ar mažiau) kovoja kartu; veikia tavo įsakymu; prideda tavo MP.|Šalia tavęs tyliai žingsniuoja vilkas, o virš galvos sklendžia sakalas.
Exceptional Training|buff|Žvėris palydovas||||Premijos veiksmu įsakai Dash, Disengage, Dodge ar Help; jo atakos magiškos.|Užtenka švilptelėti — ir tavo žvėris jau žino, ką daryti.
Bestial Fury|dmg|Žvėris palydovas||||Įsakius atakuoti, palydovas atakuoja du kartus.|Tavo žvėris puola dvigubu įniršiu.
Share Spells|buff|Tu ir palydovas|30 ft|||Burtas, taikomas tau, gali paveikti ir palydovą.|Tarp tavęs ir žvėries pulsuoja ta pati magija.

# --- Plėšikas ---
Sneak Attack|dmg|1 padaras|Ginklo||atk:weapon; dmg:(ceil(lvl/2))d6:weapon:Papildoma žala (kartą per ėjimą)|Su pranašumu arba kai sąjungininkas šalia taikinio; tik finesse ar nuotoliniu ginklu.|Akimirka, kai priešas nusisuka — ir tavo peilis randa plyšį tarp šonkaulių.
Thieves' Cant|social|Savęs||||=|Ženklas kreida ant tvoros, mirktelėjimas, keistas žodis — ir saviškiai supranta.
Cunning Action|move|Savęs||||Premijos veiksmu Dash, Disengage arba Hide.|Žaibiškai išsprūsti, pasislepi ar dingsti už kampo.
Uncanny Dodge|def|Savęs||||Reakcija: perpus sumažini matomo puolėjo atakos žalą.|Paskutinę akimirką pasisuki, ir ašmenys vos brūkšteli.
Reliable Talent|buff|Savęs|||val:10:Mažiausias d20 rezultatas įgudusiems patikrinimams|=|Tavo įgūdžiai tokie patikimi, kad nesėkmė tiesiog neįmanoma.
Blindsense|sense|Savęs|10 ft|||Jauti paslėptus ir nematomus padarus šalia, jei girdi.|Ausys gaudo kiekvieną šnaresį — net užsimerkęs žinai, kas šalia.
Slippery Mind|def|Savęs|||selfsave:wis|=|Svetimos mintys nuslysta nuo tavo proto kaip lietus nuo stogo.
Elusive|def|Savęs||||Atakos prieš tave negali turėti pranašumo, kol nesi bejėgis.|Nė vienas priešas negali tavęs užklupti — tu visada kitur.
Stroke of Luck|buff|Savęs||||Prašovus — paverti pataikymu; nepavykus patikrinimui — d20 laikomas 20. Kartą per trumpą poilsį.|Kai viskas atrodo prarasta, Laima tau nusišypso.
Fast Hands|util|Savęs||||Premijos veiksmu: Sleight of Hand, vagies įrankiai ar Use an Object.|Tavo pirštai juda greičiau nei akys — piniginė jau tavo.
Second-Story Work|move|Savęs|||val:dex:Ilgesnis šuolis (pėdos)|Laipiojimas nekainuoja papildomo judėjimo.|Lyg katė lipi sienomis ir šokinėji stogais.
Supreme Sneak|util|Savęs|||check:stealth:Sėlinimas su pranašumu (judant ne daugiau nei pusę greičio)|=|Žingsniuoji taip tyliai, kad net šunys nesubunda.
Use Magic Device|util|Savęs||||Ignoruoji klasės, rasės ir lygio reikalavimus magiškiems daiktams.|Nesvarbu, kam skirtas daiktas — tu išsiaiškinsi, kaip jis veikia.
Thief's Reflexes|buff|Savęs||||Pirmąjį kovos raundą — du ėjimai (antrasis — iniciatyva −10).|Pirmą kovos akimirką tu spėji du kartus.
Assassinate|dmg|Dar neveikęs padaras|Ginklo||atk:weapon; their:Užkluptas — tavo pataikymas automatiškai kritinis|Pranašumas atakoms prieš dar neveikusius.|Priešas net nespėja suprasti, kad kova jau prasidėjo.
Infiltration Expertise|social|Savęs||||Per 7 d. ir 25 auksinius susikuri patikimą netikrą tapatybę.|Naujas vardas, nauji popieriai, nauja praeitis — ir niekas neįtaria.
Impostor|social|Stebimas asmuo|||contest:deception/insight|Tiksliai mėgdžioji kito kalbą, raštą ir elgesį; pranašumas apgaulei.|Tavo balsas, eisena ir raštas — tikslios kito žmogaus kopijos.
Death Strike|dmg|Užkluptas padaras|Ginklo||atk:weapon; dc:8+pb+dex; save:con:Pavykus — įprasta žala, nepavykus — dviguba|Pirmą kovos raundą pataikius užkluptam.|Vienas tikslus dūris — ir priešas sukniumba be garso.
Mage Hand Legerdemain|util|Daiktas ar padaras|30 ft||contest:sleightOfHand/perception|Nematoma Mage Hand ranka vagia ir padeda daiktus, atrakina spynas; valdai premijos veiksmu.|Nematomi pirštai išsega piniginę, kol tu šypsodamasis kalbiesi.
Magical Ambush|debuff|Taikinys|||their:Gelbėjasi nuo tavo burto su nepalankumu|Kerėjant iš slėptuvės.|Iš šešėlio paleistas burtas užklumpa nepasiruošusį.
Versatile Trickster|buff|1 padaras šalia Mage Hand|5 ft|||Premijos veiksmu pranašumas atakoms prieš taikinį.|Nematoma ranka timpteli priešą už apsiausto — jis atsivėrė.
Spell Thief|util|Tave užkerėjęs padaras|||their:Gelbėjasi savo burtų savybe prieš tavo burtų SK|Reakcija: burtas tavęs nepaveikia, o tu 8 val. gali jį kerėti.|Ištiesi ranką ir išsiurbi priešo burtą lyg dūmą.

# --- Kerėtojas ---
Font of Magic|util|Savęs|||val:lvl:Kerėjimo taškai|Kerėjimo taškus keiti į lizdus ir atgal.|Magija verda tavo kraujyje ir liejasi per kraštus.
Metamagic|util|Savęs||||Kerėjimo taškais keiti burtų savybes (žr. pasirinkimus).|Lenki ir tempi burtą kaip karštą stiklą.
Sorcerous Restoration|util|Savęs|||val:4:Kerėjimo taškai po trumpo poilsio|=|Trumpas atokvėpis — ir magija vėl kunkuliuoja.
Dragon Ancestor|social|Savęs||||Slibinų kalba; dviguba MP CHA patikrinimams su slibinais.|Ant odos kartais sužiba žvynelių atšvaitai.
Draconic Resilience|def|Savęs|||val:13+dex:ŠK be šarvų|=|Odą dengia ploni, kieti slibino žvynai.
Elemental Affinity|dmg|Savęs|||val:cha:Prie protėvio stichijos burtų žalos|Už 1 kerėjimo tašką — 1 val. atsparumas tai stichijai.|Tavo protėvio stichija veržiasi per tavo burtus.
Dragon Wings|move|Savęs||||Premijos veiksmu išskleidi sparnus — skrydžio greitis lygus ėjimo.|Iš nugaros išsiskleidžia didžiuliai žvynuoti sparnai.
Draconic Presence|cc,social|Padarai aplink|60 ft||save:wis:neg|Už 5 kerėjimo taškus — 1 min apžavi arba išgąsdini.|Aplink tave sklinda slibino didybė — vieni klaupia, kiti bėga.
Wild Magic Surge|util|Savęs|||val:1d20:Kerėjus 1+ lygio burtą (1 — antplūdis); val:1d100:Antplūdžio lentelė|Magija kartais išsiveržia savo valia.|Magija išsiveržia pati — kartais gėlėmis, kartais ugnimi.
Tides of Chaos|buff|Savęs||||Kartą per ilgą poilsį — pranašumas vienam metimui.|Užsikabini už chaoso bangos ir leidi jai nešti sėkmę.
Bend Luck|buff,debuff|Matomas padaras|||bonus:1d4:Prideda arba atima iš jo metimo (2 kerėjimo taškai)|Reakcija.|Spragteli pirštais — ir kauliukas apsiverčia kita puse.
Controlled Chaos|util|Savęs||||Antplūdžio lentelėje meti du kartus ir renkiesi.|Chaosas tau paklūsta — bent truputį.
Spell Bombardment|dmg|Savęs||||Išmetus didžiausią žalos kauliuko reikšmę, metamas dar vienas toks kauliukas (kartą per ėjimą).|Tavo burtai sprogsta stipriau nei turėtų.

# --- Raganius ---
Pact Magic|util|Savęs|||val:8+pb+mod:Burtų SK (taikiniai gelbėjasi prieš jį); val:pb+mod:Burto atakos premija|Visi lizdai to paties lygio ir atsistato per trumpą poilsį.|Globėjo dovanota galia pulsuoja tavyje kaip svetima širdis.
Eldritch Invocations|buff|Savęs||||Mistiniai kvietimai (žr. pasirinkimus).|Ant odos išryškėja globėjo ženklai, suteikiantys naujų galių.
Pact Boon|util|Savęs||||Sandėrio dovana (žr. pasirinkimą).|Globėjas įteikia dovaną — ginklą, knygą ar ištikimą pažįstamą.
Mystic Arcanum|util|Savęs||||Po vieną 6, 7, 8, 9 lygio burtą kartą per ilgą poilsį.|Globėjas atskleidžia tau paslaptį, kurią moka tik dievai.
Eldritch Master|util|Savęs||||Kartą per ilgą poilsį per 1 min atgauni visus sandėrio lizdus.|Maldauji globėjo — ir jis vėl pripildo tave galia.
Fey Presence|cc|Padarai kube|10 ft kubas nuo tavęs||save:wis:neg|Veiksmu apžavi arba išgąsdini iki tavo kito ėjimo pabaigos; kartą per trumpą poilsį.|Akimirkai tampi tokia gražia ar baisia kaip pati laumė.
Misty Escape|def,move|Savęs|60 ft|||Reakcija gavus žalos: tampi nematomas ir teleportuojiesi.|Ištirpsti sidabriniame rūke ir dingsti iš akių.
Beguiling Defenses|def|Tave kerintis padaras|||save:wis:Pavykus išvengia, nepavykus 1 min apžavėtas tavęs|Imunitetas apžavams; reakcija atsuki apžavą atgal.|Svetimi kerai atšoka nuo tavęs ir apgaubia patį kerėtoją.
Dark Delirium|cc|1 padaras|60 ft||save:wis:neg|1 min apžavi ar išgąsdini; taikinys pasiklysta iliuzinėje laumių karalystėje.|Priešas staiga atsiduria rūke apgaubtame miške ir nebegirdi pasaulio.
Dark One's Blessing|def|Savęs|||thp:max(1, cha+lvl):Numušus priešą iki 0|=|Kiekvienas kritęs priešas pripildo tave tamsios jėgos.
Dark One's Own Luck|buff|Savęs|||bonus:1d10:Prie savo patikrinimo ar gelbėjimosi|Kartą per trumpą poilsį.|Velnias pasirūpina, kad jo skolininkas neišeitų per anksti.
Fiendish Resilience|def|Savęs||||Po poilsio pasirenki žalos tipą, kuriam esi atsparus.|Tavo oda įgauna pragaro tvirtumo.
Hurl Through Hell|dmg|Pataikytas padaras|||dmg:10d10:psychic:Grįžus (ne velniams)|Pataikius ataka, taikinys iki tavo kito ėjimo pabaigos nusiunčiamas per pragarą.|Priešas dingsta liepsnose ir grįžta rėkdamas iš siaubo.
Awakened Mind|social|1 padaras|30 ft|||Telepatiškai kalbiesi su bet kuo, kas moka kalbą.|Tavo mintys skamba svetimoje galvoje lyg jo paties.
Entropic Ward|def|Tave atakuojantis padaras|||their:Atakuoja su nepalankumu, prašovus tavo kita ataka prieš jį — su pranašumu|Reakcija, kartą per trumpą poilsį.|Puolėjo kardas nuslysta, lyg pasaulis pats pasislinktų.
Thought Shield|def|Savęs||||Tavo mintys neperskaitomos; atsparumas psichinei žalai; ją padaręs gauna tiek pat.|Tavo protas apsuptas tamsios jūros, kurioje paskęsta svetimi žvilgsniai.
Create Thrall|cc|Bejėgis humanoidas|Prisilietimas|||Prisilietimu apžavi, kol nutrauks Remove Curse; telepatija.|Prisilieti prie kaktos — ir jo akyse įsikuria tavo valia.

# --- Burtininkas ---
Arcane Recovery|util|Savęs|||val:ceil(lvl/2):Atgaunamų lizdų lygių suma (ne 6+ lygio)|Kartą per dieną po trumpo poilsio.|Atsiverti burtų knygą, ir raidės pripildo tave magija.
Spell Mastery|util|Savęs||||Po vieną 1 ir 2 lygio burtą kerėji be lizdo.|Šiuos burtus moki taip gerai, kad jie nebeeikvoja jėgų.
Signature Spells|util|Savęs||||Du 3 lygio burtai visada paruošti; kiekvieną kartą per trumpą poilsį kerėji be lizdo.|Tavo vardas siejamas su šiais burtais — jie tavo parašas.
School Savant|util|Savęs||||Savo mokyklos burtus perrašai į knygą perpus pigiau ir greičiau.|Tavo mokyklos burtai lengvai įsirašo į knygą, lyg patys žinotų kelią.
School Feature|passive|Savęs||||Mokyklos savybė (žr. mokyklos aprašą).|Tavo tradicijos paslaptys atsiskleidžia vis giliau.
School Capstone|passive|Savęs||||14 lygio mokyklos viršūnė.|Tampi savo mokyklos meistru, apie kurį kalba kiti burtininkai.

# --- Išradėjas ---
Artisan's Tools|passive|Savęs||||=|Įrankiai tavo rankose — tarsi pirštų tęsinys.
Magical Tinkering|util|Mažas daiktas|Prisilietimas|||Įdedi į daiktą šviesą, įrašytą žinią, kvapą ar vaizdą.|Varinis žiedas sužiba, o sagutė ima groti melodiją.
Infuse Item|buff|Daiktai||||Įdiegi išradimus į daiktus (žr. pasirinkimus).|Ant daikto išryškėja švytinčios grandinės ir runos.
The Right Tool for the Job|util|Savęs||||Per valandą pasigamini bet kuriuos amatininko įrankius.|Iš krūvos laužo surenki būtent tą įrankį, kurio reikia.
Tool Expertise|passive|Savęs||||Dviguba MP visiems įrankių patikrinimams.|Tavo meistriškumas — legenda tarp amatininkų.
Flash of Genius|buff|Tu ar sąjungininkas|30 ft||bonus:max(1, int):Prie patikrinimo ar gelbėjimosi|Reakcija; INT kartų per ilgą poilsį.|Šūkteli patarimą — ir draugas suranda išeitį.
Magic Item Adept|util|Savęs||||Prisiderini prie 4 daiktų; bendrus ir nedažnus gamini greičiau ir pigiau.|Magiški daiktai tau atsiveria kaip seni pažįstami.
Spell-Storing Item|util|Daiktas|||val:2*max(1, int):Panaudojimų|Įrašai 1–2 lygio burtą; laikantis gali jį paleisti.|Lazdelėje sužimba įrašytas burtas, laukiantis savo valandos.
Magic Item Savant|util|Savęs||||Prisiderini prie 5 daiktų; ignoruoji reikalavimus.|Joks magiškas daiktas tau nebėra paslaptis.
Magic Item Master|util|Savęs||||Prisiderini prie 6 daiktų.|Esi apkabinėtas magiškais daiktais kaip kalvio dirbtuvė įrankiais.
Soul of Artifice|def|Savęs||||+1 gelbėjimuisi už kiekvieną prisiderintą daiktą; nukritus iki 0 — sunaikini infuziją ir lieki su 1 gyvybe.|Tavo išradimai saugo tave lyg gyvi.
Experimental Elixir|heal,buff|Gerianti būtybė|||heal:2d4+int:Gydomasis eliksyras; val:1d6:Atsitiktinis eliksyras|Po ilgo poilsio sukuri eliksyrą: gydymas, greitis, atsparumas, skrydis, permaina.|Buteliuke burbuliuoja mirgantis skystis, keičiantis spalvą.
Specialist Feature|passive|Savęs||||Specialisto savybė (žr. specializacijos aprašą).|Tavo išradimai tampa vis gudresni.
Specialist Capstone|passive|Savęs||||15 lygio specializacijos viršūnė.|Tavo kūrinys — šedevras, apie kurį kalbės kalviai.
Tools of the Trade|passive|Savęs||||=|Kalvio priekalas tau — kaip altorius.
Arcane Armor|def|Savęs||||Šarvai tampa magiški, be JĖG reikalavimo, tarnauja kaip židinys.|Šarvų plokštės sušvinta runomis ir prigula prie kūno lyg antra oda.
Eldritch Cannon|dmg,def|Priešai ar sąjungininkai prie patrankos|60 ft||dc:8+pb+int; save:dex:Liepsnosvaidis — pavykus perpus žalos; dmg:2d8:fire:Liepsnosvaidis (15 ft kūgis); atk; dmg:2d8:force:Jėgos balista; thp:1d8+int:Apsauga (10 ft aplink)|Premijos veiksmu valdai mistinę patranką.|Ant trikojo sužioruoja mažytė patranka, iš kurios vamzdžio rūksta mėlyni dūmai.
Battle Ready|dmg|1 padaras|Ginklo||atk:weapon|Magiškais ginklais atakuoji INT vietoj JĖG ar VIK.|Tavo protas valdo ginklą tiksliau nei raumenys.
Steel Defender|summon,def|Plieninis gynėjas|||atk; dmg:1d8+pb:force:Gynėjo smūgis|Mechaninis palydovas kovoja, reakcija trukdo priešo atakoms, gydo save.|Šalia tavęs girgždėdamas žingsniuoja plieninis šuo švytinčiomis akimis.
`);
