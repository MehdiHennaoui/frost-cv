import { describe, expect, it } from "vitest";

import {
	editorContentFromValues,
	editorFormValuesOf,
} from "../form/editor-form-values";
import { identityFieldsOf } from "./identity-fields";

describe("identityFieldsOf", () => {
	it("reads string fields from persisted identity", () => {
		expect(
			identityFieldsOf({
				identity: { firstName: "Ada", lastName: "Lovelace", jobTitle: 1 },
			}),
		).toMatchObject({
			firstName: "Ada",
			lastName: "Lovelace",
			jobTitle: "",
		});
	});

	it("returns empty fields when identity is missing", () => {
		expect(identityFieldsOf({}).firstName).toBe("");
	});
});

describe("saving Identity", () => {
	it("replaces identity and keeps other content keys", () => {
		const content = {
			identity: {},
			experiences: [{ id: "1" }],
			sectionOrder: ["identity"],
		};

		const next = editorContentFromValues(content, {
			...editorFormValuesOf({ title: "CV", locale: "en", content }),
			identity: {
				firstName: "Ada",
				lastName: "Lovelace",
				jobTitle: "Analyst",
				email: "ada@example.com",
				phone: "",
				postalCode: "",
				linkedin: "",
				github: "",
				website: "",
				description: "<p>Hi</p>",
			},
		});

		expect(next.experiences).toMatchObject([{ id: "1" }]);
		expect(next.identity).toEqual({
			firstName: "Ada",
			lastName: "Lovelace",
			jobTitle: "Analyst",
			email: "ada@example.com",
			phone: "",
			postalCode: "",
			linkedin: "",
			github: "",
			website: "",
			description: "<p>Hi</p>",
		});
	});
});
