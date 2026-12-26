import Decimal from "decimal.js";
import { err, ok, Result } from "neverthrow";

import evaluate, { EvalErrorId } from "./internal/evaluator";
import tokenise, { LexicalError } from "./internal/tokeniser";

export type { EvalErrorId } from "./internal/evaluator";
export type { LexicalError, Token, TokenId } from "./internal/tokeniser";
export { tokenise, evaluate };

export type AngleUnit = "deg" | "rad";
export type CalculationError = LexicalError | { type: EvalErrorId };

export function calculate(
	expression: string,
	ans: Decimal,
	ind: Decimal,
	angleUnit: AngleUnit,
): Result<Decimal, CalculationError> {
	const tokens = tokenise(expression);
	if (tokens.isErr()) return err(tokens.error);

	const result = evaluate(tokens.value, ans, ind, angleUnit);
	if (result.isErr()) return err({ type: result.error });

	return ok(result.value);
}
