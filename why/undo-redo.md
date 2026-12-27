# Undo and Redo for the Input Buffer

*English | [Suomeksi](undo-redo.fi.md)*

- **Branch:** [`ref/undo-redo`](https://github.com/lumilla/abicus-prime/tree/ref/undo-redo)
- **Diff:** [`upstream-master...ref/undo-redo`](https://github.com/lumilla/abicus-prime/compare/upstream-master...ref/undo-redo)
- **Patch:** [`ref/undo-redo.patch`](https://github.com/lumilla/abicus-prime/compare/upstream-master...ref/undo-redo.patch)

## Summary

Adds an explicit bounded undo/redo stack (`MAX_HISTORY = 100`) in `src/state/undo-history.ts` and `src/state/internal-buffer.ts`, wired to `Ctrl+Z`/`Cmd+Z` (undo) and `Ctrl+Y`/`Ctrl+Shift+Z`/`Cmd+Shift+Z` (redo) in `src/components/screen/input.tsx`. Because upstream Abicus updates the `<input>` programmatically via React controlled state on keypad clicks, `C`/`AC`, and evaluation, the browser's native text-input undo stack is constantly wiped; a dedicated buffer history makes undo reliable across all edit sources.

| Before (`digabi/abicus` `master`) | After (`ref/undo-redo`) |
| :---: | :---: |
| ![Pressing Ctrl+Z after clearing 123 + 456 with C leaves the screen empty](assets/undo-redo-before.png) | ![Pressing Ctrl+Z after clearing 123 + 456 with C restores 123 + 456](assets/undo-redo-after.png) |

*Typing `123 + 456`, clicking `C` to clear, and pressing `Ctrl+Z`.*

## Justification

In a controlled React `<input>`, programmatic state updates (`setRawInput`) bypass or clear the browser's built-in undo stack. If a student accidentally clicks `C`, hits `Escape`, or taps the wrong keypad button after entering a long multi-term formula, pressing `Ctrl+Z` does nothing and the entire expression must be retyped from scratch.

- **User control and freedom:** Nielsen's Usability Heuristic #3 (User Control and Freedom) and ISO 9241-110:2020 (Controllability, Use error robustness) identify reliable undo and redo as an essential recovery mechanism against accidental clears and edits [1][2].
- **Unified edit history:** Recording transitions centrally inside `useInternalBuffer` covers keyboard typing, on-screen keypad clicks, `⌫`, `C`/`AC`, and prettified evaluations through one small pure reducer (`src/state/undo-history.ts`, 40 lines).

## Alternatives Considered

### Option A: Leave unchanged

- **Status:** Rejected.
- **Pros:** No code change.
- **Cons:** `Ctrl+Z` fails whenever an edit or clear happened through a keypad button or controlled state update.

### Option B: Use `document.execCommand("insertText")` to keep browser native undo alive

- **Status:** Rejected.
- **Pros:** Leverages native browser undo grouping.
- **Cons:** `document.execCommand` is deprecated, behaves inconsistently across browsers and programmatic clears (`C`), and does not guarantee consistent history across React controlled renders.

### Option C: Bounded buffer history stack in `useInternalBuffer` with `Ctrl+Z`/`Ctrl+Y`/`Ctrl+Shift+Z`

- **Status:** Implemented.
- **Pros:** Deterministic, pure 40-line stack (`src/state/undo-history.ts`, capped at 100 entries) integrated in `src/state/internal-buffer.ts` (36 insertions, 1 deletion) and `src/components/screen/input.tsx` (14 insertions). Works identically across keyboard edits, keypad buttons, and `C`/`AC` in all browsers.
- **Cons:** Undo restores the buffer string and places the caret at the end of the restored string rather than restoring historical caret positions, and character-by-character typing creates one history entry per keystroke.

## Trade-offs and Downsides

- **Granularity and caret placement:** Each change to `rawInput` records one snapshot, and undo places the caret at the end of the restored expression. History is bounded to `100` entries in memory and does not persist across page reloads.
- **Scope:** Undo restores only the input expression text, not independent memory (`M`) or `ANS`.
- **Performance:** No significant impact; history stack operations are O(n) in the bounded stack length (at most 100 entries).

## Effects on Capabilities

- **Mathematical capabilities:** None.

## Effects on Security and Exam Integrity

- **Security surface:** Unchanged.
- **Exam integrity:** Unchanged.

## Test Suite

- **Existing tests:** Unaltered, passing.
- **Tests added:** 3 unit tests (`src/state/undo-history.spec.ts`), 2 Playwright tests (`playwright/undo-redo.spec.ts`).

## References

1. Nielsen, J. (1994, updated 2024). 10 Usability Heuristics for User Interface Design, Heuristic #3 (User Control and Freedom). Nielsen Norman Group: [https://www.nngroup.com/articles/ten-usability-heuristics/](https://www.nngroup.com/articles/ten-usability-heuristics/).
2. International Organization for Standardization (ISO), ISO 9241-110:2020, Ergonomics of human-system interaction, Part 110: Interaction principles (Controllability, Use error robustness).

---

*This design document is from lumilla/abicus-prime, an external party independent of digabi/abicus. It represents the author's own evaluation and justification for proposing this change upstream.*
