# Implisiittinen kertolasku vierekkäisten tekijöiden välillä

*[In English](implicit-multiplication.md) | Suomeksi*

- **Haara:** [`ref/implicit-multiplication`](https://github.com/lumilla/abicus-prime/tree/ref/implicit-multiplication)
- **Muutosero:** [`upstream-master...ref/implicit-multiplication`](https://github.com/lumilla/abicus-prime/compare/upstream-master...ref/implicit-multiplication)
- **Patch:** [`ref/implicit-multiplication.patch`](https://github.com/lumilla/abicus-prime/compare/upstream-master...ref/implicit-multiplication.patch)

## Yhteenveto

Lisää eksplisiittisen `*`-kertomerkkitokenin laskennan ja siistimisen yhteydessä (`src/calculator/internal/implicit-multiplication.ts`, `src/calculator/internal/evaluator.ts`, `src/utils/prettify-expression.ts`) vierekkäisten matemaattisten tekijöiden väliin, kuten `2π`, `2(3 + 4)`, `(1 + 2)(3 + 4)`, `2sin(30)`, `2M` ja `2√(9)`. Vierekkäiset lukuarvot kuten `2 3` hylätään edelleen syntaksivirheenä. Laskennan jälkeen `prettify()` näyttää lisätyn kertomerkin näkyvästi (esimerkiksi `2 × (3 + 4)`), poistaen epäselvyyden laskujärjestyksestä.

| Ennen (`digabi/abicus` `master`) | Jälkeen (`ref/implicit-multiplication`) |
| :---: | :---: |
| ![Lausekkeen 2(3+4) laskeminen epäonnistuu virhekuvakkeella](assets/implicit-multiplication-before.png) | ![Lauseke 2(3+4) muotoillaan muotoon 2 × (3 + 4) ja antaa tuloksen 14](assets/implicit-multiplication-after.png) |

*Lausekkeen `2(3+4)` laskeminen `Enter`-näppäimellä.*

## Perustelut

Tavanomaisessa matemaattisessa merkintätavassa ja lukion oppikirjoissa kertolasku kirjoitetaan rutiininomaisesti rinnakkain ilman kertomerkkiä (`2π`, `2(a + b)`, `(x + 1)(x + 2)`, `2 sin(30)`). Ylävirran Abicus hylkää kaikki nämä syntaksivirheinä, ellei käyttäjä syötä erillistä `×`- tai `*`-merkkiä jokaisen tekijäparin väliin.

- **Standardinmukaisuus:** ISO 80000-2:2019 (kohta 10, taulukko 6, kohta 2-10.5) sallii kertomerkin pois jättämisen tekijöiden välistä silloin, kun väärinymmärryksen vaaraa ei ole [1].
- **Yhdenmukaisuus käyttäjän odotusten kanssa:** Oppikirjoista, Abitin kaavaeditorista tai taskulaskimista siirtyvät opiskelijat odottavat, että `2π` ja `2(3 + 4)` lasketaan ilman syntaksivirhettä [2][3].
- **Näkyvä vahvistus laskujärjestyksestä:** Kutsumalla `insertImplicitMultiplication`-funktiota `prettify()`-muotoilussa merkkijonosyötteille lauseke kirjoitetaan ruudulle eksplisiittisin `×`-merkein (esimerkiksi `1 / 2π` muotoutuu muotoon `1 ÷ 2 × π`), joten käyttäjä näkee heti laskimen käyttämän laskujärjestyksen.

## Harkitut vaihtoehdot

### Vaihtoehto A: Nykyisen toteutuksen säilyttäminen

- **Tila:** Hylätty.
- **Hyödyt:** Ei tulkintaepäselvyyttä esimerkiksi lausekkeessa `1 / 2π`.
- **Haitat:** Hylkää tavalliset matemaattiset merkinnät kuten `2π`, `2(3 + 4)` ja `(1 + 2)(3 + 4)` syntaksivirheinä.

### Vaihtoehto B: Implisiittiselle kertolaskulle jakolaskua korkeampi sitovuus (`1 / 2π = 1 / (2 × π)`)

- **Tila:** Hylätty.
- **Hyödyt:** Vastaa epävirallista oppikirjamerkintää lausekkeelle `1 / 2π`.
- **Haitat:** Luo epäintuitiivisen laskujärjestyseron lausekkeiden `1 / 2π` ja `1 / 2 × π` välille, mikä vaihtelee laskinmallien välillä ja vaatii muutoksia jäsentimen prioriteettitauluun.

### Vaihtoehto C: Normaalin prioriteetin `*`-tokenien lisäys ja näkyvä `×`-muotoilu `prettify()`-funktiossa

- **Tila:** Toteutettu.
- **Hyödyt:** Puhdas 30 rivin token-läpikäynti (`src/calculator/internal/implicit-multiplication.ts`), 3 lisäystä ja 1 poisto tiedostossa `src/calculator/internal/evaluator.ts` sekä 2 lisäystä ja 1 poisto tiedostossa `src/utils/prettify-expression.ts`. Pitää laskujärjestyksen yhtenäisenä eksplisiittisen kertolaskun kanssa, näyttää tarkan tulkinnan (`1 ÷ 2 × π`) heti ruudulla ja hylkää yhä vierekkäiset numerot (`2 3`).
- **Haitat:** Käyttäjä, joka kirjoittaa `1 / 2π` tarkoittaen `1 / (2 × π)`, saa tuloksen `(1 / 2) × π`, mutta ruutu näyttää heti muodon `1 ÷ 2 × π`, jolloin ryhmittely on selvästi nähtävissä.

## Haitat ja kompromissit

- **Lausekkeen `1 / 2π` laskujärjestys:** Koska implisiittinen kertolasku noudattaa tavallista kerto- ja jakolaskun prioriteettia, `1 / 2π` lasketaan vasemmalta oikealle muodossa `(1 / 2) × π`. Lisätyn `×`-merkin näyttäminen `prettify()`-tulosteessa (`1 ÷ 2 × π`) tekee tulkinnan heti näkyväksi `=`-painalluksen jälkeen.
- **Olemassa olevien syntaksivirhetestien muutos:** Ylävirran `src/calculator/internal/evaluator.spec.ts` listasi aiemmin lausekkeet `10(10 + 10)` ja `(10 + 10)10` osassa `Syntax Errors`; tämä haara muuttaa ne tarkoituksella antamaan tuloksen `200`, kun taas vierekkäiset lukuarvot (`10 10`) pysyvät syntaksivirheenä.
- **Suorituskyky:** Ei merkittävää vaikutusta; token-läpikäynti on O(n).

## Vaikutus ominaisuuksiin

- **Matemaattiset ominaisuudet:** Ei muutoksia.

## Vaikutus turvallisuuteen ja koeturvallisuuteen

- **Tietoturvapinta:** Ei muutoksia.
- **Koeturvallisuus:** Ei muutoksia.

## Testaus

- **Olemassa olevat testit:** Kaksi syntaksivirhetapausta (`10(10 + 10)` ja `(10 + 10)10`) tiedostossa `src/calculator/internal/evaluator.spec.ts` siirretty implisiittisen kertolaskun testeihin; kaikki muut olemassa olevat testit muuttamattomia ja läpäisevät.
- **Lisätyt testit:** 2 evaluaattoritestiä (`src/calculator/internal/evaluator.spec.ts`), 2 yksikkötestiä (`src/calculator/internal/implicit-multiplication.spec.ts`), 2 Playwright-testiä (`playwright/implicit-multiplication.spec.ts`).

## Lähteet

1. International Organization for Standardization (ISO), ISO 80000-2:2019, Quantities and units, Part 2: Mathematics, Clause 10 (Operations), Table 6, item 2-10.5 (Multiplication).
2. Nielsen, J. (1994, päivitetty 2024). 10 Usability Heuristics for User Interface Design, Heuristics #4 (Consistency and Standards) ja #7 (Flexibility and Efficiency of Use). Nielsen Norman Group: [https://www.nngroup.com/articles/ten-usability-heuristics/](https://www.nngroup.com/articles/ten-usability-heuristics/).
3. International Organization for Standardization (ISO), ISO 9241-110:2020, Ergonomics of human-system interaction, Part 110: Interaction principles (Conformity with user expectations).

---

*Tämä suunnitteludokumentti kuuluu lumilla/abicus-prime -projektiin, joka on riippumaton digabi/abicus -projektista. Se esittää tekijän oman arvion ja perustelut sille, miksi ehdotettu muutos olisi hyödyllinen Abicuksessa. Tämä suomenkielinen versio on konekäännetty alkuperäisestä englanninkielisestä dokumentista.*
