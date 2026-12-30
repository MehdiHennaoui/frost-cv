import { readFile } from "node:fs/promises";
import { expect, type Page, test } from "@playwright/test";

import { flushEditorPersist, reloadEditor } from "./helpers/preview";

test.describe("CV editor", () => {
	test("shows the not-found page for an unknown CV URL", async ({ page }) => {
		await page.goto("/cvs/unknown-cv");

		await expect(
			page.getByRole("heading", { name: "We can't find this page" }),
		).toBeVisible({ timeout: 15_000 });
		await expect(
			page.getByRole("heading", { level: 1, name: "Page not found" }),
		).toBeVisible();
		await expect(
			page.getByRole("button", { name: "Toggle sidebar" }),
		).toHaveCount(0);
		await expect(page).toHaveURL(/\/cvs\/unknown-cv$/);
	});

	test("jumps to a section chosen in the Go to palette", async ({ page }) => {
		await createCv(page, "E2E Go To CV");

		const sidebar = page.getByTestId("app-sidebar-portal");
		const addLanguage = sidebar.getByRole("button", { name: "Add language" });
		await expect(addLanguage).not.toBeInViewport();

		await sidebar.getByRole("button", { name: "Go to section" }).click();
		await page.getByRole("option", { name: "Languages" }).click();

		await expect(addLanguage).toBeInViewport();
	});

	test("exports the CV as a JSON file", async ({ page }) => {
		await createCv(page, "E2E Export CV");

		const sidebar = page.getByTestId("app-sidebar-portal");
		await sidebar.getByLabel("First name").fill("Ada");
		await flushEditorPersist(page);

		// Headless Chromium also downloads the PDF preview.
		const downloading = page.waitForEvent("download", (download) =>
			download.suggestedFilename().endsWith(".json"),
		);
		await sidebar.getByRole("button", { name: "Export CV" }).click();
		const download = await downloading;

		expect(download.suggestedFilename()).toBe("e2e-export-cv.json");
		expect(
			JSON.parse(await readFile(await download.path(), "utf8")),
		).toMatchObject({
			title: "E2E Export CV",
			locale: "en",
			content: { identity: { firstName: "Ada" } },
		});
	});

	test("replaces the CV from a JSON file and keeps it after reload", async ({
		page,
	}) => {
		await createCv(page, "E2E Replace CV");

		const sidebar = page.getByTestId("app-sidebar-portal");
		await sidebar.getByLabel("First name").fill("Ada");
		await flushEditorPersist(page);

		await sidebar.getByRole("button", { name: "Replace CV" }).click();
		const dialog = page.getByRole("dialog");
		await dialog.getByLabel("Choose file").setInputFiles({
			name: "cv.json",
			mimeType: "application/json",
			buffer: Buffer.from(JSON.stringify(importedCv)),
		});
		await dialog.getByRole("button", { name: "Replace CV" }).click();

		await expect(sidebar.getByLabel("First name")).toHaveValue("Grace");
		await expect(sidebar.getByLabel("CV title")).toHaveValue("E2E Imported CV");
		await expect(sidebar.getByLabel("CV locale")).toHaveValue("fr");
		await expect(
			page.getByRole("heading", { level: 1, name: "E2E Imported CV" }),
		).toBeVisible();

		await reloadEditor(page);
		await expect(sidebar.getByLabel("First name")).toHaveValue("Grace");
		await expect(sidebar.getByLabel("CV title")).toHaveValue("E2E Imported CV");
		await expect(sidebar.getByLabel("CV locale")).toHaveValue("fr");
	});
});

const importedCv = {
	schemaVersion: 1,
	title: "E2E Imported CV",
	locale: "fr",
	content: {
		identity: {
			firstName: "Grace",
			lastName: "Hopper",
			jobTitle: "",
			email: "",
			phone: "",
			postalCode: "",
			linkedin: "",
			github: "",
			website: "",
			description: "",
		},
		experiences: [],
		education: [],
		languages: [],
		customSections: [],
		sectionOrder: ["identity", "experiences", "education", "languages"],
	},
};

async function createCv(page: Page, title: string) {
	await page.goto("/cvs");
	await page.getByRole("button", { name: "Create new CV" }).click();
	await page.getByLabel("Title").fill(title);
	await page.getByRole("button", { name: "Create CV" }).click();
	await expect(page).toHaveURL(/\/cvs\/[^/]+/);
}
