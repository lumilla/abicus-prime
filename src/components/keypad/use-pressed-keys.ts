import { useEffect, useState } from "react";
import { match } from "ts-pattern";

/**
 * Maps a physical keyboard `KeyboardEvent.key` value to the matching on-screen keypad key id,
 * or `null` if no single on-screen button corresponds to the key.
 */
export function mapKeyboardKeyToId(key: string): string | null {
	return match(key)
		.with("0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "(", ")", "+", "^", k => k)
		.with(",", ".", () => ",")
		.with("-", "−", () => "−")
		.with("*", "×", () => "×")
		.with("/", "÷", () => "÷")
		.with("e", "E", () => "e")
		.with("Backspace", () => "Backspace")
		.with("Escape", () => "Escape")
		.with("Enter", "=", "ArrowDown", () => "=")
		.otherwise(() => null);
}

/**
 * Tracks the set of currently pressed physical keyboard keys mapped to on-screen keypad ids.
 */
export default function usePressedKeys(): ReadonlySet<string> {
	const [pressed, setPressed] = useState<ReadonlySet<string>>(() => new Set());

	useEffect(() => {
		function onKeyDown(e: KeyboardEvent) {
			if (e.ctrlKey || e.metaKey || e.altKey) return;
			const id = mapKeyboardKeyToId(e.key);
			if (!id) return;

			setPressed(prev => {
				if (prev.has(id)) return prev;
				const next = new Set(prev);
				next.add(id);
				return next;
			});
		}

		function onKeyUp(e: KeyboardEvent) {
			const id = mapKeyboardKeyToId(e.key);
			if (!id) return;

			setPressed(prev => {
				if (!prev.has(id)) return prev;
				const next = new Set(prev);
				next.delete(id);
				return next;
			});
		}

		function onBlur() {
			setPressed(prev => (prev.size === 0 ? prev : new Set()));
		}

		window.addEventListener("keydown", onKeyDown);
		window.addEventListener("keyup", onKeyUp);
		window.addEventListener("blur", onBlur);

		return () => {
			window.removeEventListener("keydown", onKeyDown);
			window.removeEventListener("keyup", onKeyUp);
			window.removeEventListener("blur", onBlur);
		};
	}, []);

	return pressed;
}
