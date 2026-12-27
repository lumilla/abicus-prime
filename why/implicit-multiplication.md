# Implicit Multiplication Between Juxtaposed Factors

*English | [Suomeksi](implicit-multiplication.fi.md)*

- **Branch:** [`ref/implicit-multiplication`](https://github.com/lumilla/abicus-prime/tree/ref/implicit-multiplication)
- **Diff:** [`upstream-master...ref/implicit-multiplication`](https://github.com/lumilla/abicus-prime/compare/upstream-master...ref/implicit-multiplication)
- **Patch:** [`ref/implicit-multiplication.patch`](https://github.com/lumilla/abicus-prime/compare/upstream-master...ref/implicit-multiplication.patch)

## Summary

Inserts explicit `*` tokens during evaluation and prettification (`src/calculator/internal/implicit-multiplication.ts`, `src/calculator/internal/evaluator.ts`, `src/utils/prettify-expression.ts`) between juxtaposed mathematical factors such as `2π`, `2(3 + 4)`, `(1 + 2)(3 + 4)`, `2sin(30)`, `2M`, and `2√(9)`. Adjacent numeric literals such as `2 3` continue to fail as syntax errors. After evaluation, `prettify()` renders the inserted multiplication sign explicitly (for example `2 × (3 + 4)`), removing any ambiguity about operator precedence.

| Before (`digabi/abicus` `master`) | After (`ref/implicit-multiplication`) |
| :---: | :---: |
| ![Evaluating 2(3+4) fails with an error icon](assets/implicit-multiplication-before.png) | ![Evaluating 2(3+4) prettifies to 2 × (3 + 4) and evaluates to 14](assets/implicit-multiplication-after.png) |

*Evaluating `2(3+4)` by pressing `Enter`.*

## Justification

Standard mathematical writing and upper-secondary textbooks routinely write multiplication by juxtaposition (`2π`, `2(a + b)`, `(x + 1)(x + 2)`, `2 sin(30)`). Upstream Abicus rejects all of these as syntax errors unless the user inserts an explicit `×` or `*` operator between every pair of factors.

- **Standards alignment:** ISO 80000-2:2019 (Clause 10, Table 6, item 2-10.5) explicitly permits omitting the multiplication sign between factors when no misunderstanding is possible [1].
- **Conformity with user expectations:** Students transitioning from textbooks, Abitti's math editor, or handheld scientific calculators expect `2π` and `2(3 + 4)` to evaluate without syntax errors [2][3].
- **Explicit visual confirmation:** Running `insertImplicitMultiplication` inside `prettify()` when formatting string expressions immediately rewrites the evaluated expression with explicit `×` operators (for example `1 / 2π` becomes `1 ÷ 2 × π`), ensuring the user always sees the exact precedence used by the evaluator.

## Alternatives Considered

### Option A: Leave unchanged

- **Status:** Rejected.
- **Pros:** No ambiguity regarding precedence of expressions like `1 / 2π`.
- **Cons:** Rejects standard mathematical expressions like `2π`, `2(3 + 4)`, and `(1 + 2)(3 + 4)` as syntax errors.

### Option B: Give implicit multiplication higher precedence than division (`1 / 2π = 1 / (2 × π)`)

- **Status:** Rejected.
- **Pros:** Matches informal textbook shorthand for `1 / 2π`.
- **Cons:** Introduces a non-obvious precedence divergence between `1 / 2π` and `1 / 2 × π` that differs across calculator models and requires modifying the shunting-yard precedence table.

### Option C: Insert standard-precedence `*` tokens and display explicit `×` in `prettify()`

- **Status:** Implemented.
- **Pros:** Pure 30-line token pass (`src/calculator/internal/implicit-multiplication.ts`), 3 insertions and 1 deletion in `src/calculator/internal/evaluator.ts`, and 2 insertions and 1 deletion in `src/utils/prettify-expression.ts`. Keeps precedence uniform with explicit multiplication while showing the exact rewritten expression (`1 ÷ 2 × π`) immediately on screen, and still rejects adjacent numbers (`2 3`).
- **Cons:** Users who type `1 / 2π` expecting `1 / (2 × π)` get `(1 / 2) × π`, though the screen immediately displays `1 ÷ 2 × π` so the grouping is visible.

## Trade-offs and Downsides

- **Precedence of `1 / 2π`:** Because implicit multiplication uses standard multiplication precedence, `1 / 2π` evaluates left-to-right as `(1 / 2) × π`. Rendering the inserted `×` in `prettify()` (`1 ÷ 2 × π`) makes this interpretation immediately visible after pressing `=`.
- **Existing syntax-error expectation:** Upstream `src/calculator/internal/evaluator.spec.ts` previously listed `10(10 + 10)` and `(10 + 10)10` under `Syntax Errors`; this branch intentionally changes those two expressions to evaluate to `200`, while keeping adjacent literals (`10 10`) as syntax errors.
- **Performance:** No significant impact; token pass is O(n).

## Effects on Capabilities

- **Mathematical capabilities:** None.

## Effects on Security and Exam Integrity

- **Security surface:** Unchanged.
- **Exam integrity:** Unchanged.

## Test Suite

- **Existing tests:** Two syntax-error assertions (`10(10 + 10)` and `(10 + 10)10`) in `src/calculator/internal/evaluator.spec.ts` moved to implicit-multiplication evaluation tests; all other existing tests unaltered and passing.
- **Tests added:** 2 evaluator cases (`src/calculator/internal/evaluator.spec.ts`), 2 unit tests (`src/calculator/internal/implicit-multiplication.spec.ts`), 2 Playwright tests (`playwright/implicit-multiplication.spec.ts`).

## References

1. International Organization for Standardization (ISO), ISO 80000-2:2019, Quantities and units, Part 2: Mathematics, Clause 10 (Operations), Table 6, item 2-10.5 (Multiplication).
2. Nielsen, J. (1994, updated 2024). 10 Usability Heuristics for User Interface Design, Heuristics #4 (Consistency and Standards) and #7 (Flexibility and Efficiency of Use). Nielsen Norman Group: [https://www.nngroup.com/articles/ten-usability-heuristics/](https://www.nngroup.com/articles/ten-usability-heuristics/).
3. International Organization for Standardization (ISO), ISO 9241-110:2020, Ergonomics of human-system interaction, Part 110: Interaction principles (Conformity with user expectations).

---

*This design document is from lumilla/abicus-prime, an external party independent of digabi/abicus. It represents the author's own evaluation and justification for proposing this change upstream.*
