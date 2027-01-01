import {
	type CvContent,
	type CvLocale,
	cvContentSchema,
	type ExperienceEntry,
} from "@/entities/cv";
import { emptyEntryOf, entriesOf, readEntry } from "../entries/entry-list";
import { entryScanLabel } from "../entries/entry-scan-label";
import { monthDateRangeLabel } from "../helpers/month-year";

const EMPTY = emptyEntryOf(cvContentSchema.shape.experiences.element);

export function createEmptyExperience(): ExperienceEntry {
	return {
		...EMPTY,
		id: crypto.randomUUID(),
	};
}

export function experiencesOf(content: CvContent): ExperienceEntry[] {
	return entriesOf(content, "experiences", (raw) => readEntry(raw, EMPTY));
}

export function experienceDateRangeLabel(
	entry: ExperienceEntry,
	locale: CvLocale,
	presentLabel: string,
): string {
	return monthDateRangeLabel(entry, { locale, presentLabel });
}

export function experienceScanLabel(
	entry: ExperienceEntry,
	index: number,
	sectionName: string,
): string {
	return entryScanLabel(
		index + 1,
		[entry.jobTitle, entry.company],
		sectionName,
	);
}
