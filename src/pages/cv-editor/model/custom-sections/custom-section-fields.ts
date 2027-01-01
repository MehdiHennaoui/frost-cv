import {
	type CustomSection,
	type CvContent,
	customSectionKey,
	cvContentSchema,
	sectionOrderOf,
} from "@/entities/cv";
import {
	emptyEntryOf,
	entriesOf,
	readEntry,
	withContentEntries,
} from "../entries/entry-list";

const EMPTY = emptyEntryOf(cvContentSchema.shape.customSections.element);

export function customSectionsOf(content: CvContent): CustomSection[] {
	return entriesOf(content, "customSections", (raw) => readEntry(raw, EMPTY));
}

export function customSectionOf(
	content: CvContent,
	id: string,
): CustomSection | undefined {
	return customSectionsOf(content).find((section) => section.id === id);
}

/** The title to show, which falls back to a placeholder while it is blank. */
export function customSectionTitle(
	section: CustomSection | undefined,
	untitledName: string,
): string {
	return section?.title.trim() || untitledName;
}

export function addCustomSection(content: CvContent): {
	content: CvContent;
	section: CustomSection;
} {
	const section = { ...EMPTY, id: crypto.randomUUID() };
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
