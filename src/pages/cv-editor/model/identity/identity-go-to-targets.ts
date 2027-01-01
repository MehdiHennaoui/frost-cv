import type { GoToTarget } from "../nav/go-to-target";

export function identityGoToTargets(sectionName: string): GoToTarget[] {
	return [
		{
			id: "identity",
			label: sectionName,
			kind: "section",
			groupId: "identity",
			groupLabel: sectionName,
		},
	];
}
