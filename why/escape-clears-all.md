# Match Escape Key to C/AC Clear Behavior

*English | [Suomeksi](escape-clears-all.fi.md)*

- **Branch:** [`ref/escape-clears-all`](https://github.com/lumilla/abicus-prime/tree/ref/escape-clears-all)
- **Diff:** [`upstream-master...ref/escape-clears-all`](https://github.com/lumilla/abicus-prime/compare/upstream-master...ref/escape-clears-all)
- **Patch:** [`ref/escape-clears-all.patch`](https://github.com/lumilla/abicus-prime/compare/upstream-master...ref/escape-clears-all.patch)

## Summary

Makes pressing `Escape` in `src/components/screen/input.tsx` mirror the on-screen `C`/`AC` button: when the input buffer is non-empty, `Escape` calls `clearScreen()` (matching `C`); when the buffer is already empty, pressing `Escape` again calls `clearAll()` (matching `AC`), resetting independent memory (`M`) and `ANS` from the keyboard.

| Before (`digabi/abicus` `master`) | After (`ref/escape-clears-all`) |
| :---: | :---: |
| ![Evaluating M + ANS after two Escape presses still yields 50](assets/escape-clear-all-before.png) | ![Evaluating M + ANS after two Escape presses yields 0](assets/escape-clear-all-after.png) |

*After storing `5 × 5 = 25` via `Min`, pressing `Escape` twice, and evaluating `M + ANS`.*

## Justification

Upstream Abicus binds the on-screen clear button to `C` (`clearScreen`) when the input has text and switches the same button to `AC` (`clearAll`) when the input is empty (`src/components/keypad/index.tsx`). However, the `Escape` key handler in `src/components/screen/input.tsx` only calls `clearScreen()`, leaving keyboard-centric users with no keyboard shortcut to clear `M` and `ANS` between exam tasks.

- **Consistency between keyboard and pointer:** Mirroring the existing `C`/`AC` state machine gives `Escape` identical two-stage semantics to clicking the clear button twice [1][2].
- **Controllability and error prevention:** Preserves the first `Escape` as a safe buffer-only clear (so users do not accidentally wipe stored memory), while allowing a deliberate second `Escape` on an empty screen to reset all calculator state before starting a new problem [1][2].

## Alternatives Considered

### Option A: Leave unchanged

- **Status:** Rejected.
- **Pros:** No code change.
- **Cons:** `AC` (`clearAll`) cannot be triggered from the keyboard; `Escape` on an already empty screen is a no-op.

### Option B: Clear everything (`clearAll`) on the first `Escape` press

- **Status:** Rejected.
- **Pros:** Single keypress resets all state.
- **Cons:** Breaks user expectations and risks silently destroying stored `M` and `ANS` values when the user only intended to clear a mistyped expression.

### Option C: Match `C`/`AC` two-stage logic (`buffer.isEmpty ? clearAll() : clearScreen()`)

- **Status:** Implemented.
- **Pros:** 6 insertions and 2 deletions in `src/components/screen/input.tsx`, reusing the exact `buffer.isEmpty` condition already used by the `C`/`AC` button in `src/components/keypad/index.tsx`.
- **Cons:** Rapid double-tapping `Escape` on a non-empty buffer now also clears `M` and `ANS`, identical to double-clicking the `C`/`AC` button.

## Trade-offs and Downsides

- **Accidental double-Escape:** Users accustomed to tapping `Escape` repeatedly to clear the screen could inadvertently trigger `AC` and wipe `M` or `ANS`. This matches the existing double-click behavior of the on-screen `C`/`AC` button.
- **Performance:** No significant impact; branch check is O(1).

## Effects on Capabilities

- **Mathematical capabilities:** None.

## Effects on Security and Exam Integrity

- **Security surface:** Unchanged.
- **Exam integrity:** Unchanged.

## Test Suite

- **Existing tests:** Unaltered, passing.
- **Tests added:** 1 Playwright test (`playwright/escape-clear-all.spec.ts`).

## References

1. Nielsen, J. (1994, updated 2024). 10 Usability Heuristics for User Interface Design, Heuristics #3 (User Control and Freedom) and #4 (Consistency and Standards). Nielsen Norman Group: [https://www.nngroup.com/articles/ten-usability-heuristics/](https://www.nngroup.com/articles/ten-usability-heuristics/).
2. International Organization for Standardization (ISO), ISO 9241-110:2020, Ergonomics of human-system interaction, Part 110: Interaction principles (Conformity with user expectations, Controllability).

---

*This design document is from lumilla/abicus-prime, an external party independent of digabi/abicus. It represents the author's own evaluation and justification for proposing this change upstream.*
