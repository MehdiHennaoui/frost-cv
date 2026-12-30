import type { CvContent, CvLocale } from "@/entities/cv";
import { entriesOf, readString } from "../entries/entry-list";
import { monthDateRangeLabel } from "../helpers/month-year";

export type EducationEntry = {
	id: string;
	school: string;
	degree: string;
	/** City / country as a single free-text line. */
	location: string;
	/** `YYYY-MM` from `<input type="month">`, or empty. */
	startMonth: string;
	endMonth: string;
};

const EMPTY: EducationEntry = {
	id: "",
	school: "",
	degree: "",
	location: "",
	startMonth: "",
	endMonth: "",
};

function readEducation(raw: unknown): EducationEntry {
	if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
		return { ...EMPTY };
	}
	const entry = raw as Record<string, unknown>;
	return {
		id: readString(entry.id),
		school: readString(entry.school),
		degree: readString(entry.degree),
		location: readString(entry.location),
		startMonth: readString(entry.startMonth),
		endMonth: readString(entry.endMonth),
	};
}

export function createEmptyEducation(): EducationEntry {
	return {
		...EMPTY,
		id: crypto.randomUUID(),
	};
}

export function educationOf(content: CvContent): EducationEntry[] {
	return entriesOf(content, "education", readEducation);
}

export function educationDateRangeLabel(
	entry: EducationEntry,
	locale: CvLocale,
): string {
	return monthDateRangeLabel(entry, { locale });
}
