# Typed Error Feedback and Offending-Character Highlighting

*English | [Suomeksi](error-feedback.fi.md)*

- **Branch:** [`ref/error-feedback`](https://github.com/lumilla/abicus-prime/tree/ref/error-feedback)
- **Diff:** [`upstream-master...ref/error-feedback`](https://github.com/lumilla/abicus-prime/compare/upstream-master...ref/error-feedback)
- **Patch:** [`ref/error-feedback.patch`](https://github.com/lumilla/abicus-prime/compare/upstream-master...ref/error-feedback.patch)

## Summary

Fixes `calculate()` in `src/calculator/index.ts` (which currently discards the evaluation error by returning `err(tokens)` instead of the typed error), highlights the exact offending character in `<input>` on `UNKNOWN_TOKEN`, displays a compact language-neutral symbolic hint beside the error icon (`?`, `)?`, `(?`, `∞`, `NaN`, `(…)`), and exposes bilingual Finnish/Swedish accessible error descriptions via `role="alert"` and `aria-label`/`title`.

| Before (`digabi/abicus` `master`) | After (`ref/error-feedback`) |
| :---: | :---: |
| ![Input 1 + 2ö3 shows only generic ! icon with no character highlighted](assets/error-feedback-before.png) | ![Input 1 + 2ö3 highlights ö and shows ! ? alert badge](assets/error-feedback-after.png) |

## Justification

Upstream `tokeniser.ts` already computes the exact index `idx` of unrecognised characters (`LexicalError`), and `evaluator.ts` already returns nine distinct `EvalErrorId` error types (`NO_RHS_BRACKET`, `INFINITY`, `NOT_A_NUMBER`, etc.). However, `calculate()` in `src/calculator/index.ts` currently returns `err(tokens)` for both lexical and evaluation failures, throwing away all error detail and leaving the UI with only a silent generic `!` image (with no `role="alert"` or `alt` text).

- **Error diagnosis and recovery:** Nielsen's Usability Heuristic #9 (Help Users Recognize, Diagnose, and Recover from Errors) and ISO 9241-110:2020 (Self-descriptiveness, Use error robustness) emphasize telling users what went wrong and where [1][2]. Highlighting the exact offending character on `UNKNOWN_TOKEN` lets the user fix a typo with a single keystroke.
- **Accessibility:** WCAG 2.1 Success Criterion 3.3.1 (Error Identification) and 4.1.3 (Status Messages) recommend identifying input errors programmatically (`role="alert"`, `aria-label`) rather than relying solely on a visual icon [3].
- **Language-neutral primary UI:** Keeps Abicus's symbol-only calculator face intact without adding an i18n framework, while providing bilingual Finnish/Swedish `aria-label` and `title` text matching Abicus's existing `ErrorBoundary`.

## Alternatives Considered

### Option A: Leave unchanged

- **Status:** Rejected.
- **Pros:** No code change.
- **Cons:** Leaves the `err(tokens)` bug in `calculate()`, gives screen-reader users no programmatic alert when an expression fails, and forces users to scan long expressions manually to find typos or missing brackets.

### Option B: Display full prose error sentences inside the calculator screen

- **Status:** Rejected.
- **Pros:** Maximally explicit text.
- **Cons:** Abicus has no locale selector or i18n framework (it is used in both Finnish and Swedish examinations), and multi-word messages crowd the narrow `w-96` display.

### Option C: Fix `calculate()` return type, select `UNKNOWN_TOKEN` at `idx`, and add symbolic badge plus bilingual accessible alert

- **Status:** Implemented.
- **Pros:** Fixes the upstream `calculate()` error-return bug cleanly (`src/calculator/index.ts`, +14/-10 lines). Keeps the screen compact using universal math symbols (`?`, `)?`, `(?`, `∞`, `NaN`, `(…)`) while giving assistive technology and hover users Finnish/Swedish descriptions via `role="alert"`, `aria-label`, and `title`. Selecting the exact invalid character on `UNKNOWN_TOKEN` enables immediate one-keystroke correction.
- **Cons:** Symbolic badges (`)?`, `(?`, `(…)`) are brief by design and rely on hover `title` or screen-reader `aria-label` for verbose descriptions.

## Trade-offs and Downsides

- **Selection movement on `UNKNOWN_TOKEN`:** Moving selection to `[idx, idx + 1]` changes the cursor position when evaluation fails on an unrecognised character. This is intentional so the user can immediately replace or delete the invalid character.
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
