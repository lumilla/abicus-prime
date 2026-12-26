import { isEmptyBracketPairAtCursor } from "./internal-buffer";

describe("isEmptyBracketPairAtCursor", () => {
	test("returns true when cursor is directly between an empty () pair", () => {
		expect(isEmptyBracketPairAtCursor("()", 1, 1)).toBe(true);
		expect(isEmptyBracketPairAtCursor("sin()", 4, 4)).toBe(true);
		expect(isEmptyBracketPairAtCursor("1 + () + 2", 5, 5)).toBe(true);
		expect(isEmptyBracketPairAtCursor("(())", 2, 2)).toBe(true);
	});

	test("returns false when brackets are non-empty or cursor is elsewhere", () => {
		expect(isEmptyBracketPairAtCursor("", 0, 0)).toBe(false);
		expect(isEmptyBracketPairAtCursor("()", 0, 0)).toBe(false);
		expect(isEmptyBracketPairAtCursor("()", 2, 2)).toBe(false);
		expect(isEmptyBracketPairAtCursor("(1)", 1, 1)).toBe(false);
		expect(isEmptyBracketPairAtCursor("(1)", 2, 2)).toBe(false);
		expect(isEmptyBracketPairAtCursor("()", 0, 2)).toBe(false);
	});
});
