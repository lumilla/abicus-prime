import clsx from "clsx";
import { match } from "ts-pattern";
import { CalculationError } from "#/calculator";
import { useCalculator } from "#/state";
import errorImgSrc from "./error-img.svg";

export function describeError(error: CalculationError): string {
	return match(error)
		.with({ type: "UNKNOWN_TOKEN" }, () => "Tuntematon merkki / Okänt tecken")
		.with({ type: "NO_RHS_BRACKET" }, () => "Sulkeva sulku puuttuu / Avslutande parentes saknas")
		.with({ type: "NO_LHS_BRACKET" }, () => "Avaava sulku puuttuu / Inledande parentes saknas")
		.with({ type: "INFINITY" }, () => "Tulos on ääretön / Resultatet är oändligt")
		.with({ type: "NOT_A_NUMBER" }, { type: "TRIG_PRECISION" }, () => "Määrittelemätön arvo / Odefinierat värde")
		.with({ type: "NOT_ENOUGH_ARGS" }, { type: "TOO_MANY_ARGS" }, () => "Väärä argumenttimäärä / Fel antal argument")
		.with({ type: "UNEXPECTED_EOF" }, { type: "UNEXPECTED_TOKEN" }, () => "Syntaksivirhe / Syntaxfel")
		.exhaustive();
}

export default function ErrorIcon() {
	const { buffer } = useCalculator();
	const message = buffer.error ? describeError(buffer.error) : null;

	return (
		<div
			role={message ? "alert" : undefined}
			title={message ?? undefined}
			className={clsx(
				"absolute bottom-0 left-0",
				"w-full",
				"flex items-center gap-2",
				"transition-all",
				"px-4 py-1.5",
				"bg-grey-050",
				message ? "translate-y-0 opacity-100" : "translate-y-full opacity-0 pointer-events-none",
			)}
		>
			<img src={errorImgSrc} alt="" className="w-5 shrink-0" />
			{message && <span className="text-sm text-blue-dark truncate">{message}</span>}
		</div>
	);
}
