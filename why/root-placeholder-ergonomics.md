# Empty Template for n-th Root Input

*English | [Suomeksi](root-placeholder-ergonomics.fi.md)*

- **Branch:** [`ref/root-placeholder-ergonomics`](https://github.com/lumilla/abicus-prime/tree/ref/root-placeholder-ergonomics)
- **Diff:** [`upstream-master...ref/root-placeholder-ergonomics`](https://github.com/lumilla/abicus-prime/compare/upstream-master...ref/root-placeholder-ergonomics)
- **Patch:** [`ref/root-placeholder-ergonomics.patch`](https://github.com/lumilla/abicus-prime/compare/upstream-master...ref/root-placeholder-ergonomics.patch)

## Summary

Changes the `n√` button insertion when no text is selected (`src/state/internal-buffer.ts`) from the literal text `√(x ; n)` to the empty template `√( ; )` with the caret placed immediately before the semicolon, removing the need to manually locate and delete the letters `x` and `n` before typing numbers. Wrapping an existing selection into `√(<selection> ; )` remains unchanged.

| Before (`digabi/abicus` `master`) | After (`ref/root-placeholder-ergonomics`) |
| :---: | :---: |
| ![Clicking n-th root button inserts literal placeholder text √(x ; n)](assets/root-placeholder-before.png) | ![Clicking n-th root button inserts empty template √( ; ) ready for typing](assets/root-placeholder-after.png) |

*Clicking the `n√` keypad button with an empty input box.*

## Justification

In upstream Abicus, clicking `n√` with no selection inserts `√(x ; n)` and places the caret after `√(`. Because `x` and `n` are ordinary characters inside the `<input>` rather than ephemeral placeholders, typing `8` produces `√(8x ; n)`, forcing the student to manually delete both `x` and `n` to avoid a syntax error.

- **Error prevention:** Eliminates stray `x` and `n` unknown-token errors caused by leaving placeholder letters in the expression [1][2].
- **Efficiency of use:** Matches how every other function button in Abicus (`sin()`, `log()`, `√()`) inserts an empty pair of parentheses with the caret ready for immediate numeric entry, reducing the number of edits needed to compute an n-th root [1][2].

## Alternatives Considered

### Option A: Leave unchanged

- **Status:** Rejected.
- **Pros:** Visually hints argument order (`x` radicand, `n` index) on first encounter.
- **Cons:** Forces every user to manually delete two literal letters (`x` and `n`) on every single use of `n√`.

### Option B: Insert `√(x ; n)` and pre-select `x`

- **Status:** Rejected.
- **Pros:** Overtyping `x` works immediately on the first argument.
- **Cons:** Still leaves literal `n` in the second slot, requiring manual deletion after moving past `;`.

### Option C: Insert empty template `√( ; )` with caret before `;`

- **Status:** Implemented.
- **Pros:** 1 insertion and 1 deletion in `src/state/internal-buffer.ts`. Consistent with `√()`, `sin()`, and the existing selection-wrapping path (`√(<selection> ; )`), which already omits `n`.
- **Cons:** Does not print literal `x` and `n` letters inside the input box to remind first-time users which side is the radicand and which side is the root index.

## Trade-offs and Downsides

- **Argument-order discoverability:** First-time users who are unsure whether the radicand or the root index comes first no longer see `x` and `n` printed inside the field. However, the existing selection-wrapping behavior in upstream Abicus already uses `√(<selection> ; )` with the radicand first and an empty index slot.
- **Performance:** No significant impact; string insertion is O(n).

## Effects on Capabilities

- **Mathematical capabilities:** None.

## Effects on Security and Exam Integrity

- **Security surface:** Unchanged.
- **Exam integrity:** Unchanged.

## Test Suite

- **Existing tests:** Unaltered, passing.
- **Tests added:** 1 Playwright test (`playwright/root-input.spec.ts`).

## References

1. Nielsen, J. (1994, updated 2024). 10 Usability Heuristics for User Interface Design, Heuristics #5 (Error Prevention) and #7 (Flexibility and Efficiency of Use). Nielsen Norman Group: [https://www.nngroup.com/articles/ten-usability-heuristics/](https://www.nngroup.com/articles/ten-usability-heuristics/).
2. International Organization for Standardization (ISO), ISO 9241-110:2020, Ergonomics of human-system interaction, Part 110: Interaction principles (Suitability for the user's tasks, Use error robustness).

---

*This design document is from lumilla/abicus-prime, an external party independent of digabi/abicus. It represents the author's own evaluation and justification for proposing this change upstream.*
