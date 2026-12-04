import { parseAbilityRows } from './types';

/**
 * Skill cards, keyed by skill id.
 * key | kinds | target | range | area | roll | effect | visual
 */
export const SKILL_CARDS = parseAbilityRows(`
acrobatics|move|Tu pats||||Išlaikyti pusiausvyrą, nusileisti ant kojų, ištrūkti iš sugriebimo.|Kūlversčiu per stalą ir jau stovi ant kojų.
animalHandling|social|Žvėris|||check:animalHandling|Nuraminti, valdyti ar suprasti žvėrį.|Delnas ant arklio kaklo, ramus balsas — ir jis nebesibaido.
arcana|sense|Tu pats|||check:arcana|Prisiminti žinias apie burtus, magiškus daiktus ir plotmes.|Žvilgsnis į runą, ir atmintis atveria seną knygą.
athletics|move,cc|Tu pats / 1 padaras|||contest:athletics/athletics,acrobatics|Laipioti, plaukti, šokti; sugriebti ar nustumti priešą.|Įsikimbi į priešą ir verti jį ant žemės.
deception|social|1 padaras|||contest:deception/insight|Įtikinamai meluoti ir apgauti.|Šypsena, tiesus žvilgsnis — ir melas skamba kaip tiesa.
history|sense|Tu pats|||check:history|Prisiminti istorinius įvykius, tautas, karus.|Prisimeni, kas šią pilį statė ir kas ją sudegino.
insight|social|1 padaras|||contest:insight/deception|Atpažinti melą ir tikruosius ketinimus.|Pastebi, kaip sutrūkčioja jo akies kampas.
intimidation|social|1 padaras|||contest:intimidation/insight|Įbauginti grasinimais ar jėga.|Pasilenki arčiau, ir jo balsas užlūžta.
investigation|sense|Tu pats|||check:investigation|Ieškoti užuominų, daryti išvadas.|Pirštai perbėga per stalčių ir randa slaptą dugną.
medicine|heal|1 padaras|Lietimas||check:medicine|Stabilizuoti mirštantį (SK 10), nustatyti ligą.|Tvirtai suspaudi žaizdą ir sutvarstai.
nature|sense|Tu pats|||check:nature|Prisiminti žinias apie augalus, žvėris ir orus.|Žinai, kuri uoga nuodinga, o kuri gydo.
perception|sense|Tu pats|||check:perception; passive:stealth:Slepiančiojo Sėlinimo rezultatas prieš tavo pasyvų Pastabumą (10 + premija)|Pastebėti, išgirsti, užuosti.|Ausis sujuda dar prieš šakelei lūžtant.
performance|social|Žiūrovai|||check:performance|Groti, dainuoti, vaidinti.|Kanklės suskamba, ir smuklė nutyla.
persuasion|social|1 padaras|||check:persuasion|Įtikinti sąžiningai, derėtis.|Ramus balsas ir geri argumentai.
religion|sense|Tu pats|||check:religion|Prisiminti žinias apie dievus, apeigas ir šventenybes.|Atpažįsti Perkūno ženklą ant akmens.
sleightOfHand|util|1 padaras / daiktas|Lietimas||contest:sleightOfHand/perception|Vogti iš kišenės, paslėpti daiktą.|Piniginė dingsta, kol jis žiūri į tavo šypseną.
stealth|util|Tu pats|||contest:stealth/perception; passive:perception|Slėptis ir judėti tyliai.|Žingsnis po žingsnio, nė viena šakelė nesutreška.
survival|sense|Tu pats|||check:survival|Sekti pėdsakus, rasti kelią ir maisto.|Iš nulaužtos šakelės žinai, kur nubėgo elnias.
`);
