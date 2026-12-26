# Matching Parenthesis Highlighting Adjacent to Caret

*English | [Suomeksi](matching-bracket-highlight.fi.md)*

- **Branch:** [`ref/matching-bracket-highlight`](https://github.com/lumilla/abicus-prime/tree/ref/matching-bracket-highlight)
- **Diff:** [`upstream-master...ref/matching-bracket-highlight`](https://github.com/lumilla/abicus-prime/compare/upstream-master...ref/matching-bracket-highlight)
- **Patch:** [`ref/matching-bracket-highlight.patch`](https://github.com/lumilla/abicus-prime/compare/upstream-master...ref/matching-bracket-highlight.patch)

## Summary

Highlights the matching `(` and `)` pair behind the `<input>` text whenever the text caret is directly adjacent to a parenthesis (checking `caretPos - 1` first, then `caretPos`), using an `aria-hidden` backdrop mirror synced to `<input>` scroll and transform state. Structured so it merges cleanly without conflicts alongside `feat/balanced-parentheses` and `ref/smart-bracket-backspace`.

| Before (`digabi/abicus` `master`) | After (`ref/matching-bracket-highlight`) |
| :---: | :---: |
| ![Input ((1 + 2) + 3) with caret after inner ( shows no pair highlight](assets/bracket-highlight-before.png) | ![Input ((1 + 2) + 3) with caret after inner ( highlights matching inner ( and )](assets/bracket-highlight-after.png) |

*Caret placed immediately after the inner `(` in `((1 + 2) + 3)`.*

## Justification

Nested expressions such as `((1 + 2) + 3)` or `sin((π / 4) + cos(0))` are common in upper-secondary mathematics. Without visual pair matching, students must count parentheses manually to verify which opening and closing brackets pair together.

- **Recognition rather than recall:** Nielsen's Usability Heuristic #6 (Recognition Rather Than Recall) and ISO 9241-110:2020 (Self-descriptiveness) recommend making structural relationships visually apparent instead of requiring users to hold nesting depth in working memory [1][2].
- **Error prevention:** Immediately reveals whether a parenthesis has a valid counterpart (unmatched brackets produce no highlight), helping users catch unbalanced expressions before pressing `=` [1].
- **Clean composability:** Isolating the pure matcher in `src/utils/match-brackets.ts` and the overlay in `src/components/screen/bracket-highlight.tsx` avoids modifying `src/state/internal-buffer.ts` or the `onKeyDown` arms in `src/components/screen/input.tsx`, verified conflict-free against `feat/balanced-parentheses`, `ref/smart-bracket-backspace`, `feat/digit-grouping`, and `ref/standard-operators`.

## Alternatives Considered

### Option A: Leave unchanged

- **Status:** Rejected.
- **Pros:** No code change.
- **Cons:** Nested parentheses must be counted manually during editing.

### Option B: Replace `<input type="text">` with a `contenteditable` element

- **Status:** Rejected.
- **Pros:** Native inline `<span>` styling inside editable text.
- **Cons:** Reinvents selection, clipboard, IME, Safari scroll behavior, and accessibility semantics, creating a large regression surface compared with `<input type="text">`.

### Option C: `aria-hidden` backdrop mirror behind transparent `<input>`

- **Status:** Implemented.
- **Pros:** Keeps the native `<input type="text">` completely intact (which already uses `bg-transparent`). `findMatchingBrackets(text, caretPos)` (`src/utils/match-brackets.ts`, 37 lines) finds the matching pair in O(n), and `BracketHighlight` (`src/components/screen/bracket-highlight.tsx`, 51 lines) highlights both indices with zero layout shift (transparent text + background/box-shadow pills) while syncing `scrollLeft` and listening to `selectionchange`. Merges with zero conflicts against `feat/balanced-parentheses` and `ref/smart-bracket-backspace`.
- **Cons:** Relies on keeping mirror typography, padding, and `transform` classes aligned with `<input>` in `src/components/screen/input.tsx`.

## Trade-offs and Downsides

- **Mirror coupling:** Changes to `<input>` font size, horizontal padding, or vertical offset in `src/components/screen/input.tsx` must be mirrored in `src/components/screen/bracket-highlight.tsx`.
- **Performance:** No significant impact; matching scan is O(n) and runs only on focused caret changes.

## Effects on Capabilities

- **Mathematical capabilities:** None.

## Effects on Security and Exam Integrity

- **Security surface:** Unchanged.
- **Exam integrity:** Unchanged.

## Test Suite

- **Existing tests:** Unaltered, passing.
- **Tests added:** 4 unit tests (`src/utils/match-brackets.spec.ts`), 3 Playwright tests (`playwright/bracket-highlight.spec.ts`).

## References

1. Nielsen, J. (1994, updated 2024). 10 Usability Heuristics for User Interface Design, Heuristics #5 (Error Prevention) and #6 (Recognition Rather Than Recall). Nielsen Norman Group: [https://www.nngroup.com/articles/ten-usability-heuristics/](https://www.nngroup.com/articles/ten-usability-heuristics/).
2. International Organization for Standardization (ISO), ISO 9241-110:2020, Ergonomics of human-system interaction, Part 110: Interaction principles (Self-descriptiveness).

---

*This design document is from lumilla/abicus-prime, an external party independent of digabi/abicus. It represents the author's own evaluation and justification for proposing this change upstream.*
