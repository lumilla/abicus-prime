import { createHistory, MAX_HISTORY, recordHistory, stepRedo, stepUndo } from "./undo-history";

describe("undo-history", () => {
	test("records edits, undoes, and redoes in order", () => {
		let h = createHistory();
		h = recordHistory(h, "", "1");
		h = recordHistory(h, "1", "1 + 2");
		h = recordHistory(h, "1 + 2", "");

		const u1 = stepUndo(h, "");
		expect(u1?.value).toBe("1 + 2");

		const u2 = stepUndo(u1!.history, u1!.value);
		expect(u2?.value).toBe("1");

		const r1 = stepRedo(u2!.history, u2!.value);
		expect(r1?.value).toBe("1 + 2");

		const r2 = stepRedo(r1!.history, r1!.value);
		expect(r2?.value).toBe("");
		expect(stepRedo(r2!.history, r2!.value)).toBeNull();
	});

	test("clears redo stack on new edit and ignores no-op edits", () => {
		let h = createHistory();
		h = recordHistory(h, "", "5");
		h = recordHistory(h, "5", "5");
		expect(h.past).toEqual([""]);

		const u1 = stepUndo(h, "5")!;
		const branched = recordHistory(u1.history, u1.value, "9");
		expect(branched.future).toEqual([]);
	});

	test("caps past history at MAX_HISTORY entries", () => {
		let h = createHistory();
		for (let i = 0; i < MAX_HISTORY + 15; i++) {
			h = recordHistory(h, String(i), String(i + 1));
		}
		expect(h.past).toHaveLength(MAX_HISTORY);
		expect(h.past[0]).toBe("15");
	});
});
