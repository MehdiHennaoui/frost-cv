import { describe, expect, it } from "vitest";

import { createEmptyCvContent } from "@/entities/cv";
import { editorFormSchema } from "../form/editor-form-schema";
import type { EditorFormValues } from "../form/editor-form-values";
import {
	editorContentFromValues,
	editorFormValuesOf,
} from "../form/editor-form-values";
import {
	createEmptyExperience,
	experienceDateRangeLabel,
	experiencesOf,
} from "./experience-fields";

describe("experiencesOf", () => {
	it("returns an empty list when experiences are missing", () => {
		expect(experiencesOf({})).toEqual([]);
	});

	it("normalizes persisted experience entries", () => {
		expect(
			experiencesOf({
				experiences: [
					{
						id: "exp-1",
						jobTitle: "Engineer",
						company: "Acme",
						location: "Montreal",
						startMonth: "2020-01",
						endMonth: "2021-06",
						isCurrent: false,
						description: "<p>Built stuff</p>",
						extra: "ignored",
					},
					{
						id: 2,
						jobTitle: null,
						isCurrent: true,
					},
				],
			}),
		).toEqual([
			{
				id: "exp-1",
				jobTitle: "Engineer",
				company: "Acme",
				location: "Montreal",
				startMonth: "2020-01",
				endMonth: "2021-06",
				isCurrent: false,
				description: "<p>Built stuff</p>",
			},
			{
				id: "",
				jobTitle: "",
				company: "",
				location: "",
				startMonth: "",
				endMonth: "",
				isCurrent: true,
				description: "",
			},
		]);
	});
});

describe("saving Experiences", () => {
	it("writes experiences without dropping other content", () => {
		const content = createEmptyCvContent();
		content.identity = { firstName: "Ada" };
		const entry = createEmptyExperience();
		entry.jobTitle = "Dev";

		const next = editorContentFromValues(content, {
			...editorFormValuesOf({ title: "CV", locale: "en", content }),
			experiences: [entry],
		});

		expect(next.identity).toMatchObject({ firstName: "Ada" });
		expect(next.experiences).toEqual([entry]);
		expect(next.education).toEqual([]);
	});
});

describe("experience dates", () => {
	it("formats ranges using the CV locale and present label", () => {
		expect(
			experienceDateRangeLabel(
				{
					...createEmptyExperience(),
					startMonth: "2020-01",
					endMonth: "2021-06",
					isCurrent: false,
				},
				"en",
				"Present",
			),
		).toBe("From Jan 2020 to Jun 2021");

		expect(
			experienceDateRangeLabel(
				{
					...createEmptyExperience(),
					startMonth: "2020-01",
					isCurrent: true,
				},
				"fr",
				"Présent",
			),
		).toBe("De janv. 2020 à Présent");
	});

	it("rejects end before start unless current", () => {
		const entry = {
			...createEmptyExperience(),
			startMonth: "2021-06",
			endMonth: "2020-01",
		};
		const result = validate({ experiences: [entry] });
		expect(result.error?.issues[0]?.message).toBe(
			"cvEditor.experiences.errors.endBeforeStart",
		);
		expect(result.success).toBe(false);
		expect(
			validate({ experiences: [{ ...entry, isCurrent: true }] }).success,
		).toBe(true);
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
