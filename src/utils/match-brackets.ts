function findMatchAt(text: string, idx: number): [number, number] | null {
	const ch = text[idx];
	if (ch === "(") {
		let depth = 1;
		for (let i = idx + 1; i < text.length; i++) {
			if (text[i] === "(") depth++;
			else if (text[i] === ")") depth--;
			if (depth === 0) return [idx, i];
		}
		return null;
	}
	if (ch === ")") {
		let depth = 1;
		for (let i = idx - 1; i >= 0; i--) {
			if (text[i] === ")") depth++;
			else if (text[i] === "(") depth--;
			if (depth === 0) return [i, idx];
		}
		return null;
	}
	return null;
}

/**
 * Finds the matching `[openIdx, closeIdx]` parenthesis pair adjacent to the text caret
 * (`caretPos - 1` checked first, then `caretPos`), or returns `null` if none is matched.
 */
export function findMatchingBrackets(text: string, caretPos: number): [number, number] | null {
	if (caretPos > 0) {
		const before = findMatchAt(text, caretPos - 1);
		if (before) return before;
	}
	if (caretPos < text.length) {
		return findMatchAt(text, caretPos);
	}
	return null;
}
