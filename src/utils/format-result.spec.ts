import Decimal from "decimal.js";
import { formatResult } from "./format-result";
import { DIGIT_GROUP_SEPARATOR as S } from "./group-digits";
import { calculate, AngleUnit } from "../calculator";

const MAX_SIGNIFICANT_DIGITS = 21;
const NEGATIVE_EXPONENT_LIMIT = 7;

function testCalculate(expression: string, angleUnit: AngleUnit = "rad") {
	const result = calculate(expression, new Decimal(0), new Decimal(0), angleUnit);
	if (result.isErr()) throw new Error(`Calculation failed: ${result.error}`);
	return result.value;
}

// Data-driven test wrapper to simplify test cases
function testResultFormat(
	description: string,
	expression: string,
	expectedFormat: string,
	angleUnit: AngleUnit = "rad",
) {
	it(`${description}: "${expression}" → "${expectedFormat}"`, () => {
		const result = testCalculate(expression, angleUnit);
		expect(formatResult(result)).toBe(expectedFormat);
	});
}

describe("formatResult", () => {
	describe("Regular numbers", () => {
		testResultFormat("formats positive decimal", "123.456", "123,456");
		testResultFormat("formats decimal less than 1", "0.123", "0,123");
		testResultFormat("groups integer digits in threes", "1000000", `1${S}000${S}000`);
		testResultFormat("groups integer and fractional digits", "1234567.89012", `1${S}234${S}567,890${S}12`);
	});

	describe("Negative numbers", () => {
		testResultFormat("formats negative decimal", "-123.456", "-123,456");
		testResultFormat("formats negative decimal less than 1", "-0.123", "-0,123");
		testResultFormat("groups negative large integer", "-1000000", `-1${S}000${S}000`);
	});

	describe("Special cases", () => {
		testResultFormat("formats zero", "0", "0");
		testResultFormat("formats negative zero as zero", "-0", "0");
	});

	describe("Significant digits", () => {
		testResultFormat(
			`truncates to ${MAX_SIGNIFICANT_DIGITS}`,
			"1.234567890123456789012345",
			`1,234${S}567${S}890${S}123${S}456${S}789${S}01`,
		);
	});

	describe("Large numbers", () => {
		testResultFormat(
			"formats large number in exponential notation",
			"1.23456789012345678901*10^25",
			`1,234${S}567${S}890${S}123${S}456${S}789${S}01e+25`,
		);
		testResultFormat(
			"truncates to significant digits limit for large numbers",
			"1.234567890123456789012345678901*10^25",
			`1,234${S}567${S}890${S}123${S}456${S}789${S}01e+25`,
		);
	});

	describe("Small numbers", () => {
		testResultFormat(
			"formats very small number in exponential notation",
			"1.23456789012345678901*10^-25",
			`1,234${S}567${S}890${S}123${S}456${S}789${S}01e-25`,
		);
		testResultFormat(
			"truncates to significant digits limit for small numbers",
			"1.234567890123456789012345678901*10^-25",
			`1,234${S}567${S}890${S}123${S}456${S}789${S}01e-25`,
		);
	});

	describe(`Rounding at significant digits limit (${MAX_SIGNIFICANT_DIGITS})`, () => {
		testResultFormat("rounds down with decimals", `1.${"0".repeat(MAX_SIGNIFICANT_DIGITS - 1)}1`, "1");
		testResultFormat(
			"rounds up with decimals",
			`1.${"1".repeat(MAX_SIGNIFICANT_DIGITS - 1)}5`,
			`1,111${S}111${S}111${S}111${S}111${S}111${S}12`,
		);
		testResultFormat(
			"rounds down with large integers",
			`${"1".repeat(MAX_SIGNIFICANT_DIGITS)}1`,
			`1,111${S}111${S}111${S}111${S}111${S}111${S}11e+${MAX_SIGNIFICANT_DIGITS}`,
		);
		testResultFormat(
			"rounds up large integers",
			`${"1".repeat(MAX_SIGNIFICANT_DIGITS)}5`,
			`1,111${S}111${S}111${S}111${S}111${S}111${S}12e+${MAX_SIGNIFICANT_DIGITS}`,
		);
	});

	describe("Exponential notation thresholds", () => {
		testResultFormat(
			`below large threshold (${MAX_SIGNIFICANT_DIGITS}) - no exponentia`,
			`1 * 10 ^ ${MAX_SIGNIFICANT_DIGITS - 1}`,
			`100${S}000${S}000${S}000${S}000${S}000${S}000`,
		);
		testResultFormat(
			`at large threshold (${MAX_SIGNIFICANT_DIGITS}) - uses exponential`,
			`1 * 10 ^ ${MAX_SIGNIFICANT_DIGITS}`,
			`1e+${MAX_SIGNIFICANT_DIGITS}`,
		);
		testResultFormat(
			`above small threshold (-${NEGATIVE_EXPONENT_LIMIT}) - no exponential`,
			`1 * 10 ^ -${NEGATIVE_EXPONENT_LIMIT - 1}`,
			`0,000${S}001`,
		);
		testResultFormat(
			`at small threshold (-${NEGATIVE_EXPONENT_LIMIT}) - uses exponential`,
			`1 * 10 ^ -${NEGATIVE_EXPONENT_LIMIT}`,
			`1e-${NEGATIVE_EXPONENT_LIMIT}`,
		);
	});

	describe("Trigonometric results", () => {
		testResultFormat("formats sin(π) as exactly zero", "sin(π)", "0");
		testResultFormat("handles high multiples of π", "sin(π*10^100)", "0");
		testResultFormat(`formats sin(π÷2) as exactly one`, `sin(π÷2)`, "1");
		testResultFormat(`formats cos(π÷2) as exactly zero`, `cos(π÷2)`, "0");
		testResultFormat("formats cos(π) as exactly negative one", "cos(π)", "-1");
		testResultFormat(`formats tan(π÷4) as exactly one`, `tan(π÷4)`, "1");
		testResultFormat("respects angle unit", "sin(90)", "1", "deg");
	});
});
