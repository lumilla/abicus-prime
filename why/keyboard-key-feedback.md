# Visual Keypad Feedback for Physical Keyboard Input

*English | [Suomeksi](keyboard-key-feedback.fi.md)*

- **Branch:** [`ref/keyboard-key-feedback`](https://github.com/lumilla/abicus-prime/tree/ref/keyboard-key-feedback)
- **Diff:** [`upstream-master...ref/keyboard-key-feedback`](https://github.com/lumilla/abicus-prime/compare/upstream-master...ref/keyboard-key-feedback)
- **Patch:** [`ref/keyboard-key-feedback.patch`](https://github.com/lumilla/abicus-prime/compare/upstream-master...ref/keyboard-key-feedback.patch)

## Summary

Highlights the matching on-screen keypad button (`data-pressed="true"`, reusing the existing `:active` scale and color rules) while the corresponding physical keyboard key is held down (`0`-`9`, `,`/`.`, `+`, `-`, `*`, `/`, `^`, `(`, `)`, `e`, `Backspace`, `Escape`, `Enter`/`=`).

| Before (`digabi/abicus` `master`) | After (`ref/keyboard-key-feedback`) |
| :---: | :---: |
| ![Keypad while physical * key is held: no visual highlight](assets/keyboard-feedback-before.png) | ![Keypad while physical * key is held: × button highlighted and depressed](assets/keyboard-feedback-after.png) |

*Shown above: holding the physical `*` key on the keyboard.*

## Justification

Clicking an on-screen keypad key in Abicus provides immediate pressed-state visual feedback (`active:scale-97` and darkened background), whereas typing on a physical keyboard gives no feedback on the keypad, even for remapped shortcuts (`*` -> `×`, `/` -> `÷`, `Enter` -> `=`, `Escape` -> `C`/`AC`).

- **Visibility of system status:** Nielsen's Usability Heuristic #1 (Visibility of System Status) and ISO 9241-110:2020 (Self-descriptiveness) highlight timely, clear visual feedback confirming how user input is registered [1][2].
- **Keyboard shortcut discoverability:** Highlighting the corresponding on-screen key makes Abicus's keyboard bindings (such as `Escape` for clear and `.` for `,`) immediately visible without adding labels or tooltips.

## Alternatives Considered

### Option A: Leave unchanged

- **Status:** Rejected.
- **Pros:** No code change.
- **Cons:** Physical keyboard users receive no keypad feedback and no visual confirmation of mapped shortcuts.

### Option B: Flash keys with a fixed `setTimeout` duration on `keydown`

- **Status:** Rejected.
- **Pros:** Slightly simpler listener setup (no `keyup`/`blur` handler).
- **Cons:** Fixed-duration timers feel laggy when typing fast or cut off early when holding a key, and require timer cleanup bookkeeping.

### Option C: Track held keys via `keydown`, `keyup`, and `blur` with `data-pressed="true"`

- **Status:** Implemented.
- **Pros:** `usePressedKeys()` (`src/components/keypad/use-pressed-keys.ts`, 70 lines) mirrors physical key press and release accurately, clears cleanly on window `blur` so keys never stick, ignores modifier combinations (`Ctrl`/`Meta`/`Alt`) so clipboard shortcuts do not flash keys, and reuses the existing `.key:active` CSS styling in `src/main.css`.
- **Cons:** Adds a lightweight window-level keyboard listener in `Keypad`.

## Trade-offs and Downsides

- **Visual motion:** Reuses the existing `transition-all duration-75 scale-97` already used for mouse clicks; users who prefer zero motion on the keypad experience subtle scale/color transitions when typing.
- **Performance:** No significant impact; state updates only when a mapped key transitions between up and down (O(1) Set lookup).

## Effects on Capabilities

- **Mathematical capabilities:** None.

## Effects on Security and Exam Integrity

- **Security surface:** Unchanged.
- **Adjacent-screen visibility:** Brief keypad highlight mirrors characters already shown in the input display; assessed as negligible.

## Test Suite

- **Existing tests:** Unaltered, passing.
- **Tests added:** 2 unit tests (`src/components/keypad/use-pressed-keys.spec.ts`), 3 Playwright tests (`playwright/keyboard-feedback.spec.ts`).

## References

1. Nielsen, J. (1994, updated 2024). 10 Usability Heuristics for User Interface Design, Heuristic #1 (Visibility of System Status). Nielsen Norman Group: [https://www.nngroup.com/articles/ten-usability-heuristics/](https://www.nngroup.com/articles/ten-usability-heuristics/).
2. International Organization for Standardization (ISO), ISO 9241-110:2020, Ergonomics of human-system interaction, Part 110: Interaction principles (Self-descriptiveness).

---

*This design document is from lumilla/abicus-prime, an external party independent of digabi/abicus. It represents the author's own evaluation and justification for proposing this change upstream.*
