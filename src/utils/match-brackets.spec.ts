import { findMatchingBrackets } from "./match-brackets";

describe("findMatchingBrackets", () => {
	test("matches simple pair when caret is adjacent to either bracket", () => {
		expect(findMatchingBrackets("(1 + 2)", 0)).toEqual([0, 6]);
		expect(findMatchingBrackets("(1 + 2)", 1)).toEqual([0, 6]);
		expect(findMatchingBrackets("(1 + 2)", 6)).toEqual([0, 6]);
		expect(findMatchingBrackets("(1 + 2)", 7)).toEqual([0, 6]);
	});

	test("matches nested pairs accurately", () => {
		const expr = "((1 + 2) + 3)";
		expect(findMatchingBrackets(expr, 1)).toEqual([0, 12]);
		expect(findMatchingBrackets(expr, 2)).toEqual([1, 7]);
		expect(findMatchingBrackets(expr, 8)).toEqual([1, 7]);
		expect(findMatchingBrackets(expr, 13)).toEqual([0, 12]);
	});

	test("prefers the bracket immediately before caret, falling back to after caret if unmatched", () => {
		expect(findMatchingBrackets("(1)(2)", 3)).toEqual([0, 2]);
		expect(findMatchingBrackets(")(1 + 2)", 1)).toEqual([1, 7]);
	});

	test("returns null when caret is not adjacent to a bracket or bracket is unmatched", () => {
		expect(findMatchingBrackets("(1 + 2)", 3)).toBeNull();
		expect(findMatchingBrackets("(1 + 2", 1)).toBeNull();
		expect(findMatchingBrackets("1 + 2)", 6)).toBeNull();
		expect(findMatchingBrackets("", 0)).toBeNull();
	});
});
