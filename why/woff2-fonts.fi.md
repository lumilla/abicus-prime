# WOFF2-fonttipakkaus ja käyttämättömän fontin poisto

*[In English](woff2-fonts.md) | Suomeksi*

- **Haara:** [`ref/woff2-fonts`](https://github.com/lumilla/abicus-prime/tree/ref/woff2-fonts)
- **Muutosero:** [`upstream-master...ref/woff2-fonts`](https://github.com/lumilla/abicus-prime/compare/upstream-master...ref/woff2-fonts)
- **Patch:** [`ref/woff2-fonts.patch`](https://github.com/lumilla/abicus-prime/compare/upstream-master...ref/woff2-fonts.patch)

## Yhteenveto

Muuntaa mukana toimitetun `IBMPlexSansCondensed-Medium.ttf`-fontin häviöttömästi WOFF2-muotoon (`IBMPlexSansCondensed-Medium.woff2`), päivittää `src/main.css`-tiedoston lataamaan `format("woff2")`-muodon ja poistaa käyttämättömät `Jost-Regular.ttf`- ja `public/Jost-Font-Licence.txt`-tiedostot, jotka jäivät jäljelle commitin `22bcfa4` vaihdettua fontin IBM Plex Sans Condensediin.

| Mittari | Ennen (`digabi/abicus` `master`) | Jälkeen (`ref/woff2-fonts`) | Muutos |
| --- | ---: | ---: | ---: |
| Tuotannon fonttitiedosto (`dist/assets/`) | 107 936 tavua (`.ttf`) | 36 212 tavua (`.woff2`) | -71 724 tavua (-66,45 %) |
| Käyttämättömät fonttitiedostot repositoriossa | 66 002 tavua (`Jost-Regular.ttf` + lisenssi) | 0 tavua | -66 002 tavua (-100 %) |
| Fonttitiedostot repositoriossa yhteensä | 173 938 tavua | 36 212 tavua | -137 726 tavua (-79,18 %) |

## Perustelut

Pakkaamattoman TrueType-fontin (`.ttf`) toimittaminen verkkosovelluksessa kasvattaa tiedostokokoa tarpeettomasti, ja vanhat Jost-tiedostot jäävät käyttämättömiksi repositorioon sekä käännöksen `dist/`-hakemistoon (`public/Jost-Font-Licence.txt` kopioituu yhä tuotantopakettiin).

- **Standardi verkkofonttimuoto:** WOFF File Format 2.0 on ollut W3C-suositus maaliskuusta 2018 alkaen ja yhdistää fonttikohtaisen esikäsittelyn Brotli-pakkaukseen pienentäen fonttikokoa häviöttömästi pudottamatta merkkejä tai vihjeistystietoja [1].
- **Laaja selaintuki:** WOFF2 on tuettu kaikissa nykyaikaisissa Chromium-, Firefox- ja WebKit-selaimissa, joita Abitti ja Abicuksen Playwright-testit käyttävät [2].
- **Käyttämättömien tiedostojen siivous:** Commit `22bcfa4` vaihtoi `src/main.css`-tiedoston `@font-face`-säännön Jostista IBM Plex Sans Condensediin, jolloin `src/assets/fonts/Jost-Regular.ttf` (61 524 tavua) ja `public/Jost-Font-Licence.txt` (4 478 tavua) jäivät ilman viittauksia.

## Harkitut vaihtoehdot

### Vaihtoehto A: Nykyisen toteutuksen säilyttäminen (`.ttf` ja käyttämättömät Jost-tiedostot)

- **Tila:** Hylätty.
- **Hyödyt:** Ei tiedostomuutoksia.
- **Haitat:** Toimittaa pakkaamattoman 107 936 tavun TTF-fontin ja säilyttää 66 002 tavua käyttämättömiä Jost-tiedostoja.

### Vaihtoehto B: Fontin merkistön rajaaminen vain laskimen merkkeihin

- **Tila:** Hylätty.
- **Hyödyt:** Pienentäisi fonttikokoa vielä enemmän.
- **Haitat:** Poistaisi merkkejä, joita käyttäjä voi kirjoittaa tai liittää syötekenttään (tai joita tulevat käyttöliittymätekstit tarvitsevat), ja lisäisi ylläpidettävän rajausvaiheen.

### Vaihtoehto C: Koko fontin häviötön WOFF2-muunnos ja käyttämättömän Jost-fontin poisto

- **Tila:** Toteutettu.
- **Hyödyt:** Pienentää tuotannon fonttitiedostoa 66,45 % (71 724 tavua) säilyttäen jokaisen merkin, mitan ja vihjeistystiedon `IBMPlexSansCondensed-Medium.ttf`-fontista. Poistaa 66 002 tavua käyttämättömiä Jost-tiedostoja yhdellä CSS-rivin muutoksella tiedostossa `src/main.css` ilman uusia riippuvuuksia.
- **Haitat:** Binäärinen `.woff2`-tiedosto on työpöydän fonttikatselimissa hieman vähemmän suoraan avattava kuin `.ttf`.

## Haitat ja kompromissit

- **Vanhojen selainten tuki:** Ennen vuotta 2016 julkaistut selaimet ilman WOFF2-tukea käyttäisivät järjestelmän varafonttia. Tämä ei koske Abitissa tai CI-ympäristössä käytettäviä nykyaikaisia Chromium-, Firefox- ja WebKit-selaimia.
- **Suorituskyky:** Positiivinen vaikutus; pienentää tuotannon fontin siirtokokoa 71 724 tavua (66,45 %) nopealla Brotli-purulla.

## Vaikutus ominaisuuksiin

- **Matemaattiset ominaisuudet:** Ei muutoksia.

## Vaikutus turvallisuuteen ja koeturvallisuuteen

- **Tietoturvapinta:** Ei muutoksia.
- **Koeturvallisuus:** Ei muutoksia.

## Testaus

- **Olemassa olevat testit:** Muuttamattomia, läpäisevät.

## Lähteet

1. World Wide Web Consortium (W3C), WOFF File Format 2.0, W3C Recommendation (1.3.2018): [https://www.w3.org/TR/WOFF2/](https://www.w3.org/TR/WOFF2/).
2. MDN Web Docs, `@font-face` (WOFF2-selaintuki): [https://developer.mozilla.org/en-US/docs/Web/CSS/@font-face](https://developer.mozilla.org/en-US/docs/Web/CSS/@font-face).

---

*Tämä suunnitteludokumentti kuuluu lumilla/abicus-prime -projektiin, joka on riippumaton digabi/abicus -projektista. Se esittää tekijän oman arvion ja perustelut sille, miksi ehdotettu muutos olisi hyödyllinen Abicuksessa. Tämä suomenkielinen versio on konekäännetty alkuperäisestä englanninkielisestä dokumentista.*
