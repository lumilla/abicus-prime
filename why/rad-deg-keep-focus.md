# Preserve Input Focus When Clicking Rad/Deg

*English | [Suomeksi](rad-deg-keep-focus.fi.md)*

- **Branch:** [`ref/rad-deg-keep-focus`](https://github.com/lumilla/abicus-prime/tree/ref/rad-deg-keep-focus)
- **Diff:** [`upstream-master...ref/rad-deg-keep-focus`](https://github.com/lumilla/abicus-prime/compare/upstream-master...ref/rad-deg-keep-focus)
- **Patch:** [`ref/rad-deg-keep-focus.patch`](https://github.com/lumilla/abicus-prime/compare/upstream-master...ref/rad-deg-keep-focus.patch)

## Summary

Keeps keyboard focus on the calculation `<input>` after clicking the `Rad` or `Deg` angle-unit buttons (`src/components/screen/rad-deg-toggle.tsx`), matching the focus-preserving behavior of all on-screen keypad buttons while keeping `Rad`/`Deg` reachable via `Tab` keyboard navigation.

| Before (`digabi/abicus` `master`) | After (`ref/rad-deg-keep-focus`) |
| :---: | :---: |
| ![After clicking Rad and typing 2+3, input lost focus and stayed blank](assets/rad-deg-focus-before.png) | ![After clicking Rad and typing 2+3, input kept focus and received 2+3](assets/rad-deg-focus-after.png) |

*Clicking `Rad` and immediately typing `2+3` on the keyboard.*

## Justification

In upstream Abicus, every keypad button keeps or restores focus on the expression `<input>`, so clicking a button and continuing to type works smoothly. The `Rad` and `Deg` buttons in `src/components/screen/rad-deg-toggle.tsx` do not do this: clicking `Rad` steals focus onto the clicked button and immediately disables it, leaving keyboard focus outside the input box so subsequent keystrokes are silently dropped until the user clicks the screen again.

- **Conformity with user expectations:** All other calculator buttons preserve keyboard entry flow; switching angle units should behave consistently rather than breaking typing mid-workflow [1][2].
- **Efficiency of use:** Eliminates an unnecessary extra click back into the screen every time a student toggles between degrees and radians before typing a trigonometric expression [1].
- **Keyboard accessibility preserved:** Because `Rad` and `Deg` remain standard `<button>` elements without `tabIndex={-1}`, existing `Tab` navigation to switch angle units (verified by upstream `playwright/keyboard.spec.ts`) continues to work unchanged.

## Alternatives Considered

### Option A: Leave unchanged

- **Status:** Rejected.
- **Pros:** No code change.
- **Cons:** Clicking `Rad` or `Deg` drops input focus and discards subsequent keyboard input until the user clicks the screen again.

### Option B: Set `tabIndex={-1}` on `Rad`/`Deg` buttons

- **Status:** Rejected.
- **Pros:** Prevents mouse clicks from moving focus to the buttons.
- **Cons:** Removes `Rad`/`Deg` from the `Tab` focus order, breaking keyboard-only angle-unit switching and failing the upstream Playwright test `"Can change to radians by pressing tab"`.

### Option C: Prevent default on `onMouseDown` and focus `buffer.ref` on `onClick`

- **Status:** Implemented.
- **Pros:** Keeps `Rad` and `Deg` fully tabbable for keyboard users while ensuring both mouse clicks and keyboard activations return focus directly to `buffer.ref.current` (`src/components/screen/rad-deg-toggle.tsx`, 21 insertions, 3 deletions).
- **Cons:** Keyboard users who switch angle units via `Tab` and `Enter`/`Space` are returned to the input field immediately after toggling rather than remaining on the disabled button.

## Trade-offs and Downsides

- **Focus return on keyboard toggle:** Returning focus to the `<input>` after activating `Rad` or `Deg` via keyboard moves focus off the newly disabled button back to the expression field. Because the activated button becomes `disabled` immediately upon selection, returning focus to the input avoids stranded focus on a disabled control.
- **Performance:** No significant impact; focus call is O(1).

## Effects on Capabilities

- **Mathematical capabilities:** None.

## Effects on Security and Exam Integrity

- **Security surface:** Unchanged.
- **Exam integrity:** Unchanged.

## Test Suite

- **Existing tests:** Unaltered, passing.
- **Tests added:** 1 Playwright test (`playwright/rad-deg-focus.spec.ts`).

## References

1. Nielsen, J. (1994, updated 2024). 10 Usability Heuristics for User Interface Design, Heuristics #4 (Consistency and Standards) and #7 (Flexibility and Efficiency of Use). Nielsen Norman Group: [https://www.nngroup.com/articles/ten-usability-heuristics/](https://www.nngroup.com/articles/ten-usability-heuristics/).
2. International Organization for Standardization (ISO), ISO 9241-110:2020, Ergonomics of human-system interaction, Part 110: Interaction principles (Conformity with user expectations, Suitability for the user's tasks).

---

*This design document is from lumilla/abicus-prime, an external party independent of digabi/abicus. It represents the author's own evaluation and justification for proposing this change upstream.*
