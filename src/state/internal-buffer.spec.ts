import { hasUnmatchedClosingBracket } from "./internal-buffer";

describe("hasUnmatchedClosingBracket", () => {
	describe("returns false when no unmatched ')' exists after cursor", () => {
		test("empty string", () => {
			expect(hasUnmatchedClosingBracket("", 0)).toBe(false);
		});

		test("expression without brackets", () => {
			expect(hasUnmatchedClosingBracket("1 + 2", 0)).toBe(false);
			expect(hasUnmatchedClosingBracket("1 + 2", 5)).toBe(false);
		});

		test("balanced brackets with cursor outside", () => {
			expect(hasUnmatchedClosingBracket("(1 + 2)", 0)).toBe(false);
			expect(hasUnmatchedClosingBracket("(1 + 2)", 7)).toBe(false);
		});

		test("balanced brackets with cursor inside", () => {
			expect(hasUnmatchedClosingBracket("(1 + 2)", 5)).toBe(false);
			expect(hasUnmatchedClosingBracket("((1 + 2) + 3)", 6)).toBe(false);
		});

		test("more opening brackets than closing brackets", () => {
			expect(hasUnmatchedClosingBracket("((1 + 2)", 0)).toBe(false);
			expect(hasUnmatchedClosingBracket("((1 + 2)", 6)).toBe(false);
			expect(hasUnmatchedClosingBracket("(1 + 2", 6)).toBe(false);
		});

		test("unmatched closing bracket only before cursor", () => {
			expect(hasUnmatchedClosingBracket("1 + 2) + 3", 6)).toBe(false);
			expect(hasUnmatchedClosingBracket("1 + 2) + 3", 10)).toBe(false);
		});
	});

	describe("returns true when an unmatched ')' exists after cursor", () => {
		test("single unmatched closing bracket at end", () => {
			expect(hasUnmatchedClosingBracket("1 + 2)", 0)).toBe(true);
			expect(hasUnmatchedClosingBracket("1 + 2)", 4)).toBe(true);
			expect(hasUnmatchedClosingBracket("1 + 2)", 5)).toBe(true);
		});

		test("multiple unmatched closing brackets", () => {
			expect(hasUnmatchedClosingBracket("1 + 2))", 0)).toBe(true);
			expect(hasUnmatchedClosingBracket("(1 + 2))", 1)).toBe(true);
		});

		test("unmatched closing bracket after balanced pair", () => {
			expect(hasUnmatchedClosingBracket("(1 + 2) + 3)", 0)).toBe(true);
			expect(hasUnmatchedClosingBracket("(1 + 2) + 3)", 1)).toBe(true);
			expect(hasUnmatchedClosingBracket("(1 + 2) + 3)", 10)).toBe(true);
		});

		test("unmatched closing bracket before balanced pair", () => {
			expect(hasUnmatchedClosingBracket("1 + 2) + (3 + 4)", 0)).toBe(true);
			expect(hasUnmatchedClosingBracket("1 + 2) + (3 + 4)", 4)).toBe(true);
		});

		test("reversed bracket order with equal counts", () => {
			expect(hasUnmatchedClosingBracket("1 + 2) + (3", 0)).toBe(true);
		});
	});
});
