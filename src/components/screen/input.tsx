import clsx from "clsx";
import { KeyboardEvent, FocusEvent, useEffect, ChangeEvent, useRef, useState } from "react";

import { useCalculator } from "#/state";
import { match } from "ts-pattern";
import { EXPR_DEBUG } from "#/error-boundary/constants";
import { findMatchingBrackets } from "#/utils/match-brackets";
import BracketHighlight from "./bracket-highlight";

export default function Input() {
	const { buffer, crunch, angleUnit, degsOn, radsOn } = useCalculator();
	const [caretPos, setCaretPos] = useState<number | null>(null);
	const backdropRef = useRef<HTMLDivElement>(null);

	const shouldShowOutput = !buffer.isDirty && !buffer.isErr;
	const matchedBrackets = caretPos !== null ? findMatchingBrackets(buffer.value, caretPos) : null;

	function syncCaret(el: HTMLInputElement | null) {
		if (!el || document.activeElement !== el) {
			setCaretPos(null);
			return;
		}
		const l = el.selectionStart;
		const r = el.selectionEnd;
		setCaretPos(l !== null && l === r ? l : null);
		if (backdropRef.current) {
			backdropRef.current.scrollLeft = el.scrollLeft;
		}
	}

	function onChange(e: ChangeEvent<HTMLInputElement>) {
		(window as any)[EXPR_DEBUG] = e.target.value;
		buffer.set(e.target.value);
	}

	function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
		match(e.key)
			.with("Enter", "=", "ArrowDown", () => {
				crunch();
			})
			.with("(", () => {
				buffer.input.openBrackets();
			})
			.with(")", () => {
				buffer.input.closeBrackets();
			})
			.with("^", "+", symbol => {
				buffer.input.oper(symbol);
			})
			.with("/", () => {
				buffer.input.oper("÷");
			})
			.with("-", () => {
				buffer.input.oper("−");
			})
			.with("*", () => {
				buffer.input.oper("×");
			})
			.with("Escape", () => {
				buffer.empty();
			})
			.with("Tab", () => {
				angleUnit === "deg" ? radsOn() : degsOn();
			})
			.otherwise(() => true) || e.preventDefault();
	}

	function onBlur(e: FocusEvent<HTMLInputElement>) {
		setCaretPos(null);
		// Timeout needed because of Safari (of course)
		setTimeout(() => {
			e.target.scrollLeft = e.target.scrollWidth;
		}, 0);
	}

	function onFocus(e: FocusEvent<HTMLInputElement>) {
		syncCaret(e.target);
	}

	function onScroll() {
		if (backdropRef.current && buffer.ref.current) {
			backdropRef.current.scrollLeft = buffer.ref.current.scrollLeft;
		}
	}

	useEffect(function CaretSelectionListener() {
		function onSelectionChange() {
			syncCaret(buffer.ref.current);
		}
		document.addEventListener("selectionchange", onSelectionChange);
		return () => document.removeEventListener("selectionchange", onSelectionChange);
	}, []);

	useEffect(
		function BufferInputKeypadInputListener() {
			const element = buffer.ref.current;
			if (!element) return;

			if (document.activeElement !== element) {
				element.scrollLeft = element.scrollWidth;
				setCaretPos(null);
			} else {
				const timer = setTimeout(() => syncCaret(element));
				return () => clearTimeout(timer);
			}
		},
		[buffer.value],
	);

	return (
		<>
			<BracketHighlight
				value={buffer.value}
				match={matchedBrackets}
				shouldShowOutput={shouldShowOutput}
				backdropRef={backdropRef}
			/>
			<input
				type="text"
				autoFocus
				ref={buffer.ref}
				value={buffer.value}
				onChange={onChange}
				onKeyDown={onKeyDown}
				onKeyUp={e => syncCaret(e.currentTarget)}
				onClick={e => syncCaret(e.currentTarget)}
				onSelect={e => syncCaret(e.currentTarget)}
				onFocus={onFocus}
				onBlur={onBlur}
				onScroll={onScroll}
				className={clsx(
					"absolute bottom-0",
					"w-full h-full",
					"px-4 pt-14",
					"bg-transparent",
					"text-right",
					"transition-all",
					// Focus is shown by the parent so it's safe to disable here
					"focus:outline-hidden",
					shouldShowOutput ? "text-grey-700" : "text-black",
				)}
				// Safari bug workaround:
				// As of writing this, translating an input in safari without using `translate3d`
				// can cause the content of the input to visually lag behind the container
				style={{ transform: shouldShowOutput ? "translate3d(0, -1.5rem, 0)" : "translate3d(0, 0, 0)" }}
			/>
		</>
	);
}
