import type { CvContent } from "@/entities/cv";
import type { GoToTarget } from "../nav/go-to-target";
import { educationOf, educationScanLabel } from "./education-fields";

export function educationGoToTargets(
	content: CvContent,
	sectionName: string,
): GoToTarget[] {
	const group = { groupId: "education", groupLabel: sectionName };
	return [
		{ id: "education", label: sectionName, kind: "section", ...group },
		...educationOf(content).map(
			(entry, index): GoToTarget => ({
				id: entry.id,
				label: educationScanLabel(entry, index, sectionName),
				kind: "entry",
				...group,
			}),
		),
	];
}
