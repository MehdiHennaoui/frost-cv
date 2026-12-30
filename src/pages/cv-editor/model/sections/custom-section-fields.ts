import {
	type CvContent,
	customSectionKey,
	sectionOrderOf,
} from "@/entities/cv";
import {
	entriesOf,
	readString,
	withContentEntries,
} from "../entries/entry-list";

export type CustomSection = {
	id: string;
	title: string;
	description: string;
};

const EMPTY: CustomSection = {
	id: "",
	title: "",
	description: "",
};

function readCustomSection(raw: unknown): CustomSection {
	if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
		return { ...EMPTY };
	}
	const entry = raw as Record<string, unknown>;
	return {
		id: readString(entry.id),
		title: readString(entry.title),
		description: readString(entry.description),
	};
}

export function createEmptyCustomSection(): CustomSection {
	return {
		...EMPTY,
		id: crypto.randomUUID(),
	};
}

export function customSectionsOf(content: CvContent): CustomSection[] {
	return entriesOf(content, "customSections", readCustomSection);
}

export function customSectionOf(
	content: CvContent,
	id: string,
): CustomSection | undefined {
	return customSectionsOf(content).find((section) => section.id === id);
}

export function addCustomSection(content: CvContent): {
	content: CvContent;
	section: CustomSection;
} {
	const section = createEmptyCustomSection();
	const customSections = [...customSectionsOf(content), section];
	const sectionOrder = [
		...sectionOrderOf(content),
		customSectionKey(section.id),
	];
	return {
		content: {
			...withCustomSections(content, customSections),
			sectionOrder,
		},
		section,
	};
}

function withCustomSections(
	content: CvContent,
	customSections: CustomSection[],
): CvContent {
	return withContentEntries(content, "customSections", customSections);
}
