import {
	type CvContent,
	customSectionIdFromKey,
	isCustomSectionKey,
	sectionOrderOf,
} from "@/entities/cv";
import { educationGoToTargets } from "../education/education-go-to-targets";
import { experiencesGoToTargets } from "../experiences/experiences-go-to-targets";
import { languagesGoToTargets } from "../languages/languages-go-to-targets";
import { customSectionOf } from "../sections/custom-section-fields";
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
			const label = labels.identity;
			targets.push({
				id: "identity",
				label,
				kind: "section",
				groupId: "identity",
				groupLabel: label,
			});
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
			const id = customSectionIdFromKey(key);
			const section = customSectionOf(content, id);
			const groupLabel = section?.title.trim() || labels.untitledCustom;
			targets.push({
				id,
				label: groupLabel,
				kind: "section",
				groupId: id,
				groupLabel,
			});
		}
	}

	return targets;
}
