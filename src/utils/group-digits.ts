/**
 * Non-breaking space (U+00A0) used as the digit-group separator.
 * Matches Finnish typographic conventions (SFS 4175 / ISO 80000-1), prevents awkward
 * line-wrapping inside numbers, and has a native glyph in the bundled calculator font.
 */
export const DIGIT_GROUP_SEPARATOR = "\u00A0";

/**
 * Formats a numeric string (with `,` as decimal separator) with 3-digit grouping:
 * - Integer part: grouped by 3 from the right (`1000000` -> `1 000 000`)
 * - Fractional part: grouped by 3 from the left (`0,000001` -> `0,000 001`)
 * - Exponential notation: only the mantissa is grouped; the exponent suffix is preserved
 */
export function groupDigits(numStr: string): string {
	const expIdx = numStr.search(/[eE]/);
	const mantissa = expIdx === -1 ? numStr : numStr.slice(0, expIdx);
	const exponent = expIdx === -1 ? "" : numStr.slice(expIdx);

	const [integerPart = "", decimalPart] = mantissa.split(",");
	const groupedInteger = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, DIGIT_GROUP_SEPARATOR);

	if (decimalPart === undefined) {
		return `${groupedInteger}${exponent}`;
	}

	const groupedDecimal = decimalPart.replace(/(\d{3})(?=\d)/g, `$1${DIGIT_GROUP_SEPARATOR}`);
	return `${groupedInteger},${groupedDecimal}${exponent}`;
}
