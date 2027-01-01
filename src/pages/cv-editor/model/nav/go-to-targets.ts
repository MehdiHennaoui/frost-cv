import {
	type CvContent,
	customSectionIdFromKey,
	isCustomSectionKey,
	sectionOrderOf,
} from "@/entities/cv";
import { customSectionGoToTargets } from "../custom-sections/custom-section-go-to-targets";
import { educationGoToTargets } from "../education/education-go-to-targets";
import { experiencesGoToTargets } from "../experiences/experiences-go-to-targets";
import { identityGoToTargets } from "../identity/identity-go-to-targets";
import { languagesGoToTargets } from "../languages/languages-go-to-targets";
import type { GoToTarget } from "./go-to-target";

export type GoToSectionLabels = {
	cvSettings: string;
	cvTitle: string;
	cvLocale: string;
	identity: string;
	experiences: string;
	education: string;
	languages: string;
	untitledCustom: string;
};

/** shortcut: labels from persisted content, not live drafts — upgrade if palette must match mid-edit headers */
export function buildGoToTargets(
	content: CvContent,
	labels: GoToSectionLabels,
): GoToTarget[] {
	const settings = { groupId: "cv-settings", groupLabel: labels.cvSettings };
	const targets: GoToTarget[] = [
		{
			id: "cv-settings",
			label: labels.cvSettings,
			kind: "section",
			...settings,
		},
		{ id: "cv-title-input", label: labels.cvTitle, kind: "entry", ...settings },
		{
			id: "cv-locale-select",
			label: labels.cvLocale,
			kind: "entry",
			...settings,
		},
	];

	for (const key of sectionOrderOf(content)) {
		if (key === "identity") {
			targets.push(...identityGoToTargets(labels.identity));
			continue;
		}

		if (key === "experiences") {
			targets.push(...experiencesGoToTargets(content, labels.experiences));
			continue;
		}

		if (key === "education") {
			targets.push(...educationGoToTargets(content, labels.education));
			continue;
		}

		if (key === "languages") {
			targets.push(...languagesGoToTargets(content, labels.languages));
			continue;
		}

		if (isCustomSectionKey(key)) {
			targets.push(
				...customSectionGoToTargets(
					content,
					customSectionIdFromKey(key),
					labels.untitledCustom,
				),
			);
		}
	}

	return targets;
}
