import { Token } from "./tokeniser";

function endsFactor(token: Token): boolean {
	return token.type === "litr" || token.type === "cons" || token.type === "memo" || token.type === "rbrk";
}

function startsFactor(lhs: Token, rhs: Token): boolean {
	if (rhs.type === "litr") return lhs.type !== "litr";
	return rhs.type === "lbrk" || rhs.type === "cons" || rhs.type === "memo" || rhs.type === "func";
}

/**
 * Inserts explicit multiplication tokens (`*`) between juxtaposed factors such as
 * `2π`, `2(3 + 4)`, `(1 + 2)(3 + 4)`, and `2sin(30)`, while leaving adjacent numeric
 * literals (`2 3`) separated so omitted operators between numbers remain syntax errors.
 */
export function insertImplicitMultiplication(tokens: Token[]): Token[] {
	if (tokens.length < 2) return tokens;

	const out: Token[] = [tokens[0]!];
	for (let i = 1; i < tokens.length; i++) {
		const prev = tokens[i - 1]!;
		const cur = tokens[i]!;
		if (endsFactor(prev) && startsFactor(prev, cur)) {
			out.push({ type: "oper", name: "*" });
		}
		out.push(cur);
	}
	return out;
}
