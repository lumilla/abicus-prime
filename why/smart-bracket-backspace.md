# Smart Backspace for Empty Parenthesis Pairs

*English | [Suomeksi](smart-bracket-backspace.fi.md)*

- **Branch:** [`ref/smart-bracket-backspace`](https://github.com/lumilla/abicus-prime/tree/ref/smart-bracket-backspace)
- **Diff:** [`upstream-master...ref/smart-bracket-backspace`](https://github.com/lumilla/abicus-prime/compare/upstream-master...ref/smart-bracket-backspace)
- **Patch:** [`ref/smart-bracket-backspace.patch`](https://github.com/lumilla/abicus-prime/compare/upstream-master...ref/smart-bracket-backspace.patch)

## Summary

Deletes both `(` and `)` together when the user presses Backspace (keyboard) or `⌫` (on-screen keypad) with a collapsed cursor positioned directly between an empty `()` pair.

| Before (`digabi/abicus` `master`) | After (`ref/smart-bracket-backspace`) |
| :---: | :---: |
| ![Pressing Backspace inside 1 + () leaves 1 + )](assets/smart-backspace-before.png) | ![Pressing Backspace inside 1 + () leaves 1 +](assets/smart-backspace-after.png) |

*Cursor placed between `(` and `)` in `1 + ()`, followed by pressing Backspace.*

## Justification

Because Abicus auto-inserts a matching `)` whenever `(` is pressed (leaving the cursor at `(|)`), pressing Backspace immediately after typing `(` by mistake currently deletes only `(` and leaves an orphaned `)` behind.

- **Reversibility and controllability:** ISO 9241-110:2020 defines Controllability and Use error robustness as core interaction principles [1]. Nielsen's Usability Heuristic #3 (User Control and Freedom) likewise emphasizes effortless reversal of unintended actions [2]. When a single keystroke inserts two characters (`()`), a single Backspace should cleanly undo that action while the pair is still empty.
- **Safety with non-empty pairs:** When any character sits inside the brackets (e.g., `(5|)` or `(|5)`), Backspace behaves normally and deletes only one character, so expressions are never silently truncated.

## Alternatives Considered

### Option A: Leave unchanged

- **Status:** Rejected.
- **Pros:** No code change.
- **Cons:** Pressing `(` then Backspace leaves a stray `)` that requires moving the cursor or pressing Delete to remove.

### Option B: Handle only the on-screen `⌫` button

- **Status:** Rejected.
- **Pros:** Only modifies `src/state/internal-buffer.ts`.
- **Cons:** Physical keyboard Backspace would behave inconsistently with the on-screen `⌫` button.

### Option C: Delete empty `()` pair in both `buffer.del()` and `Input.onKeyDown`

- **Status:** Implemented.
- **Pros:** `isEmptyBracketPairAtCursor(text, l, r)` (3 lines in `src/state/internal-buffer.ts`) shares the exact same guard across both `buffer.del()` (keypad `⌫`) and `Input.onKeyDown` (unmodified keyboard Backspace). Works cleanly for nested empty brackets (`((|))` -> `(|)` -> `""`) while leaving modified keystrokes (`Ctrl+Backspace`, `Alt+Backspace`) and text selections to standard browser behavior.
- **Cons:** Intercepts unmodified `Backspace` in `Input.onKeyDown` only when the cursor sits directly inside `()`.

## Trade-offs and Downsides

- **Intentional removal of only `(` inside `()`:** In the rare case a user wants to turn an empty `()` into a lone `)` without deleting `)`, they would move the cursor or retype `)`.
- **Performance:** No significant impact; cursor check is O(1).

## Effects on Capabilities

- **Mathematical capabilities:** None.

## Effects on Security and Exam Integrity

- **Security surface:** Unchanged.
- **Exam integrity:** Unchanged.

## Test Suite

- **Existing tests:** Unaltered, passing.
- **Tests added:** 2 unit tests (`src/state/internal-buffer.spec.ts`), 4 Playwright tests (`playwright/smart-backspace.spec.ts`).

## References

1. International Organization for Standardization (ISO), ISO 9241-110:2020, Ergonomics of human-system interaction, Part 110: Interaction principles (Controllability, Use error robustness).
2. Nielsen, J. (1994, updated 2024). 10 Usability Heuristics for User Interface Design, Heuristic #3 (User Control and Freedom). Nielsen Norman Group: [https://www.nngroup.com/articles/ten-usability-heuristics/](https://www.nngroup.com/articles/ten-usability-heuristics/).

---

*This design document is from lumilla/abicus-prime, an external party independent of digabi/abicus. It represents the author's own evaluation and justification for proposing this change upstream.*
