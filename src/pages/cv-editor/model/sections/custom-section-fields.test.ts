import { describe, expect, it, vi } from "vitest";

import { createEmptyCvContent, sectionOrderOf } from "@/entities/cv";
import {
	editorContentFromValues,
	editorFormValuesOf,
} from "../form/editor-form-values";
import {
	addCustomSection,
	customSectionOf,
	customSectionsOf,
} from "./custom-section-fields";

const ID_A = "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa" as ReturnType<
	typeof crypto.randomUUID
>;

describe("customSectionsOf", () => {
	it("returns an empty list when customSections is missing", () => {
		expect(customSectionsOf({})).toEqual([]);
	});

	it("reads title and description strings", () => {
		expect(
			customSectionsOf({
				customSections: [
					{ id: "c1", title: "Skills", description: "<p>Rust</p>" },
					{ id: 2, title: null },
				],
			}),
		).toEqual([
			{ id: "c1", title: "Skills", description: "<p>Rust</p>" },
			{ id: "", title: "", description: "" },
		]);
	});
});

describe("addCustomSection", () => {
	it("appends a section and a top-level custom:<id> order entry", () => {
		vi.spyOn(crypto, "randomUUID").mockReturnValue(ID_A);
		const content = createEmptyCvContent();
		const { content: next, section } = addCustomSection(content);

		expect(section).toEqual({
			id: ID_A,
			title: "",
			description: "",
		});
		expect(customSectionsOf(next)).toEqual([section]);
		expect(sectionOrderOf(next)).toEqual([
			"identity",
			"experiences",
			"education",
			"languages",
			`custom:${ID_A}`,
		]);
	});
});

describe("saving a Custom Section", () => {
	it("patches one section without dropping siblings", () => {
		const content = {
			...createEmptyCvContent(),
			customSections: [
				{ id: "a", title: "A", description: "" },
				{ id: "b", title: "B", description: "" },
			],
			sectionOrder: [
				"identity",
				"experiences",
				"education",
				"languages",
				"custom:a",
				"custom:b",
			],
		};

		const values = editorFormValuesOf({ title: "CV", locale: "en", content });
		values.customSections[0] = {
			id: "a",
			title: "Skills",
			description: "<p>Go</p>",
		};

		const next = editorContentFromValues(content, values);

		expect(customSectionOf(next, "a")).toEqual({
			id: "a",
			title: "Skills",
			description: "<p>Go</p>",
		});
		expect(customSectionOf(next, "b")?.title).toBe("B");
	});
});
