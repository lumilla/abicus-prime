# WOFF2 Font Compression and Unused Font Cleanup

*English | [Suomeksi](woff2-fonts.fi.md)*

- **Branch:** [`ref/woff2-fonts`](https://github.com/lumilla/abicus-prime/tree/ref/woff2-fonts)
- **Diff:** [`upstream-master...ref/woff2-fonts`](https://github.com/lumilla/abicus-prime/compare/upstream-master...ref/woff2-fonts)
- **Patch:** [`ref/woff2-fonts.patch`](https://github.com/lumilla/abicus-prime/compare/upstream-master...ref/woff2-fonts.patch)

## Summary

Converts the bundled `IBMPlexSansCondensed-Medium.ttf` font losslessly to WOFF2 (`IBMPlexSansCondensed-Medium.woff2`), updates `src/main.css` to load `format("woff2")`, and removes the unused `Jost-Regular.ttf` and `public/Jost-Font-Licence.txt` files left behind after commit `22bcfa4` replaced Jost with IBM Plex Sans Condensed.

| Metric | Before (`digabi/abicus` `master`) | After (`ref/woff2-fonts`) | Delta |
| --- | ---: | ---: | ---: |
| Production font asset (`dist/assets/`) | 107,936 bytes (`.ttf`) | 36,212 bytes (`.woff2`) | -71,724 bytes (-66.45%) |
| Unused font files in repository | 66,002 bytes (`Jost-Regular.ttf` + licence) | 0 bytes | -66,002 bytes (-100%) |
| Total font assets in repository | 173,938 bytes | 36,212 bytes | -137,726 bytes (-79.18%) |

## Justification

Serving an uncompressed desktop TrueType font (`.ttf`) in a web application transfers unnecessary bytes and leaves unused font binaries in the repository and build output (`public/Jost-Font-Licence.txt` is still copied to `dist/`).

- **Standard web font format:** WOFF File Format 2.0 has been a W3C Recommendation since March 2018 and combines font-specific table preprocessing with Brotli entropy coding to reduce font payloads losslessly without dropping glyphs or hinting data [1].
- **Universal browser support:** WOFF2 is supported across all modern Chromium, Firefox, and WebKit engines targeted by Abitti and Abicus's Playwright test matrix [2].
- **Dead asset removal:** Commit `22bcfa4` switched `@font-face` in `src/main.css` from Jost to IBM Plex Sans Condensed, leaving `src/assets/fonts/Jost-Regular.ttf` (61,524 bytes) and `public/Jost-Font-Licence.txt` (4,478 bytes) unreferenced.

## Alternatives Considered

### Option A: Leave unchanged (`.ttf` plus unused Jost files)

- **Status:** Rejected.
- **Pros:** No file changes.
- **Cons:** Ships an uncompressed 107,936-byte TTF font and retains 66,002 bytes of unused Jost font and licence files.

### Option B: Subset the font to calculator characters only

- **Status:** Rejected.
- **Pros:** Would shrink the font further.
- **Cons:** Drops glyphs that users might enter or paste into the text input (or that future UI strings might need) and adds a build-time subsetting dependency or maintenance step.

### Option C: Lossless WOFF2 conversion of full font and dead Jost cleanup

- **Status:** Implemented.
- **Pros:** Reduces the active production font asset by 66.45% (71,724 bytes) while preserving every glyph, metric, and hinting instruction from `IBMPlexSansCondensed-Medium.ttf`. Removes 66,002 bytes of unreferenced Jost assets with a 1-line CSS change in `src/main.css` and zero new runtime or build dependencies.
- **Cons:** Binary `.woff2` files are less convenient to inspect directly in desktop font viewers than `.ttf` files.

## Trade-offs and Downsides

- **Legacy browser compatibility:** Pre-2016 browsers without WOFF2 support would fall back to the system font. This does not affect modern Chromium, Firefox, or WebKit browsers used in Abitti or CI.
- **Performance:** Positive impact; reduces production font transfer size by 71,724 bytes (66.45%) with fast Brotli decompression.

## Effects on Capabilities

- **Mathematical capabilities:** None.

## Effects on Security and Exam Integrity

- **Security surface:** Unchanged.
- **Exam integrity:** Unchanged.

## Test Suite

- **Existing tests:** Unaltered, passing.

## References

1. World Wide Web Consortium (W3C), WOFF File Format 2.0, W3C Recommendation (1 March 2018): [https://www.w3.org/TR/WOFF2/](https://www.w3.org/TR/WOFF2/).
2. MDN Web Docs, `@font-face` (WOFF2 format support): [https://developer.mozilla.org/en-US/docs/Web/CSS/@font-face](https://developer.mozilla.org/en-US/docs/Web/CSS/@font-face).

---

*This design document is from lumilla/abicus-prime, an external party independent of digabi/abicus. It represents the author's own evaluation and justification for proposing this change upstream.*
