# Tyhjän sulkuparin älykäs poisto askelpalauttimella

*[In English](smart-bracket-backspace.md) | Suomeksi*

- **Haara:** [`ref/smart-bracket-backspace`](https://github.com/lumilla/abicus-prime/tree/ref/smart-bracket-backspace)
- **Muutosero:** [`upstream-master...ref/smart-bracket-backspace`](https://github.com/lumilla/abicus-prime/compare/upstream-master...ref/smart-bracket-backspace)
- **Patch:** [`ref/smart-bracket-backspace.patch`](https://github.com/lumilla/abicus-prime/compare/upstream-master...ref/smart-bracket-backspace.patch)

## Yhteenveto

Poistaa molemmat sulut `(` ja `)` yhdellä kertaa, kun käyttäjä painaa näppäimistön askelpalautinta (Backspace) tai näytön `⌫`-painiketta kohdistimen ollessa tyhjän `()`-parin välissä.

| Ennen (`digabi/abicus` `master`) | Jälkeen (`ref/smart-bracket-backspace`) |
| :---: | :---: |
| ![Askelpalautin tyhjässä 1 + () -parissa jättää 1 + )](assets/smart-backspace-before.png) | ![Askelpalautin tyhjässä 1 + () -parissa jättää 1 +](assets/smart-backspace-after.png) |

*Kohdistin asetettu merkkien `(` ja `)` väliin lausekkeessa `1 + ()`, minkä jälkeen painetaan askelpalautinta.*

## Perustelut

Koska Abicus lisää automaattisesti lopetussulun `)` aina `(`-merkin yhteydessä (jättäen kohdistimen kohtaan `(|)`), vahingossa painetun `(`-merkin peruminen askelpalauttimella poistaa nykyisellään vain `(`-merkin ja jättää yksinäisen `)`-merkin syötteeseen.

- **Peruttavuus ja hallittavuus:** ISO 9241-110:2020 määrittelee hallittavuuden ja virheensiedon keskeisiksi vuorovaikutusperiaatteiksi [1]. Nielsenin käytettävyysheuristiikka #3 (käyttäjän hallinta ja vapaus) korostaa tahattomien toimintojen helppoa perumista [2]. Kun yksi painallus lisää kaksi merkkiä (`()`), yhden askelpalauttimen painalluksen tulisi perua lisäys siististi parin ollessa tyhjä.
- **Turvallisuus ei-tyhjissä suluissa:** Jos sulkujen sisällä on yksikin merkki (esim. `(5|)` tai `(|5)`), askelpalautin poistaa normaalisti vain yhden merkin.

## Harkitut vaihtoehdot

### Vaihtoehto A: Nykyisen toteutuksen säilyttäminen

- **Tila:** Hylätty.
- **Hyödyt:** Ei koodimuutoksia.
- **Haitat:** Painallukset `(` ja askelpalautin jättävät syötteeseen ylimääräisen `)`-merkin.

### Vaihtoehto B: Toteutus vain näytön `⌫`-painikkeelle

- **Tila:** Hylätty.
- **Hyödyt:** Muuttaa vain tiedostoa `src/state/internal-buffer.ts`.
- **Haitat:** Fyysisen näppäimistön askelpalautin käyttäytyisi eri tavalla kuin näytön `⌫`-painike.

### Vaihtoehto C: Tyhjän `()`-parin poisto sekä `buffer.del()`-funktiossa että `Input.onKeyDown`-käsittelijässä

- **Tila:** Toteutettu.
- **Hyödyt:** `isEmptyBracketPairAtCursor(text, l, r)` (3 riviä tiedostossa `src/state/internal-buffer.ts`) jakaa saman tarkistuksen näytön `⌫`-painikkeelle ja muokkaamattomalle näppäimistön askelpalauttimelle. Toimii sisäkkäisille tyhjille suluille (`((|))` -> `(|)` -> `""`) jättäen muokkausnäppäinyhdistelmät (`Ctrl+Backspace`, `Alt+Backspace`) ja tekstivalinnat selaimen oletuskäyttäytymiselle.
- **Haitat:** Sieppaa muokkaamattoman askelpalauttimen `Input.onKeyDown`-käsittelijässä vain silloin, kun kohdistin on suoraan tyhjän `()`-parin välissä.

## Haitat ja kompromissit

- **Pelkän `(`-merkin poisto tyhjästä `()`-parista:** Harvinaisessa tilanteessa, jossa käyttäjä haluaa jättää tyhjästä `()`-parista pelkän `)`-merkin, merkki on kirjoitettava uudelleen tai kohdistinta siirrettävä.
- **Suorituskyky:** Ei merkittävää vaikutusta; tarkistus on O(1).

## Vaikutus ominaisuuksiin

- **Matemaattiset ominaisuudet:** Ei muutoksia.

## Vaikutus turvallisuuteen ja koeturvallisuuteen

- **Tietoturvapinta:** Ei muutoksia.
- **Koeturvallisuus:** Ei muutoksia.

## Testaus

- **Olemassa olevat testit:** Muuttamattomia, läpäisevät.
- **Lisätyt testit:** 2 yksikkötestiä (`src/state/internal-buffer.spec.ts`), 4 Playwright-testiä (`playwright/smart-backspace.spec.ts`).

## Lähteet

1. International Organization for Standardization (ISO), ISO 9241-110:2020, Ergonomics of human-system interaction, Part 110: Interaction principles (Controllability, Use error robustness).
2. Nielsen, J. (1994, päivitetty 2024). 10 Usability Heuristics for User Interface Design, Heuristic #3 (User Control and Freedom). Nielsen Norman Group: [https://www.nngroup.com/articles/ten-usability-heuristics/](https://www.nngroup.com/articles/ten-usability-heuristics/).

---

*Tämä suunnitteludokumentti kuuluu lumilla/abicus-prime -projektiin, joka on riippumaton digabi/abicus -projektista. Se esittää tekijän oman arvion ja perustelut sille, miksi ehdotettu muutos olisi hyödyllinen Abicuksessa. Tämä suomenkielinen versio on konekäännetty alkuperäisestä englanninkielisestä dokumentista.*
