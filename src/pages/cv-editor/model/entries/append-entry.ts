import { flushSync } from "react-dom";

import { focusFirstInput } from "../focus/focus-first-input";

type PushableField<T> = {
	pushValue: (entry: T) => void;
};

/** Pushes a new entry, expands it, then focuses its first input once rendered. */
export function appendEntry<T extends { id: string }>(
	field: PushableField<T>,
	entry: T,
	expand: (id: string) => void,
) {
	flushSync(() => {
		field.pushValue(entry);
		expand(entry.id);
	});
	focusFirstInput(entry.id);
}
