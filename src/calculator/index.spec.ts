import Decimal from "decimal.js";
import { calculate } from "./index";

const ZERO = new Decimal(0);

describe("calculate error reporting", () => {
	test("returns LexicalError with exact index on unknown token", () => {
		const res = calculate("1 + 2ö3", ZERO, ZERO, "deg");
		expect(res.isErr()).toBe(true);
		if (res.isErr()) {
			expect(res.error).toEqual({ type: "UNKNOWN_TOKEN", idx: 5 });
		}
	});

	test("returns typed EvalErrorId on evaluation errors", () => {
		const missingClose = calculate("(1 + 2", ZERO, ZERO, "deg");
		expect(missingClose.isErr() && missingClose.error).toEqual({ type: "NO_RHS_BRACKET" });

		const divZero = calculate("1 / 0", ZERO, ZERO, "deg");
		expect(divZero.isErr() && divZero.error).toEqual({ type: "INFINITY" });

		const nan = calculate("sqrt(-1)", ZERO, ZERO, "deg");
		expect(nan.isErr() && nan.error).toEqual({ type: "NOT_A_NUMBER" });
	});
});
