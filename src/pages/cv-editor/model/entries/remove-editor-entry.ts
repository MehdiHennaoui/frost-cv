import type { EditorFormValues } from "../form/editor-form-values";
import type { EditorFormApi } from "../form/use-editor-form-autosave";

export type EntryListKey = {
	[K in keyof EditorFormValues]: EditorFormValues[K] extends { id: string }[]
		? K
		: never;
}[keyof EditorFormValues];

export function removeEditorEntry(
	form: EditorFormApi,
	listKey: EntryListKey,
	entryId: string,
	afterRemove?: () => void,
) {
	const list = form.state.values[listKey];
	const index = list.findIndex((item) => item.id === entryId);
	if (index < 0) {
		return;
	}
	void form.removeFieldValue(listKey, index).then(() => {
		afterRemove?.();
	});
}
