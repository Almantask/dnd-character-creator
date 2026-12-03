import { parseAbilityRows } from './types';

/**
 * Background feature cards, keyed by background id. Effect "=" falls back to the feature's summary.
 * key | kinds | target | range | area | roll | effect | visual
 */
export const BACKGROUND_CARDS = parseAbilityRows(`
acolyte|social|Tavo tikėjimo bendruomenė||||=|Šventyklos durys atsiveria, o žynys pila tau šilto pieno.
charlatan|social|Savęs||||=|Antra pavardė, antras antspaudas ir kitas žmogus veidrodyje.
criminal|social|Ryšininkas||||=|Pasibeldi į tamsų langą tam tikru ritmu — ir kažkas atsako.
entertainer|social|Smuklės, kiemai||||=|Kai pradedi groti, šeimininkas jau neša vakarienę.
folkHero|social|Paprasti žmonės||||=|Kaimiečiai atidaro tvartą ir užverčia jį šienu, kai atjoja ieškotojai.
guildArtisan|social|Gildija||||=|Gildijos ženklas ant krūtinės — ir svetimame mieste turi draugų.
hermit|util|Savęs||||=|Vienatvėje tau atsivėrė paslaptis, kuri gali pakeisti pasaulį.
noble|social|Aukštuomenė ir paprasti žmonės||||=|Kunigaikščio dvare tau atveria duris, o turguje nusilenkia.
knight|social|Trys palydovai||||=|Ginklanešys veda žirgą, o du palydovai jau kuria laužą.
outlander|util|Savęs ir grupė||||=|Žinai, kur šaltinis, kur grybai ir kuriuo taku eiti.
sage|util|Savęs||||=|„To nežinau — bet žinau, kas žino.“
sailor|social|Savęs ir draugai||||=|Laivo kapitonas mosteli ranka — lipkite, vietos yra.
pirate|social|Savęs||||=|Sargybinis atpažįsta tavo veidą ir nusprendžia nieko nematyti.
soldier|social|Buvę bendražygiai||||=|Kareiviai išsitiesia, pamatę tavo ženklą.
mercenaryVeteran|social|Samdinių būriai||||=|Smuklėje visada atsiras kas pasiūlo darbo už sidabrą.
factionAgent|social|Frakcijos rėmėjai||||=|Slaptas ženklas ant durų — ir tavęs laukia pastogė.
farTraveler|social|Smalsuoliai ir globėjai||||=|Visi atsisuka, kai įžengi su svetimais drabužiais ir akcentu.
inheritor|util|Savęs||||=|Senas daiktas, kurio kiti trokšta — ir tu žinai kodėl.
hauntedOne|social|Paprasti žmonės||||=|Žmonės mato tavo akyse tamsą ir nori padėti.
urchin|move|Savęs ir grupė||||=|Pro kiemus ir per stogus — dvigubai greičiau nei gatvėmis.
`);
