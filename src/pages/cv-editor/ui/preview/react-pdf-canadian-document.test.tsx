/** @vitest-environment jsdom */

import { Page, pdf } from "@react-pdf/renderer";
import { isValidElement, type ReactElement, type ReactNode } from "react";
import { describe, expect, it } from "vitest";

import { type Cv, createEmptyCvContent } from "@/entities/cv";
import { ReactPdfCanadianDocument } from "./react-pdf-canadian-document";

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

function documentOf(cv: Cv) {
	return ReactPdfCanadianDocument({ cv });
}

function reactPdfTexts(node: ReactNode): string[] {
	if (node == null || typeof node === "boolean") {
		return [];
	}
	if (typeof node === "string" || typeof node === "number") {
		return [String(node)];
	}
	if (Array.isArray(node)) {
		return node.flatMap(reactPdfTexts);
	}
	if (!isValidElement(node)) {
		return [];
	}
	return reactPdfTexts(
		(node as ReactElement<{ children?: ReactNode }>).props.children,
	);
}

function reactPdfPageSizes(node: ReactNode): Array<string | number[]> {
	const sizes: Array<string | number[]> = [];
	const walk = (current: ReactNode) => {
		if (current == null || typeof current === "boolean") {
			return;
		}
		if (Array.isArray(current)) {
			for (const child of current) {
				walk(child);
			}
			return;
		}
		if (!isValidElement(current)) {
			return;
		}
		const el = current as ReactElement<{
			size?: string | number[];
			children?: ReactNode;
		}>;
		if (el.type === Page && el.props.size != null) {
			sizes.push(el.props.size);
		}
		walk(el.props.children);
	};
	walk(node);
	return sizes;
}

describe("ReactPdfCanadianDocument", () => {
	it("uses Letter page and draws no page-number chrome into content", async () => {
		const tree = documentOf(sampleCv());
		expect(reactPdfPageSizes(tree)).toEqual(["LETTER"]);

		const joined = reactPdfTexts(tree).join("\n");
		expect(joined).not.toMatch(/\bpage\s+\d+\b/i);
		expect(joined).not.toMatch(/\d+\s*\/\s*\d+/);

		const blob = await pdf(tree).toBlob();
		const bytes = Buffer.from(await blob.arrayBuffer()).toString("latin1");
		expect(bytes).toMatch(
			/\/MediaBox\s*\[\s*0\s+0\s+612(\.0)?\s+792(\.0)?\s*\]/,
		);
	});

	it("renders experiences with Present and TipTap body text", () => {
		const tree = documentOf(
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

		const texts = reactPdfTexts(tree);
		expect(texts).toContain("Ada Lovelace");
		expect(texts).toContain("Analyst");
		expect(texts).toContain("engines");
		expect(texts).toContain("Engineer");
		expect(texts).toContain("Acme, Montreal");
		expect(texts).toContain("From Jan 2020 to Present");
		expect(texts).toContain("Shipped features");
	});

	it("uses CV locale labels (Présent / French section titles)", () => {
		const tree = documentOf(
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

		const texts = reactPdfTexts(tree);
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
		const instance = pdf(documentOf(sampleCv({ content })));
		instance.updateContainer(documentOf(sampleCv({ content, locale: "fr" })));

		const texts = pdfNodeTexts(instance.container.document);
		expect(texts).toContain("Expériences");
		expect(texts).toContain("De janv. 2020 à Présent");
		expect(texts).not.toContain("Experiences");
		expect(texts).toContain("Engineer");
		expect(texts).toContain("Shipped features");
	});

	it("follows saved section order including custom sections", () => {
		const tree = documentOf(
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

		const texts = reactPdfTexts(tree);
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
			content: {
				...createEmptyCvContent(),
				sectionOrder: ["identity", "languages", "experiences", "education"],
			},
		});
		const instance = pdf(documentOf(initial));
		instance.updateContainer(documentOf(reordered));

		const titles = pdfNodeTexts(instance.container.document).filter((text) =>
			["Experiences", "Education", "Languages"].includes(text),
		);
		expect(titles).toEqual(["Languages", "Experiences", "Education"]);
	});

	it("names the PDF metadata after the CV title, including after a title-only update", async () => {
		const instance = pdf(documentOf(sampleCv({ title: "CV Québec 2026" })));
		const metadataTitle = async () => {
			const source = Buffer.from(
				await (await instance.toBlob()).arrayBuffer(),
			).toString("latin1");
			const ref = source.match(/\/Title (\d+) 0 R/)?.[1];
			return source.match(new RegExp(`\n${ref} 0 obj\n\\((.*)\\)\n`))?.[1];
		};

		expect(await metadataTitle()).toBe("cv-quebec-2026");

		instance.updateContainer(documentOf(sampleCv({ title: "Backend CV" })));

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
		const instance = pdf(documentOf(sampleCv({ content })));
		instance.updateContainer(documentOf(sampleCv({ content: swapped })));

		const titles = pdfNodeTexts(instance.container.document).filter(
			(text) => text === "First" || text === "Second",
		);
		expect(titles).toEqual(["Second", "First"]);
	});
});

function pdfNodeTexts(node: {
	value?: string;
	children?: Array<{ value?: string; children?: unknown[] }>;
}): string[] {
	if (!node) {
		return [];
	}
	if (typeof node.value === "string") {
		return [node.value];
	}
	if (!Array.isArray(node.children)) {
		return [];
	}
	return node.children.flatMap((child) =>
		pdfNodeTexts(child as { value?: string; children?: never[] }),
	);
}
