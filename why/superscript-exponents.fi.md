# Yläindeksieksponenttien tuki syötteessä

*[In English](superscript-exponents.md) | Suomeksi*

- **Haara:** [`ref/superscript-exponents`](https://github.com/lumilla/abicus-prime/tree/ref/superscript-exponents)
- **Muutosero:** [`upstream-master...ref/superscript-exponents`](https://github.com/lumilla/abicus-prime/compare/upstream-master...ref/superscript-exponents)
- **Patch:** [`ref/superscript-exponents.patch`](https://github.com/lumilla/abicus-prime/compare/upstream-master...ref/superscript-exponents.patch)

## Yhteenveto

Laajentaa jäsentimen hyväksymään Unicode-yläindeksieksponentit (`⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁽⁾`) sekä `ˆ`-merkin (`U+02C6`) potenssisyötteenä muuntaen ne tavallisiksi `^`-potenssitokeneiksi jäsennyksessä ja siistinnässä (esimerkiksi `2² + 3³` lasketaan muodossa `2 ^ 2 + 3 ^ 3 = 31` ja `10⁻⁶` muodossa `10 ^ −6`).

| Ennen (`digabi/abicus` `master`) | Jälkeen (`ref/superscript-exponents`) |
| :---: | :---: |
| ![Syöte 2² + 3³ aiheuttaa syntaksivirheen](assets/superscript-exponents-before.png) | ![Syöte 2² + 3³ lasketaan muodossa 2 ^ 2 + 3 ^ 3 = 31](assets/superscript-exponents-after.png) |

## Perustelut

Ylioppilaskoe ajetaan Linux-ympäristössä (Abitti) suomalaisella näppäimistöasettelulla (SFS 5966), jossa sirkumfleksinäppäin (`^`) on tarkenäppäin (`dead_circumflex`) [1]. X11:n vakiomuotoisen `libX11` Compose -taulun (`en_US.UTF-8/Compose`) mukaan `^`-näppäimen painaminen ennen numeroa (kuten `2` tai `3`) tuottaa suoraan `<input>`-kenttään Unicode-yläindeksin (`²`, `³` sekä `⁰¹⁴⁵⁶⁷⁸⁹⁺⁻⁽⁾`) merkkijonon `^2` tai `^3` sijaan [2].

Koska `Input.onKeyDown` käsittelee vain tilanteen `e.key === "^"` (tarkenäppäin lähettää arvon `e.key === "Dead"`), näppäinyhdistelmä `2`, `^`, `2` suomalaisella Linux-näppäimistöllä syöttää merkkijonon `2²`, mikä aiheuttaa nykyisellään syntaksivirheen (`UNKNOWN_TOKEN`).

- **Linux- ja Abitti-ympäristön käytettävyys:** Yläindeksieksponenttien hyväksyminen mahdollistaa luonnollisen potenssien kirjoittamisen suomalaisella tarkenäppäinasettelulla (sekä koetehtävistä liitettyjen lausekkeiden kuten `10⁻⁶` tai `2³` laskemisen) ilman `^` + `Space`- tai kaksoispainalluskikkoja.
- **Vuorovaikutusperiaatteet:** ISO 9241-110:2020 määrittelee käyttäjän odotusten mukaisuuden ja virheensiedon keskeisiksi vuorovaikutusperiaatteiksi [3]. Kohdekäyttöjärjestelmän näppäimistöasettelun tuottamien merkkien tukeminen poistaa alustakohtaisen syötevirheen.
- **Fonttituki:** Kaikki kymmenen yläindeksinumeroa (`⁰`-`⁹`) löytyvät natiivisti Abicuksen `IBMPlexSansCondensed-Medium.ttf`-fontista kirjoitettaessa; laskun yhteydessä `prettify()` normalisoi ne Abicuksen `^`-merkintään (esim. `2 ^ 2`), jolloin tulkinta näkyy yksiselitteisesti.

## Harkitut vaihtoehdot

### Vaihtoehto A: Nykyisen toteutuksen säilyttäminen

- **Tila:** Hylätty.
- **Hyödyt:** Ei koodimuutoksia.
- **Haitat:** Näppäinsarja `2`, `^`, `2` suomalaisella Linux-näppäimistöllä Abitissa tuottaa merkkijonon `2²` ja johtaa syntaksivirheeseen, ellei käyttäjä tiedä painaa `^` + `Space` tai kaksoispainallusta.

### Vaihtoehto B: `Dead`-näppäintapahtumien sieppaaminen `Input.onKeyDown`-käsittelijässä

- **Tila:** Hylätty.
- **Hyödyt:** Estäisi yläindeksien syntymisen tarkenäppäimillä.
- **Haitat:** Selainten `e.key === "Dead"` -tapahtuma ei erottele luotettavasti `dead_circumflex`-näppäintä muista tarkenäppäimistä (kuten `¨`, `´` tai `` ` ``), eikä ratkaisu korjaisi liitettyjä yläindeksejä kuten `10⁻⁶` tai `2³`.

### Vaihtoehto C: Unicode-yläindeksijonojen (`⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁽⁾`) ja `ˆ`-merkin jäsennys `^`-potensseiksi

- **Tila:** Toteutettu.
- **Hyödyt:** Toimii sekä Linuxin tarkenäppäimillä että liitetyllä tekstillä ilman epäluotettavia näppäimistötapahtumavirityksiä (`src/calculator/internal/tokeniser.ts`, +55/-2 riviä). Käsittelee yksinumeroiset (`2²` -> `2 ^ 2`), moninumeroiset (`2¹⁰` -> `2 ^ 10`), etumerkilliset (`10⁻⁶` -> `10 ^ −6`, `10⁺⁶` -> `10 ^ 6`) ja yhdistetyt yläindeksit (`2²⁺³` -> `2 ^ (2 + 3)`, `2⁽¹⁺²⁾` -> `2 ^ (1 + 2)`). Yksinäinen yläindeksi ilman kantalukua (esim. `²`) tuottaa edelleen syntaksivirheen.
- **Haitat:** Yläindeksietumerkit ja -sulut (`⁺`, `⁻`, `⁽`, `⁾`) käyttävät järjestelmän varafonttia kirjoitusvaiheessa ennen kuin `prettify()` muuntaa ne `^`-merkinnäksi laskun yhteydessä (numerot `⁰`-`⁹` ovat natiivisti fontissa `IBMPlexSansCondensed-Medium.ttf`).

## Haitat ja kompromissit

- **Normalisointi laskun yhteydessä:** `=`-painallus muuntaa muodon `2²` muotoon `2 ^ 2` `prettify()`-funktion kautta. Tämä pitää lausekkeiden kanonisen esitysmuodon yhtenäisenä ja selkeänä jatkomuokkausta varten.
- **Suorituskyky:** Ei merkittävää vaikutusta; jäsennys pysyy O(n)-aikaisena.

## Vaikutus ominaisuuksiin

- **Matemaattiset ominaisuudet:** Ei muutoksia.

## Vaikutus turvallisuuteen ja koeturvallisuuteen

- **Tietoturvapinta:** Ei muutoksia.
- **Koeturvallisuus:** Ei muutoksia.

## Testaus

- **Olemassa olevat testit:** Muuttamattomia, läpäisevät.
- **Lisätyt testit:** 9 yksikkötestiä (`src/calculator/internal/tokeniser.spec.ts`), 4 Playwright-testiä (`playwright/superscripts.spec.ts`).

## Lähteet

1. Suomen Standardisoimisliitto (SFS), SFS 5966:2019, Monikielinen suomalainen näppäimistöasettelu (sirkumfleksi `^` tarkenäppäimenä).
2. X.Org Foundation, `libX11` Compose -taulu (`en_US.UTF-8/Compose`, jossa `<dead_circumflex>` + numerot ja merkit tuottavat Unicode-yläindeksit `⁰`-`⁹`, `⁺`, `⁻`, `⁽`, `⁾`): [https://gitlab.freedesktop.org/xorg/lib/libx11](https://gitlab.freedesktop.org/xorg/lib/libx11).
3. International Organization for Standardization (ISO), ISO 9241-110:2020, Ergonomics of human-system interaction, Part 110: Interaction principles (Conformity with user expectations, Use error robustness).

---

*Tämä suunnitteludokumentti kuuluu lumilla/abicus-prime -projektiin, joka on riippumaton digabi/abicus -projektista. Se esittää tekijän oman arvion ja perustelut sille, miksi ehdotettu muutos olisi hyödyllinen Abicuksessa. Tämä suomenkielinen versio on konekäännetty alkuperäisestä englanninkielisestä dokumentista.*
