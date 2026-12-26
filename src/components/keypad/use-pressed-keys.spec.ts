import { mapKeyboardKeyToId } from "./use-pressed-keys";

describe("mapKeyboardKeyToId", () => {
	test("maps digits, operators, decimal separators, and control keys", () => {
		expect(mapKeyboardKeyToId("5")).toBe("5");
		expect(mapKeyboardKeyToId(".")).toBe(",");
		expect(mapKeyboardKeyToId(",")).toBe(",");
		expect(mapKeyboardKeyToId("-")).toBe("−");
		expect(mapKeyboardKeyToId("*")).toBe("×");
		expect(mapKeyboardKeyToId("/")).toBe("÷");
		expect(mapKeyboardKeyToId("^")).toBe("^");
		expect(mapKeyboardKeyToId("(")).toBe("(");
		expect(mapKeyboardKeyToId(")")).toBe(")");
		expect(mapKeyboardKeyToId("E")).toBe("e");
		expect(mapKeyboardKeyToId("Enter")).toBe("=");
		expect(mapKeyboardKeyToId("=")).toBe("=");
		expect(mapKeyboardKeyToId("Backspace")).toBe("Backspace");
		expect(mapKeyboardKeyToId("Escape")).toBe("Escape");
	});

	test("returns null for unmapped keys", () => {
		expect(mapKeyboardKeyToId("Shift")).toBeNull();
		expect(mapKeyboardKeyToId("a")).toBeNull();
		expect(mapKeyboardKeyToId("Tab")).toBeNull();
	});
});
