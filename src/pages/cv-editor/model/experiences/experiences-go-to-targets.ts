import type { CvContent } from "@/entities/cv";
import type { GoToTarget } from "../nav/go-to-target";
import { experienceScanLabel, experiencesOf } from "./experience-fields";

export function experiencesGoToTargets(
	content: CvContent,
	sectionName: string,
): GoToTarget[] {
	const group = { groupId: "experiences", groupLabel: sectionName };
	return [
		{ id: "experiences", label: sectionName, kind: "section", ...group },
		...experiencesOf(content).map(
			(entry, index): GoToTarget => ({
				id: entry.id,
				label: experienceScanLabel(entry, index, sectionName),
				kind: "entry",
				...group,
			}),
		),
	];
}
