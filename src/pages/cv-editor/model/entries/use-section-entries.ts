import { useEditorForm, useEditorValues } from "../form/editor-form-context";
import type { EditorFormValues } from "../form/editor-form-values";
import { appendEntry } from "./append-entry";
import { type EntryListKey, removeEditorEntry } from "./remove-editor-entry";

/** Autosave only fires while the matching array `form.Field` is mounted by the caller. */
export function useSectionEntries<K extends EntryListKey>(listKey: K) {
	type Entry = EditorFormValues[K][number];

	const form = useEditorForm();
	const entries: Entry[] = useEditorValues()[listKey];

	function addEntry(entry: Entry, expand: (id: string) => void) {
		appendEntry(
			{
				// TanStack cannot resolve the item type of a generic field name.
				pushValue: (value: Entry) =>
					form.pushFieldValue(listKey, value as never),
			},
			entry,
			expand,
		);
	}

	function moveEntry(id: string, toIndex: number) {
		const fromIndex = entries.findIndex((entry) => entry.id === id);
		if (fromIndex < 0 || fromIndex === toIndex) {
			return;
		}
		form.moveFieldValues(listKey, fromIndex, toIndex);
	}

	function removeEntry(id: string) {
		removeEditorEntry(form, listKey, id);
	}

	return { entries, addEntry, moveEntry, removeEntry };
}
