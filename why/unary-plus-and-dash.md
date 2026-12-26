# Unary Plus and En-Dash Subtraction Input

*English | [Suomeksi](unary-plus-and-dash.fi.md)*

- **Branch:** [`ref/unary-plus-and-dash`](https://github.com/lumilla/abicus-prime/tree/ref/unary-plus-and-dash)
- **Diff:** [`upstream-master...ref/unary-plus-and-dash`](https://github.com/lumilla/abicus-prime/compare/upstream-master...ref/unary-plus-and-dash)
- **Patch:** [`ref/unary-plus-and-dash.patch`](https://github.com/lumilla/abicus-prime/compare/upstream-master...ref/unary-plus-and-dash.patch)

## Summary

Accepts unary `+` in prefix positions (`+5`, `(+5)`, `2 ^ +3`) while still rejecting consecutive binary `+` typos (`10 + + 10`), accepts the en-dash (`–`, `U+2013`) as a subtraction operator alias alongside `-` and `−` (`U+2212`), and formats unary `+` without a stray inner space in `prettify()`.

| Before (`digabi/abicus` `master`) | After (`ref/unary-plus-and-dash`) |
| :---: | :---: |
| ![Input +5 + (10 - 3) with en-dash fails with syntax error](assets/unary-plus-before.png) | ![Input +5 + (10 - 3) evaluates to 12](assets/unary-plus-after.png) |

## Justification

Abicus currently supports unary minus (`-5`, `(-5)`) and Unicode minus (`−`, `U+2212`), but rejects leading or parenthesised unary plus (`+5`, `(+5)`) as well as expressions containing an en-dash (`–`, `U+2013`) pasted from documents or notes where word processors auto-convert hyphens to en-dashes.

- **Finnish orthography (en-dash as minus):** The Institute for the Languages of Finland (Kotus, Kielitoimiston ohjepankki) explicitly notes that the en-dash (`–`, `U+2013`) is an accepted substitute for the mathematical minus sign (`−`, `U+2212`) when `U+2212` is not readily available [1].
- **Input robustness:** ISO 9241-110:2020 defines Conformity with user expectations and Use error robustness as core interaction principles [2]. Standard mathematical notation and scientific calculators treat `+5` and `(+5)` as valid signed numbers.
- **Preserved typo protection:** Guarding the unary `+` prefix rule so it still rejects an immediately preceding `+` token preserves Abicus's existing protection against accidentally pressing `+` twice (`10 + + 10` remains a syntax error).

## Alternatives Considered

### Option A: Leave unchanged

- **Status:** Rejected.
- **Pros:** No code change.
- **Cons:** Valid signed numbers (`+5`, `(+5)`) and expressions pasted with en-dash (`10 – 3`) fail with syntax errors.

### Option B: Allow unrestricted unary `+` anywhere in `nud()`

- **Status:** Rejected.
- **Pros:** 1 line shorter in `evaluator.ts`.
- **Cons:** Silently accepts accidental double-plus typos (`10 + + 10`), breaking the existing `Syntax Errors` test in `src/calculator/internal/evaluator.spec.ts`.

### Option C: Guarded unary `+` plus en-dash (`U+2013`) alias

- **Status:** Implemented.
- **Pros:** Accepts `+5`, `(+5)`, `2 ^ +3`, and `10 – 3` with minimal changes (`tokeniser.ts` +3/-3, `evaluator.ts` +5/-0, `prettify-expression.ts` +2/-2) while keeping `10 + + 10` rejected as a syntax error.
- **Cons:** Changes the existing unit test expectation for `[t.add, litr(10)]` in `src/calculator/internal/evaluator.spec.ts` from syntax error to `10`.

## Trade-offs and Downsides

- **Test expectation change:** `[t.add, litr(10)]` (`+10`) was previously listed under `Syntax Errors` in `evaluator.spec.ts` and is now a valid expression evaluating to `10`; `[litr(10), t.add, t.add, litr(10)]` (`10 + + 10`) remains a syntax error.
- **Performance:** No significant impact; token matching and evaluation remain O(n).

## Effects on Capabilities

- **Mathematical capabilities:** None.

## Effects on Security and Exam Integrity

- **Security surface:** Unchanged.
- **Exam integrity:** Unchanged.

## Test Suite

- **Existing tests:** Passing; 1 unit test in `src/calculator/internal/evaluator.spec.ts` (`[t.add, litr(10)]`) moved from `Syntax Errors` to `Unary plus`.
- **Tests added:** 6 unit tests (`tokeniser.spec.ts`, `evaluator.spec.ts`, `prettify-expression.spec.ts`), 3 Playwright tests (`playwright/unary-plus-and-dash.spec.ts`).

## References

1. Kotimaisten kielten keskus (Kotus), Kielitoimiston ohjepankki: [Ajatusviiva](https://kielitoimistonohjepankki.fi/ohje/ajatusviiva/).
2. International Organization for Standardization (ISO), ISO 9241-110:2020, Ergonomics of human-system interaction, Part 110: Interaction principles (Conformity with user expectations, Use error robustness).

---

*This design document is from lumilla/abicus-prime, an external party independent of digabi/abicus. It represents the author's own evaluation and justification for proposing this change upstream.*
