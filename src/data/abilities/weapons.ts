import { parseAbilityRows } from './types';

/**
 * Weapon cards, keyed by item id. Range blank → derived from the item (reach or range).
 * Effect "=" falls back to a generated summary (damage + properties).
 * key | kinds | target | range | area | roll | effect | visual
 */
export const WEAPON_CARDS = parseAbilityRows(`
unarmed|dmg|1 padaras|1,5 m (5 pėdos)||atk:unarmed; dmg:max(1,1+str):bludgeoning|Smūgis kumščiu, alkūne ar kakta: 1 + JĖG smūginės žalos.|Kumštis į žandikaulį — trumpai ir aiškiai.
club|dmg|1 padaras|||atk:weapon; dmg:weapon|=|Paprastas ąžuolinis vėzdas, nugludintas delnų.
dagger|dmg|1 padaras|||atk:weapon; dmg:weapon|=|Trumpas ašmuo, kuris blyksteli ir dingsta — rankoje ar ore.
greatclub|dmg|1 padaras|||atk:weapon; dmg:weapon|=|Sunki kuoka, galinti sutraiškyti šalmą kartu su galva.
handaxe|dmg|1 padaras|||atk:weapon; dmg:weapon|=|Kirvelis, kuris skaldo malkas ir kaukoles vienodai lengvai.
javelin|dmg|1 padaras|||atk:weapon; dmg:weapon|=|Sulica švilpia ore ir sminga giliai.
lightHammer|dmg|1 padaras|||atk:weapon; dmg:weapon|=|Kalvio plaktukas, kuris skrieja taip pat tiksliai, kaip kala.
mace|dmg|1 padaras|||atk:weapon; dmg:weapon|=|Geležinė buožė, kuriai nė motais šarvai.
quarterstaff|dmg|1 padaras|||atk:weapon; dmg:weapon|=|Kelioninė lazda sukasi kaip vėjo malūnas.
sickle|dmg|1 padaras|||atk:weapon; dmg:weapon|=|Pjautuvas, kuris pjauna ne tik rugius.
spear|dmg|1 padaras|||atk:weapon; dmg:weapon|=|Ietis su ąžuoliniu kotu ir aštriu geležiniu smaigaliu.
crossbowLight|dmg|1 padaras|||atk:weapon; dmg:weapon|=|Spragtelėjimas — ir arbaleto strėlė perskrodžia orą.
dart|dmg|1 padaras|||atk:weapon; dmg:weapon|=|Plonas smiginys, mestas iš riešo.
shortbow|dmg|1 padaras|||atk:weapon; dmg:weapon|=|Trumpas lankas, greitas kaip kregždė.
sling|dmg|1 padaras|||atk:weapon; dmg:weapon|=|Akmuo švilpia ir trinksi į šalmą.
battleaxe|dmg|1 padaras|||atk:weapon; dmg:weapon|=|Platūs kirvio ašmenys, kurie kerta kaip žaibas.
flail|dmg|1 padaras|||atk:weapon; dmg:weapon|=|Grandinė suskamba, ir spygliuotas rutulys aplenkia skydą.
glaive|dmg|1 padaras|||atk:weapon; dmg:weapon|=|Ilgas kotas ir platūs ašmenys — priešas kristi pradeda dar nepriėjęs.
greataxe|dmg|1 padaras|||atk:weapon; dmg:weapon|=|Milžiniškas kirvis, kertantis iš peties.
greatsword|dmg|1 padaras|||atk:weapon; dmg:weapon|=|Dvirankis kalavijas, plačiu lanku nušluojantis viską.
halberd|dmg|1 padaras|||atk:weapon; dmg:weapon|=|Alebarda — kirvis, kablys ir ietis viename.
lance|dmg|1 padaras|||atk:weapon; dmg:weapon|=|Ilga raitelio ietis, kuri, įsibėgėjus žirgui, perveria skydą.
longsword|dmg|1 padaras|||atk:weapon; dmg:weapon|=|Riterio kalavijas — tiesus, sunkus ir patikimas.
maul|dmg|1 padaras|||atk:weapon; dmg:weapon|=|Karo kūjis, po kurio smūgio žemė sudreba.
morningstar|dmg|1 padaras|||atk:weapon; dmg:weapon|=|Spygliuota žvaigždė ant koto — skausmingas rytas priešui.
pike|dmg|1 padaras|||atk:weapon; dmg:weapon|=|Ilga pika — priešai sustoja, dar nepriėję.
rapier|dmg|1 padaras|||atk:weapon; dmg:weapon|=|Plonas estokas, ieškantis tarpo tarp šarvų.
scimitar|dmg|1 padaras|||atk:weapon; dmg:weapon|=|Lenktas kardas, šnypščiantis ore.
shortsword|dmg|1 padaras|||atk:weapon; dmg:weapon|=|Trumpas kalavijas — greitas, tikslus, mirtinas.
trident|dmg|1 padaras|||atk:weapon; dmg:weapon|=|Žeberklas, kuriuo gaudomos ir lydekos, ir žmonės.
warPick|dmg|1 padaras|||atk:weapon; dmg:weapon|=|Klevcas — smaigalys, pramušantis šalmą.
warhammer|dmg|1 padaras|||atk:weapon; dmg:weapon|=|Karo plaktukas, lankstantis šarvus kaip skardą.
whip|dmg|1 padaras|||atk:weapon; dmg:weapon|=|Rimbas sušvilpia ir pliaukšteli per riešą.
blowgun|dmg|1 padaras|||atk:weapon; dmg:weapon|=|Tylus pūstelėjimas — ir adata jau įsmigusi.
crossbowHand|dmg|1 padaras|||atk:weapon; dmg:weapon|=|Mažas arbaletas, telpantis po apsiaustu.
crossbowHeavy|dmg|1 padaras|||atk:weapon; dmg:weapon|=|Sunkusis arbaletas, kurio strėlė perskrodžia grandinius šarvus.
longbow|dmg|1 padaras|||atk:weapon; dmg:weapon|=|Aukštas kukmedžio lankas — strėlė lekia toli už akies ribos.
net|cc|1 padaras (Didelis ar mažesnis)|||atk:weapon; their:Pataikytas sukaustomas, išsilaisvina JĖG patikrinimu SK 10 arba 5 kertamosios žalos tinklui|Pataikius taikinys sukaustomas, kol išsilaisvins.|Tinklas išsiskleidžia ore ir apgaubia priešą.
pistol|dmg|1 padaras|||atk:weapon; dmg:weapon|=|Parako dūmai, trenksmas, ir švino kulka.
musket|dmg|1 padaras|||atk:weapon; dmg:weapon|=|Ilgas vamzdis, dūmų debesis ir kurtinantis griausmas.
`);
