import {
	type CvContent,
	type CvLocale,
	cvContentSchema,
	type EducationEntry,
} from "@/entities/cv";
import { emptyEntryOf, entriesOf, readEntry } from "../entries/entry-list";
import { entryScanLabel } from "../entries/entry-scan-label";
import { monthDateRangeLabel } from "../helpers/month-year";

const EMPTY = emptyEntryOf(cvContentSchema.shape.education.element);

export function createEmptyEducation(): EducationEntry {
	return {
		...EMPTY,
		id: crypto.randomUUID(),
	};
}

export function educationOf(content: CvContent): EducationEntry[] {
	return entriesOf(content, "education", (raw) => readEntry(raw, EMPTY));
}

export function educationDateRangeLabel(
	entry: EducationEntry,
	locale: CvLocale,
): string {
	return monthDateRangeLabel(entry, { locale });
}

export function educationScanLabel(
	entry: EducationEntry,
	index: number,
	sectionName: string,
): string {
	return entryScanLabel(index + 1, [entry.degree, entry.school], sectionName);
}
