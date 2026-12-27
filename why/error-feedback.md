# Typed Error Feedback and Offending-Character Highlighting

*English | [Suomeksi](error-feedback.fi.md)*

- **Branch:** [`ref/error-feedback`](https://github.com/lumilla/abicus-prime/tree/ref/error-feedback)
- **Diff:** [`upstream-master...ref/error-feedback`](https://github.com/lumilla/abicus-prime/compare/upstream-master...ref/error-feedback)
- **Patch:** [`ref/error-feedback.patch`](https://github.com/lumilla/abicus-prime/compare/upstream-master...ref/error-feedback.patch)

## Summary

Fixes `calculate()` in `src/calculator/index.ts` (which currently discards the evaluation error by returning `err(tokens)` instead of the typed error), highlights the exact offending character in `<input>` on `UNKNOWN_TOKEN`, shifts `<input>` up symmetrically with `<Result />` on errors, and renders a full-width `role="alert"` bottom bar showing the error icon alongside a concise bilingual Finnish/Swedish error message (matching `ErrorBoundary`).

| Before (`digabi/abicus` `master`) | After (`ref/error-feedback`) |
| :---: | :---: |
| ![Input 1 + 2ö3 shows only generic ! icon with no character highlighted](assets/error-feedback-before.png) | ![Input 1 + 2ö3 highlights ö and shows Tuntematon merkki / Okänt tecken in bottom bar](assets/error-feedback-after.png) |

## Justification

Upstream `tokeniser.ts` already computes the exact index `idx` of unrecognised characters (`LexicalError`), and `evaluator.ts` already returns nine distinct `EvalErrorId` error types (`NO_RHS_BRACKET`, `INFINITY`, `NOT_A_NUMBER`, etc.). However, `calculate()` in `src/calculator/index.ts` currently returns `err(tokens)` for both lexical and evaluation failures, throwing away all error detail and leaving the UI with only a silent generic `!` image (with no `role="alert"` or `alt` text).

- **Error diagnosis and recovery:** Nielsen's Usability Heuristic #9 (Help Users Recognize, Diagnose, and Recover from Errors) and ISO 9241-110:2020 (Self-descriptiveness, Use error robustness) emphasize clearly stating what went wrong and where [1][2]. Highlighting the exact offending character on `UNKNOWN_TOKEN` lets the user fix a typo with a single keystroke.
- **Accessibility:** WCAG 2.1 Success Criterion 3.3.1 (Error Identification) and 4.1.3 (Status Messages) recommend identifying input errors programmatically (`role="alert"`) and in text rather than relying solely on a visual icon [3].
- **Consistent with existing Abicus conventions:** Bilingual Finnish/Swedish text matches Abicus's existing `ErrorBoundary` without introducing an i18n library, and shifting `<input>` up into the same slot used by `<Result />` gives the error bar full width so long inputs never collide with the message.

## Alternatives Considered

### Option A: Leave unchanged

- **Status:** Rejected.
- **Pros:** No code change.
- **Cons:** Leaves the `err(tokens)` bug in `calculate()`, gives screen-reader users no programmatic alert when an expression fails, and forces users to scan long expressions manually to find typos or missing brackets.

### Option B: Show only a short symbolic hint (`?`, `)?`, `∞`) beside the icon

- **Status:** Rejected.
- **Pros:** Minimal horizontal footprint without shifting `<input>`.
- **Cons:** Ambiguous symbols like `?` or `(…)` are harder to interpret under exam pressure than plain text, and the bottom bar already has ample width once `<input>` shifts up just as it does for `<Result />`.

### Option C: Fix `calculate()`, highlight `UNKNOWN_TOKEN` at `idx`, and show verbose bilingual text in a dedicated bottom error bar

- **Status:** Implemented.
- **Pros:** Fixes the upstream `calculate()` error-return bug cleanly (`src/calculator/index.ts`, +14/-10 lines). Slides `<input>` up by `-1.5rem` (matching `<Result />`) and renders the `!` icon plus concise Finnish/Swedish text in a `bg-grey-050` `role="alert"` bar, verified via Playwright not to truncate even on the longest message (`Sulkeva sulku puuttuu / Avslutande parentes saknas`). Selecting `[idx, idx + 1]` on `UNKNOWN_TOKEN` enables immediate one-keystroke correction.
- **Cons:** Adds bilingual Finnish/Swedish strings to `src/components/screen/error-icon.tsx` (matching `ErrorBoundary`, though not dynamically localized to other languages).

## Trade-offs and Downsides

- **Selection movement on `UNKNOWN_TOKEN`:** Moving selection to `[idx, idx + 1]` changes the caret position when evaluation fails on an unrecognised character. This is intentional so the user can immediately replace or delete the invalid character.
- **Performance:** No significant impact; error mapping is O(1).

## Effects on Capabilities

- **Mathematical capabilities:** None.

## Effects on Security and Exam Integrity

- **Security surface:** Unchanged.
- **Exam integrity:** Unchanged.

## Test Suite

- **Existing tests:** Unaltered, passing.
- **Tests added:** 2 unit tests (`src/calculator/index.spec.ts`), 3 Playwright tests (`playwright/error-feedback.spec.ts`).

## References

1. Nielsen, J. (1994, updated 2024). 10 Usability Heuristics for User Interface Design, Heuristic #9 (Help Users Recognize, Diagnose, and Recover from Errors). Nielsen Norman Group: [https://www.nngroup.com/articles/ten-usability-heuristics/](https://www.nngroup.com/articles/ten-usability-heuristics/).
2. International Organization for Standardization (ISO), ISO 9241-110:2020, Ergonomics of human-system interaction, Part 110: Interaction principles (Self-descriptiveness, Use error robustness).
3. World Wide Web Consortium (W3C), Web Content Accessibility Guidelines (WCAG) 2.1, Success Criteria 3.3.1 (Error Identification) and 4.1.3 (Status Messages): [https://www.w3.org/TR/WCAG21/](https://www.w3.org/TR/WCAG21/).

---

*This design document is from lumilla/abicus-prime, an external party independent of digabi/abicus. It represents the author's own evaluation and justification for proposing this change upstream.*
