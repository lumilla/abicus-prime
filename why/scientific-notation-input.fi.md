# Kymmenpotenssimuodon (E-notaation) tuki syötteessä

*[In English](scientific-notation-input.md) | Suomeksi*

- **Haara:** [`ref/scientific-notation-input`](https://github.com/lumilla/abicus-prime/tree/ref/scientific-notation-input)
- **Muutosero:** [`upstream-master...ref/scientific-notation-input`](https://github.com/lumilla/abicus-prime/compare/upstream-master...ref/scientific-notation-input)
- **Patch:** [`ref/scientific-notation-input.patch`](https://github.com/lumilla/abicus-prime/compare/upstream-master...ref/scientific-notation-input.patch)

## Yhteenveto

Laajentaa jäsentimen hyväksymään tieteellisen E-notaation lukuarvoissa (kuten `1e-7`, `1,5e+25` ja `2E5`) ja päivittää `prettify()`-funktion käyttämään metodia `Decimal.prototype.toString()` metodin `toFixed()` sijaan, jotta eksponenttimuotoiset luvut pysyvät tiiviinä eivätkä laajene kymmeniksi noliksi.

| Ennen (`digabi/abicus` `master`) | Jälkeen (`ref/scientific-notation-input`) |
| :---: | :---: |
| ![Syöte 1,5e+25 * 2 epäonnistuu muodossa 1,5 e + 25 * 2 syntaksivirheellä](assets/scientific-notation-before.png) | ![Syöte 1,5e+25 * 2 antaa tuloksen 3e+25](assets/scientific-notation-after.png) |

## Perustelut

Abicus tulostaa jo kymmenpotenssimuotoa `formatResult()`-funktiossa luvuille, joiden eksponentti on vähintään `10^21` tai enintään `10^-7` (esimerkiksi `1e-7` ja `1,23456789012345678901e+25`). Jos käyttäjä kuitenkin kopioi Abicuksen oman tulosteen ja liittää sen takaisin syötekenttään, laskin antaa syntaksivirheen, koska `1,5e+25` jäsentyy erillisiksi osiksi `1,5`, Neperin luku `e`, `+` ja `25`.

- **Sisäinen johdonmukaisuus ja käyttäjän odotukset:** ISO 9241-110:2020 määrittelee käyttäjän odotusten mukaisuuden ja itsekuvaavuuden keskeisiksi vuorovaikutusperiaatteiksi [1], ja Nielsenin käytettävyysheuristiikka #4 korostaa johdonmukaisuutta ja standardeja [2]. Laskimen tulisi pystyä lukemaan itse tuottamansa lukumuoto.
- **Ei ristiriitaa Neperin luvun `e` kanssa:** Sääntö vaatii numeron alussa sekä muodon `[eE][+-−]?\d+` (vähintään yhden numeron eksponentissa), joten pelkkä `e`, `e + 2` ja `4e` jäsentävät `e`-merkin edelleen Neperin luvuksi.
- **Tiivis siistitty esitys:** Vaihto `token.value.toFixed()` -> `token.value.toString()` tiedostossa `src/utils/prettify-expression.ts` hyödyntää Decimal.js:n eksponenttikynnyksiä (`10^21` ja `10^-7`, samat kuin `formatResult()`-funktiossa) ja estää esimerkiksi syötteen `1e+79` laajenemisen 80 merkin mittaiseksi nollajonoksi.

## Harkitut vaihtoehdot

### Vaihtoehto A: Nykyisen toteutuksen säilyttäminen

- **Tila:** Hylätty.
- **Hyödyt:** Ei koodimuutoksia.
- **Haitat:** Käyttäjä ei voi liittää Abicuksen omaa eksponenttimuotoista tulostetta (`1e-7`, `1,5e+25`) takaisin syötteeseen muokkaamatta `e`-merkintää käsin muotoon `× 10 ^`.

### Vaihtoehto B: Pakollinen etumerkki (`e+` tai `e-`) eksponentissa

- **Tila:** Hylätty.
- **Hyödyt:** Kapeampi syntaksi.
- **Haitat:** Hylkäisi yleiset lyhyet merkinnät kuten `2e5` ja `1,5E3`, eikä toisi lisäselkeyttä siihen verrattuna, että eksponentissa vaaditaan vähintään yksi numero (koska `2e` ja sitä seuraava numero ilman operaattoria on Abicuksessa joka tapauksessa syntaksivirhe).

### Vaihtoehto C: Muodon `[eE][+-−]?\d+` hyväksyminen ja tiivis esitys `toString()`-metodilla

- **Tila:** Toteutettu.
- **Hyödyt:** Korjaa tulosteesta syötteeseen -epäjohdonmukaisuuden 5 lähdekoodirivin muutoksella (`src/calculator/internal/tokeniser.ts` +4/-3, `src/utils/prettify-expression.ts` +1/-1). Hyväksyy pilkun ja pisteen, pienen `e`:n ja ison `E`:n sekä ASCII-miinuksen `-` ja Unicode-miinuksen `−`. Pitää Neperin luvun `e` yksiselitteisenä.
- **Haitat:** Hyvin pienet kiinteäpilkkumuodossa syötetyt desimaaliluvut (alle `10^-6`, esim. `0,0000001`) siistitään laskun jälkeen muotoon `1e-7`, mikä vastaa `formatResult()`-funktiota.

## Haitat ja kompromissit

- **Pienten desimaalilukujen muotoilu:** Koska `Decimal.prototype.toString()` siirtyy eksponenttimuotoon rajoilla `10^-7` ja `10^21`, syöte `0,0000001` muotoillaan laskun jälkeen muotoon `1e-7`. Tämä vastaa tuloskentän rajoja ja estää pitkien nollajonojen muodostumisen eksponenttisyötteistä.
- **Suorituskyky:** Ei merkittävää vaikutusta; jäsennys ja muotoilu pysyvät O(n)-aikaisina.

## Vaikutus ominaisuuksiin

- **Matemaattiset ominaisuudet:** Ei muutoksia.

## Vaikutus turvallisuuteen ja koeturvallisuuteen

- **Tietoturvapinta:** Ei muutoksia.
- **Koeturvallisuus:** Ei muutoksia.

## Testaus

- **Olemassa olevat testit:** Muuttamattomia, läpäisevät.
- **Lisätyt testit:** 11 yksikkötestiä (`tokeniser.spec.ts`, `prettify-expression.spec.ts`), 3 Playwright-testiä (`playwright/scientific-notation.spec.ts`).

## Lähteet

1. International Organization for Standardization (ISO), ISO 9241-110:2020, Ergonomics of human-system interaction, Part 110: Interaction principles (Conformity with user expectations, Self-descriptiveness).
2. Nielsen, J. (1994, päivitetty 2024). 10 Usability Heuristics for User Interface Design, Heuristic #4 (Consistency and Standards). Nielsen Norman Group: [https://www.nngroup.com/articles/ten-usability-heuristics/](https://www.nngroup.com/articles/ten-usability-heuristics/).

---

*Tämä suunnitteludokumentti kuuluu lumilla/abicus-prime -projektiin, joka on riippumaton digabi/abicus -projektista. Se esittää tekijän oman arvion ja perustelut sille, miksi ehdotettu muutos olisi hyödyllinen Abicuksessa. Tämä suomenkielinen versio on konekäännetty alkuperäisestä englanninkielisestä dokumentista.*
