import { expect, test } from "@playwright/test";

test.describe("reopen a CV", () => {
	test("shows the saved edits when reopened without a page reload", async ({
		page,
	}) => {
		await page.goto("/cvs");
		await page.getByRole("button", { name: "Create new CV" }).click();
		await page.getByLabel("Title").fill("E2E Reopen CV");
		await page.getByRole("button", { name: "Create CV" }).click();
		await expect(page).toHaveURL(/\/cvs\/[^/]+/);

		const sidebar = page.getByTestId("app-sidebar-portal");
		await sidebar.getByLabel("CV title").fill("E2E Reopened CV");
		await sidebar.getByLabel("First name").fill("Ada");
		await page.getByRole("link", { name: "Back to CV list" }).click();
		await page.getByRole("link", { name: "E2E Reopened CV" }).click();

		await expect(sidebar.getByLabel("First name")).toHaveValue("Ada");
		await expect(sidebar.getByLabel("CV title")).toHaveValue("E2E Reopened CV");
	});
});
