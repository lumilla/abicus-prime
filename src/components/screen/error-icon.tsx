import clsx from "clsx";
import { match } from "ts-pattern";
import { CalculationError } from "#/calculator";
import { useCalculator } from "#/state";
import errorImgSrc from "./error-img.svg";

export function describeError(error: CalculationError): { symbol: string; label: string } {
	return match(error)
		.with({ type: "UNKNOWN_TOKEN" }, () => ({
			symbol: "?",
			label: "Tuntematon merkki / Okänt tecken",
		}))
		.with({ type: "NO_RHS_BRACKET" }, () => ({
			symbol: ")?",
			label: "Sulkeva sulku puuttuu / Avslutande parentes saknas",
		}))
		.with({ type: "NO_LHS_BRACKET" }, () => ({
			symbol: "(?",
			label: "Avaava sulku puuttuu / Inledande parentes saknas",
		}))
		.with({ type: "INFINITY" }, () => ({
			symbol: "∞",
			label: "Tulos on ääretön / Resultatet är oändligt",
		}))
		.with({ type: "NOT_A_NUMBER" }, { type: "TRIG_PRECISION" }, () => ({
			symbol: "NaN",
			label: "Määrittelemätön arvo / Odefinierat värde",
		}))
		.with({ type: "NOT_ENOUGH_ARGS" }, { type: "TOO_MANY_ARGS" }, () => ({
			symbol: "(…)",
			label: "Virheellinen määrä argumentteja / Fel antal argument",
		}))
		.with({ type: "UNEXPECTED_EOF" }, { type: "UNEXPECTED_TOKEN" }, () => ({
			symbol: "",
			label: "Syntaksivirhe / Syntaxfel",
		}))
		.exhaustive();
}

export default function ErrorIcon() {
	const { buffer } = useCalculator();
	const details = buffer.error ? describeError(buffer.error) : null;

	return (
		<div
			role={details ? "alert" : undefined}
			aria-label={details?.label}
			title={details?.label}
			className={clsx(
				"absolute bottom-0 left-0",
				"flex items-center gap-1.5",
				"pl-2 pr-1.5 py-2",
				"bg-white",
				"transition-all",
				details ? "opacity-100" : "opacity-0 pointer-events-none",
			)}
			style={{ boxShadow: "0 0 4px 4px white" }}
		>
			<img src={errorImgSrc} alt="" className="w-6" />
			{details?.symbol && <span className="text-base font-medium text-blue-dark select-none">{details.symbol}</span>}
		</div>
	);
}
