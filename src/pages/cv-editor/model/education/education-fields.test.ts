import { describe, expect, it } from "vitest";

import { createEmptyCvContent } from "@/entities/cv";
import { editorFormSchema } from "../form/editor-form-schema";
import type { EditorFormValues } from "../form/editor-form-values";
import {
	editorContentFromValues,
	editorFormValuesOf,
} from "../form/editor-form-values";
import {
	createEmptyEducation,
	educationDateRangeLabel,
	educationOf,
} from "./education-fields";

describe("educationOf", () => {
	it("returns an empty list when education is missing", () => {
		expect(educationOf({})).toEqual([]);
	});

	it("normalizes persisted education entries", () => {
		expect(
			educationOf({
				education: [
					{
						id: "edu-1",
						school: "McGill",
						degree: "B.Sc.",
						location: "Montreal, Canada",
						startMonth: "2016-09",
						endMonth: "2020-05",
						extra: "ignored",
					},
					{
						id: 2,
						school: null,
					},
				],
			}),
		).toEqual([
			{
				id: "edu-1",
				school: "McGill",
				degree: "B.Sc.",
				location: "Montreal, Canada",
				startMonth: "2016-09",
				endMonth: "2020-05",
			},
			{
				id: "",
				school: "",
				degree: "",
				location: "",
				startMonth: "",
				endMonth: "",
			},
		]);
	});
});

describe("saving Education", () => {
	it("writes education without dropping other content", () => {
		const content = createEmptyCvContent();
		content.identity = { firstName: "Ada" };
		const entry = createEmptyEducation();
		entry.school = "McGill";

		const next = editorContentFromValues(content, {
			...editorFormValuesOf({ title: "CV", locale: "en", content }),
			education: [entry],
		});

		expect(next.identity).toMatchObject({ firstName: "Ada" });
		expect(next.education).toEqual([entry]);
		expect(next.experiences).toEqual([]);
	});
});

describe("education dates", () => {
	it("formats ranges and rejects end before start", () => {
		expect(
			educationDateRangeLabel(
				{
					...createEmptyEducation(),
					startMonth: "2016-09",
					endMonth: "2020-05",
				},
				"en",
			),
		).toBe("From Sep 2016 to May 2020");
		expect(
			educationDateRangeLabel(
				{
					...createEmptyEducation(),
					startMonth: "2016-09",
					endMonth: "2020-05",
				},
				"fr",
			),
		).toBe("De sept. 2016 à mai 2020");

		const bad = {
			...createEmptyEducation(),
			startMonth: "2021-06",
			endMonth: "2020-01",
		};
		const result = validate({ education: [bad] });
		expect(result.error?.issues[0]?.message).toBe(
			"cvEditor.education.errors.endBeforeStart",
		);
		expect(result.success).toBe(false);
	});
});

function validate(overrides: Partial<EditorFormValues>) {
	return editorFormSchema.safeParse({
		...editorFormValuesOf({
			title: "CV",
			locale: "en",
			content: createEmptyCvContent(),
		}),
		...overrides,
	});
}
