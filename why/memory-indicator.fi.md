# Muistin tilailmaisin (M) näytöllä

*[In English](memory-indicator.md) | Suomeksi*

- **Haara:** [`ref/memory-indicator`](https://github.com/lumilla/abicus-prime/tree/ref/memory-indicator)
- **Muutosero:** [`upstream-master...ref/memory-indicator`](https://github.com/lumilla/abicus-prime/compare/upstream-master...ref/memory-indicator)
- **Patch:** [`ref/memory-indicator.patch`](https://github.com/lumilla/abicus-prime/compare/upstream-master...ref/memory-indicator.patch)

## Yhteenveto

Näyttää pienen `M`-tunnisteen laskimen näytön oikeassa yläkulmassa (`src/components/screen/memory-indicator.tsx`) aina, kun itsenäisessä muistissa (`memory.ind`) on nollasta poikkeava arvo, ja tarjoaa muotoillun `M = <arvo>`-vihjetekstin sekä `aria-label`-attribuutin. Tunniste poistuu automaattisesti, kun muisti nollataan `AC`-painikkeella tai arvolla `0`.

| Ennen (`digabi/abicus` `master`) | Jälkeen (`ref/memory-indicator`) |
| :---: | :---: |
| ![Näyttö arvon 25 tallentamisen ja C-painalluksen jälkeen ilman ilmaisinta](assets/memory-indicator-before.png) | ![Näyttö arvon 25 tallentamisen ja C-painalluksen jälkeen näyttää M-tunnisteen oikeassa yläkulmassa](assets/memory-indicator-after.png) |

*Kun `5 × 5 = 25` on tallennettu `Min`-painikkeella ja lauseke tyhjennetty `C`-painikkeella.*

## Perustelut

Fyysiset tieteislaskimet näyttävät näytöllä `M`-tilatunnisteen aina, kun itsenäiseen muistiin on tallennettu arvo. Ylävirran Abicuksessa `Min`-tallennus ei jätä pysyvää visuaalista merkkiä: `C`-painalluksen jälkeen näyttö näyttää täysin samalta riippumatta siitä, onko muistissa `0` vai edellisen välivaiheen tulos.

- **Järjestelmän tilan näkyvyys:** Nielsenin käytettävyysheuristiikka #1 (järjestelmän tilan näkyvyys) ja ISO 9241-110:2020 (itsekuvaavuus) edellyttävät, että tuleviin laskuihin vaikuttava piilotettu tila on käyttäjän havaittavissa ilman erillistä kyselyä [1][2].
- **Tunnistaminen muistamisen sijaan:** `M`-tunnisteen näyttäminen (ja tallennetun arvon tarjoaminen `title`- sekä `aria-label`-kentissä) poistaa tarpeen kirjoittaa `M =` pelkästään muistin tilan tarkistamiseksi [1].
- **Visuaalinen hillittyys:** Hyödyntää Abicuksen olemassa olevaa sinistä väripalettia (`bg-blue-light`, `text-blue-dark`, `border-blue-border`) näytön käyttämättömässä oikeassa yläkulmassa `Rad`/`Deg`-kytkimen vastapuolella, pysyen kokonaan erillään lauseke- ja tulosriveistä.

## Harkitut vaihtoehdot

### Vaihtoehto A: Nykyisen toteutuksen säilyttäminen

- **Tila:** Hylätty.
- **Hyödyt:** Ei koodimuutoksia.
- **Haitat:** Itsenäisen muistin tila on näytöllä täysin näkymätön.

### Vaihtoehto B: Koko muistiarvon jatkuva näyttäminen ruudulla

- **Tila:** Hylätty.
- **Hyödyt:** Tallennettu luku näkyy suoraan ilman hiiren viemistä päälle.
- **Haitat:** Pitkät desimaali- tai kymmenpotenssiluvut (esimerkiksi `1,2345678901e+12`) voivat törmätä `Rad`/`Deg`-kytkimeen 384 px leveällä näytöllä ja lisätä visuaalista hälyä tavanomaisten laskujen aikana.

### Vaihtoehto C: Kompakti `M`-tunniste ja `M = <muotoiltu>`-vihjeteksti sekä `aria-label`

- **Tila:** Toteutettu.
- **Hyödyt:** 29 riviä tiedostossa `src/components/screen/memory-indicator.tsx` ja 2 riviä tiedostossa `src/components/screen/index.tsx`. Vastaa fyysisten laskimien käytäntöä, ei koskaan mene päällekkäin `Rad`/`Deg`-kytkimen kanssa ja pysyy piilossa, kun `memory.ind` on nolla.
- **Haitat:** Tarkan arvon näkeminen ilman `M`-merkin syöttämistä vaatii hiiren viemisen tunnisteen päälle (tai `aria-label`-tekstin lukemisen ruudunlukijalla).

## Haitat ja kompromissit

- **Nollan tallentaminen muistiin:** Koska ylävirran Abicus kuvaa sekä tyhjää että nollattua muistia arvolla `Big(0)` (`src/state/memory.ts`), arvon `0` tallentaminen `Min`-painikkeella piilottaa ilmaisimen samoin kuin `AC`.
- **Suorituskyky:** Ei merkittävää vaikutusta; `isZero()`-tarkistus ja piirto ovat O(1).

## Vaikutus ominaisuuksiin

- **Matemaattiset ominaisuudet:** Ei muutoksia.

## Vaikutus turvallisuuteen ja koeturvallisuuteen

- **Tietoturvapinta:** Ei muutoksia.
- **Koeturvallisuus:** Ei muutoksia.

## Testaus

- **Olemassa olevat testit:** Muuttamattomia, läpäisevät.
- **Lisätyt testit:** 1 Playwright-testi (`playwright/memory-indicator.spec.ts`).

## Lähteet

1. Nielsen, J. (1994, päivitetty 2024). 10 Usability Heuristics for User Interface Design, Heuristics #1 (Visibility of System Status) ja #6 (Recognition Rather Than Recall). Nielsen Norman Group: [https://www.nngroup.com/articles/ten-usability-heuristics/](https://www.nngroup.com/articles/ten-usability-heuristics/).
2. International Organization for Standardization (ISO), ISO 9241-110:2020, Ergonomics of human-system interaction, Part 110: Interaction principles (Self-descriptiveness).

---

*Tämä suunnitteludokumentti kuuluu lumilla/abicus-prime -projektiin, joka on riippumaton digabi/abicus -projektista. Se esittää tekijän oman arvion ja perustelut sille, miksi ehdotettu muutos olisi hyödyllinen Abicuksessa. Tämä suomenkielinen versio on konekäännetty alkuperäisestä englanninkielisestä dokumentista.*
