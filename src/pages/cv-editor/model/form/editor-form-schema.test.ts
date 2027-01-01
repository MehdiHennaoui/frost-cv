import { describe, expect, it } from "vitest";

import { createEmptyCvContent } from "@/entities/cv";
import { createEmptyExperience } from "../experiences/experience-fields";
import { editorFormSchema } from "./editor-form-schema";
import { editorFormValuesOf } from "./editor-form-values";

describe("month ranges", () => {
	it("accepts equal months and current roles", () => {
		expect(validate("2020-01", "2020-01").success).toBe(true);
		expect(validate("2021-06", "2020-01", true).success).toBe(true);
		expect(validate("2020-01", "").success).toBe(true);
	});

	it("rejects end before start", () => {
		expect(validate("2021-06", "2020-01").success).toBe(false);
	});
});

function validate(startMonth: string, endMonth: string, isCurrent = false) {
	return editorFormSchema.safeParse({
		...editorFormValuesOf({
			title: "CV",
			locale: "en",
			content: createEmptyCvContent(),
		}),
		experiences: [
			{ ...createEmptyExperience(), startMonth, endMonth, isCurrent },
		],
	});
}
