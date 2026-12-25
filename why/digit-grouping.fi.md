# Numeroiden ryhmittely tulosteessa ja syötteessä

*[In English](digit-grouping.md) | Suomeksi*

- **Haara:** [`feat/digit-grouping`](https://github.com/lumilla/abicus-prime/tree/feat/digit-grouping)
- **Muutosero:** [`upstream-master...feat/digit-grouping`](https://github.com/lumilla/abicus-prime/compare/upstream-master...feat/digit-grouping)
- **Patch:** [`feat/digit-grouping.patch`](https://github.com/lumilla/abicus-prime/compare/upstream-master...feat/digit-grouping.patch)

## Yhteenveto

Muotoilee Abicuksen laskutulokset ja siistityt lukuarvot kolmen numeron ryhmiin sitovalla välilyönnillä (`U+00A0`, esim. `1 000 000` muodon `1000000` sijaan) sekä laajentaa jäsentimen hyväksymään välilyönneillä ryhmitellyt syötteet (kuten `1 000 000` ja `0,000 001`).

| Ennen (`digabi/abicus` `master`) | Jälkeen (`feat/digit-grouping`) |
| :---: | :---: |
| ![Ryhmittelemätön tuloste: 1000000000 / 8 = 125000000](assets/digit-grouping-before.png) | ![Ryhmitelty tuloste: 1 000 000 000 / 8 = 125 000 000](assets/digit-grouping-after.png) |

## Perustelut

Pitkien ryhmittelemättömien lukujen (kuten `1000000000` tai `0,000001`) lukeminen ja siirtäminen koetilanteen aikapaineessa on virhealtista, koska pitkien numerojonojen pituutta on vaikea hahmottaa tarkasti yhdellä silmäyksellä.

- **Saavutettavuus ja luettavuus:** Parantaa lukujen luettavuutta käytettävyysmuutoksena ja jatkaa Abicuksen aiempia saavutettavuusparannuksia.
- **Suomen kielen ohjeistus (ensisijainen lähde):** Kotimaisten kielten keskus (Kotus, Kielitoimiston ohjepankki) ohjeistaa ryhmittelemään neli- ja useampinumeroiset kokonaisluvut kolmen numeron ryhmiin lopusta alkaen välilyönnillä (suositellen rivinvaihdon estävää sitovaa välilyöntiä), neuvoo välttämään pistettä tuhaterottimena ja sallii pitkien desimaaliosien ryhmittelyn kolmen ryhmiin vasemmalta oikealle (`0,000 001 53`) [1].
- **Kansainväliset mittayksikköstandardit:** BIPM:n SI-järjestelmän opas (9. painos, kohta 5.4.4) toteaa, että numerot voidaan jakaa kolmen ryhmiin desimaalierottimen molemmin puolin ainoastaan välilyönnillä, ja kieltää pisteen sekä pilkun ryhmäerottimina [2]. NIST SP 811 (kohta 10.5.3) suosittelee vastaavasti kolmen numeron ryhmittelyä desimaalierottimen molemmin puolin kapealla kiinteällä välilyönnillä pilkkujen ja pisteiden sijaan [3].
- **Kognitiivisen psykologian tutkimusnäyttö:** Wickelgren (1964) havaitsi 6-10-numeroisten lukujonojen muistitehtävässä (N = 132), että kolmen numeron ryhmittely tuotti parhaan palautustarkkuuden ja oli tilastollisesti merkitsevästi parempi kuin 2 tai 5 numeron ryhmät [4]. Ryan (1969) osoitti lisäksi, että säännöllinen ryhmittely parantaa numerojonojen sarjamuistia erityisesti vähentämällä järjestysvirheitä verrattuna ryhmittelemättömiin tai epäsäännöllisiin jonoihin [5].

## Harkitut vaihtoehdot

### Vaihtoehto A: Nykyisen toteutuksen säilyttäminen

- **Tila:** Hylätty.
- **Hyödyt:** Ei muutoksia koodiin tai käyttöliittymään; luvut vievät hieman vähemmän vaakasuuntaista tilaa.
- **Haitat:** Suurten kokonaislukujen ja pitkien desimaalilukujen tarkka lukeminen jää virhealttiiksi.

### Vaihtoehto B: Pisteen (`.`) käyttö tuhaterottimena

- **Tila:** Hylätty.
- **Hyödyt:** Erottaa numeroryhmät visuaalisesti.
- **Haitat:** On vastoin Kotuksen suositusta, BIPM:n SI-opasta ja NIST SP 811 -ohjetta [1][2][3], eikä lisää selkeyttä välilyöntiin verrattuna. Lisäksi se aiheuttaa syötteen tulkintaongelman: Abicus hyväksyy jo sekä pilkun että pisteen desimaalierottimena, ja Abitti-koejärjestelmä sisältää Texas Instrumentsin ohjelmistoja, joissa pistettä käytetään desimaalierottimena. Pisteen tulkitseminen tuhaterottimeksi tulkitsisi tottumuksesta syötetyt desimaaliluvut väärin.

### Vaihtoehto C: Sitova välilyönti (`U+00A0`)

- **Tila:** Toteutettu.
- **Hyödyt:** Noudattaa Kotuksen suositusta sitovan välilyönnin käytöstä suomalaisessa numeroiden ryhmittelyssä [1] sekä BIPM SI -oppaan ja NIST SP 811 -ohjeen välilyöntipohjaista ryhmittelysääntöä [2][3]. Molemmat mukana toimitetut fontit (`IBMPlexSansCondensed-Medium.ttf` ja `Jost-Regular.ttf`) sisältävät natiivit `cmap`-merkit merkeille `U+0020` ja `U+00A0` (kumpikaan ei sisällä merkkejä `U+202F` tai `U+2009`), mikä välttää varafonttiongelmat ja estää rivinvaihdot luvun keskellä. Jäsennin hyväksyy merkit `U+0020`, `U+00A0`, `U+202F` ja `U+2009` vain oikeamuotoisissa kolmen numeron ryhmissä, joten puuttuvat laskutoimitusmerkit (esim. `2 3`, `12 34`, `1 0000`, `0,1 2`) tuottavat edelleen syntaksivirheen. Muotoilu on keskitetty tiedostoon `src/utils/group-digits.ts` (28 riviä), joten ryhmittelyn rajaaminen pelkkään kokonaisosaan tai pidempiin desimaaliosiin (Kotuksen yleiskielen huomautuksen tapaan [1]) on haluttaessa yhden rivin muutos.
- **Haitat:** Esitettävät luvut ovat vaakasuunnassa hieman pidempiä.

## Haitat ja kompromissit

- **Näyttöleveys:** Erottimet lisäävät enintään 6 merkkiä 21 merkitsevän numeron enimmäispituudessa. Playwright-testillä varmistettiin, että pisin tuloste (`1,234 567 890 123 456 789 01e+25`) mahtuu `<output>`-elementtiin ylivuodotta ja rivittymättä.
- **Vertailuvasteaika:** Neumann, Lozin ja Pinhas (2026) havaitsivat kokeessa 1, että numeroerottimet hidastivat nopeiden lukuvertailujen reaktioaikoja, koska erottimet ohjaavat kolmen ryhmien ja paikka-arvon jäsentämiseen pelkän merkkijonon pituusarvion sijaan [6]. Koetilanteessa, jossa tarkan suuruusluokan lukeminen ja siirtäminen on millisekuntinopeutta tärkeämpää, tämä kompromissi on hyväksyttävä.
- **Syötteen käsittely:** Merkittäviä haittoja ei tunnistettu. Ryhmittelemättömät syötteet toimivat ennallaan, ja tiukka kolmen numeron ryhmittely estää erillisten lukujen tahattoman yhdistymisen.
- **Suorituskyky:** Ei merkittävää vaikutusta; muotoilu ja jäsennys ovat O(n).

## Vaikutus ominaisuuksiin

- **Matemaattiset ominaisuudet:** Ei uusia eikä muutettuja ominaisuuksia. Uusia funktioita, vakioita, symbolisia toimintoja tai laskentasääntöjä ei lisätä, joten Abicus pysyy Ylioppilastutkintolautakunnan pelkistetyn laskimen määrittelyn mukaisena.

## Vaikutus turvallisuuteen ja koeturvallisuuteen

- **Tietoturvapinta:** Ei muutoksia. Kyseessä on pelkästään selaimessa tapahtuva merkkijonojen muotoilu ja jäsennys; riippuvuuksia, tallennusta, oikeuksia tai verkkoliikennettä ei muuteta.
- **Näytöltä vilkuilu:** Paremmin luettavat luvut voivat teoriassa olla hieman helpommin luettavissa viereisen kokelaan näytöltä. Riski koskee kaikkia Abitti-ympäristön ohjelmistoja, ja sen vaikutus arvioidaan merkityksettömäksi.

## Testaus

- **Olemassa olevat testit:** 172 yksikkötestiä ja 41 Playwright Chromium -testiä muuttamattomia ja läpäisevät.
- **Muutetut testit:** 10 yksikkötestiä tiedostossa `src/utils/format-result.spec.ts` (päivitetty odotetut merkkijonot vähintään 4-numeroisille luvuille).
- **Lisätyt testit:** 29 yksikkötestiä (5 tiedostossa `src/utils/group-digits.spec.ts`, 3 tiedostossa `src/utils/format-result.spec.ts`, 2 tiedostossa `src/utils/prettify-expression.spec.ts`, 19 tiedostossa `src/calculator/internal/tokeniser.spec.ts`) sekä 5 Playwright Chromium -testiä tiedostossa `playwright/digit-grouping.spec.ts`.
- **Tarkistukset:** TypeScript (`tsc --noEmit`), ESLint, Prettier ja Vite-tuotantokäännös menevät läpi.

## Lähteet

1. Kotimaisten kielten keskus (Kotus), Kielitoimiston ohjepankki: [Luvut ja numerot: numeroiden ryhmittely](https://kielitoimistonohjepankki.fi/ohje/luvut-ja-numerot-numeroiden-ryhmittely/).
2. Bureau International des Poids et Mesures (BIPM), The International System of Units (SI), 9. painos (2019), kohta 5.4.4 (Formatting numbers, and the decimal marker): [https://www.bipm.org/en/publications/si-brochure](https://www.bipm.org/en/publications/si-brochure).
3. National Institute of Standards and Technology (NIST), Special Publication 811: Guide for the Use of the International System of Units (SI), kohta 10.5.3 (Grouping digits): [https://www.nist.gov/pml/special-publication-811/nist-guide-si-chapter-10-more-printing-and-using-si](https://www.nist.gov/pml/special-publication-811/nist-guide-si-chapter-10-more-printing-and-using-si).
4. Wickelgren, W. A. (1964). Size of rehearsal group and short-term memory. Journal of Experimental Psychology, 68(4), 413-419. [https://doi.org/10.1037/h0047329](https://doi.org/10.1037/h0047329).
5. Ryan, J. (1969). Grouping and short-term memory: Different means and patterns of grouping. The Quarterly Journal of Experimental Psychology, 21(2), 137-147. [https://doi.org/10.1080/14640746908400206](https://doi.org/10.1080/14640746908400206).
6. Neumann, N., Lozin, M., ja Pinhas, M. (2026). Breaking numbers apart: The role of digit separators in magnitude perception. Psychonomic Bulletin & Review. [https://doi.org/10.3758/s13423-026-02988-3](https://doi.org/10.3758/s13423-026-02988-3).

---

*Tämä suunnitteludokumentti kuuluu lumilla/abicus-prime -projektiin, joka on riippumaton digabi/abicus -projektista. Se esittää tekijän oman arvion ja perustelut sille, miksi ehdotettu muutos olisi hyödyllinen Abicuksessa. Tämä suomenkielinen versio on konekäännetty alkuperäisestä englanninkielisestä dokumentista.*
