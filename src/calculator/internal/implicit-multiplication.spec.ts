import { T, t } from "#/utils/tokens";
import { insertImplicitMultiplication } from "./implicit-multiplication";

const { litr } = T;

describe("insertImplicitMultiplication", () => {
	test("inserts * between juxtaposed factors", () => {
		expect(insertImplicitMultiplication([litr(2), t.pi])).toEqual([litr(2), t.mul, t.pi]);
		expect(insertImplicitMultiplication([litr(2), t.lbrk, litr(3), t.rbrk])).toEqual([
			litr(2),
			t.mul,
			t.lbrk,
			litr(3),
			t.rbrk,
		]);
		expect(insertImplicitMultiplication([t.lbrk, litr(1), t.rbrk, t.lbrk, litr(2), t.rbrk])).toEqual([
			t.lbrk,
			litr(1),
			t.rbrk,
			t.mul,
			t.lbrk,
			litr(2),
			t.rbrk,
		]);
		expect(insertImplicitMultiplication([litr(2), t.sin, t.lbrk, litr(30), t.rbrk])).toEqual([
			litr(2),
			t.mul,
			t.sin,
			t.lbrk,
			litr(30),
			t.rbrk,
		]);
	});

	test("does not insert * between two adjacent numeric literals or after a function name", () => {
		expect(insertImplicitMultiplication([litr(2), litr(3)])).toEqual([litr(2), litr(3)]);
		expect(insertImplicitMultiplication([t.sin, litr(30)])).toEqual([t.sin, litr(30)]);
	});
});
