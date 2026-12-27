# Syöttökentän kohdistuksen säilyttäminen Rad/Deg-painikkeita klikattaessa

*[In English](rad-deg-keep-focus.md) | Suomeksi*

- **Haara:** [`ref/rad-deg-keep-focus`](https://github.com/lumilla/abicus-prime/tree/ref/rad-deg-keep-focus)
- **Muutosero:** [`upstream-master...ref/rad-deg-keep-focus`](https://github.com/lumilla/abicus-prime/compare/upstream-master...ref/rad-deg-keep-focus)
- **Patch:** [`ref/rad-deg-keep-focus.patch`](https://github.com/lumilla/abicus-prime/compare/upstream-master...ref/rad-deg-keep-focus.patch)

## Yhteenveto

Säilyttää näppäimistökohdistuksen laskimen `<input>`-kentässä `Rad`- tai `Deg`-painikkeen klikkaamisen jälkeen (`src/components/screen/rad-deg-toggle.tsx`), vastaten näytön näppäimistöpainikkeiden toimintaa ja säilyttäen samalla `Rad`/`Deg`-painikkeiden saavutettavuuden `Tab`-näppäimellä.

| Ennen (`digabi/abicus` `master`) | Jälkeen (`ref/rad-deg-keep-focus`) |
| :---: | :---: |
| ![Rad-painikkeen klikkauksen ja 2+3-syötön jälkeen kenttä menetti fokuksen ja jäi tyhjäksi](assets/rad-deg-focus-before.png) | ![Rad-painikkeen klikkauksen ja 2+3-syötön jälkeen kenttä säilytti fokuksen ja otti vastaan 2+3](assets/rad-deg-focus-after.png) |

*`Rad`-painikkeen klikkaus ja välitön `2+3`-syöttö näppäimistöltä.*

## Perustelut

Ylävirran Abicuksessa kaikki näppäimistön painikkeet säilyttävät tai palauttavat kohdistuksen syöttökenttään, jotta painikkeen klikkauksen jälkeen kirjoittamista voi jatkaa saumattomasti. Tiedoston `src/components/screen/rad-deg-toggle.tsx` `Rad`- ja `Deg`-painikkeet eivät tee näin: `Rad`-painikkeen klikkaaminen vie kohdistuksen painikkeelle ja poistaa sen heti käytöstä (`disabled`), jolloin kohdistus jää syöttökentän ulkopuolelle ja seuraavat näppäinpainallukset katoavat, kunnes käyttäjä klikkaa näyttöä uudelleen.

- **Yhdenmukaisuus käyttäjän odotusten kanssa:** Kaikki muut laskimen painikkeet säilyttävät näppäimistösyötön; kulmayksikön vaihdon tulee toimia samalla tavalla katkaisematta kirjoittamista [1][2].
- **Käytön tehokkuus:** Poistaa tarpeettoman lisäklikkauksen takaisin syöttökenttään aina, kun opiskelija vaihtaa asteiden ja radiaanien välillä ennen trigonometrisen lausekkeen kirjoittamista [1].
- **Näppäimistösaavutettavuus säilyy:** Koska `Rad` ja `Deg` pysyvät tavallisina `<button>`-elementteinä ilman `tabIndex={-1}`-määrettä, olemassa oleva `Tab`-navigointi (jota ylävirran `playwright/keyboard.spec.ts` testaa) toimii muuttumattomana.

## Harkitut vaihtoehdot

### Vaihtoehto A: Nykyisen toteutuksen säilyttäminen

- **Tila:** Hylätty.
- **Hyödyt:** Ei koodimuutoksia.
- **Haitat:** `Rad`- tai `Deg`-painikkeen klikkaus pudottaa syöttökentän kohdistuksen ja hävittää seuraavat näppäinpainallukset, kunnes näyttöä klikataan uudelleen.

### Vaihtoehto B: `tabIndex={-1}`-määreen asettaminen `Rad`/`Deg`-painikkeille

- **Tila:** Hylätty.
- **Hyödyt:** Estää hiiren klikkausta siirtämästä kohdistusta painikkeisiin.
- **Haitat:** Poistaa `Rad`/`Deg`-painikkeet `Tab`-järjestyksestä, rikkoen pelkän näppäimistön käytön sekä ylävirran Playwright-testin `"Can change to radians by pressing tab"`.

### Vaihtoehto C: Oletustoiminnon esto `onMouseDown`-käsittelijässä ja kohdistuksen palautus `buffer.ref`-kenttään `onClick`-käsittelijässä

- **Tila:** Toteutettu.
- **Hyödyt:** Pitää `Rad`- ja `Deg`-painikkeet täysin saavutettavina `Tab`-näppäimellä varmistaen samalla, että sekä hiiren klikkaukset että näppäimistövalinnat palauttavat kohdistuksen suoraan `buffer.ref.current`-kenttään (`src/components/screen/rad-deg-toggle.tsx`, 21 lisäystä, 3 poistoa).
- **Haitat:** `Tab`- ja `Enter`/`Space`-näppäimillä kulmayksikön vaihtavat käyttäjät palaavat suoraan syöttökenttään sen sijaan, että kohdistus jäisi käytöstä poistetulle painikkeelle.

## Haitat ja kompromissit

- **Kohdistuksen paluu näppäimistövalinnassa:** Kohdistuksen siirtäminen takaisin `<input>`-kenttään `Rad`- tai `Deg`-painikkeen näppäimistöaktivoinnin jälkeen poistaa kohdistuksen valitulta painikkeelta. Koska aktivoitu painike muuttuu heti `disabled`-tilaan, syöttökenttään palaaminen estää kohdistuksen jäämisen käytöstä poistetulle elementille.
- **Suorituskyky:** Ei merkittävää vaikutusta; kohdistuskutsu on O(1).

## Vaikutus ominaisuuksiin

- **Matemaattiset ominaisuudet:** Ei muutoksia.

## Vaikutus turvallisuuteen ja koeturvallisuuteen

- **Tietoturvapinta:** Ei muutoksia.
- **Koeturvallisuus:** Ei muutoksia.

## Testaus

- **Olemassa olevat testit:** Muuttamattomia, läpäisevät.
- **Lisätyt testit:** 1 Playwright-testi (`playwright/rad-deg-focus.spec.ts`).

## Lähteet

1. Nielsen, J. (1994, päivitetty 2024). 10 Usability Heuristics for User Interface Design, Heuristics #4 (Consistency and Standards) ja #7 (Flexibility and Efficiency of Use). Nielsen Norman Group: [https://www.nngroup.com/articles/ten-usability-heuristics/](https://www.nngroup.com/articles/ten-usability-heuristics/).
2. International Organization for Standardization (ISO), ISO 9241-110:2020, Ergonomics of human-system interaction, Part 110: Interaction principles (Conformity with user expectations, Suitability for the user's tasks).

---

*Tämä suunnitteludokumentti kuuluu lumilla/abicus-prime -projektiin, joka on riippumaton digabi/abicus -projektista. Se esittää tekijän oman arvion ja perustelut sille, miksi ehdotettu muutos olisi hyödyllinen Abicuksessa. Tämä suomenkielinen versio on konekäännetty alkuperäisestä englanninkielisestä dokumentista.*
