# Scientific Notation Support in Numeric Input

*English | [Suomeksi](scientific-notation-input.fi.md)*

- **Branch:** [`ref/scientific-notation-input`](https://github.com/lumilla/abicus-prime/tree/ref/scientific-notation-input)
- **Diff:** [`upstream-master...ref/scientific-notation-input`](https://github.com/lumilla/abicus-prime/compare/upstream-master...ref/scientific-notation-input)
- **Patch:** [`ref/scientific-notation-input.patch`](https://github.com/lumilla/abicus-prime/compare/upstream-master...ref/scientific-notation-input.patch)

## Summary

Extends the tokeniser to accept scientific (E) notation in numeric literals (such as `1e-7`, `1,5e+25`, and `2E5`) and updates `prettify()` to use `Decimal.prototype.toString()` instead of `toFixed()` so scientific-notation literals stay compact rather than expanding into dozens of zeros.

| Before (`digabi/abicus` `master`) | After (`ref/scientific-notation-input`) |
| :---: | :---: |
| ![Input 1,5e+25 * 2 fails as 1,5 e + 25 * 2 with syntax error icon](assets/scientific-notation-before.png) | ![Input 1,5e+25 * 2 evaluates to 3e+25](assets/scientific-notation-after.png) |

## Justification

Abicus already outputs scientific notation in `formatResult()` for numbers at or beyond `10^21` and `10^-7` (for example, `1e-7` and `1,23456789012345678901e+25`). However, copying Abicus's own output and pasting it back into the input box currently fails with a syntax error because `1,5e+25` is tokenised as `1.5`, Euler's constant `e`, `+`, `25`.

- **Internal consistency and user expectations:** ISO 9241-110:2020 defines Conformity with user expectations and Self-descriptiveness as core interaction principles [1], and Nielsen's Usability Heuristic #4 emphasizes Consistency and Standards [2]. A calculator should be able to parse the same numeric notation it produces.
- **No conflict with Euler's constant `e`:** The literal pattern requires a leading digit sequence followed by `[eE][+-−]?\d+` (at least one exponent digit), so bare `e`, `e + 2`, and `4e` continue to tokenise `e` as Euler's constant.
- **Compact prettification:** Switching `prettify-expression.ts` from `token.value.toFixed()` to `token.value.toString()` uses Decimal.js's built-in exponential thresholds (`10^21` and `10^-7`, matching `formatResult()`) and prevents very large inputs like `1e+79` from expanding into 80-character zero strings in the input field.

## Alternatives Considered

### Option A: Leave unchanged

- **Status:** Rejected.
- **Pros:** No code change.
- **Cons:** Users cannot paste Abicus's own exponential output (`1e-7`, `1,5e+25`) back into the input box without manually rewriting `e` as `× 10 ^`.

### Option B: Require an explicit sign (`e+` or `e-`) for scientific notation

- **Status:** Rejected.
- **Pros:** Narrower syntax.
- **Cons:** Rejects standard shorthand like `2e5` and `1.5E3` commonly typed by students and emitted by spreadsheets and scientific software, while offering no extra disambiguation over requiring at least one digit after `e` (since implicit multiplication like `2e` followed by a bare digit `5` is already a syntax error in Abicus).

### Option C: Accept `[eE][+-−]?\d+` in numeric literals and preserve exponential formatting via `toString()`

- **Status:** Implemented.
- **Pros:** Closes the output-to-input round-trip gap in 5 changed source lines (`src/calculator/internal/tokeniser.ts` +4/-3, `src/utils/prettify-expression.ts` +1/-1). Accepts both `,` and `.` decimals, lowercase `e` and uppercase `E`, and ASCII `-` as well as Unicode `−`. Keeps Euler's constant `e` unambiguous.
- **Cons:** Very small decimal literals below `10^-6` typed in fixed form (e.g., `0,0000001`) are prettified to `1e-7` after evaluation, matching `formatResult()`.

## Trade-offs and Downsides

- **Prettification of small fixed decimals:** Because `Decimal.prototype.toString()` switches to exponential form at `10^-7` and `10^21`, an input like `0,0000001` is reformatted to `1e-7` on evaluation. This matches the output pane's exact thresholds and prevents long zero-string expansion for scientific inputs.
- **Performance:** No significant impact; token matching and formatting remain O(n).

## Effects on Capabilities

- **Mathematical capabilities:** None.

## Effects on Security and Exam Integrity

- **Security surface:** Unchanged.
- **Exam integrity:** Unchanged.

## Test Suite

- **Existing tests:** Unaltered, passing.
- **Tests added:** 11 unit tests (`tokeniser.spec.ts`, `prettify-expression.spec.ts`), 3 Playwright tests (`playwright/scientific-notation.spec.ts`).

## References

1. International Organization for Standardization (ISO), ISO 9241-110:2020, Ergonomics of human-system interaction, Part 110: Interaction principles (Conformity with user expectations, Self-descriptiveness).
2. Nielsen, J. (1994, updated 2024). 10 Usability Heuristics for User Interface Design, Heuristic #4 (Consistency and Standards). Nielsen Norman Group: [https://www.nngroup.com/articles/ten-usability-heuristics/](https://www.nngroup.com/articles/ten-usability-heuristics/).

---

*This design document is from lumilla/abicus-prime, an external party independent of digabi/abicus. It represents the author's own evaluation and justification for proposing this change upstream.*
