# Sulkujen tasapainon huomioiva automaattinen täydennys

*[In English](balanced-parentheses.md) | Suomeksi*

- **Haara:** [`feat/balanced-parentheses`](https://github.com/lumilla/abicus-prime/tree/feat/balanced-parentheses)
- **Muutosero:** [`upstream-master...feat/balanced-parentheses`](https://github.com/lumilla/abicus-prime/compare/upstream-master...feat/balanced-parentheses)
- **Patch:** [`feat/balanced-parentheses.patch`](https://github.com/lumilla/abicus-prime/compare/upstream-master...feat/balanced-parentheses.patch)

## Yhteenveto

Estää `openBrackets()`-toimintoa lisäämästä automaattista lopetussulkua `)` silloin, kun tekstiä ei ole valittuna ja syötekentässä on jo pariton `)` kohdistimen kohdalla tai sen jälkeen.

| Ennen (`digabi/abicus` `master`) | Jälkeen (`feat/balanced-parentheses`) |
| :---: | :---: |
| ![Merkin ( syöttäminen ennen lauseketta 1 + 2) * 3 tuottaa ()1 + 2) * 3](assets/balanced-parentheses-before.png) | ![Merkin ( syöttäminen ennen lauseketta 1 + 2) * 3 tuottaa (1 + 2) * 3](assets/balanced-parentheses-after.png) |

*Kohdistin asetettu lausekkeen `1 + 2) × 3` alkuun, minkä jälkeen painetaan `(` (näppäimistöllä tai laskimen painikkeella).*

## Perustelut

Lauseketta muokatessa käyttäjä palaa usein lisäämään puuttuvan aloitussulun (esimerkiksi korjatessaan lausekkeen `1 + 2) × 3` muotoon `(1 + 2) × 3` tai palauttaessaan poistetun `(`-merkin).

Abicuksen `closeBrackets()`-toiminto huomioi jo kontekstin: kun `)` syötetään välittömästi olemassa olevan `)`-merkin eteen, kohdistin hyppää sen yli uuden merkin lisäämisen sijaan. Sen sijaan `openBrackets()` lisää aina parin `()`, vaikka kohdistimen jälkeen olisi jo pariton `)`, jolloin ylimääräinen `)` on poistettava käsin.

- **Vuorovaikutusperiaatteet:** ISO 9241-110:2020 (Ergonomics of human-system interaction, Part 110: Interaction principles) määrittelee keskeisiksi periaatteiksi käyttäjän odotusten mukaisuuden (Conformity with user expectations), hallittavuuden (Controllability) ja virheensiedon (Use error robustness) [1]. Ylimääräisen `)`-merkin lisääminen käyttäjän korjatessa epätasapainoista lauseketta heikentää sekä hallittavuutta että virheensietoa.
- **Käytettävyysheuristiikat:** Nielsenin 10 käytettävyysheuristiikkaa korostavat käyttäjän hallintaa ja vapautta (#3) sekä virheiden ehkäisyä (#5) [2]. Syötettä avustavan automaation tulisi ehkäistä syntaksivirheitä eikä lisätä korjausaskelia virheestä toivuttaessa.
- **Sisäinen johdonmukaisuus:** Tuo `openBrackets()`-toiminnon samalle linjalle `closeBrackets()`-toiminnon kanssa säilyttäen automaattisen täydennyksen tasapainoisissa lausekkeissa, valitun tekstin sulkeistuksessa (`(5+5)÷2`) sekä sisäkkäisissä suluissa (`(1 + ()2)`).

## Harkitut vaihtoehdot

### Vaihtoehto A: Nykyisen toteutuksen säilyttäminen

- **Tila:** Hylätty.
- **Hyödyt:** Ei koodimuutoksia.
- **Haitat:** Parittoman `)`-merkin korjaaminen `(`-merkillä lisää aina ylimääräisen `)`-merkin, joka on poistettava käsin.

### Vaihtoehto B: Automaattisen `(`-täydennyksen poistaminen kokonaan

- **Tila:** Hylätty.
- **Hyödyt:** Poistaa ylimääräiset `)`-lisäykset.
- **Haitat:** Heikentää normaalia vasemmalta oikealle kirjoittamista ja valitun tekstin sulkeistusta.

### Vaihtoehto C: Sulkujen kokonaismäärän vertailu (`count(")") > count("(")`)

- **Tila:** Hylätty.
- **Hyödyt:** Hyvin lyhyt toteutus.
- **Haitat:** Toimii väärin, kun pariton `)` sijaitsee ennen kohdistinta (`(`-painallus lausekkeen `1 + 2) + |` lopussa jäisi sulkematta, vaikka aiempi `)` ei voi sulkea uutta `(`-merkkiä), eikä tunnista käänteisiä pareja kuten `|1 + 2) + (3`.

### Vaihtoehto D: Kohdistimen sijainnin huomioiva sulkutasotarkistus

- **Tila:** Toteutettu.
- **Hyödyt:** `hasUnmatchedClosingBracket(text, cursorPos)` (22 riviä riippuvuudetonta TypeScriptiä tiedostossa `src/state/internal-buffer.ts` sekä 4 riviä JSDoc-kommenttia) seuraa avointen sulkujen syvyyttä välillä `0..cursorPos` ja tarkistaa, esiintyykö `)` syvyydellä `0` välillä `cursorPos..loppu`. Käsittelee kaikki tapaukset: `|1 + 2)` -> `(1 + 2)`, `(1 + |2)` -> `(1 + (|)2)`, `1 + 2) + |` -> `1 + 2) + (|)`, `|1 + 2))` tasapainottaa kahdesti ja palauttaa automaattisen täydennyksen, ja tekstivalinta kääritään edelleen sulkuihin.
- **Haitat:** Lisää 39 riviä ja poistaa 2 riviä tiedostossa `src/state/internal-buffer.ts`.

## Haitat ja kompromissit

- **Sisäkkäinen lisäys myöhemmän parittoman `)`-merkin kanssa:** Jos rivillä on myöhemmin asiaan liittymätön pariton `)`, yksittäinen `(`-painallus ilman tekstivalintaa lisää vain `(`-merkin, kunnes sulut ovat tasapainossa. Heti kun sulut ovat tasapainossa tai tekstiä on valittuna, normaali `()`-täydennys toimii taas välittömästi.
- **Suorituskyky:** Ei merkittävää vaikutusta; tarkistus on O(n).

## Vaikutus ominaisuuksiin

- **Matemaattiset ominaisuudet:** Ei uusia eikä muutettuja ominaisuuksia. Laskentalogiikkaan ei kosketa; muutos koskee vain syötepuskurin lisäyskäyttäytymistä.

## Vaikutus turvallisuuteen ja koeturvallisuuteen

- **Tietoturvapinta:** Ei muutoksia. Ei uusia riippuvuuksia, tallennusta, oikeuksia tai ulkoisia yhteyksiä.
- **Koeturvallisuus:** Ei vaikutusta koeturvallisuuteen tai tasapuolisuuteen.

## Testaus

- **Olemassa olevat testit:** 182 yksikkötestiä ja 41 Playwright Chromium -testiä muuttamattomia ja läpäisevät.
- **Muutetut testit:** Ei muutettuja testejä.
- **Lisätyt testit:** 11 yksikkötestiä tiedostossa `src/state/internal-buffer.spec.ts` ja 5 Playwright Chromium -testiä tiedostossa `playwright/brackets.spec.ts`.
- **Tarkistukset:** TypeScript (`tsc --noEmit`), ESLint, Prettier ja Vite-tuotantokäännös menevät läpi.

## Lähteet

1. International Organization for Standardization (ISO), ISO 9241-110:2020, Ergonomics of human-system interaction, Part 110: Interaction principles (Conformity with user expectations, Controllability, Use error robustness).
2. Nielsen, J. (1994, päivitetty 2024). 10 Usability Heuristics for User Interface Design. Nielsen Norman Group: [https://www.nngroup.com/articles/ten-usability-heuristics/](https://www.nngroup.com/articles/ten-usability-heuristics/).

---

*Tämä suunnitteludokumentti kuuluu lumilla/abicus-prime -projektiin, joka on riippumaton digabi/abicus -projektista. Se esittää tekijän oman arvion ja perustelut sille, miksi ehdotettu muutos olisi hyödyllinen Abicuksessa. Tämä suomenkielinen versio on konekäännetty alkuperäisestä englanninkielisestä dokumentista.*
