import clsx from "clsx";
import { RefObject } from "react";

type BracketHighlightProps = {
	value: string;
	match: [number, number] | null;
	shouldShowOutput: boolean;
	backdropRef: RefObject<HTMLDivElement>;
};

export default function BracketHighlight({ value, match, shouldShowOutput, backdropRef }: BracketHighlightProps) {
	if (!match) return null;

	const [openIdx, closeIdx] = match;

	return (
		<div
			ref={backdropRef}
			aria-hidden="true"
			data-testid="bracket-highlight"
			className={clsx(
				"pointer-events-none select-none",
				"absolute bottom-0",
				"w-full h-full",
				"px-4 pt-14",
				"flex items-center",
				"overflow-hidden",
				"transition-all",
			)}
			style={{ transform: shouldShowOutput ? "translate3d(0, -1.5rem, 0)" : "translate3d(0, 0, 0)" }}
		>
			<div className="w-full text-right whitespace-pre text-transparent">
				{value.slice(0, openIdx)}
				<mark
					data-bracket-idx={openIdx}
					className="bg-blue-mid/75 text-transparent rounded-[3px] shadow-[0_0_0_1px_var(--blue-400)]"
				>
					{value[openIdx]}
				</mark>
				{value.slice(openIdx + 1, closeIdx)}
				<mark
					data-bracket-idx={closeIdx}
					className="bg-blue-mid/75 text-transparent rounded-[3px] shadow-[0_0_0_1px_var(--blue-400)]"
				>
					{value[closeIdx]}
				</mark>
				{value.slice(closeIdx + 1)}
			</div>
		</div>
	);
}
