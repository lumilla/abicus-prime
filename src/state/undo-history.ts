export const MAX_HISTORY = 100;

export type UndoHistory = {
	past: string[];
	future: string[];
};

export function createHistory(): UndoHistory {
	return { past: [], future: [] };
}

export function recordHistory(history: UndoHistory, previous: string, next: string): UndoHistory {
	if (previous === next) return history;
	const past = history.past.length >= MAX_HISTORY ? [...history.past.slice(1), previous] : [...history.past, previous];
	return { past, future: [] };
}

export function stepUndo(history: UndoHistory, current: string): { history: UndoHistory; value: string } | null {
	if (history.past.length === 0) return null;
	const value = history.past[history.past.length - 1]!;
	return {
		value,
		history: {
			past: history.past.slice(0, -1),
			future: [...history.future, current],
		},
	};
}

export function stepRedo(history: UndoHistory, current: string): { history: UndoHistory; value: string } | null {
	if (history.future.length === 0) return null;
	const value = history.future[history.future.length - 1]!;
	return {
		value,
		history: {
			past: [...history.past, current],
			future: history.future.slice(0, -1),
		},
	};
}
