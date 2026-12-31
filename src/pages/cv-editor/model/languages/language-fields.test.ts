import { describe, expect, it } from "vitest";

import { createEmptyCvContent } from "@/entities/cv";
import {
	editorContentFromValues,
	editorFormValuesOf,
} from "../form/editor-form-values";
import { createEmptyLanguage, languagesOf } from "./language-fields";

describe("languagesOf", () => {
	it("returns an empty list when languages is missing", () => {
		expect(languagesOf({})).toEqual([]);
	});

	it("normalizes persisted language entries", () => {
		expect(
			languagesOf({
				languages: [
					{
						id: "lang-1",
						language: "French",
						level: "Fluent",
						extra: "ignored",
					},
					{
						id: 2,
						language: null,
					},
				],
			}),
		).toEqual([
			{
				id: "lang-1",
				language: "French",
				level: "Fluent",
			},
			{
				id: "",
				language: "",
				level: "",
			},
		]);
	});
});

describe("saving Languages", () => {
	it("writes languages without dropping other content", () => {
		const content = createEmptyCvContent();
		content.identity = { firstName: "Ada" };
		const entry = createEmptyLanguage();
		entry.language = "English";

		const next = editorContentFromValues(content, {
			...editorFormValuesOf({ title: "CV", locale: "en", content }),
			languages: [entry],
		});

		expect(next.identity).toMatchObject({ firstName: "Ada" });
		expect(next.languages).toEqual([entry]);
		expect(next.education).toEqual([]);
	});
});
