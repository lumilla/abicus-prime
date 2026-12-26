# Unicode Superscript Exponent Input

*English | [Suomeksi](superscript-exponents.fi.md)*

- **Branch:** [`ref/superscript-exponents`](https://github.com/lumilla/abicus-prime/tree/ref/superscript-exponents)
- **Diff:** [`upstream-master...ref/superscript-exponents`](https://github.com/lumilla/abicus-prime/compare/upstream-master...ref/superscript-exponents)
- **Patch:** [`ref/superscript-exponents.patch`](https://github.com/lumilla/abicus-prime/compare/upstream-master...ref/superscript-exponents.patch)

## Summary

Extends the tokeniser to accept Unicode superscript exponents (`⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁽⁾`) and the modifier letter circumflex (`ˆ`, `U+02C6`) as exponentiation input, converting them to standard `^` exponent tokens during tokenisation and prettification (for example, `2² + 3³` evaluates as `2 ^ 2 + 3 ^ 3 = 31` and `10⁻⁶` evaluates as `10 ^ −6`).

| Before (`digabi/abicus` `master`) | After (`ref/superscript-exponents`) |
| :---: | :---: |
| ![Input 2² + 3³ fails with syntax error icon](assets/superscript-exponents-before.png) | ![Input 2² + 3³ evaluates to 2 ^ 2 + 3 ^ 3 = 31](assets/superscript-exponents-after.png) |

## Justification

The Finnish Matriculation Examination runs on Linux (Abitti) using the standard Finnish keyboard layout (SFS 5966), where the caret key (`^`) is a dead key (`dead_circumflex`) [1]. Under X11's standard `libX11` Compose rules (`en_US.UTF-8/Compose`), pressing `^` followed by a digit (such as `2` or `3`) outputs a Unicode superscript (`²`, `³`, and `⁰¹⁴⁵⁶⁷⁸⁹⁺⁻⁽⁾`) directly into `<input>` instead of `^2` or `^3` [2].

Because `Input.onKeyDown` only intercepts `e.key === "^"` (whereas a dead key dispatches `e.key === "Dead"`), typing `2` then `^` then `2` on a Finnish Linux keyboard inserts `2²`, which currently fails with a lexical error (`UNKNOWN_TOKEN`).

- **Platform ergonomics on Linux and Abitti:** Accepting superscript exponents allows students typing naturally on the Finnish dead-key layout (or pasting expressions such as `10⁻⁶` or `2³` from exam text) to evaluate them without manually double-tapping `^` or pressing `^` + `Space`.
- **Interaction principles:** ISO 9241-110:2020 defines Conformity with user expectations and Use error robustness as core interaction qualities [3]. Supporting the exact characters emitted by the target OS keyboard layout eliminates a platform-specific input failure.
- **Bundled font coverage:** All ten superscript digits (`⁰` through `⁹`) have native glyphs in Abicus's bundled `IBMPlexSansCondensed-Medium.ttf` while typing; upon evaluation, `prettify()` normalizes them to Abicus's canonical `^` syntax (e.g., `2 ^ 2`), making the parsed exponent unambiguous.

## Alternatives Considered

### Option A: Leave unchanged

- **Status:** Rejected.
- **Pros:** No code change.
- **Cons:** Typing `2`, `^`, `2` on the default Finnish Linux keyboard layout in Abitti produces `2²` and triggers a syntax error unless the user knows to press `^` + `Space` or double-tap `^`.

### Option B: Intercept `Dead` key events in `Input.onKeyDown` to force ASCII `^`

- **Status:** Rejected.
- **Pros:** Prevents superscripts from being typed via dead keys.
- **Cons:** Dead-key `KeyboardEvent` reporting (`e.key === "Dead"`) cannot reliably distinguish `dead_circumflex` from other dead keys (such as `¨`, `´`, or `` ` ``) across browsers and layouts, and would still reject pasted superscripts like `10⁻⁶` or `2³`.

### Option C: Tokenise Unicode superscript runs (`⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁽⁾`) and `ˆ` as `^` exponents

- **Status:** Implemented.
- **Pros:** Works cleanly for both Linux dead-key composition and pasted text without fragile keyboard-event hacks (`src/calculator/internal/tokeniser.ts`, +55/-2 lines). Handles single digits (`2²` -> `2 ^ 2`), multi-digit exponents (`2¹⁰` -> `2 ^ 10`), signed exponents (`10⁻⁶` -> `10 ^ −6`, `10⁺⁶` -> `10 ^ 6`), and compound superscripts (`2²⁺³` -> `2 ^ (2 + 3)`, `2⁽¹⁺²⁾` -> `2 ^ (1 + 2)`). Standalone superscripts without a base (e.g., `²`) still produce a syntax error.
- **Cons:** Superscript signs and parentheses (`⁺`, `⁻`, `⁽`, `⁾`) rely on system font fallback while being typed before `prettify()` normalizes them to `^` notation on evaluation (the digits `⁰` through `⁹` are native in `IBMPlexSansCondensed-Medium.ttf`).

## Trade-offs and Downsides

- **Normalization on evaluation:** Pressing `=` rewrites `2²` to `2 ^ 2` via `prettify()`. This keeps the canonical expression representation consistent and avoids ambiguity when editing multi-part exponents.
- **Performance:** No significant impact; tokenisation remains O(n).

## Effects on Capabilities

- **Mathematical capabilities:** None.

## Effects on Security and Exam Integrity

- **Security surface:** Unchanged.
- **Exam integrity:** Unchanged.

## Test Suite

- **Existing tests:** Unaltered, passing.
- **Tests added:** 9 unit tests (`src/calculator/internal/tokeniser.spec.ts`), 4 Playwright tests (`playwright/superscripts.spec.ts`).

## References

1. Finnish Standards Association (SFS), SFS 5966:2019, Keyboard layout for Finnish multilingual keyboard (circumflex `^` as dead key).
2. X.Org Foundation, `libX11` Compose table (`en_US.UTF-8/Compose` mapping `<dead_circumflex>` + digits and signs to Unicode superscripts `⁰` through `⁹`, `⁺`, `⁻`, `⁽`, `⁾`): [https://gitlab.freedesktop.org/xorg/lib/libx11](https://gitlab.freedesktop.org/xorg/lib/libx11).
3. International Organization for Standardization (ISO), ISO 9241-110:2020, Ergonomics of human-system interaction, Part 110: Interaction principles (Conformity with user expectations, Use error robustness).

---

*This design document is from lumilla/abicus-prime, an external party independent of digabi/abicus. It represents the author's own evaluation and justification for proposing this change upstream.*
