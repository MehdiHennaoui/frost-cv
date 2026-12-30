import { expect, test } from "@playwright/test";

test.describe("CV settings", () => {
	test("renames a CV from the editor, in the header and the Library", async ({
		page,
	}) => {
		await page.goto("/cvs");
		await page.getByRole("button", { name: "Create new CV" }).click();
		await page.getByLabel("Title").fill("E2E Old Title");
		await page.getByRole("button", { name: "Create CV" }).click();
		await expect(page).toHaveURL(/\/cvs\/[^/]+/);

		const title = page.getByTestId("app-sidebar-portal").getByLabel("CV title");
		await title.fill("E2E New Title");

		await expect(
			page.getByRole("heading", { level: 1, name: "E2E New Title" }),
		).toBeVisible();
		await expect(title).toBeFocused();

		await title.fill("E2E Final Title");
		// Leave before the debounce, so the title is saved by the leave flush.
		await page.getByRole("link", { name: "Back to CV list" }).click();

		await expect(page.getByText("E2E Final Title")).toBeVisible();
		await expect(page.getByText("E2E New Title")).toHaveCount(0);
	});

	test("changes the CV locale from the editor and keeps it in the Library", async ({
		page,
	}) => {
		await page.goto("/cvs");
		await page.getByRole("button", { name: "Create new CV" }).click();
		await page.getByLabel("Title").fill("E2E Locale CV");
		await page.getByRole("button", { name: "Create CV" }).click();
		await expect(page).toHaveURL(/\/cvs\/[^/]+/);

		const sidebar = page.getByTestId("app-sidebar-portal");
		await expect(
			sidebar.getByText("CV settings", { exact: true }),
		).toBeVisible();
		await expect(
			sidebar.getByText(
				"Changes section headings and dates. Your text is not translated.",
			),
		).toBeVisible();
		await sidebar.getByLabel("CV locale").selectOption("fr");
		// Leave before the debounce, so the locale is saved by the leave flush.
		await page.getByRole("link", { name: "Back to CV list" }).click();
		await expect(page.getByText("CV locale: fr")).toBeVisible();

		await page.getByRole("link", { name: "E2E Locale CV" }).click();
		await expect(sidebar.getByLabel("CV locale")).toHaveValue("fr");
	});
});
