# On-Screen Memory Indicator (M)

*English | [Suomeksi](memory-indicator.fi.md)*

- **Branch:** [`ref/memory-indicator`](https://github.com/lumilla/abicus-prime/tree/ref/memory-indicator)
- **Diff:** [`upstream-master...ref/memory-indicator`](https://github.com/lumilla/abicus-prime/compare/upstream-master...ref/memory-indicator)
- **Patch:** [`ref/memory-indicator.patch`](https://github.com/lumilla/abicus-prime/compare/upstream-master...ref/memory-indicator.patch)

## Summary

Displays a compact `M` badge in the top-right corner of the calculator screen (`src/components/screen/memory-indicator.tsx`) whenever independent memory (`memory.ind`) holds a non-zero value, with a formatted `M = <value>` tooltip and `aria-label`. The badge disappears automatically when memory is cleared via `AC` or overwritten with `0`.

| Before (`digabi/abicus` `master`) | After (`ref/memory-indicator`) |
| :---: | :---: |
| ![Screen after storing 25 in memory and pressing C shows no indicator](assets/memory-indicator-before.png) | ![Screen after storing 25 in memory and pressing C displays M badge in top-right](assets/memory-indicator-after.png) |

*After storing `5 × 5 = 25` with `Min` and clearing the expression with `C`.*

## Justification

Physical scientific calculators display an `M` status flag on the LCD whenever independent memory is populated. In upstream Abicus, storing a value with `Min` provides no persistent visual indicator: after pressing `C`, the screen looks identical whether memory holds `0` or an intermediate value from a previous step.

- **Visibility of system status:** Nielsen's Usability Heuristic #1 (Visibility of System Status) and ISO 9241-110:2020 (Self-descriptiveness) require that hidden state affecting future calculations be visible without forcing the user to probe it manually [1][2].
- **Recognition rather than recall:** Showing the `M` badge (and exposing the stored formatted value in `title` and `aria-label`) avoids requiring users to type `M =` just to check whether memory is populated [1].
- **Visual restraint:** Uses the existing Abicus blue palette (`bg-blue-light`, `text-blue-dark`, `border-blue-border`) in the unused top-right corner of the screen, opposite the `Rad`/`Deg` toggle, so it stays completely clear of the expression and result lines.

## Alternatives Considered

### Option A: Leave unchanged

- **Status:** Rejected.
- **Pros:** No code change.
- **Cons:** Independent memory state is completely invisible on screen.

### Option B: Display the full numeric value of `M` permanently on screen

- **Status:** Rejected.
- **Pros:** Stored value is readable without hovering.
- **Cons:** Long decimals or scientific notation values (for example `1,2345678901e+12`) can collide with the `Rad`/`Deg` toggle on the 384 px screen width and add visual clutter during ordinary calculations.

### Option C: Compact `M` badge with `M = <formatted>` tooltip and `aria-label`

- **Status:** Implemented.
- **Pros:** 29 lines in `src/components/screen/memory-indicator.tsx` and 2 lines in `src/components/screen/index.tsx`. Matches physical calculator conventions, never overlaps `Rad`/`Deg`, and remains hidden when `memory.ind` is zero.
- **Cons:** Seeing the exact stored value without inserting `M` requires hovering the badge (or reading its `aria-label` with assistive technology).

## Trade-offs and Downsides

- **Zero stored intentionally:** Because upstream Abicus represents both unset and zero memory as `Big(0)` (`src/state/memory.ts`), storing `0` explicitly via `Min` hides the indicator just like `AC`.
- **Performance:** No significant impact; `isZero()` check and render are O(1).

## Effects on Capabilities

- **Mathematical capabilities:** None.

## Effects on Security and Exam Integrity

- **Security surface:** Unchanged.
- **Exam integrity:** Unchanged.

## Test Suite

- **Existing tests:** Unaltered, passing.
- **Tests added:** 1 Playwright test (`playwright/memory-indicator.spec.ts`).

## References

1. Nielsen, J. (1994, updated 2024). 10 Usability Heuristics for User Interface Design, Heuristics #1 (Visibility of System Status) and #6 (Recognition Rather Than Recall). Nielsen Norman Group: [https://www.nngroup.com/articles/ten-usability-heuristics/](https://www.nngroup.com/articles/ten-usability-heuristics/).
2. International Organization for Standardization (ISO), ISO 9241-110:2020, Ergonomics of human-system interaction, Part 110: Interaction principles (Self-descriptiveness).

---

*This design document is from lumilla/abicus-prime, an external party independent of digabi/abicus. It represents the author's own evaluation and justification for proposing this change upstream.*
