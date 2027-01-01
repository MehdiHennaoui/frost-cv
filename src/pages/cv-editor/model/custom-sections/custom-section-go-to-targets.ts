import type { CvContent } from "@/entities/cv";
import type { GoToTarget } from "../nav/go-to-target";
import { customSectionOf, customSectionTitle } from "./custom-section-fields";

export function customSectionGoToTargets(
	content: CvContent,
	sectionId: string,
	untitledName: string,
): GoToTarget[] {
	const label = customSectionTitle(
		customSectionOf(content, sectionId),
		untitledName,
	);
	return [
		{
			id: sectionId,
			label,
			kind: "section",
			groupId: sectionId,
			groupLabel: label,
		},
	];
}
