# Vastaavan sulun korostus tekstikohdistimen vieressä

*[In English](matching-bracket-highlight.md) | Suomeksi*

- **Haara:** [`ref/matching-bracket-highlight`](https://github.com/lumilla/abicus-prime/tree/ref/matching-bracket-highlight)
- **Muutosero:** [`upstream-master...ref/matching-bracket-highlight`](https://github.com/lumilla/abicus-prime/compare/upstream-master...ref/matching-bracket-highlight)
- **Patch:** [`ref/matching-bracket-highlight.patch`](https://github.com/lumilla/abicus-prime/compare/upstream-master...ref/matching-bracket-highlight.patch)

## Yhteenveto

Korostaa vastaavan `(`- ja `)`-sulkuparin `<input>`-kentän tekstin taustalla aina, kun tekstikohdistin on välittömästi sulun vieressä (tarkistaen ensin sijainnin `caretPos - 1` ja sitten `caretPos`), käyttämällä `aria-hidden`-taustakerrosta, joka synkronoituu `<input>`-kentän vierityksen ja siirtymän kanssa. Toteutus on jäsennetty yhdistymään ilman ristiriitoja haarojen `feat/balanced-parentheses` ja `ref/smart-bracket-backspace` kanssa.

| Ennen (`digabi/abicus` `master`) | Jälkeen (`ref/matching-bracket-highlight`) |
| :---: | :---: |
| ![Lauseke ((1 + 2) + 3) kohdistimen ollessa sisemmän (-merkin jälkeen: ei korostusta](assets/bracket-highlight-before.png) | ![Lauseke ((1 + 2) + 3) kohdistimen ollessa sisemmän (-merkin jälkeen korostaa sisemmän parin](assets/bracket-highlight-after.png) |

*Tekstikohdistin asetettu välittömästi sisemmän `(`-merkin jälkeen lausekkeessa `((1 + 2) + 3)`.*

## Perustelut

Sisäkkäiset lausekkeet kuten `((1 + 2) + 3)` tai `sin((π / 4) + cos(0))` ovat yleisiä lukiomatematiikassa. Ilman visuaalista parikorostusta käyttäjän on laskettava sulkutasot käsin nähdäkseen, mitkä avaus- ja sulkemissulut kuuluvat yhteen.

- **Tunnistaminen muistamisen sijaan:** Nielsenin käytettävyysheuristiikka #6 (tunnistaminen mieluummin kuin muistaminen) ja ISO 9241-110:2020 (itsekuvaavuus) suosittelevat tekemään rakenteelliset suhteet visuaalisesti havaittaviksi sen sijaan, että käyttäjän täytyy pitää sulkutasoa työmuistissa [1][2].
- **Virheiden ehkäisy:** Paljastaa välittömästi, onko sululla paria (pariton sulku ei korostu), auttaen huomaamaan epätasapainoiset sulut ennen `=`-painallusta [1].
- **Ristiriidaton yhdistettävyys:** Eristämällä hakufunktion tiedostoon `src/utils/match-brackets.ts` ja korostuskerroksen tiedostoon `src/components/screen/bracket-highlight.tsx` ei kosketa tiedostoon `src/state/internal-buffer.ts` eikä `src/components/screen/input.tsx`-tiedoston `onKeyDown`-haaroihin; yhdistettävyys on varmistettu ristiriidattomaksi haarojen `feat/balanced-parentheses`, `ref/smart-bracket-backspace`, `feat/digit-grouping` ja `ref/standard-operators` kanssa.

## Harkitut vaihtoehdot

### Vaihtoehto A: Nykyisen toteutuksen säilyttäminen

- **Tila:** Hylätty.
- **Hyödyt:** Ei koodimuutoksia.
- **Haitat:** Sisäkkäiset sulut on laskettava käsin muokkauksen aikana.

### Vaihtoehto B: `<input type="text">`-elementin korvaaminen `contenteditable`-elementillä

- **Tila:** Hylätty.
- **Hyödyt:** Tekstin sisäinen `<span>`-muotoilu suoraan muokattavassa elementissä.
- **Haitat:** Joutuisi toteuttamaan uudelleen valinnan, leikepöydän, syöttömenetelmät, Safarin vierityksen ja saavutettavuussemantiikan, mikä kasvattaisi virheriskiä huomattavasti.

### Vaihtoehto C: `aria-hidden`-taustapeilikerros läpinäkyvän `<input>`-kentän takana

- **Tila:** Toteutettu.
- **Hyödyt:** Säilyttää natiivin `<input type="text">`-elementin täysin ennallaan (kenttä käyttää jo `bg-transparent`-luokkaa). `findMatchingBrackets(text, caretPos)` (`src/utils/match-brackets.ts`, 37 riviä) etsii parin ajassa O(n), ja `BracketHighlight` (`src/components/screen/bracket-highlight.tsx`, 51 riviä) korostaa molemmat sulut ilman asettelun siirtymistä (läpinäkyvä teksti + tausta/varjo) synkronoiden `scrollLeft`-vierityksen ja kuunnellen `selectionchange`-tapahtumaa. Yhdistyy ilman ristiriitoja haarojen `feat/balanced-parentheses` ja `ref/smart-bracket-backspace` kanssa.
- **Haitat:** Peilikerroksen typografian, reunusten ja `transform`-tyylin on pysyttävä synkronissa `src/components/screen/input.tsx`-tiedoston `<input>`-elementin kanssa.

## Haitat ja kompromissit

- **Peilikerroksen sidonnaisuus:** Jos `<input>`-kentän kirjasinkokoa, vaakasuuntaista täytettä tai pystysuuntaista siirtymää muutetaan tiedostossa `src/components/screen/input.tsx`, muutos on tehtävä myös tiedostoon `src/components/screen/bracket-highlight.tsx`.
- **Suorituskyky:** Ei merkittävää vaikutusta; parin etsintä on O(n) ja ajetaan vain kohdistimen liikkuessa fokusoidussa kentässä.

## Vaikutus ominaisuuksiin

- **Matemaattiset ominaisuudet:** Ei muutoksia.

## Vaikutus turvallisuuteen ja koeturvallisuuteen

- **Tietoturvapinta:** Ei muutoksia.
- **Koeturvallisuus:** Ei muutoksia.

## Testaus

- **Olemassa olevat testit:** Muuttamattomia, läpäisevät.
- **Lisätyt testit:** 4 yksikkötestiä (`src/utils/match-brackets.spec.ts`), 3 Playwright-testiä (`playwright/bracket-highlight.spec.ts`).

## Lähteet

1. Nielsen, J. (1994, päivitetty 2024). 10 Usability Heuristics for User Interface Design, Heuristics #5 (Error Prevention) ja #6 (Recognition Rather Than Recall). Nielsen Norman Group: [https://www.nngroup.com/articles/ten-usability-heuristics/](https://www.nngroup.com/articles/ten-usability-heuristics/).
2. International Organization for Standardization (ISO), ISO 9241-110:2020, Ergonomics of human-system interaction, Part 110: Interaction principles (Self-descriptiveness).

---

*Tämä suunnitteludokumentti kuuluu lumilla/abicus-prime -projektiin, joka on riippumaton digabi/abicus -projektista. Se esittää tekijän oman arvion ja perustelut sille, miksi ehdotettu muutos olisi hyödyllinen Abicuksessa. Tämä suomenkielinen versio on konekäännetty alkuperäisestä englanninkielisestä dokumentista.*
