import { useCalculator } from "#/state";

import { RawKey, BasicKey, FunctionKey, OperatorKey } from "./key";
import * as keyLabel from "./special-key-labels";
import usePressedKeys from "./use-pressed-keys";

const gitRef = __GIT_REF__.startsWith("v") ? __GIT_REF__ : __GIT_REF__.slice(0, 7);

export default function Keypad() {
	const calculator = useCalculator();
	const pressed = usePressedKeys();

	function onClickMemIn() {
		if (!calculator.buffer.isDirty && !calculator.buffer.isErr) {
			calculator.memory.setInd(calculator.memory.ans);
		} else {
			calculator.crunch(true);
		}
	}

	// Show "clear buffer" (C) button when buffer has content and "clear all" (AC) when buffer is empty
	const clearButton =
		calculator.buffer.value === "" ? (
			<RawKey tint="red" label="AC" onClick={calculator.clearAll} pressed={pressed.has("Escape")} />
		) : (
			<RawKey tint="red" label="C" onClick={calculator.buffer.empty} pressed={pressed.has("Escape")} />
		);

	return (
		<>
			<div>
				<div className="inline-grid grid-cols-5 gap-2 w-96">
					{/* Row #1 */}
					<RawKey tint="blue-dark" onClick={onClickMemIn} label={keyLabel.memIn} />
					<BasicKey tint="blue-dark" input="M" label={keyLabel.memOut} />
					<BasicKey tint="blue-dark" input="ANS" />
					<FunctionKey name="log" tint="blue-mid" />
					<FunctionKey name="ln" tint="blue-mid" />

					{/* Row #2 */}
					<FunctionKey name="sin" tint="blue-mid" />
					<FunctionKey name="cos" tint="blue-mid" />
					<FunctionKey name="tan" tint="blue-mid" />
					<RawKey label={keyLabel.root} onClick={calculator.buffer.input.root} tint="blue-mid" />
					<FunctionKey name="√" tint="blue-mid" />

					{/* Row #3 */}
					<FunctionKey name="arcsin" tint="blue-mid" />
					<FunctionKey name="arccos" tint="blue-mid" />
					<FunctionKey name="arctan" tint="blue-mid" />
					<RawKey
						label={keyLabel.power}
						onClick={calculator.buffer.input.power}
						tint="blue-mid"
						pressed={pressed.has("^")}
					/>
					<RawKey label={keyLabel.squared} onClick={calculator.buffer.input.square} tint="blue-mid" />

					{/* Row #4 */}
					<BasicKey input="1" pressed={pressed.has("1")} />
					<BasicKey input="2" pressed={pressed.has("2")} />
					<BasicKey input="3" pressed={pressed.has("3")} />
					<RawKey
						tint="blue-light"
						label="("
						onClick={calculator.buffer.input.openBrackets}
						pressed={pressed.has("(")}
					/>
					<RawKey
						tint="blue-light"
						label=")"
						onClick={calculator.buffer.input.closeBrackets}
						pressed={pressed.has(")")}
					/>

					{/* Row #5 */}
					<BasicKey input="4" pressed={pressed.has("4")} />
					<BasicKey input="5" pressed={pressed.has("5")} />
					<BasicKey input="6" pressed={pressed.has("6")} />
					<OperatorKey tint="blue-light" symbol="+" pressed={pressed.has("+")} />
					<OperatorKey tint="blue-light" symbol="−" pressed={pressed.has("−")} />

					{/* Row #6 */}
					<BasicKey input="7" pressed={pressed.has("7")} />
					<BasicKey input="8" pressed={pressed.has("8")} />
					<BasicKey input="9" pressed={pressed.has("9")} />
					<OperatorKey tint="blue-light" symbol="×" pressed={pressed.has("×")} />
					<OperatorKey tint="blue-light" symbol="÷" pressed={pressed.has("÷")} />

					{/* Row #7 */}
					<BasicKey input="0" className="col-span-2" pressed={pressed.has("0")} />
					<BasicKey input="," pressed={pressed.has(",")} />
					<BasicKey input="π" />
					<BasicKey input="e" pressed={pressed.has("e")} />

					{/* Row #8 */}
					<RawKey tint="red" label="⌫" onClick={calculator.buffer.del} pressed={pressed.has("Backspace")} />
					{clearButton}
					<div className="col-span-2 text-sm text-neutral-400 inline-flex items-center justify-center">
						Abicus {gitRef}
					</div>
					<RawKey tint="blue-dark" label="=" onClick={calculator.crunch} pressed={pressed.has("=")} />
				</div>
			</div>
		</>
	);
}
