import { DIGIT_GROUP_SEPARATOR as S, groupDigits } from "./group-digits";

describe("groupDigits", () => {
	describe("Integer part", () => {
		test("leaves numbers with up to 3 digits unchanged", () => {
			expect(groupDigits("0")).toBe("0");
			expect(groupDigits("42")).toBe("42");
			expect(groupDigits("123")).toBe("123");
			expect(groupDigits("-123")).toBe("-123");
		});

		test("groups 4+ digit integers in threes from the right", () => {
			expect(groupDigits("1000")).toBe(`1${S}000`);
			expect(groupDigits("12345")).toBe(`12${S}345`);
			expect(groupDigits("1000000")).toBe(`1${S}000${S}000`);
			expect(groupDigits("-1000000")).toBe(`-1${S}000${S}000`);
		});
	});

	describe("Fractional part", () => {
		test("leaves up to 3 fractional digits unchanged", () => {
			expect(groupDigits("0,1")).toBe("0,1");
			expect(groupDigits("0,12")).toBe("0,12");
			expect(groupDigits("0,123")).toBe("0,123");
		});

		test("groups 4+ fractional digits in threes from the left", () => {
			expect(groupDigits("0,1234")).toBe(`0,123${S}4`);
			expect(groupDigits("0,000001")).toBe(`0,000${S}001`);
			expect(groupDigits("123456,789012")).toBe(`123${S}456,789${S}012`);
		});
	});

	describe("Exponential notation", () => {
		test("groups mantissa and leaves exponent untouched", () => {
			expect(groupDigits("1e+21")).toBe("1e+21");
			expect(groupDigits("1,23e-7")).toBe("1,23e-7");
			expect(groupDigits("1,23456789012345678901e+25")).toBe(`1,234${S}567${S}890${S}123${S}456${S}789${S}01e+25`);
		});
	});
});
