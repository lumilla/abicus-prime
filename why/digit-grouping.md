# Digit Grouping for Numeric Output and Input

*English | [Suomeksi](digit-grouping.fi.md)*

- **Branch:** [`feat/digit-grouping`](https://github.com/lumilla/abicus-prime/tree/feat/digit-grouping)
- **Diff:** [`upstream-master...feat/digit-grouping`](https://github.com/lumilla/abicus-prime/compare/upstream-master...feat/digit-grouping)
- **Patch:** [`feat/digit-grouping.patch`](https://github.com/lumilla/abicus-prime/compare/upstream-master...feat/digit-grouping.patch)

## Summary

Formats numeric output and prettified numeric literals in Abicus using three-digit grouping separated by a non-breaking space (`U+00A0`, e.g., `1 000 000` instead of `1000000`), and extends the tokeniser to accept space-grouped numeric input (such as `1 000 000` or `0,000 001`).

| Before (`digabi/abicus` `master`) | After (`feat/digit-grouping`) |
| :---: | :---: |
| ![Unformatted output showing 1000000000 / 8 = 125000000](assets/digit-grouping-before.png) | ![Grouped output showing 1 000 000 000 / 8 = 125 000 000](assets/digit-grouping-after.png) |

## Justification

Reading and transcribing unformatted multi-digit numbers (such as `1000000000` or `0,000001`) under examination time pressure is error-prone because long runs of digits are hard to parse accurately at a glance.

- **Accessibility and legibility:** Improves numeric legibility as a quality-of-life change, building on prior accessibility refactors in Abicus.
- **Finnish orthography (primary authority):** The Institute for the Languages of Finland (Kotus, Kielitoimiston ohjepankki) specifies grouping four- and more-digit integers in threes from the right using a space (recommending a non-breaking space, `sitova välilyönti`, to prevent mid-number line breaks), advises against using a dot as a thousands separator, and allows grouping long fractional parts in threes from the left (`0,000 001 53`) [1].
- **International metrology standards:** The BIPM SI Brochure (9th ed., Section 5.4.4) states that digits may be separated into groups of three on either side of the decimal marker using only a space, and forbids both dots and commas as group separators [2]. NIST Special Publication 811 (Section 10.5.3) similarly recommends grouping digits in threes on both sides of the decimal marker using a thin, fixed space rather than commas or periods [3].
- **Cognitive psychology evidence:** Wickelgren (1964) found in ordered recall of 6- to 10-digit sequences (N = 132) that grouping digits in threes yielded the highest recall accuracy, significantly outperforming groups of 2 and 5 [4]. Ryan (1969) further showed that regular grouping of digit sequences improves serial recall primarily by reducing order errors compared with ungrouped or irregular sequences [5].

## Alternatives Considered

### Option A: Leave unchanged

- **Status:** Rejected.
- **Pros:** No code or UI change; rendered numbers remain slightly narrower horizontally.
- **Cons:** Large integers and long decimals remain difficult to read accurately at a glance.

### Option B: Dot (`.`) as thousands separator

- **Status:** Rejected.
- **Pros:** Visually separates digit groups.
- **Cons:** Conflicts with Kotus guidance, the BIPM SI Brochure, and NIST SP 811 [1][2][3], and adds no clarity over spaces. It also creates input ambiguity: Abicus accepts both `,` and `.` as decimal separators, and the Abitti examination environment includes proprietary software (such as Texas Instruments tools) that uses `.` as a decimal marker. Treating `.` as a thousands separator would misparse decimal numbers typed out of habit.

### Option C: Non-breaking space (`U+00A0`) grouping

- **Status:** Implemented.
- **Pros:** Follows Kotus's recommendation to use a non-breaking space for Finnish number grouping [1] and satisfies the space-only grouping rule in BIPM SI and NIST SP 811 [2][3]. Both bundled fonts (`IBMPlexSansCondensed-Medium.ttf` and `Jost-Regular.ttf`) contain native `cmap` glyphs for `U+0020` and `U+00A0` (neither contains `U+202F` or `U+2009`), avoiding fallback rendering issues while preventing mid-number line breaks. The tokeniser accepts `U+0020`, `U+00A0`, `U+202F`, and `U+2009` strictly in valid three-digit groups, so accidentally omitted operators (e.g., `2 3`, `12 34`, `1 0000`, `0,1 2`) remain syntax errors. Formatting is isolated in `src/utils/group-digits.ts` (28 lines), so restricting grouping to integers only or to longer fractional parts (per Kotus's general-text note [1]) is a one-line change if preferred.
- **Cons:** Rendered numbers are slightly longer horizontally.

## Trade-offs and Downsides

- **Display width:** Separators add up to 6 characters at the 21-significant-digit limit. Verified via Playwright bounding-box assertion that worst-case output (`1,234 567 890 123 456 789 01e+25`) fits inside `<output>` without overflowing or wrapping.
- **Numerical comparison latency:** Neumann, Lozin, and Pinhas (2026) found in Experiment 1 that digit separators slowed rapid numerical comparison response times because separators cue triad and place-value processing rather than superficial string-length heuristics [6]. In an examination context where exact magnitude reading and transcription accuracy matter more than millisecond comparison speed, this trade-off is acceptable.
- **Input parsing:** No significant disadvantages identified. Ungrouped inputs behave identically, and strict three-digit grouping prevents accidental concatenation of separate numbers.
- **Performance:** No significant impact; formatting and tokenising are O(n).

## Effects on Capabilities

- **Mathematical capabilities:** None added or altered. No new functions, constants, symbolic operations, or calculation rules are introduced, keeping Abicus conformant with the Matriculation Examination Board specification for a simple calculator.

## Effects on Security and Exam Integrity

- **Security surface:** Unchanged. Purely client-side string formatting and lexical matching; no dependencies, storage, permissions, or network behavior are modified.
- **Adjacent-screen visibility:** More legible numbers could theoretically be slightly easier to read from a neighboring student's screen. This property applies to all readable software in Abitti and is assessed as negligible.

## Test Suite

- **Existing tests:** 172 unit tests and 41 Playwright Chromium tests unaltered and passing.
- **Tests modified:** 10 unit tests in `src/utils/format-result.spec.ts` (updated expected strings for numbers with 4 or more digits).
- **Tests added:** 29 unit tests (5 in `src/utils/group-digits.spec.ts`, 3 in `src/utils/format-result.spec.ts`, 2 in `src/utils/prettify-expression.spec.ts`, 19 in `src/calculator/internal/tokeniser.spec.ts`) and 5 Playwright Chromium tests in `playwright/digit-grouping.spec.ts`.
- **Checks:** TypeScript (`tsc --noEmit`), ESLint, Prettier, and Vite production build pass.

## References

1. Kotimaisten kielten keskus (Kotus), Kielitoimiston ohjepankki: [Luvut ja numerot: numeroiden ryhmittely](https://kielitoimistonohjepankki.fi/ohje/luvut-ja-numerot-numeroiden-ryhmittely/).
2. Bureau International des Poids et Mesures (BIPM), The International System of Units (SI), 9th edition (2019), Section 5.4.4 (Formatting numbers, and the decimal marker): [https://www.bipm.org/en/publications/si-brochure](https://www.bipm.org/en/publications/si-brochure).
3. National Institute of Standards and Technology (NIST), Special Publication 811: Guide for the Use of the International System of Units (SI), Section 10.5.3 (Grouping digits): [https://www.nist.gov/pml/special-publication-811/nist-guide-si-chapter-10-more-printing-and-using-si](https://www.nist.gov/pml/special-publication-811/nist-guide-si-chapter-10-more-printing-and-using-si).
4. Wickelgren, W. A. (1964). Size of rehearsal group and short-term memory. Journal of Experimental Psychology, 68(4), 413-419. [https://doi.org/10.1037/h0047329](https://doi.org/10.1037/h0047329).
5. Ryan, J. (1969). Grouping and short-term memory: Different means and patterns of grouping. The Quarterly Journal of Experimental Psychology, 21(2), 137-147. [https://doi.org/10.1080/14640746908400206](https://doi.org/10.1080/14640746908400206).
6. Neumann, N., Lozin, M., and Pinhas, M. (2026). Breaking numbers apart: The role of digit separators in magnitude perception. Psychonomic Bulletin & Review. [https://doi.org/10.3758/s13423-026-02988-3](https://doi.org/10.3758/s13423-026-02988-3).

---

*This design document is from lumilla/abicus-prime, an external party independent of digabi/abicus. It represents the author's own evaluation and justification for proposing this change upstream.*
