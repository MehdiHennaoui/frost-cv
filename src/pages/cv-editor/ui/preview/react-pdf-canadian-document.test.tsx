/** @vitest-environment jsdom */

import { describe, expect, it } from "vitest";

import { type Cv, createEmptyCvContent } from "@/entities/cv";
import { renderPdf } from "./rendered-pdf.test-helper";

/** US Letter, 8.5 x 11 in, in PDF points (72 per inch). */
const LETTER_MEDIA_BOX = /\/MediaBox\s*\[\s*0\s+0\s+612(\.0)?\s+792(\.0)?\s*\]/;

function sampleCv(overrides: Partial<Cv> = {}): Cv {
	return {
		id: "cv-1",
		title: "Frontend CV",
		locale: "en",
		content: createEmptyCvContent(),
		createdAt: 1,
		updatedAt: 1,
		...overrides,
	};
}

describe("ReactPdfCanadianDocument", () => {
	it("uses Letter page and draws no page-number chrome into content", async () => {
		const document = renderPdf(sampleCv());
		const joined = document.texts().join("\n");
		expect(joined).not.toMatch(/\bpage\s+\d+\b/i);
		expect(joined).not.toMatch(/\d+\s*\/\s*\d+/);

		const blob = await document.toBlob();
		const bytes = Buffer.from(await blob.arrayBuffer()).toString("latin1");
		expect(bytes).toMatch(LETTER_MEDIA_BOX);
	});

	it("renders experiences with Present and TipTap body text", () => {
		const document = renderPdf(
			sampleCv({
				content: {
					...createEmptyCvContent(),
					identity: {
						firstName: "Ada",
						lastName: "Lovelace",
						jobTitle: "Analyst",
						description: "<p>Built <strong>engines</strong></p>",
					},
					experiences: [
						{
							id: "exp-1",
							jobTitle: "Engineer",
							company: "Acme",
							location: "Montreal",
							startMonth: "2020-01",
							endMonth: "",
							isCurrent: true,
							description: "<p>Shipped features</p>",
						},
					],
				},
			}),
		);

		const texts = document.texts();
		expect(texts).toContain("Ada Lovelace");
		expect(texts).toContain("Analyst");
		expect(texts).toContain("engines");
		expect(texts).toContain("Engineer");
		expect(texts).toContain("Acme, Montreal");
		expect(texts).toContain("From Jan 2020 to Present");
		expect(texts).toContain("Shipped features");
	});

	it("uses CV locale labels (Présent / French section titles)", () => {
		const document = renderPdf(
			sampleCv({
				locale: "fr",
				content: {
					...createEmptyCvContent(),
					experiences: [
						{
							id: "exp-1",
							jobTitle: "Ingénieure",
							company: "Acme",
							location: "",
							startMonth: "2020-01",
							endMonth: "",
							isCurrent: true,
							description: "",
						},
					],
				},
			}),
		);

		const texts = document.texts();
		expect(texts).toContain("De janv. 2020 à Présent");
		expect(texts).toContain("Expériences");
		expect(texts).toContain("Formation");
		expect(texts).toContain("Langues");
	});

	it("relabels an already rendered preview when the CV locale changes, not the typed text", () => {
		const content = {
			...createEmptyCvContent(),
			experiences: [
				{
					id: "exp-1",
					jobTitle: "Engineer",
					company: "Acme",
					location: "",
					startMonth: "2020-01",
					endMonth: "",
					isCurrent: true,
					description: "<p>Shipped features</p>",
				},
			],
		};
		const instance = renderPdf(sampleCv({ content }));
		instance.update(sampleCv({ content, locale: "fr", updatedAt: 2 }));

		const texts = instance.texts();
		expect(texts).toContain("Expériences");
		expect(texts).toContain("De janv. 2020 à Présent");
		expect(texts).not.toContain("Experiences");
		expect(texts).toContain("Engineer");
		expect(texts).toContain("Shipped features");
	});

	it("follows saved section order including custom sections", () => {
		const document = renderPdf(
			sampleCv({
				content: {
					...createEmptyCvContent(),
					customSections: [
						{
							id: "c1",
							title: "Skills",
							description: "<p>Rust</p><script>alert(1)</script>",
						},
					],
					sectionOrder: [
						"identity",
						"education",
						"languages",
						"experiences",
						"custom:c1",
					],
				},
			}),
		);

		const texts = document.texts();
		const education = texts.indexOf("Education");
		const languages = texts.indexOf("Languages");
		const experiences = texts.indexOf("Experiences");
		const skills = texts.indexOf("Skills");
		expect(education).toBeGreaterThanOrEqual(0);
		expect(languages).toBeGreaterThan(education);
		expect(experiences).toBeGreaterThan(languages);
		expect(skills).toBeGreaterThan(experiences);
		expect(texts).toContain("Rust");
		expect(texts.join("")).not.toContain("alert");
	});

	it("keeps section order after an in-place preview update", () => {
		const initial = sampleCv();
		const reordered = sampleCv({
			updatedAt: 2,
			content: {
				...createEmptyCvContent(),
				sectionOrder: ["identity", "languages", "experiences", "education"],
			},
		});
		const instance = renderPdf(initial);
		instance.update(reordered);

		const titles = instance
			.texts()
			.filter((text) =>
				["Experiences", "Education", "Languages"].includes(text),
			);
		expect(titles).toEqual(["Languages", "Experiences", "Education"]);
	});

	it("updates Identity and a Custom Section in an already rendered preview", () => {
		const contentWith = (firstName: string, title: string, body: string) => {
			const empty = createEmptyCvContent();
			return {
				...empty,
				identity: { firstName },
				customSections: [{ id: "c1", title, description: `<p>${body}</p>` }],
				sectionOrder: ["identity", "custom:c1"],
			};
		};
		const instance = renderPdf(
			sampleCv({ content: contentWith("Ada", "Skills", "Rust") }),
		);
		instance.update(
			sampleCv({
				content: contentWith("Grace", "Awards", "COBOL"),
				updatedAt: 2,
			}),
		);

		const texts = instance.texts();
		expect(texts).toEqual(expect.arrayContaining(["Grace", "Awards", "COBOL"]));
		expect(texts).not.toContain("Ada");
		expect(texts).not.toContain("Skills");
		expect(texts).not.toContain("Rust");
	});

	it("names the PDF metadata after the CV title, including after a title-only update", async () => {
		const instance = renderPdf(sampleCv({ title: "CV Québec 2026" }));
		const metadataTitle = async () => {
			const source = Buffer.from(
				await (await instance.toBlob()).arrayBuffer(),
			).toString("latin1");
			const ref = source.match(/\/Title (\d+) 0 R/)?.[1];
			return source.match(new RegExp(`\n${ref} 0 obj\n\\((.*)\\)\n`))?.[1];
		};

		expect(await metadataTitle()).toBe("cv-quebec-2026");

		instance.update(sampleCv({ title: "Backend CV", updatedAt: 2 }));

		expect(await metadataTitle()).toBe("backend-cv");
	});

	it("keeps entry order after an in-place preview update", () => {
		const experiences = [
			{
				id: "exp-1",
				jobTitle: "First",
				company: "",
				location: "",
				startMonth: "",
				endMonth: "",
				isCurrent: false,
				description: "",
			},
			{
				id: "exp-2",
				jobTitle: "Second",
				company: "",
				location: "",
				startMonth: "",
				endMonth: "",
				isCurrent: false,
				description: "",
			},
		];
		const content = { ...createEmptyCvContent(), experiences };
		const swapped = {
			...content,
			experiences: [experiences[1], experiences[0]],
		};
		const instance = renderPdf(sampleCv({ content }));
		instance.update(sampleCv({ content: swapped, updatedAt: 2 }));

		const titles = instance
			.texts()
			.filter((text) => text === "First" || text === "Second");
		expect(titles).toEqual(["Second", "First"]);
	});
});
