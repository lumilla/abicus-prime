import clsx from "clsx";
import { MouseEvent } from "react";
import { useCalculator } from "#/state";

export default function RadDegToggle() {
	const { buffer, angleUnit, degsOn, radsOn } = useCalculator();

	function keepFocus(e: MouseEvent<HTMLButtonElement>) {
		e.preventDefault();
		buffer.ref.current?.focus();
	}

	function selectRad() {
		radsOn();
		buffer.ref.current?.focus();
	}

	function selectDeg() {
		degsOn();
		buffer.ref.current?.focus();
	}

	return (
		<div
			className={clsx(
				"absolute top-1 left-1",
				"h-10",
				"border border-blue-border",
				"divide-x divide-abi-dgrey",
				"rounded-md overflow-hidden",
				"flex items-center",
			)}
		>
			<button
				onMouseDown={keepFocus}
				onClick={selectRad}
				disabled={angleUnit === "rad"}
				className={clsx(
					"text-[16px] key",
					"h-full px-3",
					"transition-all",
					angleUnit === "rad" ? "bg-blue-light border-blue-border text-black" : "bg-white border-blue-border",
				)}
			>
				Rad
			</button>
			<button
				onMouseDown={keepFocus}
				onClick={selectDeg}
				disabled={angleUnit === "deg"}
				className={clsx(
					"text-[16px] key",
					"h-full px-3",
					"transition-all",
					angleUnit === "deg" ? "bg-blue-light border-blue-border text-black" : "bg-white",
				)}
			>
				Deg
			</button>
		</div>
	);
}
