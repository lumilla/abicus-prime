import Decimal from "decimal.js";
import { groupDigits } from "./group-digits";

const MAX_SIGNIFICANT_DIGITS = 21;
const MAX_DECIMAL_PLACES = 200;

export function formatResult(result: Decimal) {
	return groupDigits(
		result
			.toDecimalPlaces(MAX_DECIMAL_PLACES)
			.toSignificantDigits(MAX_SIGNIFICANT_DIGITS)
			.toString()
			.replace(".", ",")
			.replace("-", "-"),
	);
}
