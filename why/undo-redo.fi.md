# Kumoa- ja tee uudelleen -toiminto syöttöpuskurille

*[In English](undo-redo.md) | Suomeksi*

- **Haara:** [`ref/undo-redo`](https://github.com/lumilla/abicus-prime/tree/ref/undo-redo)
- **Muutosero:** [`upstream-master...ref/undo-redo`](https://github.com/lumilla/abicus-prime/compare/upstream-master...ref/undo-redo)
- **Patch:** [`ref/undo-redo.patch`](https://github.com/lumilla/abicus-prime/compare/upstream-master...ref/undo-redo.patch)

## Yhteenveto

Lisää rajoitetun kumoa/tee uudelleen -historian (`MAX_HISTORY = 100`) tiedostoihin `src/state/undo-history.ts` ja `src/state/internal-buffer.ts` sekä pikanäppäimet `Ctrl+Z`/`Cmd+Z` (kumoa) ja `Ctrl+Y`/`Ctrl+Shift+Z`/`Cmd+Shift+Z` (tee uudelleen) tiedostoon `src/components/screen/input.tsx`. Koska ylävirran Abicus päivittää `<input>`-kenttää ohjelmallisesti Reactin hallitun tilan kautta näppäinpainalluksissa, `C`/`AC`-toiminnoissa ja laskennassa, selaimen natiivi kumoa-pino tyhjenee toistuvasti; erillinen puskurihistoria tekee kumoamisesta luotettavaa kaikissa syöttötavoissa.

| Ennen (`digabi/abicus` `master`) | Jälkeen (`ref/undo-redo`) |
| :---: | :---: |
| ![Ctrl+Z-painallus C-tyhjennyksen jälkeen jättää kentän tyhjäksi](assets/undo-redo-before.png) | ![Ctrl+Z-painallus C-tyhjennyksen jälkeen palauttaa lausekkeen 123 + 456](assets/undo-redo-after.png) |

*Kirjoitetaan `123 + 456`, klikataan `C` ja painetaan `Ctrl+Z`.*

## Perustelut

Reactin hallitussa `<input>`-kentässä ohjelmalliset tilapäivitykset (`setRawInput`) ohittavat tai tyhjentävät selaimen sisäänrakennetun kumoa-pinon. Jos opiskelija klikkaa vahingossa `C`-painiketta, painaa `Escape`-näppäintä tai osuu väärään painikkeeseen pitkän lausekkeen kirjoittamisen jälkeen, `Ctrl+Z` ei tee mitään ja koko lauseke on kirjoitettava uudelleen.

- **Käyttäjän hallinta ja vapaus:** Nielsenin käytettävyysheuristiikka #3 (käyttäjän hallinta ja vapaus) ja ISO 9241-110:2020 (hallittavuus, virheensieto) pitävät luotettavaa kumoa/tee uudelleen -toimintoa keskeisenä suojana vahinkotyhjennyksiä ja muokkausvirheitä vastaan [1][2].
- **Yhtenäinen muokkaushistoria:** Siirtymien kirjaaminen keskitetysti `useInternalBuffer`-koukussa kattaa näppäimistösyötön, näytön painikkeet, `⌫`-poistot, `C`/`AC`-tyhjennykset ja muotoillut laskut yhden pienen puhtaan tilamoduulin kautta (`src/state/undo-history.ts`, 40 riviä).

## Harkitut vaihtoehdot

### Vaihtoehto A: Nykyisen toteutuksen säilyttäminen

- **Tila:** Hylätty.
- **Hyödyt:** Ei koodimuutoksia.
- **Haitat:** `Ctrl+Z` lakkaa toimimasta aina, kun muokkaus tai tyhjennys tapahtuu painikkeella tai hallitun tilapäivityksen kautta.

### Vaihtoehto B: `document.execCommand("insertText")`-kutsun käyttö selaimen natiivin pinon säilyttämiseksi

- **Tila:** Hylätty.
- **Hyödyt:** Hyödyntää selaimen natiivia syötteiden ryhmittelyä.
- **Haitat:** `document.execCommand` on vanhentunut rajapinta, käyttäytyy epäyhtenäisesti eri selaimissa ja ohjelmallisissa tyhjennyksissä (`C`), eikä takaa vakaata historiaa Reactin hallitussa tilassa.

### Vaihtoehto C: Rajoitettu puskurihistoria `useInternalBuffer`-koukussa pikanäppäimillä `Ctrl+Z`/`Ctrl+Y`/`Ctrl+Shift+Z`

- **Tila:** Toteutettu.
- **Hyödyt:** Deterministinen, puhdas 40 rivin pino (`src/state/undo-history.ts`, enintään 100 askelta) yhdistettynä tiedostoihin `src/state/internal-buffer.ts` (36 lisäystä, 1 poisto) ja `src/components/screen/input.tsx` (14 lisäystä). Toimii samalla tavalla näppäimistöllä, ruudun painikkeilla ja `C`/`AC`-toiminnoilla kaikissa selaimissa.
- **Haitat:** Kumoaminen palauttaa merkkijonon ja asettaa kohdistimen loppuun aiemman kohdistinsijainnin sijaan, ja yksittäiset näppäinpainallukset tallentuvat omina askeleinaan.

## Haitat ja kompromissit

- **Tarkkuus ja kohdistimen sijainti:** Jokainen `rawInput`-muutos tallentaa oman tilannekuvan, ja kumoaminen asettaa tekstikohdistimen palautetun lausekkeen loppuun. Historia on rajattu 100 askeleeseen muistissa eikä säily sivun uudelleenlatauksen yli.
- **Kattavuus:** Kumoaminen palauttaa vain syötekentän tekstin, ei itsenäistä muistia (`M`) tai `ANS`-arvoa.
- **Suorituskyky:** Ei merkittävää vaikutusta; pino-operaatiot ovat O(n) rajoitetun pituuden (enintään 100 askelta) suhteen.

## Vaikutus ominaisuuksiin

- **Matemaattiset ominaisuudet:** Ei muutoksia.

## Vaikutus turvallisuuteen ja koeturvallisuuteen

- **Tietoturvapinta:** Ei muutoksia.
- **Koeturvallisuus:** Ei muutoksia.

## Testaus

- **Olemassa olevat testit:** Muuttamattomia, läpäisevät.
- **Lisätyt testit:** 3 yksikkötestiä (`src/state/undo-history.spec.ts`), 2 Playwright-testiä (`playwright/undo-redo.spec.ts`).

## Lähteet

1. Nielsen, J. (1994, päivitetty 2024). 10 Usability Heuristics for User Interface Design, Heuristic #3 (User Control and Freedom). Nielsen Norman Group: [https://www.nngroup.com/articles/ten-usability-heuristics/](https://www.nngroup.com/articles/ten-usability-heuristics/).
2. International Organization for Standardization (ISO), ISO 9241-110:2020, Ergonomics of human-system interaction, Part 110: Interaction principles (Controllability, Use error robustness).

---

*Tämä suunnitteludokumentti kuuluu lumilla/abicus-prime -projektiin, joka on riippumaton digabi/abicus -projektista. Se esittää tekijän oman arvion ja perustelut sille, miksi ehdotettu muutos olisi hyödyllinen Abicuksessa. Tämä suomenkielinen versio on konekäännetty alkuperäisestä englanninkielisestä dokumentista.*
