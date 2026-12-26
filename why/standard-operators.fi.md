# Standardin mukaiset laskutoimitusmerkit (kertopiste ja vinoviiva)

*[In English](standard-operators.md) | Suomeksi*

- **Haara:** [`ref/standard-operators`](https://github.com/lumilla/abicus-prime/tree/ref/standard-operators)
- **Muutosero:** [`upstream-master...ref/standard-operators`](https://github.com/lumilla/abicus-prime/compare/upstream-master...ref/standard-operators)
- **Patch:** [`ref/standard-operators.patch`](https://github.com/lumilla/abicus-prime/compare/upstream-master...ref/standard-operators.patch)

## Yhteenveto

Korvaa näppäimistössä, näppäimistösyötteessä ja lausekkeen siistijässä käytetyt kertoristin (`×`) ja perinteisen jakomerkin (`÷`) rivinkeskisellä pisteellä (`·`, `U+00B7`) ja vinoviivalla (`/`). Jäsennin hyväksyy edelleen merkit `×`, `÷`, `⋅` (`U+22C5`) ja `∕` (`U+2215`) taaksepäin yhteensopivuuden vuoksi.

| Ennen (`digabi/abicus` `master`) | Jälkeen (`ref/standard-operators`) |
| :---: | :---: |
| ![Abicus näyttää 6 × 7 ÷ 2 = 21 sekä ×- ja ÷-painikkeet](assets/standard-operators-before.png) | ![Abicus näyttää 6 · 7 / 2 = 21 sekä ·- ja /-painikkeet](assets/standard-operators-after.png) |

## Perustelut

Abicus esittää nykyisellään kertolaskun merkillä `×` ja jakolaskun merkillä `÷` (alkuperäisen repositorion commit `22bcfa4` muutti `/`-merkin `÷`-merkiksi saavutettavuusparannusten yhteydessä). Suomalaisessa lukio- ja korkeakoulumatematiikassa, luonnontieteissä sekä muussa Abitti-ympäristössä vakiintuneet merkinnät ovat `·` (LaTeX `\cdot`) ja `/`.

- **Kansainvälinen matematiikkastandardi:** ISO 80000-2:2019 (Quantities and units, Part 2: Mathematics), luku 10, taulukko 6, kohta 2-10.6, suosittelee jakolaskun merkiksi murtoviivaa tai vinoviivaa (`/`) ja toteaa nimenomaisesti, ettei merkkiä `÷` tule käyttää ("The symbol ÷ should not be used") [1]. Kohta 2-10.5 määrittelee kertolaskun merkiksi rivinkeskisen pisteen tai kertoristin [1].
- **Suomen kielen ohjeistus:** Kotimaisten kielten keskus (Kotus, Kielitoimiston ohjepankki) toteaa, ettei perinteisen jakomerkin (`÷`) käyttöä suositella, koska se voi sekoittua miinusmerkkiin, suosittelee jakomerkiksi kaksoispistettä (`:`) tai vinoviivaa (`/`) ja hyväksyy rivinkeskisen pisteen (`·`) kertomerkkinä [2].
- **Desimaalipilkku ja Abitti-yhtenäisyys:** NIST SP 811 (kohta 10.5.4) toteaa, että `×` on suositeltu lukujen kertomiseen nimenomaan silloin, kun desimaalierottimena käytetään pistettä (yhdysvaltalainen käytäntö), kun taas suomalaisessa merkintätavassa käytetään desimaalipilkkua [3]. Abitin kaavaeditori esittää kertolaskun merkillä `\cdot`, joten `·` ja `/` yhtenäistävät Abicuksen muun koejärjestelmän ja suomalaisten oppikirjojen kanssa.

## Harkitut vaihtoehdot

### Vaihtoehto A: Nykyisen toteutuksen säilyttäminen (`×` ja `÷`)

- **Tila:** Hylätty.
- **Hyödyt:** Kertolaskupainikkeessa `×` on visuaalisesti kookkaampi kuin `·`, ja merkintä vastaa peruskoululaskimia.
- **Haitat:** Säilyttää `÷`-merkin ISO 80000-2:2019 -standardin ja Kotuksen suosituksen vastaisesti [1][2] ja jättää Abicuksen epäyhtenäiseksi Abitin kaavaeditorin kanssa.

### Vaihtoehto B: Matemaattinen pisteoperaattori (`⋅`, `U+22C5`) ja jakovinoviiva (`∕`, `U+2215`)

- **Tila:** Hylätty.
- **Hyödyt:** Semanttisesti omat Unicode-merkkinsä matemaattisille operaattoreille.
- **Haitat:** Abicuksen mukana toimitetun fontin (`IBMPlexSansCondensed-Medium.ttf`) `cmap`-taulu ei sisällä merkkiä `U+22C5`, mikä pakottaisi selaimen varafonttiin ja aiheuttaisi epäyhtenäisen ulkoasun.

### Vaihtoehto C: Rivinkeskinen piste (`·`, `U+00B7`) ja vinoviiva (`/`, `U+002F`) laajalla syötetuella

- **Tila:** Toteutettu.
- **Hyödyt:** Sekä `U+00B7` että `U+002F` löytyvät natiivisti fontista `IBMPlexSansCondensed-Medium.ttf`, joten varafonttia ei tarvita. Noudattaa ISO 80000-2:2019 -standardia ja Kotuksen ohjeita [1][2]. Jäsennin hyväksyy edelleen merkit `*`, `×`, `·`, `⋅`, `/`, `÷` ja `∕`, joten liitetyt ja vanhat lausekkeet lasketaan samoin kuin ennen.
- **Haitat:** Rivinkeskisen pisteen (`·`) pinta-ala näppäinpainikkeessa on pienempi kuin merkin `×`.

## Haitat ja kompromissit

- **Näppäimen visuaalinen koko:** Näytön näppäimistössä `·` vie vähemmän pinta-alaa kuin `×`. Koska commit `22bcfa4` muutti `/`-merkin `÷`-merkiksi saavutettavuusparannusten yhteydessä, ylläpitäjät voivat heikkonäköisten näppäinluettavuutta ja standardinmukaisuutta punnitessaan haluta säilyttää `÷`-merkin tai suurentaa `·`-painikkeen kirjasinkokoa.
- **Suorituskyky:** Ei merkittävää vaikutusta; jäsennys ja muotoilu pysyvät O(n)-aikaisina.

## Vaikutus ominaisuuksiin

- **Matemaattiset ominaisuudet:** Ei muutoksia.

## Vaikutus turvallisuuteen ja koeturvallisuuteen

- **Tietoturvapinta:** Ei muutoksia.
- **Koeturvallisuus:** Ei muutoksia.

## Testaus

- **Olemassa olevat testit:** Läpäisevät; 1 yksikkötesti (`prettify-expression.spec.ts`) ja 12 Playwright-testiä (`buttons`, `keyboard`, `memory`, `selection`) päivitetty merkeille `·` ja `/`. Vanhat `÷`-syötetestit muuttamattomia ja läpäisevät.
- **Lisätyt testit:** 11 yksikkötestiä (`tokeniser.spec.ts`, `prettify-expression.spec.ts`).

## Lähteet

1. International Organization for Standardization (ISO), ISO 80000-2:2019, Quantities and units, Part 2: Mathematics, luku 10, taulukko 6, kohdat 2-10.5 (Multiplication) ja 2-10.6 (Division).
2. Kotimaisten kielten keskus (Kotus), Kielitoimiston ohjepankki: [Kertomerkki, jakomerkki ja yhtäsuuruusmerkki](https://kielitoimistonohjepankki.fi/ohje/kertomerkki-jakomerkki-ja-yhtasuuruusmerkki/).
3. National Institute of Standards and Technology (NIST), Special Publication 811: Guide for the Use of the International System of Units (SI), kohta 10.5.4 (Multiplying numbers): [https://www.nist.gov/pml/special-publication-811/nist-guide-si-chapter-10-more-printing-and-using-si](https://www.nist.gov/pml/special-publication-811/nist-guide-si-chapter-10-more-printing-and-using-si).

---

*Tämä suunnitteludokumentti kuuluu lumilla/abicus-prime -projektiin, joka on riippumaton digabi/abicus -projektista. Se esittää tekijän oman arvion ja perustelut sille, miksi ehdotettu muutos olisi hyödyllinen Abicuksessa. Tämä suomenkielinen versio on konekäännetty alkuperäisestä englanninkielisestä dokumentista.*
