import {
	type CvContent,
	cvContentSchema,
	type LanguageEntry,
} from "@/entities/cv";
import { emptyEntryOf, entriesOf, readEntry } from "../entries/entry-list";
import { entryScanLabel } from "../entries/entry-scan-label";

const EMPTY = emptyEntryOf(cvContentSchema.shape.languages.element);

export function languagesOf(content: CvContent): LanguageEntry[] {
	return entriesOf(content, "languages", (raw) => readEntry(raw, EMPTY));
}

export function createEmptyLanguage(): LanguageEntry {
	return {
		...EMPTY,
		id: crypto.randomUUID(),
	};
}

export function languageScanLabel(
	entry: LanguageEntry,
	index: number,
	sectionName: string,
): string {
	return entryScanLabel(index + 1, [entry.language], sectionName);
}
