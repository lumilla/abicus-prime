# Escape-näppäimen toiminta C/AC-painiketta vastaavaksi

*[In English](escape-clears-all.md) | Suomeksi*

- **Haara:** [`ref/escape-clears-all`](https://github.com/lumilla/abicus-prime/tree/ref/escape-clears-all)
- **Muutosero:** [`upstream-master...ref/escape-clears-all`](https://github.com/lumilla/abicus-prime/compare/upstream-master...ref/escape-clears-all)
- **Patch:** [`ref/escape-clears-all.patch`](https://github.com/lumilla/abicus-prime/compare/upstream-master...ref/escape-clears-all.patch)

## Yhteenveto

Muuttaa `Escape`-näppäimen käsittelijän tiedostossa `src/components/screen/input.tsx` vastaamaan ruudun `C`/`AC`-painiketta: kun syöttökentässä on tekstiä, `Escape` kutsuu funktiota `clearScreen()` (kuten `C`); kun kenttä on jo tyhjä, toinen `Escape`-painallus kutsuu funktiota `clearAll()` (kuten `AC`), tyhjentäen itsenäisen muistin (`M`) ja `ANS`-arvon näppäimistöltä.

| Ennen (`digabi/abicus` `master`) | Jälkeen (`ref/escape-clears-all`) |
| :---: | :---: |
| ![Lauseke M + ANS kahden Escape-painalluksen jälkeen antaa yhä 50](assets/escape-clear-all-before.png) | ![Lauseke M + ANS kahden Escape-painalluksen jälkeen antaa 0](assets/escape-clear-all-after.png) |

*Kun `5 × 5 = 25` on tallennettu `Min`-painikkeella, painetaan `Escape` kahdesti ja lasketaan `M + ANS`.*

## Perustelut

Ylävirran Abicuksessa tyhjennyspainike toimii `C`-painikkeena (`clearScreen`), kun syöttökentässä on sisältöä, ja vaihtuu `AC`-painikkeeksi (`clearAll`), kun kenttä on tyhjä (`src/components/keypad/index.tsx`). Tiedoston `src/components/screen/input.tsx` `Escape`-käsittelijä kutsuu kuitenkin aina vain funktiota `clearScreen()`, jolloin näppäimistökäyttäjillä ei ole pikanäppäintä `M`- ja `ANS`-muistien nollaamiseen tehtävien välillä.

- **Näppäimistön ja osoittimen yhdenmukaisuus:** Olemassa olevan `C`/`AC`-tilakoneen peilaaminen antaa `Escape`-näppäimelle täsmälleen saman kaksivaiheisen toiminnan kuin tyhjennyspainikkeen tuplaklikkauksella [1][2].
- **Hallittavuus ja virheiden ehkäisy:** Ensimmäinen `Escape`-painallus pysyy turvallisena syöttökentän tyhjennyksenä (jotta muistia ei pyyhitä vahingossa), mutta tietoinen toinen painallus tyhjällä näytöllä nollaa laskimen koko tilan uutta tehtävää varten [1][2].

## Harkitut vaihtoehdot

### Vaihtoehto A: Nykyisen toteutuksen säilyttäminen

- **Tila:** Hylätty.
- **Hyödyt:** Ei koodimuutoksia.
- **Haitat:** `AC`-toimintoa (`clearAll`) ei voi kutsua näppäimistöltä; `Escape` tyhjässä kentässä ei tee mitään.

### Vaihtoehto B: Kaiken tyhjentäminen (`clearAll`) jo ensimmäisellä `Escape`-painalluksella

- **Tila:** Hylätty.
- **Hyödyt:** Yksi painallus nollaa koko tilan.
- **Haitat:** Rikkoo käyttäjän odotuksia ja voi hävittää tallennetut `M`- ja `ANS`-arvot huomaamatta, kun käyttäjä halusi vain tyhjentää virheellisen syötteen.

### Vaihtoehto C: Kaksivaiheinen `C`/`AC`-logiikka (`buffer.isEmpty ? clearAll() : clearScreen()`)

- **Tila:** Toteutettu.
- **Hyödyt:** 6 lisäystä ja 2 poistoa tiedostossa `src/components/screen/input.tsx`, käyttäen täsmälleen samaa `buffer.isEmpty`-ehtoa kuin `C`/`AC`-painike tiedostossa `src/components/keypad/index.tsx`.
- **Haitat:** Nopea `Escape`-kaksoispainallus täydessä kentässä nollaa nyt myös `M`- ja `ANS`-muistit, täsmälleen kuten `C`/`AC`-painikkeen tuplaklikkaus.

## Haitat ja kompromissit

- **Tahaton kaksois-Escape:** Käyttäjät, joilla on tapana naputtaa `Escape`-näppäintä useasti ruudun tyhjentämiseksi, voivat vahingossa laukaista `AC`-tyhjennyksen ja poistaa `M`- tai `ANS`-arvon. Toiminta on identtinen näytön `C`/`AC`-painikkeen tuplaklikkauksen kanssa.
- **Suorituskyky:** Ei merkittävää vaikutusta; ehtotarkistus on O(1).

## Vaikutus ominaisuuksiin

- **Matemaattiset ominaisuudet:** Ei muutoksia.

## Vaikutus turvallisuuteen ja koeturvallisuuteen

- **Tietoturvapinta:** Ei muutoksia.
- **Koeturvallisuus:** Ei muutoksia.

## Testaus

- **Olemassa olevat testit:** Muuttamattomia, läpäisevät.
- **Lisätyt testit:** 1 Playwright-testi (`playwright/escape-clear-all.spec.ts`).

## Lähteet

1. Nielsen, J. (1994, päivitetty 2024). 10 Usability Heuristics for User Interface Design, Heuristics #3 (User Control and Freedom) ja #4 (Consistency and Standards). Nielsen Norman Group: [https://www.nngroup.com/articles/ten-usability-heuristics/](https://www.nngroup.com/articles/ten-usability-heuristics/).
2. International Organization for Standardization (ISO), ISO 9241-110:2020, Ergonomics of human-system interaction, Part 110: Interaction principles (Conformity with user expectations, Controllability).

---

*Tämä suunnitteludokumentti kuuluu lumilla/abicus-prime -projektiin, joka on riippumaton digabi/abicus -projektista. Se esittää tekijän oman arvion ja perustelut sille, miksi ehdotettu muutos olisi hyödyllinen Abicuksessa. Tämä suomenkielinen versio on konekäännetty alkuperäisestä englanninkielisestä dokumentista.*
