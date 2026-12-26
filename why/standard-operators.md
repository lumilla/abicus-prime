# Standard Arithmetic Operators (Middle Dot and Solidus)

*English | [Suomeksi](standard-operators.fi.md)*

- **Branch:** [`ref/standard-operators`](https://github.com/lumilla/abicus-prime/tree/ref/standard-operators)
- **Diff:** [`upstream-master...ref/standard-operators`](https://github.com/lumilla/abicus-prime/compare/upstream-master...ref/standard-operators)
- **Patch:** [`ref/standard-operators.patch`](https://github.com/lumilla/abicus-prime/compare/upstream-master...ref/standard-operators.patch)

## Summary

Replaces the rendered multiplication cross (`×`) and division obelus (`÷`) on the keypad, keyboard input handler, and expression prettifier with the middle dot (`·`, `U+00B7`) and solidus (`/`), while keeping `×`, `÷`, `⋅` (`U+22C5`), and `∕` (`U+2215`) accepted by the tokeniser for backwards compatibility.

| Before (`digabi/abicus` `master`) | After (`ref/standard-operators`) |
| :---: | :---: |
| ![Abicus displaying 6 × 7 ÷ 2 = 21 with × and ÷ keys](assets/standard-operators-before.png) | ![Abicus displaying 6 · 7 / 2 = 21 with · and / keys](assets/standard-operators-after.png) |

## Justification

Abicus currently displays `×` for multiplication and `÷` for division (upstream commit `22bcfa4` changed `/` to `÷` during accessibility updates). In Finnish secondary and university mathematics, science, and the rest of the Abitti ecosystem, `·` (LaTeX `\cdot`) and `/` are the standard symbols.

- **International mathematical standard:** ISO 80000-2:2019 (Quantities and units, Part 2: Mathematics), Clause 10, Table 6, item 2-10.6, recommends the fraction bar or solidus (`/`) for division and states explicitly that "The symbol ÷ should not be used" [1]. Item 2-10.5 specifies the half-high dot or cross for multiplication [1].
- **Finnish orthography:** The Institute for the Languages of Finland (Kotus, Kielitoimiston ohjepankki) explicitly advises against the obelus (`÷`), noting it can be confused with a minus sign, recommends `:` or `/` for division, and accepts the middle dot (`·`) alongside `×` for multiplication [2].
- **Comma-decimal context and Abitti consistency:** NIST Special Publication 811 (Section 10.5.4) notes that `×` is preferred for multiplying numbers specifically when the dot on the line is used as the decimal marker (US convention), whereas Finnish notation uses a decimal comma, removing the dot-decimal ambiguity [3]. The Abitti math editor renders multiplication via `\cdot` (centered dot), so using `·` and `/` aligns Abicus visually with the rest of the examination environment and Finnish textbooks.

## Alternatives Considered

### Option A: Leave unchanged (`×` and `÷`)

- **Status:** Rejected.
- **Pros:** Larger visual footprint on the multiplication key (`×` is wider than `·`), and matches elementary-school calculator keypads.
- **Cons:** Retains `÷` despite ISO 80000-2:2019 and Kotus advising against it [1][2], and leaves Abicus visually inconsistent with the Abitti math editor and Finnish upper-secondary notation.

### Option B: Dot operator (`⋅`, `U+22C5`) and division slash (`∕`, `U+2215`)

- **Status:** Rejected.
- **Pros:** Semantically dedicated Unicode mathematical operator code points.
- **Cons:** Inspecting the `cmap` table of Abicus's bundled font (`IBMPlexSansCondensed-Medium.ttf`) shows that `U+22C5` is not present in the font, which would force browser font fallback and inconsistent metrics on the keypad and screen.

### Option C: Middle dot (`·`, `U+00B7`) and solidus (`/`, `U+002F`) with broad input acceptance

- **Status:** Implemented.
- **Pros:** Both `U+00B7` and `U+002F` have native glyphs in `IBMPlexSansCondensed-Medium.ttf`, ensuring consistent rendering without font fallback. Conforms to ISO 80000-2:2019 and Kotus [1][2]. The tokeniser continues to accept `*`, `×`, `·`, `⋅`, `/`, `÷`, and `∕`, so pasted or legacy expressions evaluate identically.
- **Cons:** The middle dot (`·`) has a smaller glyph area on the keypad button than `×`.

## Trade-offs and Downsides

- **Keypad key prominence:** On the on-screen keypad, `·` occupies less visual area than `×`. Upstream commit `22bcfa4` also specifically changed `/` to `÷` during accessibility work, so maintainers weighing low-vision button recognition against ISO/Kotus notation compliance may prefer to keep `÷` on the keycap or pair this change with adjusted keycap font sizing.
- **Performance:** No significant impact; token matching and prettification remain O(n).

## Effects on Capabilities

- **Mathematical capabilities:** None.

## Effects on Security and Exam Integrity

- **Security surface:** Unchanged.
- **Exam integrity:** Unchanged.

## Test Suite

- **Existing tests:** Passing; 1 unit test (`prettify-expression.spec.ts`) and 12 Playwright tests (`buttons`, `keyboard`, `memory`, `selection`) updated for `·` and `/`. Legacy `÷` input tests remain unaltered and passing.
- **Tests added:** 11 unit tests (`tokeniser.spec.ts`, `prettify-expression.spec.ts`).

## References

1. International Organization for Standardization (ISO), ISO 80000-2:2019, Quantities and units, Part 2: Mathematics, Clause 10, Table 6, items 2-10.5 (Multiplication) and 2-10.6 (Division).
2. Kotimaisten kielten keskus (Kotus), Kielitoimiston ohjepankki: [Kertomerkki, jakomerkki ja yhtäsuuruusmerkki](https://kielitoimistonohjepankki.fi/ohje/kertomerkki-jakomerkki-ja-yhtasuuruusmerkki/).
3. National Institute of Standards and Technology (NIST), Special Publication 811: Guide for the Use of the International System of Units (SI), Section 10.5.4 (Multiplying numbers): [https://www.nist.gov/pml/special-publication-811/nist-guide-si-chapter-10-more-printing-and-using-si](https://www.nist.gov/pml/special-publication-811/nist-guide-si-chapter-10-more-printing-and-using-si).

---

*This design document is from lumilla/abicus-prime, an external party independent of digabi/abicus. It represents the author's own evaluation and justification for proposing this change upstream.*
