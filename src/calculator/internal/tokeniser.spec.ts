import Decimal from "decimal.js";
import prettify from "#/utils/prettify-expression";
import { T, t } from "#/utils/tokens";

import tokenise, { Token } from "./tokeniser";

const { litr } = T;

function d(n: Decimal.Value) {
	return new Decimal(n);
}

run("Whitespace", [
	["2 + 3", [litr(2), t.add, litr(3)]],
	[" 2 + 3 ", [litr(2), t.add, litr(3)]],
]);

run("Literals", [
	["1234567890", [litr(1234567890)]],
	["1.234567890", [litr(1.23456789)]],
	["0.1234567890", [litr(0.123456789)]],
	["0.1000000000", [litr(0.1)]],
	["0.0000000000", [litr(0)]],
	["0,0000000000", [litr(0)]],
]);

run("Arbitrary precision", [
	["9007199254740992", [litr(d("9007199254740992"))]],
	["19007199254740992", [litr(d("19007199254740992"))]],
	[
		"0.00000000000000002220446049250313080847263336181640625",
		[litr(d("0.00000000000000002220446049250313080847263336181640625"))],
	],
]);

run("Disregard trailing zeros", [
	["0.1000", [litr(d("0.1"))]],
	[
		"0.000000000000000222044604925031308084726333618164062500000",
		[litr(d("0.0000000000000002220446049250313080847263336181640625"))],
	],
]);

run("Grouped literals", [
	["1 000", [litr(1000)]],
	["1 000 000", [litr(1000000)]],
	["1\u00A0000\u00A0000", [litr(1000000)]],
	["1\u202F000\u202F000", [litr(1000000)]],
	["1\u2009000\u2009000", [litr(1000000)]],
	["12 345,67", [litr(12345.67)]],
	["1 000,123 456", [litr(1000.123456)]],
	["0,000 001", [litr(d("0.000001"))]],
	["0,123 4", [litr(0.1234)]],
	["1 000 + 2 000", [litr(1000), t.add, litr(2000)]],
	["√(1 000 000)", [t.root, t.lbrk, litr(1000000), t.rbrk]],
]);

describe("Invalid digit groupings remain separate tokens", () => {
	test.each([
		["2 3", 2],
		["12 34", 2],
		["1 0000", 5],
		["1000 000", 4],
		["0 000", 4],
		["0,1 2", 2],
		["0,12 3", 2],
		["0,123 4567", 2],
	])('"%s" does not merge into a single literal', (input, expectedTokens) => {
		const res = tokenise(input);
		expect(res.isOk()).toBe(true);
		if (res.isOk()) {
			expect(res.value).toHaveLength(expectedTokens);
		}
	});
});

run("Operators", [["2+3", [litr(2), t.add, litr(3)]]]);
run("Brackets", [["2+(3+4)", [litr(2), t.add, t.lbrk, litr(3), t.add, litr(4), t.rbrk]]]);
run("Semicolons", [["(8;3;2;1)", [t.lbrk, litr(8), t.semi, litr(3), t.semi, litr(2), t.semi, litr(1), t.rbrk]]]);
run("Functions", [["sin cos tan root", [t.sin, t.cos, t.tan, t.root]]]);
run("Memory", [["ans mem", [t.ans, t.ind]]]);

function run(title: string, cases: [input: string, expected: Token[]][]) {
	describe(title, () => {
		for (const [input, expected] of cases) {
			const title = `"${input}" => ${prettify(expected)}`;

			const tokens = tokenise(input);
			if (tokens.isErr()) expect.unreachable(`Test case could not be tokenised: ${title}`);

			const result = prettify(tokens.value);
			const wanted = prettify(expected);

			test(title, () => expect(result).toEqual(wanted));
		}
	});
}
