# Näppäimistösyötteen visuaalinen palaute laskimen painikkeissa

*[In English](keyboard-key-feedback.md) | Suomeksi*

- **Haara:** [`ref/keyboard-key-feedback`](https://github.com/lumilla/abicus-prime/tree/ref/keyboard-key-feedback)
- **Muutosero:** [`upstream-master...ref/keyboard-key-feedback`](https://github.com/lumilla/abicus-prime/compare/upstream-master...ref/keyboard-key-feedback)
- **Patch:** [`ref/keyboard-key-feedback.patch`](https://github.com/lumilla/abicus-prime/compare/upstream-master...ref/keyboard-key-feedback.patch)

## Yhteenveto

Korostaa vastaavan näytön laskinpainikkeen (`data-pressed="true"`, käyttäen nykyisiä `:active`-skaalaus- ja värisääntöjä), kun fyysisen näppäimistön vastaavaa näppäintä pidetään pohjassa (`0`-`9`, `,`/`.`, `+`, `-`, `*`, `/`, `^`, `(`, `)`, `e`, `Backspace`, `Escape`, `Enter`/`=`).

| Ennen (`digabi/abicus` `master`) | Jälkeen (`ref/keyboard-key-feedback`) |
| :---: | :---: |
| ![Näppäimistö fyysisen *-näppäimen ollessa pohjassa: ei korostusta](assets/keyboard-feedback-before.png) | ![Näppäimistö fyysisen *-näppäimen ollessa pohjassa: ×-painike korostettuna](assets/keyboard-feedback-after.png) |

*Kuvassa fyysisen näppäimistön `*`-näppäintä pidetään pohjassa.*

## Perustelut

Näytön painikkeen napsauttaminen antaa Abicuksessa välittömän visuaalisen palautteen (`active:scale-97` ja tummempi tausta), mutta fyysisellä näppäimistöllä kirjoitettaessa näppäimistö ei anna palautetta edes yhdistetyistä pikanäppäimistä (`*` -> `×`, `/` -> `÷`, `Enter` -> `=`, `Escape` -> `C`/`AC`).

- **Järjestelmän tilan näkyvyys:** Nielsenin käytettävyysheuristiikka #1 (järjestelmän tilan näkyvyys) sekä ISO 9241-110:2020 (itsekuvaavuus) korostavat välitöntä ja selkeää visuaalista palautetta syötteen rekisteröitymisestä [1][2].
- **Pikanäppäinten havaittavuus:** Vastaavan painikkeen korostuminen tekee näppäinoikoteistä (kuten `Escape` tyhjennykselle ja `.` pilkulle) välittömästi näkyviä lisäämättä ylimääräisiä tekstejä käyttöliittymään.

## Harkitut vaihtoehdot

### Vaihtoehto A: Nykyisen toteutuksen säilyttäminen

- **Tila:** Hylätty.
- **Hyödyt:** Ei koodimuutoksia.
- **Haitat:** Fyysisen näppäimistön käyttäjä ei saa painikepalautetta eikä visuaalista vahvistusta pikanäppäimistä.

### Vaihtoehto B: Kiinteäaikainen välähdys `setTimeout`-ajastimella `keydown`-tapahtumassa

- **Tila:** Hylätty.
- **Hyödyt:** Hieman yksinkertaisempi tapahtumankäsittely ilman `keyup`- ja `blur`-kuuntelijoita.
- **Haitat:** Kiinteät ajastimet tuntuvat viiveellisiltä nopeassa kirjoituksessa tai katkeavat liian aikaisin näppäintä pohjassa pidettäessä.

### Vaihtoehto C: Pohjassa olevien näppäinten seuranta `keydown`-, `keyup`- ja `blur`-tapahtumilla (`data-pressed="true"`)

- **Tila:** Toteutettu.
- **Hyödyt:** `usePressedKeys()` (`src/components/keypad/use-pressed-keys.ts`, 70 riviä) seuraa fyysistä painallusta ja vapautusta tarkasti, nollaa tilan ikkunan menettäessä fokuksen (`blur`) jotteivät painikkeet jää jumiin, ohittaa muokkausnäppäinyhdistelmät (`Ctrl`/`Meta`/`Alt`) jotteivät leikepöytäoikotiet väläytä painikkeita, ja käyttää uudelleen nykyistä `.key:active`-tyyliä tiedostossa `src/main.css`.
- **Haitat:** Lisää kevyen ikkunatason näppäimistökuuntelijan `Keypad`-komponenttiin.

## Haitat ja kompromissit

- **Visuaalinen liike:** Käyttää samaa `transition-all duration-75 scale-97` -efektiä kuin hiiren napsautukset; täysin liikkeetöntä näppäimistöä suosiville syntyy pieni väri- ja kokomuutos kirjoitettaessa.
- **Suorituskyky:** Ei merkittävää vaikutusta; tila päivittyy vain kartoitetun näppäimen tilan muuttuessa (O(1) Set-haku).

## Vaikutus ominaisuuksiin

- **Matemaattiset ominaisuudet:** Ei muutoksia.

## Vaikutus turvallisuuteen ja koeturvallisuuteen

- **Tietoturvapinta:** Ei muutoksia.
- **Näytöltä vilkuilu:** Hetkellinen painikekorostus heijastaa jo syötekentässä näkyviä merkkejä; vaikutus arvioidaan merkityksettömäksi.

## Testaus

- **Olemassa olevat testit:** Muuttamattomia, läpäisevät.
- **Lisätyt testit:** 2 yksikkötestiä (`src/components/keypad/use-pressed-keys.spec.ts`), 3 Playwright-testiä (`playwright/keyboard-feedback.spec.ts`).

## Lähteet

1. Nielsen, J. (1994, päivitetty 2024). 10 Usability Heuristics for User Interface Design, Heuristic #1 (Visibility of System Status). Nielsen Norman Group: [https://www.nngroup.com/articles/ten-usability-heuristics/](https://www.nngroup.com/articles/ten-usability-heuristics/).
2. International Organization for Standardization (ISO), ISO 9241-110:2020, Ergonomics of human-system interaction, Part 110: Interaction principles (Self-descriptiveness).

---

*Tämä suunnitteludokumentti kuuluu lumilla/abicus-prime -projektiin, joka on riippumaton digabi/abicus -projektista. Se esittää tekijän oman arvion ja perustelut sille, miksi ehdotettu muutos olisi hyödyllinen Abicuksessa. Tämä suomenkielinen versio on konekäännetty alkuperäisestä englanninkielisestä dokumentista.*
