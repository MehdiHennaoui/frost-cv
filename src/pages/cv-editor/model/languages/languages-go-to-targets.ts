import type { CvContent } from "@/entities/cv";
import type { GoToTarget } from "../nav/go-to-targets";
import { languageScanLabel, languagesOf } from "./language-fields";

export function languagesGoToTargets(
	content: CvContent,
	sectionName: string,
): GoToTarget[] {
	const group = { groupId: "languages", groupLabel: sectionName };
	return [
		{ id: "languages", label: sectionName, kind: "section", ...group },
		...languagesOf(content).map(
			(entry, index): GoToTarget => ({
				id: entry.id,
				label: languageScanLabel(entry, index, sectionName),
				kind: "entry",
				...group,
			}),
		),
	];
}
