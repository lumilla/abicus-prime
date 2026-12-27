# Tyypitetyt virheviestit ja virheellisen merkin korostus

*[In English](error-feedback.md) | Suomeksi*

- **Haara:** [`ref/error-feedback`](https://github.com/lumilla/abicus-prime/tree/ref/error-feedback)
- **Muutosero:** [`upstream-master...ref/error-feedback`](https://github.com/lumilla/abicus-prime/compare/upstream-master...ref/error-feedback)
- **Patch:** [`ref/error-feedback.patch`](https://github.com/lumilla/abicus-prime/compare/upstream-master...ref/error-feedback.patch)

## Yhteenveto

Korjaa `calculate()`-funktion tiedostossa `src/calculator/index.ts` (joka nykyisellään hukkaa laskentavirheen palauttamalla `err(tokens)` tyypitetyn virheen sijaan), korostaa täsmällisen virheellisen merkin `<input>`-kentässä `UNKNOWN_TOKEN`-virheessä, nostaa `<input>`-kenttää samoin kuin `<Result />`-komponentti ja esittää täysleveän `role="alert"`-alapalkin, jossa näkyy virhekuvake sekä selkeä kaksikielinen suomi/ruotsi-virheviesti (`ErrorBoundary`-komponentin tapaan).

| Ennen (`digabi/abicus` `master`) | Jälkeen (`ref/error-feedback`) |
| :---: | :---: |
| ![Syöte 1 + 2ö3 näyttää vain yleisen !-kuvakkeen ilman merkin korostusta](assets/error-feedback-before.png) | ![Syöte 1 + 2ö3 korostaa merkin ö ja näyttää alapalkissa Tuntematon merkki / Okänt tecken](assets/error-feedback-after.png) |

## Perustelut

Alkuperäinen `tokeniser.ts` laskee jo tunnistamattoman merkin tarkan indeksin `idx` (`LexicalError`), ja `evaluator.ts` palauttaa yhdeksän erillistä `EvalErrorId`-virhetyyppiä (`NO_RHS_BRACKET`, `INFINITY`, `NOT_A_NUMBER` jne.). Tiedoston `src/calculator/index.ts` funktio `calculate()` palauttaa kuitenkin molemmissa tapauksissa `err(tokens)`, hukaten virhetiedon ja jättäen käyttöliittymään vain yleisen `!`-kuvakkeen ilman `role="alert"`- tai `alt`-attribuuttia.

- **Virheen tunnistaminen ja korjaaminen:** Nielsenin käytettävyysheuristiikka #9 (auta käyttäjää tunnistamaan ja korjaamaan virheet) sekä ISO 9241-110:2020 (itsekuvaavuus, virheensieto) korostavat selkeää tietoa siitä, mikä meni pieleen ja missä [1][2]. Virheellisen merkin välitön valinta `UNKNOWN_TOKEN`-tilanteessa mahdollistaa korjauksen yhdellä näppäinpainalluksella.
- **Saavutettavuus:** WCAG 2.1 -kriteerit 3.3.1 (virheiden tunnistaminen) ja 4.1.3 (tilaviestit) suosittelevat virheiden ilmoittamista ohjelmallisesti (`role="alert"`) ja tekstimuodossa pelkän kuvakkeen sijaan [3].
- **Yhdenmukaisuus Abicuksen käytäntöjen kanssa:** Kaksikielinen suomi/ruotsi-teksti vastaa nykyistä `ErrorBoundary`-komponenttia ilman erillistä käännöskirjastoa, ja `<input>`-kentän nosto samaan asentoon kuin `<Result />`-näkymässä antaa virhepalkille täyden leveyden ilman törmäystä pitkään syötteeseen.

## Harkitut vaihtoehdot

### Vaihtoehto A: Nykyisen toteutuksen säilyttäminen

- **Tila:** Hylätty.
- **Hyödyt:** Ei koodimuutoksia.
- **Haitat:** Jättää `err(tokens)`-virheen `calculate()`-funktioon, ei anna ruudunlukijoille ohjelmallista virheilmoitusta ja pakottaa etsimään näppäilyvirheet käsin.

### Vaihtoehto B: Pelkkä lyhyt symbolivihje (`?`, `)?`, `∞`) kuvakkeen vieressä

- **Tila:** Hylätty.
- **Hyödyt:** Pieni vaakaleveys ilman `<input>`-kentän nostoa.
- **Haitat:** Epämääräiset symbolit kuten `?` tai `(…)` ovat koetilanteessa vaikeampia tulkita kuin selkokielinen viesti, ja alapalkissa on hyvin tilaa, kun `<input>` nousee ylös `<Result />`-näkymän tapaan.

### Vaihtoehto C: `calculate()`-korjaus, `UNKNOWN_TOKEN`-merkin valinta ja sanallinen kaksikielinen alapalkki

- **Tila:** Toteutettu.
- **Hyödyt:** Korjaa `calculate()`-funktion virheenpalautuksen (`src/calculator/index.ts`, +14/-10 riviä). Nostaa `<input>`-kenttää `-1.5rem` (kuten `<Result />`) ja näyttää `!`-kuvakkeen sekä suomi/ruotsi-virheviestin `bg-grey-050`-taustaisessa `role="alert"`-palkissa, jonka mahtuminen ilman katkeamista on varmistettu Playwright-testillä pisimmällä viestillä (`Sulkeva sulku puuttuu / Avslutande parentes saknas`). Virheellisen merkin automaattinen valinta nopeuttaa korjaamista.
- **Haitat:** Lisää kaksikieliset suomi/ruotsi-merkkijonot tiedostoon `src/components/screen/error-icon.tsx` (`ErrorBoundary`-komponentin tapaan, ilman dynaamista lokalisointia muille kielille).

## Haitat ja kompromissit

- **Valinnan siirtyminen `UNKNOWN_TOKEN`-virheessä:** Valinnan siirtäminen kohtaan `[idx, idx + 1]` muuttaa kohdistimen sijaintia tunnistamattoman merkin kohdalla. Tämä on tarkoituksellista merkin välitöntä korvaamista tai poistamista varten.
- **Suorituskyky:** Ei merkittävää vaikutusta; virhekuvaus on O(1).

## Vaikutus ominaisuuksiin

- **Matemaattiset ominaisuudet:** Ei muutoksia.

## Vaikutus turvallisuuteen ja koeturvallisuuteen

- **Tietoturvapinta:** Ei muutoksia.
- **Koeturvallisuus:** Ei muutoksia.

## Testaus

- **Olemassa olevat testit:** Muuttamattomia, läpäisevät.
- **Lisätyt testit:** 2 yksikkötestiä (`src/calculator/index.spec.ts`), 3 Playwright-testiä (`playwright/error-feedback.spec.ts`).

## Lähteet

1. Nielsen, J. (1994, päivitetty 2024). 10 Usability Heuristics for User Interface Design, Heuristic #9 (Help Users Recognize, Diagnose, and Recover from Errors). Nielsen Norman Group: [https://www.nngroup.com/articles/ten-usability-heuristics/](https://www.nngroup.com/articles/ten-usability-heuristics/).
2. International Organization for Standardization (ISO), ISO 9241-110:2020, Ergonomics of human-system interaction, Part 110: Interaction principles (Self-descriptiveness, Use error robustness).
3. World Wide Web Consortium (W3C), Web Content Accessibility Guidelines (WCAG) 2.1, kriteerit 3.3.1 (Error Identification) ja 4.1.3 (Status Messages): [https://www.w3.org/TR/WCAG21/](https://www.w3.org/TR/WCAG21/).

---

*Tämä suunnitteludokumentti kuuluu lumilla/abicus-prime -projektiin, joka on riippumaton digabi/abicus -projektista. Se esittää tekijän oman arvion ja perustelut sille, miksi ehdotettu muutos olisi hyödyllinen Abicuksessa. Tämä suomenkielinen versio on konekäännetty alkuperäisestä englanninkielisestä dokumentista.*
