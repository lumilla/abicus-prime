# Etumerkkiplussan ja ajatusviivan tuki syötteessä

*[In English](unary-plus-and-dash.md) | Suomeksi*

- **Haara:** [`ref/unary-plus-and-dash`](https://github.com/lumilla/abicus-prime/tree/ref/unary-plus-and-dash)
- **Muutosero:** [`upstream-master...ref/unary-plus-and-dash`](https://github.com/lumilla/abicus-prime/compare/upstream-master...ref/unary-plus-and-dash)
- **Patch:** [`ref/unary-plus-and-dash.patch`](https://github.com/lumilla/abicus-prime/compare/upstream-master...ref/unary-plus-and-dash.patch)

## Yhteenveto

Hyväksyy etumerkkiplussan (`+5`, `(+5)`, `2 ^ +3`) hyläten silti peräkkäisen kaksoisplussan (`10 + + 10`), hyväksyy ajatusviivan (`–`, `U+2013`) vähennyslaskumerkin varianttina merkkien `-` ja `−` (`U+2212`) rinnalla sekä muotoilee etumerkkiplussan ilman ylimääräistä välilyöntiä `prettify()`-funktiossa.

| Ennen (`digabi/abicus` `master`) | Jälkeen (`ref/unary-plus-and-dash`) |
| :---: | :---: |
| ![Syöte +5 + (10 - 3) ajatusviivalla aiheuttaa syntaksivirheen](assets/unary-plus-before.png) | ![Syöte +5 + (10 - 3) antaa tuloksen 12](assets/unary-plus-after.png) |

## Perustelut

Abicus tukee nykyisellään etumerkkimiinusta (`-5`, `(-5)`) ja Unicode-miinusta (`−`, `U+2212`), mutta hylkää etumerkkiplussan (`+5`, `(+5)`) sekä asiakirjoista tai muistiinpanoista liitetyt lausekkeet, joissa tekstinkäsittelyohjelma on muuntanut yhdysmerkin ajatusviivaksi (`–`, `U+2013`).

- **Suomen kielen ohjeistus (ajatusviiva miinusmerkkinä):** Kotimaisten kielten keskus (Kotus, Kielitoimiston ohjepankki) toteaa nimenomaisesti, että ajatusviivaa (`–`, `U+2013`) voidaan käyttää varsinaisen miinusmerkin (`−`, `U+2212`) korvikkeena, kun miinusmerkkiä ei ole vaivattomasti saatavilla [1].
- **Syötteen virheensieto:** ISO 9241-110:2020 määrittelee käyttäjän odotusten mukaisuuden ja virheensiedon keskeisiksi vuorovaikutusperiaatteiksi [2]. Tavanomainen matemaattinen merkintätapa ja tieteislaskimet hyväksyvät etumerkilliset luvut `+5` ja `(+5)`.
- **Näppäilyvirhesuojan säilyttäminen:** Etumerkkiplussan rajaaminen siten, ettei sitä hyväksytä välittömästi toisen `+`-merkin jälkeen, säilyttää suojan vahingossa kahdesti painettua plusmerkkiä vastaan (`10 + + 10` pysyy syntaksivirheenä).

## Harkitut vaihtoehdot

### Vaihtoehto A: Nykyisen toteutuksen säilyttäminen

- **Tila:** Hylätty.
- **Hyödyt:** Ei koodimuutoksia.
- **Haitat:** Kelvolliset etumerkilliset luvut (`+5`, `(+5)`) ja ajatusviivalla liitetyt lausekkeet (`10 – 3`) tuottavat syntaksivirheen.

### Vaihtoehto B: Rajoittamaton etumerkkiplus kaikkialla `nud()`-funktiossa

- **Tila:** Hylätty.
- **Hyödyt:** Yhden rivin lyhyempi muutos tiedostossa `evaluator.ts`.
- **Haitat:** Hyväksyisi huomaamatta tahattoman kaksoisplussan (`10 + + 10`) ja rikkoisi olemassa olevan `Syntax Errors` -testin tiedostossa `src/calculator/internal/evaluator.spec.ts`.

### Vaihtoehto C: Rajattu etumerkkiplus ja ajatusviiva (`U+2013`)

- **Tila:** Toteutettu.
- **Hyödyt:** Hyväksyy muodot `+5`, `(+5)`, `2 ^ +3` ja `10 – 3` pienillä muutoksilla (`tokeniser.ts` +3/-3, `evaluator.ts` +5/-0, `prettify-expression.ts` +2/-2) pitäen silti lausekkeen `10 + + 10` syntaksivirheenä.
- **Haitat:** Muuttaa olemassa olevan yksikkötestin `[t.add, litr(10)]` odotuksen tiedostossa `src/calculator/internal/evaluator.spec.ts` syntaksivirheestä arvoksi `10`.

## Haitat ja kompromissit

- **Testiodotuksen muutos:** `[t.add, litr(10)]` (`+10`) oli aiemmin `Syntax Errors` -listalla tiedostossa `evaluator.spec.ts` ja lasketaan nyt arvoksi `10`; `[litr(10), t.add, t.add, litr(10)]` (`10 + + 10`) pysyy syntaksivirheenä.
- **Suorituskyky:** Ei merkittävää vaikutusta; jäsennys ja laskenta pysyvät O(n)-aikaisina.

## Vaikutus ominaisuuksiin

- **Matemaattiset ominaisuudet:** Ei muutoksia.

## Vaikutus turvallisuuteen ja koeturvallisuuteen

- **Tietoturvapinta:** Ei muutoksia.
- **Koeturvallisuus:** Ei muutoksia.

## Testaus

- **Olemassa olevat testit:** Läpäisevät; 1 yksikkötesti tiedostossa `src/calculator/internal/evaluator.spec.ts` (`[t.add, litr(10)]`) siirretty `Syntax Errors` -ryhmästä `Unary plus` -ryhmään.
- **Lisätyt testit:** 6 yksikkötestiä (`tokeniser.spec.ts`, `evaluator.spec.ts`, `prettify-expression.spec.ts`), 3 Playwright-testiä (`playwright/unary-plus-and-dash.spec.ts`).

## Lähteet

1. Kotimaisten kielten keskus (Kotus), Kielitoimiston ohjepankki: [Ajatusviiva](https://kielitoimistonohjepankki.fi/ohje/ajatusviiva/).
2. International Organization for Standardization (ISO), ISO 9241-110:2020, Ergonomics of human-system interaction, Part 110: Interaction principles (Conformity with user expectations, Use error robustness).

---

*Tämä suunnitteludokumentti kuuluu lumilla/abicus-prime -projektiin, joka on riippumaton digabi/abicus -projektista. Se esittää tekijän oman arvion ja perustelut sille, miksi ehdotettu muutos olisi hyödyllinen Abicuksessa. Tämä suomenkielinen versio on konekäännetty alkuperäisestä englanninkielisestä dokumentista.*
