import clsx from "clsx";
import { useCalculator } from "#/state";
import { formatResult } from "#/utils/format-result";

export default function MemoryIndicator() {
	const { memory } = useCalculator();
	const hasMemory = !memory.ind.isZero();
	const label = `M = ${formatResult(memory.ind)}`;

	if (!hasMemory) return null;

	return (
		<span
			data-testid="memory-indicator"
			title={label}
			aria-label={label}
			className={clsx(
				"absolute top-2 right-3",
				"px-1.5 py-0.5",
				"rounded-xs",
				"text-sm font-medium leading-none",
				"bg-blue-light text-blue-dark border border-blue-border",
				"select-none",
			)}
		>
			M
		</span>
	);
}
