# Tyhjä syöttöpohja n:nnen juuren syötölle

*[In English](root-placeholder-ergonomics.md) | Suomeksi*

- **Haara:** [`ref/root-placeholder-ergonomics`](https://github.com/lumilla/abicus-prime/tree/ref/root-placeholder-ergonomics)
- **Muutosero:** [`upstream-master...ref/root-placeholder-ergonomics`](https://github.com/lumilla/abicus-prime/compare/upstream-master...ref/root-placeholder-ergonomics)
- **Patch:** [`ref/root-placeholder-ergonomics.patch`](https://github.com/lumilla/abicus-prime/compare/upstream-master...ref/root-placeholder-ergonomics.patch)

## Yhteenveto

Muuttaa `n√`-painikkeen syötön ilman tekstivalintaa (`src/state/internal-buffer.ts`) merkkijonosta `√(x ; n)` tyhjäksi pohjaksi `√( ; )`, jossa tekstikohdistin asetetaan suoraan ennen puolipistettä. Näin käyttäjän ei tarvitse etsiä ja poistaa kirjaimia `x` ja `n` ennen lukujen kirjoittamista. Tekstivalinnan kääriminen muotoon `√(<valinta> ; )` pysyy muuttumattomana.

| Ennen (`digabi/abicus` `master`) | Jälkeen (`ref/root-placeholder-ergonomics`) |
| :---: | :---: |
| ![n:nnen juuren painike lisää merkkijonon √(x ; n)](assets/root-placeholder-before.png) | ![n:nnen juuren painike lisää tyhjän pohjan √( ; ) valmiina syöttöön](assets/root-placeholder-after.png) |

*Näytön `n√`-painikkeen klikkaus tyhjässä syöttökentässä.*

## Perustelut

Ylävirran Abicuksessa `n√`-painikkeen klikkaaminen ilman valintaa lisää kenttään tekstin `√(x ; n)` ja asettaa tekstikohdistimen `√(`-merkkien jälkeen. Koska `x` ja `n` ovat tavallisia merkkejä `<input>`-kentässä eivätkä automaattisesti poistuvia paikkamerkkejä, numeron `8` kirjoittaminen tuottaa tekstin `√(8x ; n)`, jolloin opiskelijan täytyy poistaa sekä `x` että `n` käsin syntaksivirheen välttämiseksi.

- **Virheiden ehkäisy:** Poistaa syötteeseen unohtuneiden `x`- ja `n`-paikkamerkkien aiheuttamat tuntemattoman merkin virheet [1][2].
- **Käytön tehokkuus:** Vastaa kaikkia muita Abicuksen funktiopainikkeita (`sin()`, `log()`, `√()`), jotka lisäävät tyhjät sulut valmiiksi lukujen kirjoittamista varten, vähentäen tarvittavia muokkausaskeleita [1][2].

## Harkitut vaihtoehdot

### Vaihtoehto A: Nykyisen toteutuksen säilyttäminen

- **Tila:** Hylätty.
- **Hyödyt:** Vihjaa argumenttien järjestyksen (`x` juurrettava, `n` juuren aste) ensimmäisellä käyttökerralla.
- **Haitat:** Pakottaa jokaisen käyttäjän poistamaan kaksi kirjainta (`x` ja `n`) käsin jokaisella `n√`-käyttökerralla.

### Vaihtoehto B: `√(x ; n)` ja `x`-merkin esivalinta

- **Tila:** Hylätty.
- **Hyödyt:** Ensimmäisen argumentin päällekirjoitus onnistuu suoraan.
- **Haitat:** Jättää silti kirjaimen `n` toiseen kenttään, mikä vaatii käsin poistamisen puolipisteen jälkeen siirryttäessä.

### Vaihtoehto C: Tyhjä pohja `√( ; )` kohdistimella ennen puolipistettä

- **Tila:** Toteutettu.
- **Hyödyt:** 1 lisäys ja 1 poisto tiedostossa `src/state/internal-buffer.ts`. Yhdenmukainen `√()`-, `sin()`- ja olemassa olevan valinnankäärintäpolun (`√(<valinta> ; )`) kanssa, joka jo jättää `n`-merkin pois.
- **Haitat:** Ei tulosta kirjaimia `x` ja `n` syöttökentän sisään muistuttamaan ensikertalaista argumenttien järjestyksestä.

## Haitat ja kompromissit

- **Argumenttijärjestyksen löydettävyys:** Ensimmäistä kertaa ominaisuutta käyttävä ei näe `x`- ja `n`-kirjaimia kentän sisällä. Ylävirran Abicuksen valinnankäärintä käyttää kuitenkin jo muotoa `√(<valinta> ; )`, jossa juurrettava on ensin ja astekohta tyhjä.
- **Suorituskyky:** Ei merkittävää vaikutusta; merkkijonon lisäys on O(n).

## Vaikutus ominaisuuksiin

- **Matemaattiset ominaisuudet:** Ei muutoksia.

## Vaikutus turvallisuuteen ja koeturvallisuuteen

- **Tietoturvapinta:** Ei muutoksia.
- **Koeturvallisuus:** Ei muutoksia.

## Testaus

- **Olemassa olevat testit:** Muuttamattomia, läpäisevät.
- **Lisätyt testit:** 1 Playwright-testi (`playwright/root-input.spec.ts`).

## Lähteet

1. Nielsen, J. (1994, päivitetty 2024). 10 Usability Heuristics for User Interface Design, Heuristics #5 (Error Prevention) ja #7 (Flexibility and Efficiency of Use). Nielsen Norman Group: [https://www.nngroup.com/articles/ten-usability-heuristics/](https://www.nngroup.com/articles/ten-usability-heuristics/).
2. International Organization for Standardization (ISO), ISO 9241-110:2020, Ergonomics of human-system interaction, Part 110: Interaction principles (Suitability for the user's tasks, Use error robustness).

---

*Tämä suunnitteludokumentti kuuluu lumilla/abicus-prime -projektiin, joka on riippumaton digabi/abicus -projektista. Se esittää tekijän oman arvion ja perustelut sille, miksi ehdotettu muutos olisi hyödyllinen Abicuksessa. Tämä suomenkielinen versio on konekäännetty alkuperäisestä englanninkielisestä dokumentista.*
