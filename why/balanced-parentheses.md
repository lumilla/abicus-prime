# Balance-Aware Auto-Closing of Parentheses

*English | [Suomeksi](balanced-parentheses.fi.md)*

- **Branch:** [`feat/balanced-parentheses`](https://github.com/lumilla/abicus-prime/tree/feat/balanced-parentheses)
- **Diff:** [`upstream-master...feat/balanced-parentheses`](https://github.com/lumilla/abicus-prime/compare/upstream-master...feat/balanced-parentheses)
- **Patch:** [`feat/balanced-parentheses.patch`](https://github.com/lumilla/abicus-prime/compare/upstream-master...feat/balanced-parentheses.patch)

## Summary

Prevents `openBrackets()` from auto-inserting a matching `)` when there is no active text selection and the buffer already contains an unmatched `)` at or after the cursor position.

| Before (`digabi/abicus` `master`) | After (`feat/balanced-parentheses`) |
| :---: | :---: |
| ![Inserting ( before 1 + 2) * 3 produces ()1 + 2) * 3](assets/balanced-parentheses-before.png) | ![Inserting ( before 1 + 2) * 3 produces (1 + 2) * 3](assets/balanced-parentheses-after.png) |

*Cursor placed at the start of `1 + 2) × 3`, followed by pressing `(` (keyboard or on-screen keypad).*

## Justification

When editing an existing calculation, users frequently move the cursor back to insert a missing opening parenthesis (for example, turning `1 + 2) × 3` into `(1 + 2) × 3`, or replacing a deleted `(`).

In `digabi/abicus`, `closeBrackets()` is already context-aware: typing `)` immediately before an existing `)` moves the cursor past it rather than inserting a duplicate. By contrast, `openBrackets()` always inserts `()`, even when an unmatched `)` already follows the cursor, forcing manual deletion of the extra `)`.

- **Interaction principles:** ISO 9241-110:2020 (Ergonomics of human-system interaction, Part 110: Interaction principles) defines Conformity with user expectations, Controllability, and Use error robustness as core interaction qualities [1]. Auto-inserting a stray `)` while the user is repairing an unbalanced expression works against both controllability and error robustness.
- **Usability heuristics:** Nielsen's 10 Usability Heuristics emphasize User Control and Freedom (#3) and Error Prevention (#5) [2]. Assistive input automation should prevent syntax errors rather than introduce cleanup steps during error recovery.
- **Internal consistency:** Brings `openBrackets()` into symmetry with `closeBrackets()`, while preserving auto-closing for balanced expressions, selection wrapping (`(5+5)÷2`), and nesting inside balanced parentheses (`(1 + ()2)`).

## Alternatives Considered

### Option A: Leave unchanged

- **Status:** Rejected.
- **Pros:** No code change.
- **Cons:** Repairing any unmatched `)` with `(` always injects an unwanted `)` that must be deleted manually.

### Option B: Disable auto-closing of `(` altogether

- **Status:** Rejected.
- **Pros:** Eliminates stray `)` insertions.
- **Cons:** Regresses normal left-to-right entry of balanced expressions and removes selection wrapping convenience.

### Option C: Global bracket count comparison (`count(")") > count("(")`)

- **Status:** Rejected.
- **Pros:** Very short implementation.
- **Cons:** Fails when an unmatched `)` appears before the cursor (typing `(` at the end of `1 + 2) + |` would not auto-close, even though the earlier `)` cannot close the new `(`), and misses reversed pairs with equal counts such as `|1 + 2) + (3`.

### Option D: Positional depth scan for an unmatched `)` at or after cursor

- **Status:** Implemented.
- **Pros:** `hasUnmatchedClosingBracket(text, cursorPos)` (22 lines of dependency-free TypeScript in `src/state/internal-buffer.ts`, plus 4 lines of JSDoc) tracks open depth from `0` to `cursorPos` and checks whether any `)` occurs at depth `0` from `cursorPos` to end. Handles all cases cleanly: `|1 + 2)` -> `(1 + 2)`, `(1 + |2)` -> `(1 + (|)2)`, `1 + 2) + |` -> `1 + 2) + (|)`, `|1 + 2))` balances twice then resumes auto-closing, and active selections continue to wrap.
- **Cons:** Adds 39 lines and removes 2 lines in `src/state/internal-buffer.ts`.

## Trade-offs and Downsides

- **Nested insertion with a later stray `)`:** If an unrelated unmatched `)` exists later on the line, pressing `(` without a selection inserts only `(` until parentheses are balanced. Once balanced, or when wrapping a selection, normal `()` auto-closing resumes immediately.
- **Performance:** No significant impact; scan is O(n).

## Effects on Capabilities

- **Mathematical capabilities:** None added or altered. Evaluation logic is untouched; only input-buffer insertion behavior changes.

## Effects on Security and Exam Integrity

- **Security surface:** Unchanged. No new dependencies, storage, permissions, or external interactions.
- **Exam integrity:** No effect on exam security or fairness.

## Test Suite

- **Existing tests:** 182 unit tests and 41 Playwright Chromium tests unaltered and passing.
- **Tests modified:** None.
- **Tests added:** 11 unit tests in `src/state/internal-buffer.spec.ts` and 5 Playwright Chromium tests in `playwright/brackets.spec.ts`.
- **Checks:** TypeScript (`tsc --noEmit`), ESLint, Prettier, and Vite production build pass.

## References

1. International Organization for Standardization (ISO), ISO 9241-110:2020, Ergonomics of human-system interaction, Part 110: Interaction principles (Conformity with user expectations, Controllability, Use error robustness).
2. Nielsen, J. (1994, updated 2024). 10 Usability Heuristics for User Interface Design. Nielsen Norman Group: [https://www.nngroup.com/articles/ten-usability-heuristics/](https://www.nngroup.com/articles/ten-usability-heuristics/).

---

*This design document is from lumilla/abicus-prime, an external party independent of digabi/abicus. It represents the author's own evaluation and justification for proposing this change upstream.*
